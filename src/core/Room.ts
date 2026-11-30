/**
 * An online versus room (0.66.0, ADR 0071): the lobby and the match, as plain logic with no
 * network and no Cloudflare in it. The server's Durable Object only carries messages in and out,
 * keeps `RoomLogic.state` in storage and sets an alarm for `nextWake()`. The tests drive it
 * directly.
 *
 * The match itself is the battle engine (core/Battle.ts) with a secret seed. Everything that
 * happens is kept as a log of decisions, so a room woken from storage rebuilds its battle by
 * playing the log again: same seed, same decisions, same battle.
 */
import { Battle, TurnIntent } from './Battle';
import { BattleGrid } from './Grid';
import { planTurn } from './EnemyAI';
import { recordingRng, seededRng } from './Rng';
import { takeSnapshot } from './Snapshot';
import { applyWeather } from './Weather';
import { MAPS } from '../data/maps';
import {
  buildVersusUnits, clockText, parseSetup, pickMap, pickWeather, sideKey, validateSetup, VERSUS_RULES, VersusSetup
} from './Versus';
import { normalizeTeam } from './Teams';
import { CHAT_BURST, CHAT_KEEP, CHAT_WINDOW, ChatLine, cleanChat, ClientMsg, parseIntent, PROTOCOL, resolveAbility, SeatInfo, ServerMsg, toWire, TurnInfo, WireIntent } from './Online';
import type { Unit } from './types';

export interface Occupant {
  token: string;
  name: string;
  connected: boolean;
  ready: boolean;
  /** When they dropped (epoch ms), while disconnected. */
  droppedAt?: number;
}

type LogEntry =
  | { k: 'turn'; seat: number; intent: WireIntent; how: 'person' | 'auto' | 'ai' | 'timeout' }
  /** A seat gone past its grace: the AI plays it from now on, or it forfeits. */
  | { k: 'takeover'; seat: number }
  | { k: 'forfeit'; seat: number };

export interface MatchState {
  seed: number;
  mapId: string;
  weather?: string;
  log: LogEntry[];
  /** Time bank left per seat (ms). */
  banks: number[];
  /** The person's turn in progress: when it started and when its own time ends. */
  turn?: { unitId: string; seat: number; startedAt: number; ends: number | null };
  takenOver: number[];
  forfeited: number[];
  outcome?: { winner: string | null; seats: number[]; reason: string };
  /** Messages sent in the match, for ordering. */
  seq: number;
}

export interface RoomState {
  code: string;
  version: string;
  setup: VersusSetup;
  /** Who sits at each seat: a person (connected or not), or null (open, or the AI's). */
  seats: (Occupant | null)[];
  host: string | null;
  phase: 'lobby' | 'match' | 'over';
  match?: MatchState;
  /** Recent chat, oldest first (0.67.0). Kept through rematches. */
  chat?: ChatLine[];
  createdAt: number;
  lastActive: number;
}

export type Outbound = { to: string; msg: ServerMsg };

/** An empty room idles out after this long (ms). */
export const IDLE_LIMIT = 2 * 60 * 60 * 1000;
const MAX_TURNS = 600;

export function defaultRoomSetup(): VersusSetup {
  const setup = parseSetup({
    seats: [{ name: 'Player 1', control: 'human', teamId: 'hearth', side: 0 }, { name: 'Player 2', control: 'human', teamId: 'raiders', side: 1 }],
    mapId: 'random', units: 4, level: 8, victory: 'last', rules: { turnTimer: 60 }
  });
  return setup!;
}

export class RoomLogic {
  state: RoomState;
  private battle: Battle | null = null;
  private units: Unit[] = [];
  private pouches: Record<string, number>[] = [];
  private grid: BattleGrid | null = null;
  private take: () => number[] = () => [];
  /** When each player last spoke, for the chat limit (not saved: it only needs the last few seconds). */
  private said = new Map<string, number[]>();

  constructor(state: RoomState | null, code: string, version: string, private readonly now: () => number, private readonly random: () => number = Math.random) {
    this.state = state || { code, version, setup: defaultRoomSetup(), seats: [null, null], host: null, phase: 'lobby', createdAt: now(), lastActive: now() };
    if (this.state.phase !== 'lobby' && this.state.match) this.rebuild();
  }

  // ---------------------------------------------------------------------------
  // People coming and going
  // ---------------------------------------------------------------------------

