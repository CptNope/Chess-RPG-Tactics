// The Aeromancer (0.60.0): the wind throws and pulls units, into walls, off ledges and onto traps.
import { describe, it, expect } from 'vitest';
import { JobSystem } from '../src/core/JobSystem';
import { BattleGrid } from '../src/core/Grid';
import { ActionContext, runAction } from '../src/core/Action';
import { Battle } from '../src/core/Battle';
import { CombatEngine } from '../src/core/CombatEngine';
import { windWorth } from '../src/core/EnemyAI';
import { CAMPAIGN_RULES } from '../src/core/Rules';
import { COLLIDE_SHARE } from '../src/core/Knockback';
import { RECRUIT_JOBS } from '../src/core/Recruits';
import { JOBS, PLAYER_JOB_IDS } from '../src/data/jobs';
import { JOB_GEAR } from '../src/data/gear-rules';
import { SIGNATURES } from '../src/data/signatures';
import type { MapData } from '../src/data/maps';
import type { TileData, Unit } from '../src/core/types';

const field = (paint: (t: TileData) => void = () => {}): MapData => {
  const tiles: TileData[] = [];
  for (let z = 0; z < 10; z++) for (let x = 0; x < 10; x++) { const t: TileData = { x, z, height: 1, terrain: 'grass', walkable: true }; paint(t); tiles.push(t); }
  return { id: 'test', name: 'Test', theme: 'day', width: 10, depth: 10, tiles };
};
const act = (u: Unit, id: string) => JobSystem.getCombatActionAbilities(u).find((a) => a.id === id)!;

function scene(paint?: (t: TileData) => void) {
  const ae = JobSystem.createUnit('p1', 'Wren', 'player', 'aeromancer', 4, 7, 'N', 10);
  for (const a of JOBS.aeromancer.abilities) ae.unlockedAbilities[a.id] = true;
  ae.currentMp = ae.maxMp;
  const foe = JobSystem.createUnit('e1', 'Brute', 'enemy', 'knight', 4, 5, 'S', 10);
  const units = [ae, foe];
  const grid = new BattleGrid(field(paint));
  const ctx: ActionContext = { units, grid, rng: () => 0.05, rules: CAMPAIGN_RULES, pouchOf: () => ({}) };
  return { ae, foe, units, grid, ctx };
}

