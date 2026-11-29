/**
 * Resolving an action (0.41.0): what happens to the board when a unit uses an ability, with no
 * drawing and no waiting. The game, the balance sim and (later) a versus server all use it.
 *
 * `resolveAction` is a generator so the game can show each step as it happens: it yields a
 * `start` step (costs paid, the caster turned, a call begun), then one `hit` step per unit the
 * ability touches, rolled only when the game asks for the next step, and returns what the caster
 * earned. A headless caller just runs it to the end (`runAction`).
 */
import type { Ability, CombatForecast, Unit } from './types';
import type { BattleGrid } from './Grid';
import { AttackResult, CombatEngine } from './CombatEngine';
import { JobSystem, JpGain } from './JobSystem';
import { faceTowards, summonVictims, unitsInBlast } from './EnemyAI';
import { endPerformance, isCentered, noFalloff, startPerformance } from './Performance';
import { startCall } from './Summons';
import { plantTotem, pulsesOn, Totem, TotemPulse } from './Totems';
import { setTrapsAt, springTrap, Trap, trapAt, trapOnPath, TrapSprung } from './Traps';
import { changeGround, GroundChange } from './Hazards';
import { doWorks, WorkChange } from './Earthworks';
import { canBePushed, directionAway, push, PushContext, PushResult, pushTiles } from './Knockback';
import { bodies, canRaise, raiseThrall, spendBody } from './Necromancy';
import { isAlly } from './Sides';
import { BattleRules, earnsProgress } from './Rules';

export interface ActionContext {
  units: Unit[];
  grid: BattleGrid;
  /** The battle's dice (Rng.ts). */
  rng: () => number;
  rules: BattleRules;
  /** Where a caster's supplies come from: an enemy's own pouch, or the squad's inventory. */
  pouchOf(caster: Unit): Record<string, number> | undefined;
}

export interface ActionOptions {
  /** A song or dance playing on by itself at the start of the performer's turn. */
  encore?: boolean;
  /** A grand summon landing, called on the caster's previous turn. */
  called?: boolean;
}

export interface ActionStart {
  kind: 'start';
  /** Everyone the ability will be rolled against, in order. */
  victims: Unit[];
  /** A grand summon's call begins: nothing lands until the caster's next turn. */
  calling: boolean;
  /** A summoned creature appears and its blows land now. */
  summoning: boolean;
  /** The caster turned to face the target. */
  faced: boolean;
  /** Using something else ended the caster's song or dance. */
  performanceEnded: boolean;
  /** HP the caster paid for a Dark Knight technique (0.46.0). */
  hpPaid: number;
  /** The totem a Shaman planted, and what it did at once to those in reach (0.47.0). */
  totem?: Totem;
  pulses?: { unit: Unit; pulses: TotemPulse[] }[];
  /** The traps a Ranger hid (0.49.0). */
  trapsSet?: Trap[];
  /** Fallen foes a Necromancer raised as thralls; the body a Corpse Burst spent (0.52.0). */
  raised?: Unit[];
  burst?: Unit;
  /** A pure pull or push (Draft, 0.60.0): who moved, where, and what it ran into. */
  pulled?: PushResult;
}

export interface ActionHit {
  kind: 'hit';
  target: Unit;
  /** The ability as it applied to this target (Cinderwing heals the living, raises the fallen). */
  ability: Ability;
  forecast: CombatForecast;
  result: AttackResult;
  /** The target is down after this hit. */
  killed: boolean;
  /** The wind moved the target after the blow (0.60.0). */
  pushed?: PushResult;
}

export type ActionStep = ActionStart | ActionHit;

export interface ActionEnd {
  anyKill: boolean;
  /** Ground the spell changed: embers, miasma, or embers put out (0.50.0). */
  ground?: GroundChange[];
  /** Tiles a Sapper reshaped: barricades up or down, earth raised or lowered (0.54.0). */
  works?: WorkChange[];
  /** Units left down by this action. */
  kills: number;
  /** JP the caster earned for its job (0 when none). */
  jpGained: number;
  /** The job level and unlocks that JP brought, when it earned any. */
  jp?: JpGain;
  /** Levels the caster gained for acting and for kills. */
  levels: number;
  /** Levels a landing grand summon's kills brought (its JP came when it was called). */
  summonLevels: number;
}

