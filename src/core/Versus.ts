/**
 * Hot-seat versus (0.62.0, ADR 0067): two to four players on one device, each with a preset
 * team, or seats played by the AI. This module has the rules a match needs on top of the battle
 * engine: who sits where, where each player's units start, and who has won. Nothing here draws.
 *
 * A unit's `team` still says who controls it ('player' is a person, 'enemy' the AI), and its
 * `alliance` says which side it fights for (core/Sides.ts). `seat` says whose it is, for its
 * colour, its supplies and whose turn to hand the device to.
 */
import type { Ability, FacingDirection, TileData, Unit } from './types';
import { WEATHER_KINDS, WeatherKind } from './Weather';
import type { MapData } from '../data/maps';
import type { BattleRules } from './Rules';
import { JobSystem } from './JobSystem';
import { allianceOf } from './Sides';
import { JOBS } from '../data/jobs';
import { PRESET_TEAMS, VERSUS_MAP_IDS } from '../data/versus';
import { SIGNATURES } from '../data/signatures';
import { memberToUnit, normalizeTeam, TeamSource, TeamSpec, validateTeam } from './Teams';

export type VersusVictory = 'last' | 'leader';
export type SeatControl = 'human' | 'ai';

export interface VersusSeat {
  name: string;
  control: SeatControl;
  /** A preset team's id (data/versus.ts); ignored when the seat brings its own team. */
  teamId: string;
  /** A team the seat brings (0.64.0): one built in the Team Builder, or a campaign squad. */
  custom?: { source: TeamSource; spec: TeamSpec; ref?: string };
  /** Which side the seat fights on: seats with the same number are allies. */
  side: number;
}

export type DupeRule = 'any' | 'two' | 'unique';
export type WeatherRule = 'none' | WeatherKind | 'random';

/**
 * A match's rules beyond who sits where (0.63.0, ADR 0068): one object, so a new setting is one
 * field plus the code that honours it. Saved with the setup, shared as a rule code (`#r=`).
 */
export interface MatchRules {
  /** Supplies per player, shared by its units: a third of them Phoenix Feathers (none without raising). */
  supplies: number;
  /** Raising the fallen: revive spells, Rebirth and Phoenix Feathers. */
  raise: boolean;
  /** Grand summons (abilities that charge a turn). */
  summons: boolean;
  /** Master signatures (from mastered jobs: built and campaign teams). */
  signatures: boolean;
  weather: WeatherRule;
  /** Rounds before the match is called: 0 for none. Then the side with the most of its HP left wins. */
  roundCap: number;
  /** Normal: every unit starts at CT 0. Random: 0 to 60, so speed alone doesn't decide who goes first. */
  startCt: 'normal' | 'random';
  /** Jobs no team may field. */
  bannedJobs: string[];
  /** How many of one job a team may field. */
  dupes: DupeRule;
  /** Where teams may come from (0.64.0): the presets, the Team Builder, campaign saves. */
  sources: { preset: boolean; built: boolean; campaign: boolean };
  /** JP each built unit may put into jobs (0.64.0). */
  jp: number;
  /** Gil each built team may spend on gear (0.64.0). */
  gil: number;
  /** Campaign squads play at the match's level (0.64.0); off, at their own. */
  levelSync: boolean;
  /** Seconds a person has for each turn (0.65.0): 0 for no clock. */
  turnTimer: number;
  /** A chess clock (0.65.0): seconds per player that top up a slow turn, 0 for none. */
  timeBank: number;
  /** When the time is gone: AUTO plays the turn, or the unit waits where it stands. */
  onTimeout: 'auto' | 'wait';
  /** Online (0.65.0): seconds a dropped player has to come back before `afterGrace`. */
  grace: number;
  /** Online: a player gone past the grace is played by the AI, or forfeits. */
  afterGrace: 'ai' | 'forfeit';
  /** Online: nobody sees the other teams until the match starts. */
  blindPick: boolean;
}

