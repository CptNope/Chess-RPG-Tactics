/**
 * The battle engine's turn loop (0.44.0): whose turn it is, what happens when a turn starts
 * (Poison and Regen, a grand summon landing, a song playing on), applying a turn's choices, the
 * round count, and who has won. No drawing and no waiting: the balance sim runs whole battles
 * with it, and every step is written to an event log, so a battle can be replayed from its seed
 * and the choices made in it.
 *
 * The game still drives its own turns in main.ts (with animation between the steps) but asks
 * this module who has won and when a round ends. Driving the game from these events is part 3
 * of the groundwork (docs/ONLINE_VERSUS.md).
 */
import type { Ability, BattleObjective, FacingDirection, Unit } from './types';
import type { BattleGrid } from './Grid';
import { TurnManager } from './TurnManager';
import { ActionContext, ActionEnd, ActionStep, runAction, walkInto } from './Action';
import { trapAt } from './Traps';
import { canBuildAt, canShape, tickWorks, WorkChange } from './Earthworks';
import { bodyAt, raisableAt, settleFallenThralls } from './Necromancy';
import { callDue } from './Summons';
import { sumPulses, TotemPulse } from './Totems';
import { GroundChange, HazardPulse, holdGoal, tickGround, zoneHolder, zoneKeys } from './Hazards';
import { encoreDue, endPerformance, isCentered } from './Performance';
import { allianceOf, isFoe } from './Sides';
import { seededRng } from './Rng';
import { BattleRules } from './Rules';
import { CombatEngine } from './CombatEngine';
import { retireLeaderless, versusOutcome, VersusVictory } from './Versus';
import { JobSystem } from './JobSystem';

// ---------------------------------------------------------------------------
// Who has won
// ---------------------------------------------------------------------------

export interface BattleOutcome {
  /** The side that won, or null if nobody is left. */
  winner: string | null;
  reason: 'rout' | 'boss' | 'survive' | 'hold' | 'wiped' | 'leader' | 'rounds';
}

/**
 * Who has won, or null while the battle goes on. `hero` is the side the objective is played for
 * (the squad, in the campaign). A tamed beast fights on, but can't win the battle on its own.
 */
export function battleOutcome(units: readonly Unit[], objective: BattleObjective | undefined, round: number, hero = 'player', held = 0): BattleOutcome | null {
  const standing = new Set(units.filter((u) => !u.isDead && !u.tamed).map(allianceOf));
  if (!standing.has(hero)) {
    const rest = [...standing];
    return { winner: rest.length === 1 ? rest[0] : null, reason: 'wiped' };
  }
  if (objective?.type === 'boss') {
    // The objective is the other side's boss: when every one of them is down, the rest flee
    const bosses = units.filter((u) => u.isBoss && isFoe(u, { team: hero as Unit['team'] }));
    if (bosses.length && bosses.every((b) => b.isDead)) return { winner: hero, reason: 'boss' };
  }
  if (objective?.type === 'survive' && round > (objective.rounds || 6)) return { winner: hero, reason: 'survive' };
  if (objective?.type === 'hold' && held >= holdGoal(objective)) return { winner: hero, reason: 'hold' };
  if (standing.size === 1) return { winner: hero, reason: 'rout' };
  return null;
}

// ---------------------------------------------------------------------------
// Rounds
// ---------------------------------------------------------------------------

export interface RoundState {
  round: number;
  /** Units that have had a turn this round. */
  acted: Set<string>;
  /** Rounds the hero's side has ended holding the zone, for a "hold" objective (0.48.0). */
  held?: number;
}

/**
 * At the end of a round, for a "hold" objective: counts the round when the hero's side alone
 * stands on the zone. Returns the side holding it (null when empty or contested).
 */
export function noteHold(state: RoundState, units: readonly Unit[], objective: BattleObjective | undefined, zone: ReadonlySet<string>, hero = 'player'): string | null {
  if (objective?.type !== 'hold') return null;
  const holder = zoneHolder(units, zone);
  if (holder === hero) state.held = (state.held || 0) + 1;
  return holder;
}