describe('the Aeromancer (0.60.0)', () => {
  it('is an advanced job after Black Mage and Time Weaver, in robes with a staff', () => {
    expect(PLAYER_JOB_IDS).toContain('aeromancer');
    expect(JOBS.aeromancer.prerequisites).toEqual([{ jobId: 'black_mage', level: 3 }, { jobId: 'time_mage', level: 2 }]);
    expect(JOB_GEAR.aeromancer).toEqual({ weapons: ['staff'], robe: true });
    expect(SIGNATURES.aeromancer).toMatchObject({ knockback: 2, aoe: 2 });
    expect(RECRUIT_JOBS.at(-1)!.jobs).toContain('aeromancer');
  });

  it('Gust throws a foe 2 tiles straight back; a wall or a unit in the way hurts', () => {
    const { ae, foe, ctx, units } = scene((t) => { if (t.x === 4 && t.z === 2) t.walkable = false; });
    const { steps } = runAction(ctx, ae, act(ae, 'ae_gust'), 4, 5);
    const hit = steps.find((s) => s.kind === 'hit')!;
    expect(hit.kind === 'hit' && hit.pushed?.to).toEqual({ x: 4, z: 3 });
    expect([foe.x, foe.z]).toEqual([4, 3]);
    const hp = foe.currentHp;
    runAction(ctx, ae, act(ae, 'ae_gust'), 4, 3); // the wall at (4, 2) stops it at once
    expect([foe.x, foe.z]).toEqual([4, 3]);
    expect(hp - foe.currentHp).toBeGreaterThanOrEqual(Math.round(foe.maxHp * COLLIDE_SHARE));
    const behind = JobSystem.createUnit('e2', 'Pike', 'enemy', 'dragoon', 5, 2, 'S', 10);
    units.push(behind);
    foe.x = 5; foe.z = 3; ae.x = 5; ae.z = 6;
    foe.currentHp = foe.maxHp; // fresh, so this gust throws rather than fells
    const hp2 = behind.currentHp;
    const r = runAction(ctx, ae, act(ae, 'ae_gust'), 5, 3).steps.find((s) => s.kind === 'hit');
    expect(r?.kind === 'hit' && r.pushed?.hit?.unit).toBe(behind);
    expect(behind.currentHp).toBeLessThan(hp2);
  });

  it('a drop of more than 2 hurts; a boss holds its ground; a hidden trap springs', () => {
    const { ae, foe, ctx, units } = scene((t) => { if (t.z <= 4) t.height = 5; if (t.z <= 3) t.height = 1; });
    foe.z = 5; // pushed north from z 5: z 4 is a step up (allowed), z 3 a 4-step drop
    ae.x = 4; ae.z = 7;
    // flatten (4, 5) up to 5 so the first step is level
    ctx.grid.getTile(4, 5)!.height = 5;
    const hp = foe.currentHp;
    const r = runAction(ctx, ae, act(ae, 'ae_gust'), 4, 5).steps.find((s) => s.kind === 'hit');
    expect(r?.kind === 'hit' && r.pushed?.fall).toBe(2);
    expect(hp - foe.currentHp).toBeGreaterThan(0);
    const boss = JobSystem.createUnit('e9', 'Boss', 'enemy', 'knight', 2, 7, 'S', 10);
    JobSystem.makeBoss(boss);
    units.push(boss);
    runAction(ctx, ae, act(ae, 'ae_gust'), 2, 7);
    expect([boss.x, boss.z]).toEqual([2, 7]);
    // A Ranger of the squad hid a snare where the wind throws the foe
    const ranger = JobSystem.createUnit('p3', 'Tobin', 'player', 'ranger', 9, 9, 'N', 5);
    ranger.traps = [{ kind: 'snare', x: 8, z: 3 }];
    units.push(ranger);
    const mark = JobSystem.createUnit('e4', 'Mark', 'enemy', 'archer', 8, 4, 'S', 5);
    units.push(mark);
    ae.x = 8; ae.z = 6;
    for (const t of ctx.grid.mapData.tiles) t.height = 1;
    const s = runAction(ctx, ae, act(ae, 'ae_gust'), 8, 4).steps.find((x) => x.kind === 'hit');
    expect(s?.kind === 'hit' && s.pushed?.trap?.kind).toBe('snare');
    expect([mark.x, mark.z]).toEqual([8, 3]);
    expect(ranger.traps).toEqual([]);
  });

  it('Draft pulls anyone toward the caster without a scratch; Gale Force pulls farther', () => {
    const { ae, units, ctx } = scene();
    const ally = JobSystem.createUnit('p2', 'Mira', 'player', 'black_mage', 4, 2, 'S', 10);
    units.push(ally);
    ctx.units.splice(ctx.units.indexOf(units[1]), 1); // no foe in the way
    const hp = ally.currentHp;
    const { steps } = runAction(ctx, ae, act(ae, 'ae_draft'), 4, 2);
    expect(steps[0].kind === 'start' && steps[0].pulled?.to).toEqual({ x: 4, z: 4 });
    expect(ally.currentHp).toBe(hp);
    runAction(ctx, ae, act(ae, 'ae_draft'), 4, 4); // only one tile left before the caster: stops there, unhurt
    expect([ally.x, ally.z, ally.currentHp]).toEqual([4, 6, hp]);
    ally.z = 1;
    ae.equippedAbilities.support = 'ae_gale_force';
    runAction(ctx, ae, act(ae, 'ae_draft'), 4, 1);
    expect(ally.z).toBe(4);
    ctx.units.push(JobSystem.createUnit('e7', 'Far', 'enemy', 'squire', 9, 0, 'S', 5)); // someone left to fight
    const battle = new Battle({ units: ctx.units, grid: ctx.grid, seed: 1, rules: CAMPAIGN_RULES });
    for (const u of ctx.units) u.ct = u === ae ? 100 : 0;
    expect(battle.nextTurn()).toBe(ae);
    expect(battle.check({ moveTo: { x: 4, z: 7 }, ability: act(ae, 'ae_draft'), target: { x: 2, z: 5 }, facing: 'N' })).toBe('Nobody there to move.');
  });

  it('Cyclone throws everyone around its eye outward; Wind Ward answers shots from afar with Haste', () => {
    const { ae, foe, units, ctx } = scene();
    const west = JobSystem.createUnit('e2', 'W', 'enemy', 'squire', 3, 4, 'S', 5);
    const east = JobSystem.createUnit('e3', 'E', 'enemy', 'squire', 5, 4, 'S', 5);
    units.push(west, east);
    foe.x = 4; foe.z = 4;
    runAction(ctx, ae, act(ae, 'ae_cyclone'), 4, 4);
    expect([west.x, east.x]).toEqual([2, 6]);
    expect(foe.z).toBe(3); // the one in the eye goes away from the caster

    ae.equippedAbilities.reaction = 'ae_wind_ward';
    const bow = JobSystem.createUnit('e5', 'Bow', 'enemy', 'archer', 4, 2, 'S', 5);
    const shot = act(bow, 'basic_attack');
    const r = CombatEngine.executeAttack(CombatEngine.getForecast(bow, ae, shot, 1, 1), () => 0.05);
    expect(r.reaction?.name).toBe('Wind Ward');
    ae.statuses = [];
    const fist = JobSystem.createUnit('e6', 'Fist', 'enemy', 'monk', 4, 6, 'S', 5);
    const r2 = CombatEngine.executeAttack(CombatEngine.getForecast(fist, ae, act(fist, 'basic_attack'), 1, 1), () => 0.05);
    expect(r2.reaction?.name).not.toBe('Wind Ward');
  });

  it('the AI likes throwing a foe onto embers or into its friends, and pulling a doomed ally clear', () => {
    const { ae, foe, units, grid } = scene((t) => { if (t.x === 4 && t.z === 3) t.hazard = 'embers'; });
    const gust = act(ae, 'ae_gust');
    expect(windWorth(ae, gust, foe, foe, units, grid, ae)).toBeGreaterThan(0);
    const hurt = JobSystem.createUnit('p2', 'Mira', 'player', 'black_mage', 4, 4, 'S', 10);
    hurt.currentHp = 5;
    foe.x = 4; foe.z = 3; // right next to the mage
    units.push(hurt);
    expect(windWorth(ae, act(ae, 'ae_draft'), hurt, hurt, units, grid, ae, undefined, (x, z) => (Math.abs(x - foe.x) + Math.abs(z - foe.z) <= 2 ? 99 : 0))).toBeGreaterThan(25);
  });
});