export const DEFAULT_RULES: Readonly<MatchRules> = Object.freeze({
  supplies: 3, raise: true, summons: true, signatures: true, weather: 'none', roundCap: 0, startCt: 'normal', bannedJobs: [], dupes: 'any',
  sources: Object.freeze({ preset: true, built: true, campaign: true }), jp: 1500, gil: 3000, levelSync: true,
  turnTimer: 0, timeBank: 0, onTimeout: 'auto', grace: 120, afterGrace: 'ai', blindPick: false
}) as Readonly<MatchRules>;

export const TURN_TIMERS = [0, 15, 30, 45, 60, 90, 120, 180, 300];
export const TIME_BANKS = [0, 60, 120, 180, 300, 600, 900];
export const GRACES = [0, 30, 60, 120, 300, 600];
/** "1:30", "45 s", "10 min" */
export const clockText = (sec: number) => (sec >= 60 ? (sec % 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : `${sec / 60} min`) : `${sec} s`);

export const MAX_JP = 10000;
export const JP_STEP = 250;
export const MAX_GIL = 50000;
export const GIL_STEP = 500;

/** Fresh default rules, safe to change. */
export const defaultRules = (): MatchRules => ({ ...DEFAULT_RULES, bannedJobs: [], sources: { ...DEFAULT_RULES.sources } });

export const MAX_SUPPLIES = 10;
export const ROUND_CAPS = [0, 10, 15, 20, 25, 30, 40, 50];
export const WEATHER_RULES: WeatherRule[] = ['none', ...WEATHER_KINDS, 'random'];

export interface VersusSetup {
  seats: VersusSeat[];
  /** A map id, or 'random'. */
  mapId: string;
  /** Units per player, taken from the top of the team. */
  units: number;
  level: number;
  victory: VersusVictory;
  rules: MatchRules;
}

/** Rules read from storage or a code: unknown fields dropped, bad values back to the default. */
export function normalizeRules(raw: unknown): MatchRules {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const bool = (k: keyof MatchRules) => (typeof r[k] === 'boolean' ? r[k] as boolean : DEFAULT_RULES[k] as boolean);
  const int = (k: keyof MatchRules, min: number, max: number) => {
    const n = Number(r[k]);
    return Number.isInteger(n) && n >= min && n <= max ? n : DEFAULT_RULES[k] as number;
  };
  return {
    supplies: int('supplies', 0, MAX_SUPPLIES),
    raise: bool('raise'),
    summons: bool('summons'),
    signatures: bool('signatures'),
    weather: WEATHER_RULES.includes(r.weather as WeatherRule) ? r.weather as WeatherRule : DEFAULT_RULES.weather,
    roundCap: ROUND_CAPS.includes(Number(r.roundCap)) ? Number(r.roundCap) : DEFAULT_RULES.roundCap,
    startCt: r.startCt === 'random' ? 'random' : 'normal',
    bannedJobs: Array.isArray(r.bannedJobs) ? [...new Set(r.bannedJobs.filter((j): j is string => typeof j === 'string' && !!JOBS[j] && !JOBS[j].monster))].sort() : [],
    dupes: r.dupes === 'two' || r.dupes === 'unique' ? r.dupes : 'any',
    sources: (() => {
      const src = (r.sources && typeof r.sources === 'object' ? r.sources : {}) as Record<string, unknown>;
      const pick = (k: 'preset' | 'built' | 'campaign') => (typeof src[k] === 'boolean' ? src[k] as boolean : DEFAULT_RULES.sources[k]);
      const out = { preset: pick('preset'), built: pick('built'), campaign: pick('campaign') };
      return out.preset || out.built || out.campaign ? out : { ...DEFAULT_RULES.sources };
    })(),
    jp: int('jp', 0, MAX_JP),
    gil: int('gil', 0, MAX_GIL),
    levelSync: bool('levelSync'),
    turnTimer: TURN_TIMERS.includes(Number(r.turnTimer)) ? Number(r.turnTimer) : DEFAULT_RULES.turnTimer,
    timeBank: TIME_BANKS.includes(Number(r.timeBank)) ? Number(r.timeBank) : DEFAULT_RULES.timeBank,
    onTimeout: r.onTimeout === 'wait' ? 'wait' : 'auto',
    grace: GRACES.includes(Number(r.grace)) ? Number(r.grace) : DEFAULT_RULES.grace,
    afterGrace: r.afterGrace === 'forfeit' ? 'forfeit' : 'ai',
    blindPick: bool('blindPick')
  };
}