/**
 * A unit starts a fresh turn: a round ends once every unit still standing has had one. Returns
 * true when this turn begins a new round.
 */
export function noteTurn(state: RoundState, unit: Unit, units: readonly Unit[]): boolean {
  let fresh = false;
  if (units.filter((u) => !u.isDead).every((u) => state.acted.has(u.id))) {
    state.round++;
    state.acted.clear();
    fresh = true;
  }
  state.acted.add(unit.id);
  return fresh;
}

// ---------------------------------------------------------------------------
// The loop
// ---------------------------------------------------------------------------

/** What a unit does with its turn: where it ends up, what it uses on which tile, and which way it faces. */
export interface TurnIntent {
  moveTo: { x: number; z: number };
  ability: Ability | null;
  target: { x: number; z: number } | null;
  facing: FacingDirection;
}

/** A hit, as it went into the log. */
export interface HitRecord {
  target: string;
  hit: boolean;
  damage: number;
  crit: boolean;
  reaction?: string;
  down: boolean;
}

export type BattleEvent =
  | { t: 'turn'; unit: string; round: number }
  | { t: 'tick'; unit: string; poison?: number; regen?: number; totem?: { heal: number; damage: number; statuses: string[] }; hazard?: HazardPulse; slept?: boolean; down?: boolean }
  | { t: 'hold'; round: number; held: number; holder: string | null }
  /** The ground changed: a spell's embers, miasma or dousing, or its mark running out (0.50.0). */
  | { t: 'ground'; tiles: GroundChange[] }
  /** A Sapper reshaped tiles, or a barricade fell (0.54.0). */
  | { t: 'works'; tiles: WorkChange[] }
  /** A Necromancer's thrall crumbled: its time ran out, or it fell (0.52.0). */
  | { t: 'crumble'; unit: string }
  | { t: 'call' | 'encore' | 'act'; unit: string; ability: string; x: number; z: number; hits: HitRecord[] }
  | { t: 'move'; unit: string; x: number; z: number }
  /** A foe's trap stopped a walk (0.49.0): who set it, what it did, and the Ranger's Ambush shot. */
  | { t: 'trap'; unit: string; owner: string; kind: string; x: number; z: number; damage?: number; status?: string; ambush?: number; down?: boolean }
  | { t: 'face'; unit: string; facing: FacingDirection }
  /** A versus seat is out: its leader fell under the Leader victory (0.62.0). */
  | { t: 'retire'; seat: number }
  | { t: 'end'; outcome: BattleOutcome };

export interface BattleSetup {
  units: Unit[];
  grid: BattleGrid;
  seed: number;
  rules: BattleRules;
  objective?: BattleObjective;
  /** The side the objective is played for. */
  hero?: string;
  /** A versus match (0.62.0): no hero side; the last side standing wins, or the last with its leader. */
  versus?: VersusVictory;
  /** A versus match's round cap (0.63.0): past it, the side with the most HP left wins. */
  roundCap?: number;
  /** Where a caster's supplies come from. */
  pouchOf?: (caster: Unit) => Record<string, number> | undefined;
}

const record = (steps: ActionStep[]): HitRecord[] =>
  steps.flatMap((s): HitRecord[] => (s.kind === 'start' ? (s.pulses ?? []).map(({ unit, pulses }) => {
    // a totem's first pulse (0.47.0): healing counts as negative damage
    const t = sumPulses(pulses);
    return { target: unit.id, hit: true, damage: t.damage - t.heal, crit: false, down: unit.isDead };
  }) : s.kind === 'hit' ? [{
    target: s.target.id, hit: s.result.hit, damage: s.result.damageDealt, crit: s.result.isCrit,
    ...(s.result.reaction ? { reaction: s.result.reaction.type } : {}), down: s.killed
  }] : []));

const totemNote = (p?: TotemPulse[]) => (p?.length ? sumPulses(p) : undefined);