  /** Someone opens a socket and says hello. Returns their token (new, or the one they rejoin with). */
  hello(msg: Extract<ClientMsg, { t: 'hello' }>): { token: string; out: Outbound[] } {
    const out: Outbound[] = [];
    const s = this.state;
    s.lastActive = this.now();
    const fail = (message: string) => ({ token: '', out: [{ to: '', msg: { t: 'error', message, fatal: true } as ServerMsg }] });
    if (msg.protocol !== PROTOCOL || msg.version !== s.version) return fail(`This room runs version ${s.version}. Reload the page to update the game, then join again.`);
    const name = cleanName(msg.name);
    // Rejoining with a token
    const back = msg.token ? s.seats.findIndex((o) => o?.token === msg.token) : -1;
    if (back >= 0) {
      const o = s.seats[back]!;
      o.connected = true;
      delete o.droppedAt;
      out.push(...this.welcome(o.token, back));
      out.push(...this.chatlog(o.token));
      out.push(...this.presence());
      if (this.battle) out.push(...this.sendStart(o.token, back, true));
      return { token: o.token, out };
    }
    if (s.phase !== 'lobby') return fail('That match has already started.');
    const seat = s.seats.findIndex((o, i) => !o && s.setup.seats[i]?.control === 'human');
    if (seat < 0) return fail('That room is full.');
    const token = this.newToken();
    s.seats[seat] = { token, name, connected: true, ready: false };
    s.setup.seats[seat].name = name;
    if (!s.host) s.host = token;
    out.push(...this.welcome(token, seat));
    out.push(...this.chatlog(token));
    out.push(...this.lobbyAll());
    return { token, out };
  }

  /** A socket closed. In a match the player has the grace the rules give to come back. */
  dropped(token: string): Outbound[] {
    const s = this.state;
    const seat = s.seats.findIndex((o) => o?.token === token);
    if (seat < 0) return [];
    const o = s.seats[seat]!;
    if (s.phase === 'lobby') {
      // In the lobby a seat frees up at once; the host passes on
      s.seats[seat] = null;
      s.setup.seats[seat].name = `Player ${seat + 1}`;
      if (s.host === token) s.host = s.seats.find((x) => x)?.token || null;
      return this.lobbyAll();
    }
    o.connected = false;
    o.droppedAt = this.now();
    if (s.phase === 'over') {
      // After the match there's nothing to come back to: whoever is still here can call the rematch
      const heir = this.passHost();
      return [...this.presence(), ...this.note(`${o.name} left the room.${heir ? ` ${heir} can call a rematch.` : ''}`)];
    }
    return [...this.presence(), ...this.note(`${o.name} dropped out.${s.phase === 'match' ? this.graceNote() : ''}`), ...this.wake()];
  }

  /**
   * If the host isn't connected, the first connected player becomes host (0.66.2), so a finished
   * match can still get its rematch. Returns the new host's name, or null when nothing changed.
   */
  private passHost(): string | null {
    const s = this.state;
    if (s.seats.some((o) => o && o.token === s.host && o.connected)) return null;
    const heir = s.seats.find((o) => o?.connected);
    if (!heir) return null;
    s.host = heir.token;
    return heir.name;
  }

  private graceNote(): string {
    const r = this.state.setup.rules;
    return r.grace ? ` They have ${clockText(r.grace)} to come back.` : '';
  }

  // ---------------------------------------------------------------------------
  // Messages
  // ---------------------------------------------------------------------------

