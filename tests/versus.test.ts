// Hot-seat versus (0.62.0): seats, zones, leaders and who wins, on the battle engine.
import { describe, it, expect } from 'vitest';
import { BattleGrid } from '../src/core/Grid';
import { Battle, Decide, replay, runBattle } from '../src/core/Battle';
import { planTurn } from '../src/core/EnemyAI';
import { CombatEngine } from '../src/core/CombatEngine';
import { JobSystem } from '../src/core/JobSystem';
import { isAlly, isFoe } from '../src/core/Sides';
import {
  buildVersusUnits, DEFAULT_RULES, faceMiddle, suppliesFor, pickMap, retireLeaderless, validateSetup, versusOutcome, versusZones, VERSUS_RULES, VersusSetup
} from '../src/core/Versus';
import { MAPS } from '../src/data/maps';
import { JOBS } from '../src/data/jobs';
import { CONSUMABLES } from '../src/data/consumables';
import { PRESET_TEAMS, VERSUS_MAP_IDS, VERSUS_PRESETS } from '../src/data/versus';
import { seededRng } from '../src/core/Rng';

const setup = (over: Partial<VersusSetup> = {}): VersusSetup => ({
  seats: [
    { name: 'Ana', control: 'human', teamId: 'hearth', side: 0 },
    { name: 'Ben', control: 'ai', teamId: 'raiders', side: 1 }
  ],
  mapId: 'river_ruins', units: 4, level: 8, victory: 'last', rules: { ...DEFAULT_RULES, bannedJobs: [] }, ...over
});

const pairs = (): VersusSetup => setup({
  seats: [
    { name: 'A', control: 'human', teamId: 'hearth', side: 0 },
    { name: 'B', control: 'ai', teamId: 'raiders', side: 1 },
    { name: 'C', control: 'ai', teamId: 'thornwood', side: 1 },
    { name: 'D', control: 'ai', teamId: 'stormbreak', side: 0 }
  ],
  units: 3
});

describe('versus setup', () => {
  it('takes a duel, refuses what can\'t be played', () => {
    expect(validateSetup(setup())).toBeNull();
    expect(validateSetup(setup({ seats: setup().seats.slice(0, 1) }))).toMatch(/2 to 4/);
    expect(validateSetup(setup({ seats: setup().seats.map((s) => ({ ...s, side: 0 })) }))).toMatch(/same side/);
    expect(validateSetup(setup({ seats: setup().seats.map((s) => ({ ...s, control: 'ai' as const })) }))).toMatch(/person/);
    expect(validateSetup(setup({ units: 6 }))).toMatch(/Units/);
    expect(validateSetup(setup({ level: 0 }))).toMatch(/Level/);
    expect(validateSetup(setup({ mapId: 'nowhere' }))).toMatch(/map/);
    expect(validateSetup(setup({ seats: [setup().seats[0], { ...setup().seats[1], teamId: 'ghosts' }] }))).toMatch(/team/);
  });

  it('every preset rule set is a valid match', () => {
    for (const p of VERSUS_PRESETS) {
      const s = setup({
        seats: p.sides.map((side, i) => ({ name: `P${i}`, control: 'human' as const, teamId: PRESET_TEAMS[i].id, side })),
        units: p.units, level: p.level, victory: p.victory, rules: { ...DEFAULT_RULES, ...p.rules, bannedJobs: [] }
      });
      expect(validateSetup(s), p.id).toBeNull();
    }
  });

  it('preset teams: five people each, real jobs, no beasts or tamers', () => {
    expect(PRESET_TEAMS).toHaveLength(8);
    for (const t of PRESET_TEAMS) {
      expect(t.members, t.id).toHaveLength(5);
      for (const m of t.members) {
        expect(JOBS[m.jobId], `${t.id}: ${m.jobId}`).toBeDefined();
        expect(JOBS[m.jobId].monster, m.jobId).toBeFalsy();
        expect(m.jobId).not.toBe('tamer');
      }
      expect(new Set(t.members.map((m) => m.name)).size).toBe(5);
    }
    for (const id of Object.keys(suppliesFor(DEFAULT_RULES))) expect(CONSUMABLES[id], id).toBeDefined();
  });

  it('a random map comes from the versus maps, by the match\'s dice', () => {
    const rng = seededRng(5);
    for (let i = 0; i < 20; i++) expect(VERSUS_MAP_IDS).toContain(pickMap('random', rng));
    expect(pickMap('frostfang_pass', rng)).toBe('frostfang_pass');
  });
});

