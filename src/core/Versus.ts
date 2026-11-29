/**
 * Hot-seat versus (0.62.0, ADR 0067): two to four players on one device, each with a preset
 * team, or seats played by the AI. This module has the rules a match needs on top of the battle
 * engine: who sits where, where each player's units start, and who has won. Nothing here draws.
 *
 * A unit's `team` still says who controls it ('player' is a person, 'enemy' the AI), and its
 * `alliance` says which side it fights for (core/Sides.ts). `seat` says whose it is, for its
 * colour, its supplies and whose turn to hand the device to.
 */
import type { FacingDirection, TileData, Unit } from './types';
import type { MapData } from '../data/maps';
import type { BattleRules } from './Rules';
import { JobSystem } from './JobSystem';
import { allianceOf } from './Sides';
import { JOBS } from '../data/jobs';
import { PRESET_TEAMS, VERSUS_MAP_IDS, VERSUS_SUPPLIES } from '../data/versus';

export type VersusVictory = 'last' | 'leader';
export type SeatControl = 'human' | 'ai';

export interface VersusSeat {
  name: string;
  control: SeatControl;
  /** A preset team's id (data/versus.ts). */
  teamId: string;
  /** Which side the seat fights on: seats with the same number are allies. */
  side: number;
}

export interface VersusSetup {
  seats: VersusSeat[];
  /** A map id, or 'random'. */
  mapId: string;
  /** Units per player, taken from the top of the team. */
  units: number;
  level: number;
  victory: VersusVictory;
}

/** Versus never changes a save: nobody earns JP or EXP. */
export const VERSUS_RULES: BattleRules = Object.freeze({ progressionTeams: Object.freeze([] as string[]) });

export const MIN_SEATS = 2;
export const MAX_SEATS = 4;
export const MAX_UNITS = 5;
export const MIN_LEVEL = 1;
export const MAX_LEVEL = 20;

/** Ring, banner and HP-bar colour per seat: blue, red, green, gold. */
export const SEAT_COLORS = [0x3b82f6, 0xef4444, 0x22c55e, 0xeab308];
export const SEAT_CSS = ['#3b82f6', '#ef4444', '#22c55e', '#eab308'];

/** The alliance a seat's units carry. */
export const sideKey = (side: number) => `side${side}`;

/** Why a setup can't be played, or null when it can. */
export function validateSetup(s: VersusSetup): string | null {
  if (s.seats.length < MIN_SEATS || s.seats.length > MAX_SEATS) return `A match needs ${MIN_SEATS} to ${MAX_SEATS} players.`;
  if (new Set(s.seats.map((x) => x.side)).size < 2) return 'Everyone is on the same side.';
  if (!s.seats.some((x) => x.control === 'human')) return 'At least one seat needs a person.';
  for (const seat of s.seats) if (!PRESET_TEAMS.some((t) => t.id === seat.teamId)) return `Unknown team "${seat.teamId}".`;
  if (s.mapId !== 'random' && !VERSUS_MAP_IDS.includes(s.mapId)) return `Unknown map "${s.mapId}".`;
  if (!Number.isInteger(s.units) || s.units < 1 || s.units > MAX_UNITS) return `Units per player: 1 to ${MAX_UNITS}.`;
  if (!Number.isInteger(s.level) || s.level < MIN_LEVEL || s.level > MAX_LEVEL) return `Level: ${MIN_LEVEL} to ${MAX_LEVEL}.`;
  return null;
}

/** The map a match is played on: its own, or one picked with the match's dice. */
export function pickMap(mapId: string, rng: () => number): string {
  return mapId === 'random' ? VERSUS_MAP_IDS[Math.floor(rng() * VERSUS_MAP_IDS.length)] : mapId;
}

/**
 * Where each seat's zone sits, as a point on the map. Two players face each other across the
 * long middle, three take the south edge and the two northern corners, four take the corners.
 * Seats 1 and 4 share the south for a 2v2 against seats 2 and 3 in the north.
 */
function anchors(w: number, d: number, seats: number): { x: number; z: number }[] {
  const cx = Math.floor(w / 2), s = d - 2, n = 1, west = 1, east = w - 2;
  if (seats === 2) return [{ x: cx, z: s }, { x: cx, z: n }];
  if (seats === 3) return [{ x: cx, z: s }, { x: west, z: n }, { x: east, z: n }];
  return [{ x: west, z: s }, { x: east, z: n }, { x: west, z: n }, { x: east, z: s }];
}

/**
 * Each seat's starting tiles: the `per` nearest walkable tiles to its anchor, skipping hazards,
 * a hold zone and tiles another seat took. Closest first, so the leader stands in front.
 */
