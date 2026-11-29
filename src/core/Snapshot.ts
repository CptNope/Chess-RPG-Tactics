/**
 * A battle's state as plain data (0.65.0, ADR 0070): every unit's changing fields, the ground and
 * the round. Online (V3), the room sends one after every turn; a browser that drew the turn a
 * little differently (a trap it couldn't see, a roll it missed) takes the room's state and goes on.
 *
 * `viewer` filters what one side may not see: the other sides' hidden traps.
 */
import type { TileData, Unit } from './types';
import { allianceOf } from './Sides';
import { JobSystem } from './JobSystem';
import { ITEMS } from '../data/items';

/** Unit fields that change in battle. Everything else (name, job, stats) comes from the setup. */
const UNIT_KEYS = [
  'x', 'z', 'facing', 'currentHp', 'currentMp', 'ct', 'isDead', 'statuses', 'hasMoved', 'hasActed', 'team', 'alliance',
  'isEnraged', 'performing', 'calling', 'totems', 'traps', 'thrall', 'spent', 'usedSignatures', 'usedDragonheart',
  'usedIronWill', 'tamed', 'fled', 'pouch'
] as const;
const TILE_KEYS = ['height', 'walkable', 'hazard', 'temp', 'works', 'trap'] as const;

export interface UnitState {
  id: string;
  /** Gear by slot, as ids: Steal takes pieces off. */
  gear: Record<string, string | null>;
  [k: string]: unknown;
}

export interface BattleSnapshot {
  units: UnitState[];
  /** Tiles whose ground can change, by "x,z". */
  tiles: Record<string, Record<string, unknown>>;
  round: number;
  /** Units that have had a turn this round (the round ends when everyone standing has). */
  acted?: string[];
  /** Each seat's supplies, in versus. */
  pouches?: Record<string, number>[];
}

const clone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

/** Takes the state; with `viewer`, hides the traps of every side but the viewer's. */
export function takeSnapshot(units: readonly Unit[], tiles: readonly TileData[], round: number, pouches?: Record<string, number>[], viewer?: string, acted?: Iterable<string>): BattleSnapshot {
  return {
    units: units.map((u) => {
      const s: UnitState = { id: u.id, gear: Object.fromEntries(Object.entries(u.equipment).map(([k, it]) => [k, it?.id ?? null])) };
      for (const k of UNIT_KEYS) {
        const v = (u as unknown as Record<string, unknown>)[k];
        if (v !== undefined) s[k] = clone(v);
      }
      if (viewer !== undefined && allianceOf(u) !== viewer) delete s.traps;
      return s;
    }),
    tiles: Object.fromEntries(tiles.map((t) => [`${t.x},${t.z}`, Object.fromEntries(TILE_KEYS.flatMap((k) => (t[k] !== undefined ? [[k, clone(t[k])]] : [])))])),
    round,
    ...(acted ? { acted: [...acted].sort() } : {}),
    ...(pouches ? { pouches: clone(pouches) } : {})
  };
}

/** Puts a snapshot's state onto the battle's own units and tiles (unknown units are ignored). */
export function applySnapshot(units: Unit[], tiles: TileData[], snap: BattleSnapshot, pouches?: Record<string, number>[]): void {
  const byId = new Map(units.map((u) => [u.id, u]));
  for (const s of snap.units) {
    const u = byId.get(s.id);
    if (!u) continue;
    const rec = u as unknown as Record<string, unknown>;
    for (const k of UNIT_KEYS) {
      if (k in s) rec[k] = clone(s[k]);
      else delete rec[k];
    }
    for (const [slot, id] of Object.entries(s.gear || {})) (u.equipment as unknown as Record<string, unknown>)[slot] = id ? ITEMS[id] ?? null : null;
    // Max HP and MP follow statuses and gear; keep what the snapshot says the unit has
    const hp = u.currentHp, mp = u.currentMp;
    JobSystem.recalculateDerivedStats(u);
    u.currentHp = hp;
    u.currentMp = mp;
  }
  for (const t of tiles) {
    const s = snap.tiles[`${t.x},${t.z}`];
    if (!s) continue;
    const rec = t as unknown as Record<string, unknown>;
    for (const k of TILE_KEYS) {
      if (k in s) rec[k] = clone(s[k]);
      else if (k !== 'height' && k !== 'walkable') delete rec[k];
    }
  }
  if (pouches && snap.pouches) snap.pouches.forEach((p, i) => { pouches[i] = clone(p); });
}

/** A short fingerprint of a snapshot, to tell whether two browsers agree. */
export function stateHash(snap: BattleSnapshot): string {
  const text = JSON.stringify(snap);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