describe('starting zones', () => {
  it('on every map, for 2 to 4 seats: enough free, separate tiles, and every one can reach the others', () => {
    for (const id of VERSUS_MAP_IDS) {
      const map = MAPS[id]();
      const at = (x: number, z: number) => map.tiles.find((t) => t.x === x && t.z === z);
      for (const seats of [2, 3, 4]) {
        const zones = versusZones(map, seats, 5);
        const all = zones.flat();
        expect(zones.every((z) => z.length === 5), `${id} ${seats}`).toBe(true);
        expect(new Set(all.map((t) => `${t.x},${t.z}`)).size).toBe(all.length);
        for (const t of all) {
          const tile = at(t.x, t.z)!;
          expect(tile.walkable && !tile.hazard && !tile.zone, `${id} ${t.x},${t.z}`).toBe(true);
        }
        // Clustered: nobody starts more than 3 steps from their leader
        for (const z of zones) for (const t of z) expect(Math.abs(t.x - z[0].x) + Math.abs(t.z - z[0].z), `${id} ${seats}`).toBeLessThanOrEqual(3);
        // Walkable from seat 1's leader with the shortest jump any job has (2)
        const seen = new Set([`${all[0].x},${all[0].z}`]);
        const queue = [all[0]];
        while (queue.length) {
          const c = queue.pop()!;
          const h = at(c.x, c.z)!.height;
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = at(c.x + dx, c.z + dz);
            if (!n || !n.walkable || seen.has(`${n.x},${n.z}`) || Math.abs(n.height - h) > 2) continue;
            seen.add(`${n.x},${n.z}`);
            queue.push(n);
          }
        }
        expect(all.filter((t) => !seen.has(`${t.x},${t.z}`)), `${id} ${seats}`).toEqual([]);
      }
    }
  });

  it('two players face each other across the middle; four take the corners', () => {
    const map = MAPS.river_ruins();
    const [south, north] = versusZones(map, 2, 1);
    expect(south[0].z).toBeGreaterThan(12);
    expect(north[0].z).toBeLessThan(3);
    expect(faceMiddle(map, south[0].x, south[0].z)).toBe('N');
    expect(faceMiddle(map, north[0].x, north[0].z)).toBe('S');
    const four = versusZones(map, 4, 1).map((z) => z[0]);
    expect(four[0].x < 8 && four[0].z > 8).toBe(true); // seat 1: south-west
    expect(four[1].x > 8 && four[1].z < 8).toBe(true); // seat 2: north-east
  });
});

describe('a match\'s units', () => {
  it('a person\'s units are the player\'s, the AI\'s the enemy\'s; seats, sides and supplies', () => {
    const { units, pouches } = buildVersusUnits(setup(), MAPS.river_ruins());
    expect(units).toHaveLength(8);
    expect(new Set(units.map((u) => u.id)).size).toBe(8);
    const [a, b] = [units.filter((u) => u.seat === 0), units.filter((u) => u.seat === 1)];
    expect(a.every((u) => u.team === 'player' && u.alliance === 'side0')).toBe(true);
    expect(b.every((u) => u.team === 'enemy' && u.alliance === 'side1')).toBe(true);
    expect(a.map((u) => u.name)).toEqual(['Aldric', 'Bren', 'Kestrel', 'Wren']);
    expect(isFoe(a[0], b[0])).toBe(true);
    // Level 8: every action of the job, grand summons included, and the veteran reaction
    expect(a[2].level).toBe(8);
    expect(a[2].unlockedAbilities.dr_jump).toBe(true);
    expect(a[2].equippedAbilities.reaction).toBe('dr_dragonheart');
    expect(pouches).toHaveLength(2);
    expect(pouches[0]).not.toBe(pouches[1]);
    expect(pouches[0]).toEqual({ potion: 2, phoenix_feather: 1 });
    // No leaders unless the match is played for them
    expect(units.some((u) => u.leader)).toBe(false);
    const led = buildVersusUnits(setup({ victory: 'leader' }), MAPS.river_ruins()).units;
    expect(led.filter((u) => u.leader).map((u) => u.name)).toEqual(['Aldric', 'Flint']);
  });

  it('two on two: seats on one side are allies', () => {
    const { units } = buildVersusUnits(pairs(), MAPS.river_ruins());
    const seat = (s: number) => units.find((u) => u.seat === s)!;
    expect(isAlly(seat(0), seat(3))).toBe(true);
    expect(isAlly(seat(1), seat(2))).toBe(true);
    expect(isFoe(seat(0), seat(1))).toBe(true);
  });
});