  handle(token: string, raw: ClientMsg): Outbound[] {
    const s = this.state;
    s.lastActive = this.now();
    const seat = s.seats.findIndex((o) => o?.token === token);
    const isHost = token === s.host;
    const err = (message: string): Outbound[] => [{ to: token, msg: { t: 'error', message } }];
    switch (raw?.t) {
      case 'ping': return [{ to: token, msg: { t: 'pong' } }];
      case 'chat': return seat < 0 ? [] : this.chat(token, seat, raw.text);
      case 'settings': {
        if (s.phase !== 'lobby') return err('The match has started.');
        if (!isHost) return err('Only the host changes the settings.');
        const next = parseSetup(raw.setup);
        if (!next) return err('Those settings can\'t make a match.');
        // A seat someone sits in stays theirs: their name and team are kept, and it stays a person's
        for (const [i, o] of s.seats.entries()) {
          if (!o) continue;
          if (i >= next.seats.length) return err(`Seat ${i + 1} is taken: ${o.name} has to leave it first.`);
          next.seats[i] = { ...next.seats[i], control: 'human', name: o.name, teamId: s.setup.seats[i].teamId, ...(s.setup.seats[i].custom ? { custom: s.setup.seats[i].custom } : {}) };
          if (!s.setup.seats[i].custom) delete next.seats[i].custom;
        }
        s.setup = next;
        s.seats = next.seats.map((_, i) => s.seats[i] || null);
        for (const o of s.seats) if (o) o.ready = false;
        return this.lobbyAll();
      }
      case 'team': {
        if (s.phase !== 'lobby') return err('The match has started.');
        if (seat < 0) return err('You don\'t have a seat.');
        const mine = s.setup.seats[seat];
        if (raw.name !== undefined) { mine.name = cleanName(raw.name); s.seats[seat]!.name = mine.name; }
        if (raw.custom) {
          const spec = normalizeTeam(raw.custom.spec);
          if (!spec) return err('That team can\'t be read.');
          mine.custom = { source: raw.custom.source === 'campaign' ? 'campaign' : 'built', spec };
        } else if (raw.teamId !== undefined) {
          mine.teamId = String(raw.teamId);
          delete mine.custom;
        }
        s.seats[seat]!.ready = false;
        return this.lobbyAll();
      }
      case 'ready': {
        if (s.phase !== 'lobby' || seat < 0) return [];
        s.seats[seat]!.ready = !!raw.ready;
        return this.lobbyAll();
      }
      case 'seat': {
        if (s.phase !== 'lobby') return err('The match has started.');
        if (!isHost) return err('Only the host changes the seats.');
        const i = raw.seat;
        if (!Number.isInteger(i) || i < 0 || i >= s.setup.seats.length) return err('No such seat.');
        const o = s.seats[i];
        if (raw.action === 'kick') {
          if (!o || o.token === token) return err('Nobody to remove there.');
          s.seats[i] = null;
          s.setup.seats[i].name = `Player ${i + 1}`;
          return [{ to: o.token, msg: { t: 'error', message: 'The host gave your seat to someone else.', fatal: true } }, ...this.lobbyAll()];
        }
        if (o) return err(`${o.name} is in that seat.`);
        s.setup.seats[i].control = raw.action === 'ai' ? 'ai' : 'human';
        s.setup.seats[i].name = raw.action === 'ai' ? `AI ${i + 1}` : `Player ${i + 1}`;
        return this.lobbyAll();
      }
      case 'start': {
        if (s.phase !== 'lobby') return err('The match has started.');
        if (!isHost) return err('Only the host starts the match.');
        const problem = this.startProblem();
        if (problem) return err(problem);
        return this.startMatch();
      }
      case 'rematch': {
        if (s.phase !== 'over') return err('The match isn\'t over.');
        if (!isHost) return err('Only the host starts a rematch.');
        s.phase = 'lobby';
        delete s.match;
        this.battle = null;
        // Seats whose player left free up; everyone readies again
        s.seats = s.seats.map((o) => (o && o.connected ? { ...o, ready: false } : null));
        if (s.host && !s.seats.some((o) => o?.token === s.host)) s.host = s.seats.find((o) => o)?.token || null;
        return this.lobbyAll();
      }
      case 'intent':
      case 'auto':
        return this.playerTurn(token, seat, raw);
      case 'forfeit': {
        if (s.phase !== 'match' || seat < 0 || !this.battle) return [];
        return this.forfeit(seat, `${s.seats[seat]!.name} forfeits.`);
      }
      default:
        return err('Unknown message.');
    }
  }

  /** Why the host can't start yet, or null. */
  startProblem(): string | null {
    const s = this.state;
    for (const [i, seat] of s.setup.seats.entries()) {
      const o = s.seats[i];
      if (seat.control === 'human' && !o) return `Seat ${i + 1} is waiting for a player (or give it to the AI).`;
      if (o && !o.connected) return `${o.name} isn't connected.`;
      if (o && o.token !== s.host && !o.ready) return `${o.name} isn't ready.`;
    }
    return validateSetup(s.setup);
  }

  // ---------------------------------------------------------------------------
  // The match
  // ---------------------------------------------------------------------------