export function versusZones(map: MapData, seats: number, per: number): { x: number; z: number }[][] {
  const taken = new Set<string>();
  const free = map.tiles.filter((t) => t.walkable && !t.hazard && !t.zone && !t.works);
  const byDistance = (tiles: TileData[], a: { x: number; z: number }) =>
    tiles.sort((p, q) => (Math.abs(p.x - a.x) + Math.abs(p.z - a.z)) - (Math.abs(q.x - a.x) + Math.abs(q.z - a.z)) || p.z - q.z || p.x - q.x);
  return anchors(map.width, map.depth, seats).map((corner) => {
    const open = free.filter((t) => !taken.has(`${t.x},${t.z}`));
    // Gather round the free tile nearest the corner, so a corner of water or embers doesn't
    // scatter the team along the edge
    const a = byDistance(open, corner)[0] ?? corner;
    const near = byDistance(open, a).slice(0, per);
    for (const t of near) taken.add(`${t.x},${t.z}`);
    return near.map((t) => ({ x: t.x, z: t.z }));
  });
}

/** Which way a unit at (x, z) faces to look at the middle of the map. */
export function faceMiddle(map: MapData, x: number, z: number): FacingDirection {
  const dx = (map.width - 1) / 2 - x, dz = (map.depth - 1) / 2 - z;
  if (Math.abs(dz) >= Math.abs(dx)) return dz < 0 ? 'N' : 'S';
  return dx > 0 ? 'E' : 'W';
}

/**
 * Builds every seat's units on their zones. Each unit knows every action of its job (grand
 * summons from level 6) and from level 4 has its job's veteran reaction and support, as enemies
 * of that level do in the campaign. Each seat shares one pouch of supplies.
 */
export function buildVersusUnits(setup: VersusSetup, map: MapData): { units: Unit[]; pouches: Record<string, number>[] } {
  const zones = versusZones(map, setup.seats.length, setup.units);
  const units: Unit[] = [];
  const pouches = setup.seats.map(() => ({ ...VERSUS_SUPPLIES }));
  setup.seats.forEach((seat, si) => {
    const team = PRESET_TEAMS.find((t) => t.id === seat.teamId)!;
    team.members.slice(0, setup.units).forEach((m, i) => {
      const spot = zones[si][i];
      if (!spot) return; // a map too crowded for everyone: the seat fields fewer
      const u = JobSystem.createUnit(`s${si + 1}u${i + 1}`, m.name, seat.control === 'human' ? 'player' : 'enemy', m.jobId, spot.x, spot.z, faceMiddle(map, spot.x, spot.z), setup.level);
      u.alliance = sideKey(seat.side);
      u.seat = si;
      if (i === 0 && setup.victory === 'leader') u.leader = true;
      for (const a of JOBS[m.jobId].abilities) if (a.type === 'action' && !(a.charge && setup.level < 6)) u.unlockedAbilities[a.id] = true;
      JobSystem.equipVeteranPassives(u);
      JobSystem.recalculateDerivedStats(u);
      u.currentHp = u.maxHp;
      u.currentMp = u.maxMp;
      JobSystem.applyGearStatuses(u);
      units.push(u);
    });
  });
  return { units, pouches };
}

/**
 * Under the Leader victory, a seat whose leader has fallen is out: the rest of its units leave
 * the field. Returns the seats knocked out by this call.
 */
export function retireLeaderless(units: Unit[], victory: VersusVictory): number[] {
  if (victory !== 'leader') return [];
  const out: number[] = [];
  const seats = new Set(units.map((u) => u.seat).filter((s): s is number => s !== undefined));
  for (const s of seats) {
    const mine = units.filter((u) => u.seat === s);
    const leader = mine.find((u) => u.leader);
    if (!leader?.isDead || mine.every((u) => u.fled)) continue;
    for (const u of mine) {
      u.isDead = true;
      u.fled = true;
      u.statuses = [];
      u.performing = undefined;
      u.calling = undefined;
    }
    out.push(s);
  }
  return out;
}

export interface VersusOutcome {
  /** The winning side's alliance, or null when nobody is left. */
  winner: string | null;
  /** The seats on the winning side. */
  seats: number[];
}

/** Who has won a match: the last side with anyone standing. Null while it goes on. */
export function versusOutcome(units: readonly Unit[]): VersusOutcome | null {
  const standing = new Set(units.filter((u) => !u.isDead && !u.tamed).map(allianceOf));
  if (standing.size > 1) return null;
  const winner = standing.size ? [...standing][0] : null;
  const all = [...new Set(units.map((u) => u.seat).filter((s): s is number => s !== undefined))];
  const seats = winner ? all.filter((s) => sideOfSeat(units, s) === winner).sort((a, b) => a - b) : [];
  return { winner, seats };
}

/** The alliance a seat's own units carry (a thrall's master changes its side, not its seat's). */
function sideOfSeat(units: readonly Unit[], seat: number): string | undefined {
  const u = units.find((x) => x.seat === seat);
  return u ? allianceOf(u.thrall ?? u) : undefined;
}
