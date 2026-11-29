/**
 * A browser's line to an online room (0.66.0, ADR 0071): creating a room, the socket, saying hello
 * with the token that keeps your seat, reconnecting after a drop, and a ping to keep the line open.
 */
import type { ClientMsg, ServerMsg } from '../core/Online';
import { isRoomCode, PROTOCOL } from '../core/Online';

const TOKENS = 'chess_rpg_tactics_online_v1';

/**
 * The server's address: `?server=` (for testing), else the one this build was made with. Empty
 * when the build has none, and online play stays off.
 */
export function serverUrl(): string {
  const fromQuery = new URLSearchParams(location.search).get('server');
  const raw = (fromQuery || import.meta.env.VITE_VERSUS_SERVER || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//.test(raw) ? raw : '';
}

function tokens(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(TOKENS) || '{}'); } catch { return {}; }
}

function keepToken(code: string, token: string): void {
  try {
    const all = tokens();
    all[code] = token;
    // Keep the last few rooms only
    const keys = Object.keys(all);
    for (const k of keys.slice(0, Math.max(0, keys.length - 8))) delete all[k];
    localStorage.setItem(TOKENS, JSON.stringify(all));
  } catch { /* private mode: a reload loses the seat */ }
}

/** Asks the server for a new room code. */
export async function createRoom(server: string): Promise<string> {
  const res = await fetch(`${server}/rooms`, { method: 'POST' });
  if (!res.ok) throw new Error(res.status === 403 ? 'This page isn\'t allowed to open rooms on that server.' : 'The server didn\'t answer. Try again in a moment.');
  const body = await res.json() as { code?: string };
  if (!body.code || !isRoomCode(body.code)) throw new Error('The server sent a strange answer.');
  return body.code;
}

export class Connection {
  private ws: WebSocket | null = null;
  private closedByUs = false;
  private retries = 0;
  private ping: number | null = null;
  token: string | null;

  constructor(
    private readonly server: string,
    readonly code: string,
    private name: string,
    private readonly onMessage: (m: ServerMsg) => void,
    private readonly onState: (s: 'connecting' | 'open' | 'lost' | 'closed') => void
  ) {
    this.token = tokens()[code] || null;
  }

  open(): void {
    this.closedByUs = false;
    this.onState('connecting');
    const url = this.server.replace(/^http/, 'ws') + `/room/${this.code}`;
    const ws = new WebSocket(url);
    this.ws = ws;
    ws.onopen = () => {
      this.retries = 0;
      this.onState('open');
      this.send({ t: 'hello', name: this.name, ...(this.token ? { token: this.token } : {}), version: __APP_VERSION__, protocol: PROTOCOL });
      if (this.ping === null) this.ping = window.setInterval(() => this.send({ t: 'ping' }), 25_000);
    };
    ws.onmessage = (e) => {
      let m: ServerMsg;
      try { m = JSON.parse(String(e.data)) as ServerMsg; } catch { return; }
      if (m.t === 'welcome') { this.token = m.token; keepToken(this.code, m.token); }
      if (m.t === 'error' && m.fatal) this.closedByUs = true; // the room said goodbye: don't knock again
      this.onMessage(m);
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      if (this.closedByUs) { this.stopPing(); this.onState('closed'); return; }
      // Dropped: try again, more slowly each time, for about two minutes
      this.onState('lost');
      if (this.retries++ < 12) window.setTimeout(() => { if (!this.closedByUs) this.open(); }, Math.min(15_000, 1000 * 2 ** Math.min(this.retries, 4)));
      else { this.stopPing(); this.onState('closed'); }
    };
  }

  send(m: ClientMsg): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m));
  }

  close(): void {
    this.closedByUs = true;
    this.stopPing();
    try { this.ws?.close(1000, 'bye'); } catch { /* closed */ }
    this.ws = null;
  }

  private stopPing(): void {
    if (this.ping !== null) window.clearInterval(this.ping);
    this.ping = null;
  }
}