  private startMatch(): Outbound[] {
    const s = this.state;
    const seed = Math.floor(this.random() * 4294967296) >>> 0;
    const pre = seededRng(seed ^ 0x9e3779b9);
    const mapId = pickMap(s.setup.mapId, pre);
    const weather = pickWeather(s.setup.rules.weather, pre);
    s.match = { seed, mapId, weather, log: [], banks: s.setup.seats.map(() => s.setup.rules.timeBank * 1000), takenOver: [], forfeited: [], seq: 0 };
    s.phase = 'match';
    for (const o of s.seats) if (o) o.ready = false;
    this.rebuild();
    const out: Outbound[] = [];
    this.beginTurn();
    for (const [i, o] of s.seats.entries()) if (o) out.push(...this.sendStart(o.token, i, false));
    out.push(...this.runAi());
    return out;
  }

  /** Builds the battle from the seed and plays the log again (after waking from storage too). */
  private rebuild(): void {
    const s = this.state;
    const m = s.match!;
    const map = MAPS[m.mapId]();
    applyWeather(map, m.weather as never);
    const pre = seededRng(m.seed ^ 0x9e3779b9);
    pickMap(s.setup.mapId, pre);
    pickWeather(s.setup.rules.weather, pre);
    const grid = new BattleGrid(map);
    const { units, pouches } = buildVersusUnits(s.setup, map, pre);
    this.units = units;
    this.pouches = pouches;
    this.grid = grid;
    const battle = new Battle({ units, grid, seed: m.seed, rules: VERSUS_RULES, versus: s.setup.victory, roundCap: s.setup.rules.roundCap, pouchOf: (u) => pouches[u.seat ?? 0] });
    const rec = recordingRng(battle.ctx.rng);
    (battle.ctx as { rng: () => number }).rng = rec.rng;
    this.take = rec.take;
    this.battle = battle;
    battle.nextTurn();
    for (const e of m.log) {
      if (e.k === 'turn') this.applyWire(e.intent);
      else if (e.k === 'forfeit') this.retire(e.seat);
      if (!battle.outcome && battle.active?.isDead) battle.nextTurn();
    }
    rec.take();
  }

  /** Plays a wire intent for the active unit, then moves on to the next turn. False if illegal. */
  private applyWire(w: WireIntent): boolean {
    const b = this.battle!;
    const u = b.active;
    if (!u) return false;
    const ability = resolveAbility(w.ability, u, this.pouches[u.seat ?? 0]);
    if (w.ability && !ability) return false;
    const intent: TurnIntent = { moveTo: w.moveTo, ability, target: w.target, facing: w.facing };
    if (b.check(intent)) return false;
    b.apply(intent);
    b.nextTurn();
    return true;
  }

  /** A seat's units leave the field (a forfeit). */
  private retire(seat: number): void {
    const b = this.battle!;
    for (const u of this.units) if (u.seat === seat) { u.isDead = true; u.fled = true; u.statuses = []; }
    const a = b.active;
    if (a && a.seat === seat) b.turns.endTurn(a);
    b.nextTurn();
  }

  /** Who decides the active unit's turn. */
  private controller(u: Unit): 'person' | 'ai' {
    const m = this.state.match!;
    const seat = u.seat ?? 0;
    return this.state.setup.seats[seat]?.control === 'ai' || m.takenOver.includes(seat) ? 'ai' : 'person';
  }

  /** The AI's turn for a unit: careful, from its seat's supplies (AUTO for a person never spends them). */
  private aiIntent(u: Unit, auto: boolean): WireIntent {
    const plan = planTurn(u, this.units, this.grid!, { caution: 'full', pouch: auto ? undefined : this.pouches[u.seat ?? 0], holdBack: auto });
    return toWire({ moveTo: plan.moveTo, ability: plan.ability, target: plan.targetTile, facing: plan.facing });
  }

  /** Marks the person's turn as started, with its clock. */
  private beginTurn(): void {
    const m = this.state.match!;
    const u = this.battle?.active;
    delete m.turn;
    if (!u || this.battle!.outcome || this.controller(u) === 'ai') return;
    const now = this.now();
    const r = this.state.setup.rules;
    m.turn = { unitId: u.id, seat: u.seat ?? 0, startedAt: now, ends: r.turnTimer || r.timeBank ? now + r.turnTimer * 1000 : null };
  }