/** Everyone an ability aimed at (tx, tz) touches. */
export function victimsFor(units: readonly Unit[], caster: Unit, ability: Ability, tx: number, tz: number): Unit[] {
  if (ability.isSelfOnly) return [caster];
  if (ability.totem) return []; // a totem lands on the tile, not on anyone (0.47.0)
  if (ability.trap) return []; // so does a trap (0.49.0)
  if (ability.thrall) return []; // a raise works on a body, not on anyone standing (0.52.0)
  if (ability.earthwork && ability.power <= 0) return []; // a barricade or raised earth hurts nobody (0.54.0)
  if (ability.knockback && ability.power <= 0) return []; // a pure pull moves, it doesn't strike (0.60.0)
  if (isCentered(ability)) return unitsInBlast(caster, ability, caster.x, caster.z, units as Unit[]);
  if (ability.aoe > 0) return summonVictims(caster, ability, tx, tz, units as Unit[]).map((v) => v.unit);
  const living = units.find((v) => !v.isDead && v.x === tx && v.z === tz);
  if (ability.revive) {
    // A fallen ally lying on the tile, unless someone is standing over them
    const fallen = units.find((v) => v.isDead && !v.fled && isAlly(v, caster) && v.x === tx && v.z === tz);
    return fallen && !living ? [fallen] : [];
  }
  return living ? [living] : [];
}

/** The forecast for one target: heights, terrain, and the 60% splash ring away from the aim. */
export function forecastFor(grid: BattleGrid, attacker: Unit, target: Unit, ability: Ability, aim?: { x: number; z: number }): CombatForecast {
  const isSplash = !!aim && ability.aoe > 0 && !noFalloff(ability) && (target.x !== aim.x || target.z !== aim.z);
  return CombatEngine.getForecast(
    attacker,
    target,
    ability,
    grid.getHeight(attacker.x, attacker.z),
    grid.getHeight(target.x, target.z),
    grid.getTile(target.x, target.z)?.terrain,
    isSplash,
    grid.mapData.weather
  );
}

/**
 * Resolves an ability step by step. Pays its costs once (MP, the supply, a signature's one use),
 * starts or ends performances, turns the caster, begins a grand summon's call, rolls it against
 * every unit it touches, and grants JP and EXP under the battle's rules.
 */