/** A team's job line-up against the rules: why it can't play, or null. */
export function teamRuleProblem(jobs: string[], rules: MatchRules): string | null {
  const banned = jobs.find((j) => rules.bannedJobs.includes(j));
  if (banned) {
    const name = JOBS[banned]?.name || banned;
    return `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}, which is banned`;
  }
  const cap = rules.dupes === 'unique' ? 1 : rules.dupes === 'two' ? 2 : Infinity;
  const counts = new Map<string, number>();
  for (const j of jobs) counts.set(j, (counts.get(j) || 0) + 1);
  const over = [...counts].find(([, n]) => n > cap);
  if (over) return `more than ${cap === 1 ? 'one' : 'two'} ${JOBS[over[0]]?.name || over[0]}${cap === 1 ? '' : 's'}`;
  return null;
}

/** What each player starts with: a third Phoenix Feathers (none without raising), the rest Potions. */
export function suppliesFor(rules: MatchRules): Record<string, number> {
  const feathers = rules.raise ? Math.floor(rules.supplies / 3) : 0;
  const out: Record<string, number> = {};
  if (rules.supplies - feathers > 0) out.potion = rules.supplies - feathers;
  if (feathers > 0) out.phoenix_feather = feathers;
  return out;
}

/** The match's weather: none, the one picked, or one rolled with the match's dice. */
export function pickWeather(rule: WeatherRule, rng: () => number): WeatherKind | undefined {
  if (rule === 'none') return undefined;
  if (rule === 'random') return WEATHER_KINDS[Math.floor(rng() * WEATHER_KINDS.length)];
  return rule;
}