  private turnInfo(): TurnInfo | null {
    const m = this.state.match!;
    const u = this.battle?.active;
    if (!u || this.battle!.outcome) return null;
    const t = m.turn;
    return { unitId: u.id, seat: u.seat ?? 0, at: this.now(), ...(t?.ends ? { turnEnds: t.ends, bankEnds: t.ends + (m.banks[t.seat] || 0) } : {}) };
  }

  /** A person's intent or AUTO. */
  private playerTurn(token: string, seat: number, raw: Extract<ClientMsg, { t: 'intent' } | { t: 'auto' }>): Outbound[] {
    const s = this.state;
    const err = (message: string): Outbound[] => [{ to: token, msg: { t: 'error', message } }];
    if (s.phase !== 'match' || !this.battle) return err('No match is in progress.');
    const u = this.battle.active;
    if (!u || u.seat !== seat || this.controller(u) !== 'person') return err('It isn\'t your turn.');
    let w: WireIntent | null;
    let how: 'person' | 'auto';
    if (raw.t === 'auto') {
      w = this.aiIntent(u, true);
      how = 'auto';
    } else {
      w = parseIntent(raw.intent);
      how = 'person';
      if (!w) return err('That turn can\'t be read.');
      const ability = resolveAbility(w.ability, u, this.pouches[seat]);
      if (w.ability && !ability) return err('That ability isn\'t available.');
      const problem = this.battle.check({ moveTo: w.moveTo, ability, target: w.target, facing: w.facing });
      if (problem) return err(problem);
    }
    this.spendBank(seat);
    return [...this.commit(seat, w, how), ...this.runAi()];
  }

  /** Time used past the turn's own time comes out of the bank. */
  private spendBank(seat: number): void {
    const m = this.state.match!;
    const t = m.turn;
    if (!t?.ends) return;
    const over = this.now() - t.ends;
    if (over > 0) m.banks[seat] = Math.max(0, (m.banks[seat] || 0) - over);
  }

  /** Plays a turn, logs it and tells everyone. */
  private commit(seat: number, w: WireIntent, how: 'person' | 'auto' | 'ai' | 'timeout', note?: string): Outbound[] {
    const m = this.state.match!;
    const u = this.battle!.active!;
    if (!this.applyWire(w)) {
      // The AI or a timeout can't make an illegal turn, but if it ever does, waiting is always legal
      w = { moveTo: { x: u.x, z: u.z }, ability: null, target: null, facing: w.facing };
      this.applyWire(w);
    }
    m.log.push({ k: 'turn', seat, intent: w, how });
    const rolls = this.take();
    this.beginTurn();
    const out: Outbound[] = [];
    m.seq++;
    for (const [i, o] of this.state.seats.entries()) {
      if (!o) continue;
      out.push({ to: o.token, msg: { t: 'played', seq: m.seq, seat, unitId: u.id, intent: w, how, rolls, snapshot: this.snapshotFor(i), next: this.turnInfo(), ...(note ? { note } : {}) } });
    }
    out.push(...this.checkEnd());
    return out;
  }

  /** Plays every turn that's the AI's, until a person's turn or the end. */
  private runAi(): Outbound[] {
    const out: Outbound[] = [];
    const m = this.state.match;
    for (let guard = 0; guard < MAX_TURNS && m && this.state.phase === 'match' && this.battle; guard++) {
      const u = this.battle.active;
      if (!u || this.battle.outcome || this.controller(u) !== 'ai') break;
      out.push(...this.commit(u.seat ?? 0, this.aiIntent(u, false), 'ai'));
    }
    if (m && this.state.phase === 'match' && m.log.length >= MAX_TURNS) out.push(...this.finish({ winner: null, seats: [], reason: 'turns' }));
    return out;
  }

  /** The engine decides the end (leaders, the round limit, the last side standing). */
  private checkEnd(): Outbound[] {
    const o = this.battle!.outcome;
    if (!o) return [];
    const seats = o.winner ? this.state.setup.seats.flatMap((x, i) => (sideKey(x.side) === o.winner ? [i] : [])) : [];
    return this.finish({ winner: o.winner, seats, reason: o.reason });
  }

  private finish(outcome: { winner: string | null; seats: number[]; reason: string }): Outbound[] {
    const s = this.state;
    const m = s.match!;
    if (s.phase === 'over') return [];
    s.phase = 'over';
    m.outcome = outcome;
    delete m.turn;
    m.seq++;
    // A host who dropped out (or forfeited by leaving) hands the rematch to someone still here
    const heir = this.passHost();
    const ends = s.seats.flatMap((o, i) => (o ? [{ to: o.token, msg: { t: 'end', ...outcome, snapshot: this.snapshotFor(i), seq: m.seq } as ServerMsg }] : []));
    return heir ? [...ends, ...this.presence(), ...this.note(`${heir} can call a rematch.`)] : ends;
  }

