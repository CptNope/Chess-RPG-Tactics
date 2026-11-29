// Grand summons (0.59.0): the AI counts only foes likely to still be there when the call lands.
import { describe, it, expect } from 'vitest';
import { JobSystem } from '../src/core/JobSystem';
import { BattleGrid } from '../src/core/Grid';
import { CombatEngine } from '../src/core/CombatEngine';
import { planTurn } from '../src/core/EnemyAI';
import { JOBS } from '../src/data/jobs';
import type { MapData } from '../src/data/maps';
import type { TileData, Unit } from '../src/core/types';

const field = (): MapData => {
  const tiles: TileData[] = [];
  for (let z = 0; z < 12; z++) for (let x = 0; x < 12; x++) tiles.push({ x, z, height: 1, terrain: 'grass', walkable: true });
  return { id: 'test', name: 'Test', theme: 'day', width: 12, depth: 12, tiles };
};

function scene(): { caller: Unit; foes: Unit[]; units: Unit[]; grid: BattleGrid } {
  const caller = JobSystem.createUnit('s', 'Maelis', 'enemy', 'summoner', 6, 2, 'S', 12);
  for (const a of JOBS.summoner.abilities) caller.unlockedAbilities[a.id] = true;
  caller.currentMp = caller.maxMp;
  const foes = [JobSystem.createUnit('a', 'A', 'player', 'knight', 5, 6, 'N', 12), JobSystem.createUnit('b', 'B', 'player', 'knight', 6, 6, 'N', 12), JobSystem.createUnit('c', 'C', 'player', 'knight', 7, 6, 'N', 12)];
  return { caller, foes, units: [caller, ...foes], grid: new BattleGrid(field()) };
}

describe('aiming grand summons (0.59.0)', () => {
  it('foes free to step out: it strikes now rather than calling on ground they will leave', () => {
    const { caller, units, grid } = scene();
    const plan = planTurn(caller, units, grid);
    expect(plan.ability && plan.ability.power > 0).toBe(true);
    expect(plan.ability?.charge).toBeFalsy();
  });

  it('foes held or asleep: the big call is worth it', () => {
    const { caller, foes, units, grid } = scene();
    for (const f of foes) CombatEngine.applyStatus(f, 'sleep');
    const plan = planTurn(caller, units, grid);
    expect(plan.ability?.charge).toBe(true);
  });
});