export function* resolveAction(ctx: ActionContext, caster: Unit, ability: Ability, tx: number, tz: number, opts: ActionOptions = {}): Generator<ActionStep, ActionEnd, void> {
  const victims = victimsFor(ctx.units, caster, ability, tx, tz);
  const raise = ability.rebirth ? summonVictims(caster, ability, tx, tz, ctx.units) : null;
  const asFor = (u: Unit): Ability => raise?.find((v) => v.unit === u)?.ability ?? ability;
  const encore = !!opts.encore;
  const called = !!opts.called;
  const calling = !encore && !called && !!ability.charge;
  let performanceEnded = false;
  let hpPaid = 0;
  let kills = 0;

  if (!encore && !called) {
    caster.currentMp = Math.max(0, caster.currentMp - ability.mpCost);
    // A Dark Knight pays in blood (0.46.0), never down to 0
    if (ability.hpCost) {
      hpPaid = Math.min(JobSystem.hpCostFor(caster, ability), caster.currentHp - 1);
      caster.currentHp -= hpPaid;
    }
    caster.hasActed = true;
    if (ability.item) {
      const pouch = ctx.pouchOf(caster);
      if (pouch) pouch[ability.item] = Math.max(0, (pouch[ability.item] || 0) - 1);
    }
    JobSystem.useSignature(caster, ability); // once per battle (0.23.0)
    // Any other action ends a song or dance; using one starts (or restarts) it (0.22.0)
    if (ability.performance) startPerformance(caster, ability);
    else performanceEnded = endPerformance(caster);
  }

  const faced = !ability.isSelfOnly && !isCentered(ability);
  if (faced) caster.facing = faceTowards(caster.x, caster.z, tx, tz);
  if (calling) startCall(caster, ability, tx, tz);
  const summoning = !!ability.summon && !encore && !calling;
  let totem: Totem | undefined;
  let pulses: { unit: Unit; pulses: TotemPulse[] }[] | undefined;
  if (ability.totem) {
    totem = plantTotem(caster, ability, tx, tz);
    pulses = [];
    for (const u of ctx.units) {
      const p = pulsesOn(u, ctx.units, (v, s) => CombatEngine.applyStatus(v, s), totem);
      if (p.length) {
        pulses.push({ unit: u, pulses: p });
        JobSystem.recalculateDerivedStats(u);
      }
    }
    if (pulses.some((p) => p.unit.isDead)) kills += pulses.filter((p) => p.unit.isDead).length;
  }

  // A Ranger hides traps on free ground (0.49.0)
  const trapsSet = ability.trap
    ? setTrapsAt(caster, ability, tx, tz, (x, z) => !!ctx.grid.getTile(x, z)?.walkable && !ctx.units.some((u) => !u.isDead && u.x === x && u.z === z) && !trapAt(ctx.units, x, z))
    : undefined;

  // A Necromancer raises fallen foes as thralls, or bursts a body (0.52.0)
  let raised: Unit[] | undefined;
  let burst: Unit | undefined;
  if (ability.thrall) {
    raised = bodies(ctx.units).filter((b) => Math.abs(b.x - tx) + Math.abs(b.z - tz) <= ability.aoe && canRaise(caster, b, ctx.units));
    for (const b of raised) raiseThrall(caster, b);
  }
  if (ability.corpseBurst) burst = spendBody(ctx.units, tx, tz);

  // The wind (0.60.0): a pure pull or push moves whoever stands on the tile, and can't miss
  const pctx: PushContext = {
    getTile: (x, z) => ctx.grid.getTile(x, z),
    units: ctx.units,
    attackPowerOf: (u) => JobSystem.getAttackPower(u),
    applyStatus: (u, s) => CombatEngine.applyStatus(u, s)
  };
  const windOn = (target: Unit, a: Ability): PushResult | null => {
    if (!a.knockback || !canBePushed(target)) return null;
    const dir = a.knockback < 0
      ? directionAway(target.x, target.z, caster.x, caster.z)
      : (a.aoe > 0 && (target.x !== tx || target.z !== tz) ? directionAway(tx, tz, target.x, target.z) : directionAway(caster.x, caster.z, target.x, target.z));
    if (!dir) return null;
    const r = push(pctx, target, dir, pushTiles(caster, a.knockback), a.knockback < 0);
    if (r) JobSystem.recalculateDerivedStats(target);
    return r;
  };
  let pulled: PushResult | undefined;
  if (ability.knockback && ability.power <= 0 && !calling) {
    const t = ctx.units.find((u) => !u.isDead && u.x === tx && u.z === tz && u !== caster);
    pulled = (t && windOn(t, ability)) || undefined;
    if (pulled?.unit.isDead) kills++;
    if (pulled?.hit?.unit?.isDead) kills++;
  }

  yield { kind: 'start', victims, calling, summoning, faced, performanceEnded, hpPaid, totem, pulses, trapsSet, raised, burst, ...(pulled ? { pulled } : {}) };

  for (const target of calling ? [] : victims) {
    const a = asFor(target);
    if (target.isDead && !a.revive) continue;
    const forecast = forecastFor(ctx.grid, caster, target, a, { x: tx, z: tz });
    const result = CombatEngine.executeAttack(forecast, ctx.rng);
    // A gust that lands throws the target (0.60.0)
    const pushed = result.hit && !target.isDead ? windOn(target, a) : null;
    if (pushed?.hit?.unit?.isDead) kills++;
    if (target.isDead) kills++;
    yield { kind: 'hit', target, ability: a, forecast, result, killed: target.isDead, ...(pushed ? { pushed } : {}) };
    if (caster.isDead) break; // felled by a counter
  }

  // Fire leaves embers, ice puts them out, a Poison cloud leaves miasma (0.50.0). A call being
  // started changes nothing yet: the ground changes when it lands
  const ground = calling ? [] : isCentered(ability)
    ? changeGround((x, z) => ctx.grid.getTile(x, z), ability, caster.x, caster.z, { x: caster.x, z: caster.z }, ctx.grid.mapData.weather)
    : changeGround((x, z) => ctx.grid.getTile(x, z), ability, tx, tz, undefined, ctx.grid.mapData.weather);
  // A Sapper's work goes in after the blows land, so Undermine hurts from the old height (0.54.0)
  const works = calling ? [] : doWorks(caster, ability, (x, z) => ctx.grid.getTile(x, z), ctx.units, tx, tz);
  const end: ActionEnd = { anyKill: kills > 0, kills, jpGained: 0, levels: 0, summonLevels: 0, ...(ground.length ? { ground } : {}), ...(works.length ? { works } : {}) };
  if (!earnsProgress(ctx.rules, caster) || caster.isDead || caster.thrall) return end; // a thrall learns nothing (0.52.0)
  if (called && end.anyKill) {
    // A grand summon that lands pays out for its kills (the JP came when it was called)
    end.summonLevels = JobSystem.grantExp(caster, 20);
  }
  if (!encore && !called) {
    // Using a supply isn't practising a job: no JP and no EXP for the act, only for a kill it makes
    end.jpGained = ability.item ? 0 : Math.round(24 * (caster.equippedAbilities.support === 'sq_jp_boost' ? 1.5 : 1));
    if (end.jpGained > 0) end.jp = JobSystem.gainJp(caster, end.jpGained);
    end.levels = JobSystem.grantExp(caster, (ability.item ? 0 : 10) + (end.anyKill ? 20 : 0));
  }
  return end;
}