  private forfeit(seat: number, text: string): Outbound[] {
    const m = this.state.match!;
    if (m.forfeited.includes(seat)) return [];
    m.forfeited.push(seat);
    m.log.push({ k: 'forfeit', seat });
    this.retire(seat);
    this.take();
    this.beginTurn();
    m.seq++;
    const out: Outbound[] = [...this.note(text)];
    for (const [i, o] of this.state.seats.entries()) if (o) out.push({ to: o.token, msg: { t: 'start', setup: this.setupFor(i), you: i, mapId: m.mapId, weather: m.weather, snapshot: this.snapshotFor(i), rolls: [], next: this.turnInfo(), seq: m.seq, rejoin: true } });
    out.push(...this.checkEnd());
    if (this.state.phase === 'match') out.push(...this.runAi());
    return out;
  }

  // ---------------------------------------------------------------------------
  // Clocks: a turn running out, a dropped player's grace
  // ---------------------------------------------------------------------------

  /** When the room needs waking next (epoch ms), or null. */
  nextWake(): number | null {
    const s = this.state;
    const times: number[] = [s.lastActive + IDLE_LIMIT];
    const m = s.match;
    if (s.phase === 'match' && m) {
      if (m.turn?.ends) times.push(m.turn.ends + (m.banks[m.turn.seat] || 0));
      for (const [i, o] of s.seats.entries()) if (o && !o.connected && o.droppedAt !== undefined && !m.takenOver.includes(i) && !m.forfeited.includes(i)) times.push(o.droppedAt + s.setup.rules.grace * 1000);
    }
    return Math.min(...times);
  }

  /** True when the room has been idle too long and can be cleared. */
  expired(): boolean {
    return this.now() >= this.state.lastActive + IDLE_LIMIT && !this.state.seats.some((o) => o?.connected);
  }