export class Battle {
  readonly units: Unit[];
  readonly grid: BattleGrid;
  readonly turns: TurnManager;
  readonly ctx: ActionContext;
  readonly events: BattleEvent[] = [];
  readonly rounds: RoundState = { round: 1, acted: new Set() };
  private readonly objective?: BattleObjective;
  /** The tiles a "hold" objective asks for (0.48.0). */
  readonly zone: Set<string>;
  private readonly hero: string;
  private readonly versus?: VersusVictory;
  private readonly roundCap: number;
  private over: BattleOutcome | null = null;

  constructor(setup: BattleSetup) {
    this.units = setup.units;
    this.grid = setup.grid;
    this.turns = new TurnManager(this.units, this.grid);
    this.zone = zoneKeys(this.grid.mapData.tiles);
    this.objective = setup.objective;
    this.hero = setup.hero || 'player';
    this.versus = setup.versus;
    this.roundCap = setup.roundCap || 0;
    this.ctx = {
      units: this.units, grid: this.grid, rng: seededRng(setup.seed), rules: setup.rules,
      pouchOf: setup.pouchOf || ((c) => c.pouch)
    };
  }

  get outcome(): BattleOutcome | null {
    return this.over;
  }

  get active(): Unit | null {
    return this.turns.activeUnit;
  }

  /** Checks for a winner, and logs the end once. */
  private settle(): BattleOutcome | null {
    if (this.over) return this.over;
    // A thrall felled by anything crumbles back to its own side (0.52.0)
    for (const u of settleFallenThralls(this.units)) this.events.push({ t: 'crumble', unit: u.id });
    const o = this.versus ? this.versusEnd() : battleOutcome(this.units, this.objective, this.rounds.round, this.hero, this.rounds.held);
    if (o) {
      this.over = o;
      this.events.push({ t: 'end', outcome: o });
    }
    return o;
  }

  /** A versus match's end (0.62.0): seats whose leader fell leave, then the last side standing wins. */
  private versusEnd(): BattleOutcome | null {
    const out = retireLeaderless(this.units, this.versus!);
    for (const seat of out) this.events.push({ t: 'retire', seat });
    const v = versusOutcome(this.units, this.rounds.round, this.roundCap);
    if (!v) return null;
    const called = this.roundCap > 0 && this.rounds.round > this.roundCap && new Set(this.units.filter((u) => !u.isDead).map(allianceOf)).size > 1;
    return { winner: v.winner, reason: called ? 'rounds' : this.versus === 'leader' ? 'leader' : 'rout' };
  }

  private act(kind: 'call' | 'encore' | 'act', unit: Unit, ability: Ability, x: number, z: number, opts = {}): ActionEnd {
    const { steps, end } = runAction(this.ctx, unit, ability, x, z, opts);
    this.events.push({ t: kind, unit: unit.id, ability: ability.id, x, z, hits: record(steps) });
    if (end.ground) this.events.push({ t: 'ground', tiles: end.ground });
    if (end.works) this.events.push({ t: 'works', tiles: end.works });
    return end;
  }