/** True when the rules take this ability away for the match. */
export function ruledOut(a: Ability, rules: MatchRules): boolean {
  return (!rules.raise && !!(a.revive || a.rebirth)) || (!rules.summons && !!a.charge);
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
  for (const seat of s.seats) {
    if (seat.custom) {
      const { source, spec } = seat.custom;
      if (!s.rules.sources[source]) return `${seat.name}: ${source === 'built' ? 'built teams' : 'campaign squads'} aren't allowed in this match.`;
      const issues = validateTeam(spec, s.rules, source);
      if (issues.length) return `${seat.name}'s team (${spec.name || 'unnamed'}): ${issues[0]}`;
      const problem = teamRuleProblem(spec.members.slice(0, s.units).map((m) => m.jobId), s.rules);
      if (problem) return `${seat.name}'s team (${spec.name}) has ${problem}.`;
      continue;
    }
    const team = PRESET_TEAMS.find((t) => t.id === seat.teamId);
    if (!team) return `Unknown team "${seat.teamId}".`;
    if (!s.rules.sources.preset) return `${seat.name}: preset teams aren't allowed in this match.`;
    const problem = teamRuleProblem(team.members.slice(0, s.units).map((m) => m.jobId), s.rules);
    if (problem) return `${seat.name}'s team (${team.name}) has ${problem}.`;
  }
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
export function buildVersusUnits(setup: VersusSetup, map: MapData, rng: () => number = () => 0): { units: Unit[]; pouches: Record<string, number>[] } {
  const zones = versusZones(map, setup.seats.length, setup.units);
  const units: Unit[] = [];
  const pouches = setup.seats.map(() => suppliesFor(setup.rules));
  setup.seats.forEach((seat, si) => {
    const control = seat.control === 'human' ? 'player' : 'enemy';
    if (seat.custom) {
      // A built team or a campaign squad (0.64.0): as it was made, at the match level unless it
      // keeps its own; no veteran extras, it has what it learned
      const { source, spec } = seat.custom;
      spec.members.slice(0, setup.units).forEach((m, i) => {
        const spot = zones[si][i];
        if (!spot) return;
        const level = source === 'campaign' && !setup.rules.levelSync ? m.level || setup.level : setup.level;
        const u = memberToUnit(m, `s${si + 1}u${i + 1}`, control, level, spot.x, spot.z);
        u.facing = faceMiddle(map, spot.x, spot.z);
        u.alliance = sideKey(seat.side);
        u.seat = si;
        if (i === 0 && setup.victory === 'leader') u.leader = true;
        applyRules(u, setup.rules, rng);
        JobSystem.recalculateDerivedStats(u);
        u.currentHp = u.maxHp;
        u.currentMp = u.maxMp;
        JobSystem.applyGearStatuses(u);
        units.push(u);
      });
      return;
    }
    const team = PRESET_TEAMS.find((t) => t.id === seat.teamId)!;
    team.members.slice(0, setup.units).forEach((m, i) => {
      const spot = zones[si][i];
      if (!spot) return; // a map too crowded for everyone: the seat fields fewer
      const u = JobSystem.createUnit(`s${si + 1}u${i + 1}`, m.name, control, m.jobId, spot.x, spot.z, faceMiddle(map, spot.x, spot.z), setup.level);
      u.alliance = sideKey(seat.side);
      u.seat = si;
      if (i === 0 && setup.victory === 'leader') u.leader = true;
      for (const a of JOBS[m.jobId].abilities) if (a.type === 'action' && !(a.charge && setup.level < 6)) u.unlockedAbilities[a.id] = true;
      JobSystem.equipVeteranPassives(u);
      applyRules(u, setup.rules, rng);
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
 * What the rules take from a unit for the match (0.63.0): raising, grand summons, its signatures.
 * With a random start its CT is rolled, so speed alone doesn't decide who moves first.
 */
export function applyRules(u: Unit, rules: MatchRules, rng: () => number): void {
  for (const job of Object.values(JOBS)) for (const a of job.abilities) if (u.unlockedAbilities[a.id] && ruledOut(a, rules)) delete u.unlockedAbilities[a.id];
  if (!rules.signatures) u.usedSignatures = Object.values(SIGNATURES).map((a) => a.id);
  if (rules.startCt === 'random') u.ct = Math.floor(rng() * 61);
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
export function versusOutcome(units: readonly Unit[], round = 0, roundCap = 0): VersusOutcome | null {
  const standing = new Set(units.filter((u) => !u.isDead && !u.tamed).map(allianceOf));
  let winner: string | null;
  if (standing.size > 1) {
    // Past the round cap (0.63.0): the side with the biggest share of its HP left wins; a tie is a draw
    if (!roundCap || round <= roundCap) return null;
    const share = [...standing].map((side) => {
      const own = units.filter((u) => u.seat !== undefined && sideOfSeat(units, u.seat) === side && !u.thrall);
      return { side, share: own.reduce((t, u) => t + (u.isDead ? 0 : u.currentHp), 0) / Math.max(1, own.reduce((t, u) => t + u.maxHp, 0)) };
    }).sort((a, b) => b.share - a.share);
    winner = share.length > 1 && share[0].share - share[1].share < 1e-9 ? null : share[0].side;
  } else {
    winner = standing.size ? [...standing][0] : null;
  }
  const all = [...new Set(units.map((u) => u.seat).filter((s): s is number => s !== undefined))];
  const seats = winner ? all.filter((s) => sideOfSeat(units, s) === winner).sort((a, b) => a - b) : [];
  return { winner, seats };
}

/** The alliance a seat's own units carry (a thrall's master changes its side, not its seat's). */
function sideOfSeat(units: readonly Unit[], seat: number): string | undefined {
  const u = units.find((x) => x.seat === seat);
  return u ? allianceOf(u.thrall ?? u) : undefined;
}

/**
 * A rule set (0.63.0): everything about a match except who plays it. Players save their own and
 * share them as a code (`#r=`); the presets in data/versus.ts are rule sets too.
 */
export interface RuleSet {
  seats: number;
  /** Side per seat. */
  sides: number[];
  units: number;
  level: number;
  victory: VersusVictory;
  mapId: string;
  rules: MatchRules;
}

export function ruleSetOf(s: VersusSetup): RuleSet {
  return { seats: s.seats.length, sides: s.seats.map((x) => x.side), units: s.units, level: s.level, victory: s.victory, mapId: s.mapId, rules: { ...s.rules, bannedJobs: [...s.rules.bannedJobs] } };
}

/** A setup played under a rule set: names, teams and who plays each seat stay; new seats join as the AI. */
export function withRuleSet(s: VersusSetup, rs: RuleSet, newSeat: (i: number) => VersusSeat): VersusSetup {
  return {
    seats: rs.sides.map((side, i) => ({ ...(s.seats[i] || newSeat(i)), side })),
    mapId: rs.mapId, units: rs.units, level: rs.level, victory: rs.victory, rules: normalizeRules(rs.rules)
  };
}

const clampInt = (v: unknown, min: number, max: number, dflt: number) => {
  const n = Number(v);
  return Number.isInteger(n) ? Math.max(min, Math.min(max, n)) : dflt;
};

/** A rule set read from a code or storage, or null when it can't be one. */
export function normalizeRuleSet(raw: unknown): RuleSet | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const seats = clampInt(r.seats, MIN_SEATS, MAX_SEATS, 2);
  const sides = Array.isArray(r.sides) ? r.sides.slice(0, seats).map((x) => clampInt(x, 0, MAX_SEATS - 1, 0)) : [];
  while (sides.length < seats) sides.push(sides.length);
  if (new Set(sides).size < 2) return null;
  return {
    seats, sides,
    units: clampInt(r.units, 1, MAX_UNITS, 4),
    level: clampInt(r.level, MIN_LEVEL, MAX_LEVEL, 8),
    victory: r.victory === 'leader' ? 'leader' : 'last',
    mapId: typeof r.mapId === 'string' && (r.mapId === 'random' || VERSUS_MAP_IDS.includes(r.mapId)) ? r.mapId : 'random',
    rules: normalizeRules(r.rules)
  };
}

/** A whole setup read from storage, or null. Setups saved before rules existed get the defaults. */
export function normalizeSetup(raw: unknown): VersusSetup | null {
  const setup = parseSetup(raw);
  return setup && !validateSetup(setup) ? setup : null;
}

/**
 * A setup's shape, cleaned, but not checked against its rules (0.66.0): an online lobby holds
 * setups that aren't playable yet (a team over budget, a seat still open).
 */
export function parseSetup(raw: unknown): VersusSetup | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.seats)) return null;
  const rs = normalizeRuleSet({ ...r, seats: r.seats.length, sides: r.seats.map((x) => (x as VersusSeat)?.side) });
  if (!rs) return null;
  const seats = (r.seats as Partial<VersusSeat>[]).slice(0, rs.seats).map((x, i): VersusSeat => {
    const spec = x?.custom ? normalizeTeam(x.custom.spec) : null;
    const source = x?.custom?.source === 'campaign' ? 'campaign' : 'built';
    const ref = typeof x?.custom?.ref === 'string' ? x.custom.ref : undefined;
    return {
      name: typeof x?.name === 'string' && x.name.trim() ? x.name.trim().slice(0, 16) : `Player ${i + 1}`,
      control: x?.control === 'ai' ? 'ai' : 'human',
      teamId: typeof x?.teamId === 'string' ? x.teamId : PRESET_TEAMS[0].id,
      side: rs.sides[i],
      ...(spec ? { custom: { source, spec, ...(ref ? { ref } : {}) } } : {})
    };
  });
  return { seats, mapId: rs.mapId, units: rs.units, level: rs.level, victory: rs.victory, rules: rs.rules };
}
