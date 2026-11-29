/**
 * The online versus server (0.66.0, ADR 0071): a Cloudflare Worker that hands out room codes and
 * routes each room's sockets to its own Durable Object. The rules all live in the game's code
 * (src/core/Room.ts and the battle engine), bundled in here, so the room plays by exactly the
 * same rules as the browsers.
 *
 *   POST /rooms        → { code }           a new room
 *   GET  /room/CODE    (WebSocket upgrade)  join it
 *   GET  /health       → ok
 */
import { DurableObject } from 'cloudflare:workers';
import { RoomLogic, RoomState, Outbound } from '../../src/core/Room';
import { ClientMsg, isRoomCode, newRoomCode, ServerMsg } from '../../src/core/Online';
import pkg from '../../package.json';

export interface Env {
  ROOM: DurableObjectNamespace<Room>;
  ALLOWED_ORIGINS: string;
}

const VERSION: string = pkg.version;
/** Largest message accepted (a team code with five members is a few KB). */
const MAX_MESSAGE = 64 * 1024;
/** Messages per socket per second before the rest are dropped. */
const RATE = 20;

const random = (): number => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
};

function originAllowed(origin: string | null, env: Env): boolean {
  if (!origin) return false;
  for (const rule of env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (rule.startsWith('.')) {
      try { if (new URL(origin).hostname.endsWith(rule)) return true; } catch { /* not a URL */ }
    } else if (origin === rule || origin.startsWith(rule + ':')) return true;
  }
  return false;
}

function cors(origin: string | null, env: Env): Record<string, string> {
  return originAllowed(origin, env) ? { 'Access-Control-Allow-Origin': origin!, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' } : {};
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin, env) });
    if (url.pathname === '/health') return new Response(`ok ${VERSION}`, { headers: cors(origin, env) });
    if (url.pathname === '/rooms' && req.method === 'POST') {
      if (!originAllowed(origin, env)) return new Response('Forbidden', { status: 403 });
      return Response.json({ code: newRoomCode(random), version: VERSION }, { headers: cors(origin, env) });
    }
    const m = /^\/room\/([A-Z]{6})$/.exec(url.pathname);
    if (m && isRoomCode(m[1])) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      if (!originAllowed(origin, env)) return new Response('Forbidden', { status: 403 });
      return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
    }
    return new Response('Not found', { status: 404 });
  }
};

interface Attachment { code: string; token: string | null }

/** One room: its sockets, its state in storage, and an alarm for its clocks. */
export class Room extends DurableObject<Env> {
  private logic: RoomLogic | null = null;
  private rates = new Map<WebSocket, { at: number; n: number }>();

  private async load(code: string): Promise<RoomLogic> {
    if (!this.logic) {
      const saved = await this.ctx.storage.get<RoomState>('state');
      this.logic = new RoomLogic(saved ?? null, code, VERSION, () => Date.now(), random);
      await this.ctx.storage.put('code', code);
    }
    return this.logic;
  }

  private async save(): Promise<void> {
    const logic = this.logic!;
    await this.ctx.storage.put('state', logic.state);
    const at = logic.nextWake();
    if (at !== null) await this.ctx.storage.setAlarm(Math.max(Date.now() + 250, at));
  }

  async fetch(req: Request): Promise<Response> {
    const code = new URL(req.url).pathname.slice(-6);
    await this.load(code);
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ code, token: null } satisfies Attachment);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  private deliver(out: Outbound[], from?: WebSocket): void {
    const sockets = this.ctx.getWebSockets();
    for (const { to, msg } of out) {
      const text = JSON.stringify(msg);
      const targets = to === '' ? (from ? [from] : []) : sockets.filter((ws) => (ws.deserializeAttachment() as Attachment | null)?.token === to);
      for (const ws of targets) {
        try { ws.send(text); } catch { /* closing */ }
        if ((msg as ServerMsg).t === 'error' && (msg as Extract<ServerMsg, { t: 'error' }>).fatal) {
          try { ws.close(4000, 'bye'); } catch { /* closed */ }
        }
      }
    }
  }

  async webSocketMessage(ws: WebSocket, data: string | ArrayBuffer): Promise<void> {
    if (typeof data !== 'string' || data.length > MAX_MESSAGE) return;
    const now = Date.now();
    const r = this.rates.get(ws) || { at: now, n: 0 };
    if (now - r.at > 1000) { r.at = now; r.n = 0; }
    if (++r.n > RATE) return;
    this.rates.set(ws, r);
    let msg: ClientMsg;
    try { msg = JSON.parse(data) as ClientMsg; } catch { return; }
    const att = ws.deserializeAttachment() as Attachment;
    const logic = await this.load(att.code);
    if (msg.t === 'hello') {
      const { token, out } = logic.hello(msg);
      if (token) ws.serializeAttachment({ code: att.code, token } satisfies Attachment);
      this.deliver(out, ws);
    } else if (att.token) {
      this.deliver(logic.handle(att.token, msg), ws);
    }
    await this.save();
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.rates.delete(ws);
    const att = ws.deserializeAttachment() as Attachment | null;
    if (!att?.token) return;
    const logic = await this.load(att.code);
    // Another socket of the same player (a second tab, a quick reconnect) keeps them in
    if (this.ctx.getWebSockets().some((o) => o !== ws && (o.deserializeAttachment() as Attachment | null)?.token === att.token)) return;
    this.deliver(logic.dropped(att.token));
    await this.save();
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    await this.webSocketClose(ws);
  }

  async alarm(): Promise<void> {
    const code = (await this.ctx.storage.get<string>('code')) || 'AAAAAA';
    const logic = await this.load(code);
    this.deliver(logic.wake());
    if (logic.expired()) {
      for (const ws of this.ctx.getWebSockets()) try { ws.close(4001, 'The room closed after being idle.'); } catch { /* closed */ }
      await this.ctx.storage.deleteAll();
      this.logic = null;
      return;
    }
    await this.save();
  }
}