  /**
   * Moves the clock on to the next unit that gets to choose what to do, playing out everything
   * that happens before it does. Returns that unit, or null once the battle is over.
   */
  nextTurn(): Unit | null {
    for (let guard = 0; guard < 500; guard++) {
      if (this.settle()) return null;
      const r = this.turns.advanceToNextActiveTurn();
      for (const t of this.turns.skipped) this.events.push({ t: 'tick', unit: t.unit.id, poison: t.poison, regen: t.regen, totem: totemNote(t.totems), hazard: t.hazard, slept: t.slept, down: t.unit.isDead || undefined });
      this.turns.skipped = [];
      if (!r) { this.settle(); return null; }
      const u = r.activeUnit;
      if (r.poisonDamage || r.regenHeal || r.totems || r.hazard) this.events.push({ t: 'tick', unit: u.id, poison: r.poisonDamage, regen: r.regenHeal, totem: totemNote(r.totems), hazard: r.hazard, down: u.isDead || undefined });
      if (this.settle()) return null;
      if (noteTurn(this.rounds, u, this.units)) {
        // A round ended: the spells' marks on the ground count down (0.50.0)
        const ground = tickGround(this.grid.mapData.tiles);
        if (ground.length) this.events.push({ t: 'ground', tiles: ground });
        // ...and barricades (0.54.0)
        const works = tickWorks(this.grid.mapData.tiles);
        if (works.length) this.events.push({ t: 'works', tiles: works });
        // ...and it counts for a hold objective (0.48.0); then see if that won
        if (this.objective?.type === 'hold') {
          const holder = noteHold(this.rounds, this.units, this.objective, this.zone, this.hero);
          this.events.push({ t: 'hold', round: this.rounds.round - 1, held: this.rounds.held || 0, holder });
        }
        if (this.settle()) return null;
      }
      this.events.push({ t: 'turn', unit: u.id, round: this.rounds.round });
      // A grand summon called last turn lands, then a song or dance plays on (0.22.0, 0.24.0)
      const call = callDue(u);
      if (call && call !== 'broken') this.act('call', u, call.ability, call.x, call.z, { called: true });
      if (this.settle()) return null;
      if (!u.isDead) {
        const encore = encoreDue(u);
        if (encore) this.act('encore', u, encore, u.x, u.z, { encore: true });
        if (this.settle()) return null;
      }
      if (u.isDead) { this.turns.endTurn(u); continue; }
      return u;
    }
    return null;
  }

  /** Why an intent can't be played by the active unit, or null when it can. */
  check(intent: TurnIntent): string | null {
    const u = this.active;
    if (!u || this.over) return 'No turn is in progress.';
    const { moveTo, ability, target } = intent;
    const moving = moveTo.x !== u.x || moveTo.z !== u.z;
    if (moving && (u.hasMoved || !this.grid.getReachableTiles(u, this.units).some((t) => t.x === moveTo.x && t.z === moveTo.z))) return 'Out of reach.';
    if (ability) {
      if (u.hasActed) return 'Already acted.';
      if (ability.mpCost > u.currentMp) return 'Not enough MP.';
      if (!JobSystem.canAfford(u, ability)) return 'Not enough HP.';
      if (ability.item && !((this.ctx.pouchOf(u) || {})[ability.item] > 0)) return 'None left.';
      if (!target) return 'No target.';
      if (!ability.isSelfOnly && !isCentered(ability) &&
        !this.grid.canTarget(moveTo.x, moveTo.z, target.x, target.z, ability.range, ability.heightTolerance, CombatEngine.isSupportive(ability) || !!ability.totem || !!ability.trap || !!ability.thrall || !!ability.corpseBurst || !!ability.earthwork)) return 'Out of range.';
      // A single trap needs free ground: walkable, nobody on it, no trap there yet (0.49.0)
      // A Necromancer's work needs a body (0.52.0): one it can raise, or any for a burst
      // ...judged from where it will stand: stepping off a body uncovers it
      if (ability.thrall || ability.corpseBurst) {
        const [sx, sz] = [u.x, u.z];
        u.x = moveTo.x; u.z = moveTo.z;
        const ok = ability.thrall && !ability.aoe ? !!raisableAt(u, this.units, target.x, target.z) : !!bodyAt(this.units, target.x, target.z);
        u.x = sx; u.z = sz;
        if (!ok && (ability.corpseBurst || !ability.aoe)) return ability.thrall ? 'No body to raise there.' : 'No body there.';
      }
      // A pure pull or push (0.60.0) needs someone it can move: not the caster, not a boss
      if (ability.knockback && ability.power <= 0) {
        const t = this.units.find((o) => !o.isDead && o !== u && o.x === target.x && o.z === target.z);
        if (!t) return 'Nobody there to move.';
        if (t.isBoss) return 'A boss holds its ground.';
      }
      // A Sapper's single tile (0.54.0): a barricade needs free ground (not where the Sapper will
      // stand), earth needs walkable ground within the height limits. Undermine's blow lands even
      // where the ground can't sink any further (0.57.0: the mirror duels found it refused)
      if (ability.earthwork && !ability.aoe) {
        const tile = this.grid.getTile(target.x, target.z);
        if (ability.earthwork === 'barricade') {
          const [sx, sz] = [u.x, u.z];
          u.x = moveTo.x; u.z = moveTo.z;
          const ok = canBuildAt(tile, this.units);
          u.x = sx; u.z = sz;
          if (!ok) return 'No room for a barricade there.';
        } else if (ability.power <= 0 && !canShape(tile, ability.earthwork)) return ability.earthwork === 'raise' ? 'The ground can\'t go higher there.' : 'The ground can\'t go lower there.';
      }
      if (ability.trap && !ability.aoe && (!this.grid.getTile(target.x, target.z)?.walkable || trapAt(this.units, target.x, target.z) ||
        this.units.some((o) => !o.isDead && o !== u && o.x === target.x && o.z === target.z) || (target.x === moveTo.x && target.z === moveTo.z))) return 'No room for a trap there.';
    }
    return null;
  }

