/**
 * Online versus (0.66.0, ADR 0071): the messages between a browser and a room, shared by the game
 * and the server so both sides agree on every field.
 *
 * Browsers send intents; the room checks them with the same rules code, rolls with its own secret
 * dice and sends every player what happened: the rolls it used, so each browser draws the turn
 * with the game's own code, and the state afterwards, so a browser that drew it a little
 * differently (a trap it couldn't see) is put back in step. See ADR 0070.
 */
import type { Ability, FacingDirection, Unit } from './types';
import type { BattleSnapshot } from './Snapshot';
import type { TeamSource, TeamSpec } from './Teams';
import type { VersusSetup } from './Versus';
import { JobSystem } from './JobSystem';
import { CONSUMABLES, consumableAbility } from '../data/consumables';

/** Bumped when a message changes shape; the game's version must match the room's too. 2: chat (0.67.0). */
export const PROTOCOL = 2;

/** A line of room chat (0.67.0): who said it (their seat and name then; seat -1 is the room itself) and when (epoch ms). */
export interface ChatLine {
  seat: number;
  name: string;
  text: string;
  at: number;
}

/** The longest chat line, and how many lines a room keeps for people who join or come back. */
export const CHAT_MAX = 200;
export const CHAT_KEEP = 50;
/** Each player may send this many lines in any window of this length (ms). */
export const CHAT_BURST = 5;
export const CHAT_WINDOW = 10_000;

/** A chat line from a browser, cleaned up: plain text on one line, or '' when there's nothing to send. */
export function cleanChat(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX).trim();
}

/** A turn sent over the wire: the ability by id (an item's id for supplies). */
export interface WireIntent {
  moveTo: { x: number; z: number };
  ability: string | null;
  target: { x: number; z: number } | null;
  facing: FacingDirection;
}

export interface SeatInfo {
  /** The player's name, or the AI's. */
  name: string;
  /** A person sits here (connected or not); null for an open seat or the AI. */
  occupied: boolean;
  connected: boolean;
  ready: boolean;
  host: boolean;
}

// --- browser → room --------------------------------------------------------

export type ClientMsg =
  | { t: 'hello'; name: string; token?: string; version: string; protocol: number }
  /** Host only: everything about the match. Other players' names and teams are kept. */
  | { t: 'settings'; setup: VersusSetup }
  /** Your own seat's name and team (a preset id, or a team you bring). */
  | { t: 'team'; name?: string; teamId?: string; custom?: { source: TeamSource; spec: TeamSpec } | null }
  | { t: 'ready'; ready: boolean }
  /** Host only. */
  | { t: 'start' }
  | { t: 'intent'; seq: number; intent: WireIntent }
  /** Let the AI play this turn (the AUTO button). */
  | { t: 'auto'; seq: number }
  | { t: 'forfeit' }
  /** Host only, after a match: back to the lobby with the same settings. */
  | { t: 'rematch' }
  /** Host only: open a seat that someone holds, or turn an open seat over to the AI and back. */
  | { t: 'seat'; seat: number; action: 'kick' | 'ai' | 'open' }
  /** A line of chat to everyone in the room (0.67.0). */
  | { t: 'chat'; text: string }
  | { t: 'ping' };

// --- room → browser --------------------------------------------------------

export interface TurnInfo {
  unitId: string;
  seat: number;
  /** When the turn's own time runs out and when the bank does too (epoch ms), if timed. */
  turnEnds?: number;
  bankEnds?: number;
  /** The room's clock when it sent this, so a browser can correct for its own (epoch ms). */
  at: number;
}

export type ServerMsg =
  | { t: 'welcome'; token: string; code: string; seat: number | null }
  | { t: 'lobby'; code: string; you: number | null; host: boolean; setup: VersusSetup; seats: SeatInfo[]; problem: string | null; hidden: boolean[] }
  /** The match begins (or a rejoin): build it from the setup, then take the snapshot. */
  | { t: 'start'; setup: VersusSetup; you: number | null; mapId: string; weather?: string; snapshot: BattleSnapshot; rolls: number[]; next: TurnInfo | null; seq: number; rejoin?: boolean }
  /** A turn was played. `rolls` covers the turn and the start of the next one. */
  | { t: 'played'; seq: number; seat: number; unitId: string; intent: WireIntent; how: 'person' | 'auto' | 'ai' | 'timeout'; rolls: number[]; snapshot: BattleSnapshot; next: TurnInfo | null; note?: string }
  | { t: 'end'; winner: string | null; seats: number[]; reason: string; snapshot: BattleSnapshot; seq: number }
  | { t: 'presence'; seats: SeatInfo[] }
  | { t: 'note'; text: string }
  /** Someone said something (0.67.0). */
  | { t: 'chat'; line: ChatLine }
  /** The room's recent chat, sent to someone who joins or comes back. */
  | { t: 'chatlog'; lines: ChatLine[] }
  | { t: 'error'; message: string; fatal?: boolean }
  | { t: 'pong' };

/** An intent as the wire carries it. */
export function toWire(i: { moveTo: { x: number; z: number }; ability: Ability | null; target: { x: number; z: number } | null; facing: FacingDirection }): WireIntent {
  return { moveTo: { x: i.moveTo.x, z: i.moveTo.z }, ability: i.ability?.item || i.ability?.id || null, target: i.target ? { x: i.target.x, z: i.target.z } : null, facing: i.facing };
}

/** The ability a wire intent names, as this unit would use it (MP costs and all), or null. */
export function resolveAbility(id: string | null, unit: Unit, pouch?: Record<string, number>): Ability | null {
  if (!id) return null;
  if (CONSUMABLES[id]) return (pouch?.[id] || 0) > 0 ? consumableAbility(CONSUMABLES[id]) : null;
  // Only what the unit can actually use now: learned, equipped skillsets, signatures not spent
  return JobSystem.getCombatActionAbilities(unit).find((a) => a.id === id) || null;
}

const FACINGS: FacingDirection[] = ['N', 'E', 'S', 'W'];

/** A wire intent from a browser, cleaned up, or null when it can't be one. */
export function parseIntent(raw: unknown): WireIntent | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const pt = (v: unknown) => {
    const p = v as { x?: unknown; z?: unknown } | null;
    return p && Number.isInteger(p.x) && Number.isInteger(p.z) ? { x: p.x as number, z: p.z as number } : null;
  };
  const moveTo = pt(r.moveTo);
  if (!moveTo || !FACINGS.includes(r.facing as FacingDirection)) return null;
  return { moveTo, ability: typeof r.ability === 'string' && r.ability.length < 60 ? r.ability : null, target: pt(r.target), facing: r.facing as FacingDirection };
}

/** Six letters, no look-alikes (no I, L, O, 0, 1). */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ';
export const isRoomCode = (c: string) => new RegExp(`^[${CODE_ALPHABET}]{6}$`).test(c);
export function newRoomCode(random: () => number): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  return s;
}
