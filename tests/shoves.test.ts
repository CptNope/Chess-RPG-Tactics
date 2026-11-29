// Shoves (0.61.0): the knockback 0.60 built, on the abilities that always described one.
import { describe, it, expect } from 'vitest';
import { JobSystem } from '../src/core/JobSystem';
import { BattleGrid } from '../src/core/Grid';
import { ActionContext, runAction } from '../src/core/Action';
import { CAMPAIGN_RULES } from '../src/core/Rules';
import { JOBS } from '../src/data/jobs';
import type { MapData } from '../src/data/maps';
import type { TileData, Unit } from '../src/core/types';

const field = (): MapData => {
  const tiles: TileData[] = [];
  for (let z = 0; z < 10; z++) for (let x = 0; x < 10; x++) tiles.push({ x, z, height: 1, terrain: 'grass', walkable: true });
  return { id: 'test', name: 'Test', theme: 'day', width: 10, depth: 10, tiles };
};
const act = (u: Unit, id: string) => JobSystem.getCombatActionAbilities(u).find((a) => a.id === id)!;
const ctxOf = (units: Unit[]): ActionContext => ({ units, grid: new BattleGrid(field()), rng: () => 0.05, rules: CAMPAIGN_RULES, pouchOf: () => ({}) });

describe('shoves (0.61.0)', () => {
  it('a Knight\'s Shield Bash knocks its target back a tile, as it always said (and hits a little softer)', () => {
    const bash = JOBS.knight.abilities.find((a) => a.id === 'kn_shield_bash')!;
    expect(bash).toMatchObject({ knockback: 1, power: 1.0 });
    const k = JobSystem.createUnit('k', 'Maren', 'player', 'knight', 4, 6, 'N', 10);
    k.unlockedAbilities.kn_shield_bash = true;
    k.currentMp = k.maxMp;
    const foe = JobSystem.createUnit('e', 'Foe', 'enemy', 'squire', 4, 5, 'S', 10);
    runAction(ctxOf([k, foe]), k, act(k, 'kn_shield_bash'), 4, 5);
    expect([foe.x, foe.z]).toEqual([4, 4]);
  });

  it('a Wyvern\'s Wing Gust throws foes outward; a Basilisk\'s Tail Lash sends one back', () => {
    const wyv = JobSystem.createUnit('w', 'Wyvern', 'enemy', 'wyvern', 4, 1, 'S', 8);
    const a = JobSystem.createUnit('a', 'A', 'player', 'squire', 3, 3, 'N', 5);
    const b = JobSystem.createUnit('b', 'B', 'player', 'squire', 5, 3, 'N', 5);
    runAction(ctxOf([wyv, a, b]), wyv, act(wyv, 'mon_wing_gust'), 4, 3);
    expect([a.x, b.x]).toEqual([2, 6]);
    const bas = JobSystem.createUnit('s', 'Basilisk', 'enemy', 'basilisk', 4, 1, 'S', 8);
    const c = JobSystem.createUnit('c', 'C', 'player', 'knight', 4, 2, 'N', 12); // sturdy enough not to fall to the lash
    runAction(ctxOf([bas, c]), bas, act(bas, 'mon_tail_lash'), 4, 2);
    expect(c.z).toBe(3);
  });
});