  /**
   * Plays the active unit's turn: move, act, face, end the turn. Returns the events it made, or
   * throws when the intent isn't legal (see `check`).
   */
  apply(intent: TurnIntent): BattleEvent[] {
    const problem = this.check(intent);
    if (problem) throw new Error(problem);
    const u = this.active!;
    const from = this.events.length;
    let trapped = false;
    if (intent.moveTo.x !== u.x || intent.moveTo.z !== u.z) {
      // A foe's trap on the way stops the walk there (0.49.0)
      const t = walkInto(this.ctx, u, intent.moveTo);
      if (!t) {
        u.x = intent.moveTo.x;
        u.z = intent.moveTo.z;
      }
      u.hasMoved = true;
      endPerformance(u); // walking off ends a song or dance
      this.events.push({ t: 'move', unit: u.id, x: u.x, z: u.z });
      if (t) {
        trapped = true;
        const s = t.sprung;
        this.events.push({ t: 'trap', unit: u.id, owner: s.owner.id, kind: s.kind, x: s.x, z: s.z, damage: s.damage, status: s.status, ambush: t.ambush?.hit ? t.ambush.damageDealt : undefined, down: u.isDead || undefined });
      }
    }
    // Stopped short by a trap, the unit acts only if it still can from where it stands
    const canStill = !trapped || (!u.isDead && !u.statuses.some((s) => s.type === 'sleep') && intent.ability && intent.target &&
      this.check({ ...intent, moveTo: { x: u.x, z: u.z } }) === null);
    if (intent.ability && intent.target && canStill) this.act('act', u, intent.ability, intent.target.x, intent.target.z);
    if (!this.settle()) {
      if (!u.isDead) {
        u.facing = intent.facing;
        this.events.push({ t: 'face', unit: u.id, facing: u.facing });
      }
      const wasThrall = !!u.thrall;
      this.turns.endTurn(u);
      if (wasThrall && !u.thrall) this.events.push({ t: 'crumble', unit: u.id });
    }
    return this.events.slice(from);
  }
}

/** Something that decides a unit's turn: the AI, a recording, or (later) a player. */
export type Decide = (battle: Battle, unit: Unit) => TurnIntent;

/** Plays a battle to the end. Returns how it ended and every choice made, for a replay. */
export function runBattle(battle: Battle, decide: Decide, maxTurns = 400): { outcome: BattleOutcome | null; intents: TurnIntent[] } {
  const intents: TurnIntent[] = [];
  for (let i = 0; i < maxTurns; i++) {
    const u = battle.nextTurn();
    if (!u) break;
    const intent = decide(battle, u);
    intents.push(intent);
    battle.apply(intent);
  }
  return { outcome: battle.outcome, intents };
}

/** A decider that plays back recorded choices in order. */
export const replay = (intents: TurnIntent[]): Decide => {
  let i = 0;
  return () => {
    if (i >= intents.length) throw new Error('The recording ran out.');
    return intents[i++];
  };
};