describe('who wins', () => {
  it('the last side standing; allies win together', () => {
    const { units } = buildVersusUnits(pairs(), MAPS.river_ruins());
    expect(versusOutcome(units)).toBeNull();
    for (const u of units) if (u.alliance === 'side1') u.isDead = true;
    expect(versusOutcome(units)).toEqual({ winner: 'side0', seats: [0, 3] });
    for (const u of units) u.isDead = true;
    expect(versusOutcome(units)).toEqual({ winner: null, seats: [] });
  });

  it('Leader: a seat whose leader falls leaves the field, and can\'t be raised', () => {
    const { units } = buildVersusUnits(setup({ victory: 'leader' }), MAPS.river_ruins());
    expect(retireLeaderless(units, 'leader')).toEqual([]);
    const magpie = units.find((u) => u.name === 'Flint')!;
    magpie.isDead = true;
    expect(retireLeaderless(units, 'last')).toEqual([]); // only under the Leader victory
    expect(retireLeaderless(units, 'leader')).toEqual([1]);
    const ben = units.filter((u) => u.seat === 1);
    expect(ben.every((u) => u.isDead && u.fled)).toBe(true);
    expect(retireLeaderless(units, 'leader')).toEqual([]); // once
    const phoenix = { ...CONSUMABLES.phoenix_feather } as never;
    const bren = units.find((u) => u.name === 'Bren')!;
    bren.isDead = true; // fallen, but still on the field: a feather works
    expect(CombatEngine.itemCanTarget(phoenix, bren)).toBe(true);
    expect(CombatEngine.itemCanTarget(phoenix, ben[1])).toBe(false);
    bren.isDead = false;
    expect(versusOutcome(units)).toEqual({ winner: 'side0', seats: [0] });
  });

  it('the engine plays a 2v2 to the end, earns nobody JP, and replays it event for event', () => {
    const play = (decide?: Decide) => {
      const map = MAPS.river_ruins();
      const grid = new BattleGrid(map);
      const { units, pouches } = buildVersusUnits(pairs(), map);
      const jp = units.map((u) => JSON.stringify(u.jobJpEarned ?? {}));
      const battle = new Battle({ units, grid, seed: 42, rules: VERSUS_RULES, versus: 'last', pouchOf: (u) => pouches[u.seat ?? 0] });
      const ai: Decide = (_b, u) => {
        const p = planTurn(u, units, grid, { caution: 'full', pouch: pouches[u.seat ?? 0] });
        return { moveTo: p.moveTo, ability: p.ability, target: p.targetTile, facing: p.facing };
      };
      const run = runBattle(battle, decide || ai);
      return { ...run, battle, units, jp };
    };
    const first = play();
    expect(first.outcome?.reason).toBe('rout');
    expect(['side0', 'side1']).toContain(first.outcome?.winner);
    expect(first.units.map((u) => JSON.stringify(u.jobJpEarned ?? {}))).toEqual(first.jp);
    const again = play(replay(first.intents));
    expect(again.battle.events).toEqual(first.battle.events);
  });

  it('under the Leader victory the engine logs the seats that leave', () => {
    const map = MAPS.river_ruins();
    const grid = new BattleGrid(map);
    const { units, pouches } = buildVersusUnits(setup({ victory: 'leader' }), map);
    const battle = new Battle({ units, grid, seed: 7, rules: VERSUS_RULES, versus: 'leader', pouchOf: (u) => pouches[u.seat ?? 0] });
    const { outcome } = runBattle(battle, (_b, u) => {
      const p = planTurn(u, units, grid, { caution: 'full' });
      return { moveTo: p.moveTo, ability: p.ability, target: p.targetTile, facing: p.facing };
    });
    expect(outcome?.reason).toBe('leader');
    const loser = outcome?.winner === 'side0' ? 1 : 0;
    expect(battle.events.some((e) => e.t === 'retire' && e.seat === loser)).toBe(true);
    expect(units.filter((u) => u.seat === loser).every((u) => u.isDead)).toBe(true);
  });

  it('the AI goes for a leader it can finish', () => {
    const map = MAPS.river_ruins();
    const grid = new BattleGrid(map);
    const archer = JobSystem.createUnit('a', 'Wren', 'enemy', 'archer', 8, 8, 'N', 8);
    archer.alliance = 'side1';
    const mk = (id: string, x: number, leader: boolean) => {
      const u = JobSystem.createUnit(id, id, 'player', 'squire', x, 5, 'S', 8);
      u.alliance = 'side0';
      u.currentHp = 20;
      if (leader) u.leader = true;
      return u;
    };
    const units = [archer, mk('plain', 6, false), mk('chief', 10, true)];
    const plan = planTurn(archer, units, grid, { caution: false });
    expect(plan.targetTile).toEqual({ x: 10, z: 5 });
  });
});