  /** Handles whatever is due now. */
  wake(): Outbound[] {
    const s = this.state;
    const m = s.match;
    if (s.phase !== 'match' || !m || !this.battle) return [];
    const now = this.now();
    const out: Outbound[] = [];
    const r = s.setup.rules;
    // Dropped players past their grace
    for (const [i, o] of s.seats.entries()) {
      if (!o || o.connected || o.droppedAt === undefined || m.takenOver.includes(i) || m.forfeited.includes(i)) continue;
      if (now < o.droppedAt + r.grace * 1000) continue;
      if (r.afterGrace === 'forfeit') out.push(...this.forfeit(i, `${o.name} didn't come back and forfeits.`));
      else {
        m.takenOver.push(i);
        m.log.push({ k: 'takeover', seat: i });
        out.push(...this.note(`${o.name} didn't come back: the AI plays their units.`));
        if (m.turn?.seat === i) this.beginTurn();
      }
      if (s.phase !== 'match') return out;
    }
    // The turn ran out
    const t = m.turn;
    if (t?.ends && now >= t.ends + (m.banks[t.seat] || 0)) {
      m.banks[t.seat] = 0;
      const u = this.battle.active!;
      const name = s.seats[t.seat]?.name || `Player ${t.seat + 1}`;
      const w = r.onTimeout === 'wait' ? { moveTo: { x: u.x, z: u.z }, ability: null, target: null, facing: u.facing } : this.aiIntent(u, true);
      out.push(...this.commit(t.seat, w, 'timeout', `${name} ran out of time: ${r.onTimeout === 'wait' ? `${u.name} waits` : `AUTO plays ${u.name}'s turn`}.`));
    }
    out.push(...this.runAi());
    return out;
  }

  // ---------------------------------------------------------------------------
  // What each player sees
  // ---------------------------------------------------------------------------

  /** The setup a seat may see: with hidden teams, the others' teams are blanked until the start. */
  private setupFor(seat: number | null): VersusSetup {
    const s = this.state;
    const copy = structuredClone(s.setup);
    if (s.phase === 'lobby' && s.setup.rules.blindPick) {
      copy.seats.forEach((x, i) => {
        if (i === seat) return;
        x.teamId = 'hidden';
        delete x.custom;
      });
    }
    return copy;
  }

  private snapshotFor(seat: number) {
    const side = sideKey(this.state.setup.seats[seat]?.side ?? 0);
    return takeSnapshot(this.units, this.grid!.mapData.tiles, this.battle!.rounds.round, this.pouches, side, this.battle!.rounds.acted);
  }

  private seatInfo(): SeatInfo[] {
    const s = this.state;
    return s.setup.seats.map((x, i) => {
      const o = s.seats[i];
      return { name: o?.name || x.name, occupied: !!o, connected: !!o?.connected, ready: !!o?.ready, host: !!o && o.token === s.host };
    });
  }

  private welcome(token: string, seat: number): Outbound[] {
    return [{ to: token, msg: { t: 'welcome', token, code: this.state.code, seat } }];
  }

  private lobbyAll(): Outbound[] {
    const s = this.state;
    const seats = this.seatInfo();
    const problem = this.startProblem();
    return s.seats.flatMap((o, i) => (o ? [{
      to: o.token,
      msg: { t: 'lobby', code: s.code, you: i, host: o.token === s.host, setup: this.setupFor(i), seats, problem, hidden: s.setup.seats.map((_, j) => j !== i && s.setup.rules.blindPick) } as ServerMsg
    }] : []));
  }

  private presence(): Outbound[] {
    const seats = this.seatInfo();
    return this.state.seats.flatMap((o) => (o?.connected ? [{ to: o.token, msg: { t: 'presence', seats } as ServerMsg }] : []));
  }

  /** A line of chat (0.67.0): cleaned, limited to a few lines every few seconds, then to everyone here. */
  private chat(token: string, seat: number, raw: unknown): Outbound[] {
    const text = cleanChat(raw);
    if (!text) return [];
    const now = this.now();
    const recent = (this.said.get(token) || []).filter((t) => now - t < CHAT_WINDOW);
    // Told in the chat itself (seat -1 is the room), so it never reads as a refused turn
    if (recent.length >= CHAT_BURST) return [{ to: token, msg: { t: 'chat', line: { seat: -1, name: '', text: 'Slow down: a few lines at a time.', at: now } } }];
    recent.push(now);
    this.said.set(token, recent);
    const s = this.state;
    const line: ChatLine = { seat, name: s.seats[seat]!.name, text, at: now };
    s.chat = [...(s.chat || []), line].slice(-CHAT_KEEP);
    return s.seats.flatMap((o) => (o?.connected ? [{ to: o.token, msg: { t: 'chat', line } as ServerMsg }] : []));
  }

  /** The room's recent chat for someone arriving, if there is any. */
  private chatlog(token: string): Outbound[] {
    const lines = this.state.chat || [];
    return lines.length ? [{ to: token, msg: { t: 'chatlog', lines } }] : [];
  }

  private note(text: string): Outbound[] {
    return this.state.seats.flatMap((o) => (o?.connected ? [{ to: o.token, msg: { t: 'note', text } as ServerMsg }] : []));
  }

  /**
   * The match as it stands, for a seat: the setup, the map and the state at the start of the turn
   * in progress. The browser builds the battle, takes the state and picks up from `next`.
   */
  private sendStart(token: string, seat: number, rejoin: boolean): Outbound[] {
    const m = this.state.match!;
    if (this.state.phase === 'over' && m.outcome) {
      return [{ to: token, msg: { t: 'start', setup: this.setupFor(seat), you: seat, mapId: m.mapId, weather: m.weather, snapshot: this.snapshotFor(seat), rolls: [], next: null, seq: m.seq, rejoin: true } },
        { to: token, msg: { t: 'end', ...m.outcome, snapshot: this.snapshotFor(seat), seq: m.seq } }];
    }
    return [{ to: token, msg: { t: 'start', setup: this.setupFor(seat), you: seat, mapId: m.mapId, weather: m.weather, snapshot: this.snapshotFor(seat), rolls: [], next: this.turnInfo(), seq: m.seq, ...(rejoin ? { rejoin } : {}) } }];
  }

  private newToken(): string {
    let t = '';
    for (let i = 0; i < 24; i++) t += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(this.random() * 36)];
    return t;
  }

  /** For tests: the battle's units. */
  get battleUnits(): Unit[] {
    return this.units;
  }

  get active(): Unit | null {
    return this.battle?.active ?? null;
  }
}

function cleanName(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) : '';
  return s || 'Player';
}