/** Runs an action to the end with nothing to show: for the sim, tests and a server. */
export function runAction(ctx: ActionContext, caster: Unit, ability: Ability, tx: number, tz: number, opts: ActionOptions = {}): { steps: ActionStep[]; end: ActionEnd } {
  const steps: ActionStep[] = [];
  const run = resolveAction(ctx, caster, ability, tx, tz, opts);
  for (let step = run.next(); ; step = run.next()) {
    if (step.done) return { steps, end: step.value };
    steps.push(step.value);
  }
}

/** A walk cut short by a foe's trap (0.49.0). */
export interface TrapStep {
  sprung: TrapSprung;
  /** Where the walker stopped: on the trap. */
  stopAt: { x: number; z: number };
  /** The Ranger's Ambush shot, when it had one. */
  ambush?: AttackResult;
}

/**
 * Walks a unit towards `to` and springs the first foe's trap on the way (0.49.0). The walker stops
 * on the trap; when it isn't on a trap's path nothing happens and it isn't moved (the caller moves
 * it). A Ranger with Ambush who can reach the walker with its weapon takes a shot at once.
 */
export function walkInto(ctx: ActionContext, mover: Unit, to: { x: number; z: number }): TrapStep | null {
  const path = ctx.grid.findPath(mover, ctx.units, to.x, to.z) ?? [{ x: mover.x, z: mover.z }, to]; // Teleport: only where it lands
  const hit = trapOnPath(mover, path, ctx.units);
  if (!hit) return null;
  const stopAt = { ...path[hit.index] };
  mover.x = stopAt.x;
  mover.z = stopAt.z;
  const sprung = springTrap(hit.owner, hit.trap, mover, JobSystem.getAttackPower(hit.owner), (u, s) => CombatEngine.applyStatus(u, s));
  JobSystem.recalculateDerivedStats(mover);
  const o = hit.owner;
  let ambush: AttackResult | undefined;
  const awake = !o.statuses.some((s) => s.type === 'sleep');
  if (!mover.isDead && !o.isDead && awake && o.equippedAbilities.reaction === 'rg_ambush') {
    const shot = JobSystem.getCombatActionAbilities(o).find((a) => a.id === 'basic_attack');
    if (shot && ctx.grid.canTarget(o.x, o.z, mover.x, mover.z, shot.range, shot.heightTolerance, false)) {
      const f = CombatEngine.getForecast(o, mover, shot, ctx.grid.getHeight(o.x, o.z), ctx.grid.getHeight(mover.x, mover.z), ctx.grid.getTile(mover.x, mover.z)?.terrain, false, ctx.grid.mapData.weather);
      ambush = CombatEngine.executeAttack(f, ctx.rng);
    }
  }
  return { sprung, stopAt, ambush };
}
