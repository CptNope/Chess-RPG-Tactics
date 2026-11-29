// Versus match rules (0.63.0): every rule a setting, saved and shared as a rule set.
import { describe, it, expect } from 'vitest';
import { BattleGrid } from '../src/core/Grid';
import { Battle, runBattle } from '../src/core/Battle';
import { planTurn } from '../src/core/EnemyAI';
import {
  applyRules, buildVersusUnits, DEFAULT_RULES, MatchRules, normalizeRules, normalizeRuleSet, normalizeSetup, pickWeather,
  ruleSetOf, ruledOut, suppliesFor, teamRuleProblem, validateSetup, versusOutcome, VERSUS_RULES, VersusSetup, withRuleSet
} from '../src/core/Versus';
import { JobSystem } from '../src/core/JobSystem';
import { JOBS } from '../src/data/jobs';
import { MAPS } from '../src/data/maps';
import { VERSUS_PRESETS } from '../src/data/versus';
import { seededRng } from '../src/core/Rng';
import { decodeRuleSet, encodeRuleSet } from '../src/ui/VersusSetup';

const rules = (over: Partial<MatchRules> = {}): MatchRules => ({ ...DEFAULT_RULES, bannedJobs: [], ...over });
const setup = (over: Partial<VersusSetup> = {}): VersusSetup => ({
  seats: [
    { name: 'Ana', control: 'human', teamId: 'embers', side: 0 },
    { name: 'Ben', control: 'ai', teamId: 'raiders', side: 1 }
  ],
  mapId: 'river_ruins', units: 4, level: 8, victory: 'last', rules: rules(), ...over
});

describe('match rules', () => {
  it('rules from storage or a code: bad values fall back, unknown jobs and monsters drop out', () => {
    expect(normalizeRules(null)).toEqual(rules());
    const r = normalizeRules({ supplies: 99, raise: 'yes', summons: false, weather: 'hail', roundCap: 12, startCt: 'random', bannedJobs: ['ninja', 'ghost', 'wolf', 'ninja', 'archer'], dupes: 'unique', extra: 1 });
    expect(r).toEqual(rules({ summons: false, startCt: 'random', bannedJobs: ['archer', 'ninja'], dupes: 'unique' }));
    expect(normalizeRules({ roundCap: 20, weather: 'fog', supplies: 0 })).toMatchObject({ roundCap: 20, weather: 'fog', supplies: 0 });
  });

  it('banned jobs and duplicates are checked against each team, as fielded', () => {
    expect(teamRuleProblem(['knight', 'knight', 'archer'], rules())).toBeNull();
    expect(teamRuleProblem(['knight', 'knight', 'archer'], rules({ dupes: 'unique' }))).toMatch(/more than one Knight/);
    expect(teamRuleProblem(['knight', 'knight', 'knight'], rules({ dupes: 'two' }))).toMatch(/more than two Knights/);
    expect(teamRuleProblem(['knight', 'archer'], rules({ bannedJobs: ['archer'] }))).toBe('an Archer, which is banned');
    // The Ember Circle's first four have a Black Mage; its fifth is a Time Mage
    expect(validateSetup(setup({ rules: rules({ bannedJobs: ['black_mage'] }) }))).toBe(`Ana's team (Ember Circle) has a ${JOBS.black_mage.name}, which is banned.`);
    expect(validateSetup(setup({ rules: rules({ bannedJobs: ['time_mage'] }) }))).toBeNull();
    expect(validateSetup(setup({ units: 5, rules: rules({ bannedJobs: ['time_mage'] }) }))).toMatch(/which is banned/);
  });

  it('supplies: a third Phoenix Feathers, none without raising', () => {
    expect(suppliesFor(rules())).toEqual({ potion: 2, phoenix_feather: 1 });
    expect(suppliesFor(rules({ supplies: 7 }))).toEqual({ potion: 5, phoenix_feather: 2 });
    expect(suppliesFor(rules({ raise: false }))).toEqual({ potion: 3 });
    expect(suppliesFor(rules({ supplies: 0 }))).toEqual({});
  });

  it('weather: none, as picked, or rolled', () => {
    const rng = seededRng(3);
    expect(pickWeather('none', rng)).toBeUndefined();
    expect(pickWeather('snow', rng)).toBe('snow');
    for (let i = 0; i < 10; i++) expect(['rain', 'snow', 'fog']).toContain(pickWeather('random', rng));
  });

  it('no raising, no grand summons, no signatures: taken from every unit for the match', () => {
    const raise = JOBS.white_mage.abilities.find((a) => a.id === 'wm_raise')!;
    const summon = JOBS.summoner.abilities.find((a) => a.charge)!;
    expect(ruledOut(raise, rules({ raise: false }))).toBe(true);
    expect(ruledOut(raise, rules())).toBe(false);
    expect(ruledOut(summon, rules({ summons: false }))).toBe(true);
    const { units } = buildVersusUnits(setup({ rules: rules({ raise: false, summons: false, signatures: false }) }), MAPS.river_ruins());
    const all = units.flatMap((u) => JobSystem.getCombatActionAbilities(u));
    expect(all.some((a) => a.revive || a.rebirth || a.charge)).toBe(false);
    expect(units.every((u) => (u.usedSignatures || []).length > 0)).toBe(true);
    // ...and a mastered job's signature is gone too
    const m = JobSystem.createUnit('m', 'M', 'player', 'squire', 0, 0, 'N', 8);
    m.jobJpEarned = { squire: 5000 };
    expect(JobSystem.getCombatActionAbilities(m).some((a) => a.signature)).toBe(true);
    applyRules(m, rules({ signatures: false }), () => 0);
    expect(JobSystem.getCombatActionAbilities(m).some((a) => a.signature)).toBe(false);
  });

  it('shuffled first turns roll each unit\'s CT from the match\'s dice', () => {
    const roll = (seed: number) => buildVersusUnits(setup({ rules: rules({ startCt: 'random' }) }), MAPS.river_ruins(), seededRng(seed)).units.map((u) => u.ct);
    expect(roll(1)).toEqual(roll(1));
    expect(roll(1)).not.toEqual(roll(2));
    expect(roll(1).every((ct) => ct >= 0 && ct <= 60)).toBe(true);
    expect(buildVersusUnits(setup(), MAPS.river_ruins()).units.every((u) => u.ct === 0)).toBe(true);
  });
});

describe('the round limit', () => {
  it('past it, the side with the bigger share of its HP left wins; a tie is a draw', () => {
    const { units } = buildVersusUnits(setup(), MAPS.river_ruins());
    expect(versusOutcome(units, 11, 10)).toEqual({ winner: null, seats: [] }); // all full: a tie
    expect(versusOutcome(units, 10, 10)).toBeNull(); // not past it yet
    units.find((u) => u.seat === 0)!.currentHp -= 50;
    expect(versusOutcome(units, 11, 10)).toEqual({ winner: 'side1', seats: [1] });
    expect(versusOutcome(units, 11, 0)).toBeNull(); // no limit
  });

  it('the engine calls the match when the limit passes', () => {
    const map = MAPS.river_ruins();
    const grid = new BattleGrid(map);
    const { units, pouches } = buildVersusUnits(setup(), map);
    const battle = new Battle({ units, grid, seed: 9, rules: VERSUS_RULES, versus: 'last', roundCap: 2, pouchOf: (u) => pouches[u.seat ?? 0] });
    const { outcome } = runBattle(battle, (_b, u) => {
      const p = planTurn(u, units, grid, { caution: 'full' });
      return { moveTo: p.moveTo, ability: p.ability, target: p.targetTile, facing: p.facing };
    });
    expect(outcome?.reason).toBe('rounds');
    expect(battle.rounds.round).toBe(3);
  });
});

describe('rule sets', () => {
  it('a setup\'s rule set comes back the same, and keeps the players when applied', () => {
    const s = setup({ units: 3, level: 12, victory: 'leader', rules: rules({ roundCap: 20, bannedJobs: ['ninja'] }) });
    const rs = ruleSetOf(s);
    expect(normalizeRuleSet(JSON.parse(JSON.stringify(rs)))).toEqual(rs);
    const four = withRuleSet(s, { ...rs, seats: 4, sides: [0, 1, 1, 0] }, (i) => ({ name: `P${i + 1}`, control: 'ai', teamId: 'court', side: i }));
    expect(four.seats.map((x) => [x.name, x.side])).toEqual([['Ana', 0], ['Ben', 1], ['P3', 1], ['P4', 0]]);
    expect(four.rules.bannedJobs).toEqual(['ninja']);
    expect(normalizeRuleSet({ seats: 2, sides: [0, 0] })).toBeNull(); // nobody to fight
  });

  it('a setup saved by 0.62 (no rules) loads with the defaults', () => {
    const old = { seats: setup().seats, mapId: 'random', units: 4, level: 8, victory: 'last' };
    expect(normalizeSetup(old)?.rules).toEqual(rules());
    expect(normalizeSetup({ seats: 'x' })).toBeNull();
  });

  it('every preset is a valid rule set; Blitz changes the rules', () => {
    for (const p of VERSUS_PRESETS) expect(normalizeRuleSet({ ...p, mapId: 'random' }), p.id).not.toBeNull();
    expect(VERSUS_PRESETS.find((p) => p.id === 'blitz')?.rules).toMatchObject({ raise: false, roundCap: 15, startCt: 'random' });
  });

  it('a rule code or link round-trips; anything else is refused', async () => {
    const rs = ruleSetOf(setup({ rules: rules({ weather: 'fog', dupes: 'two' }) }));
    const code = await encodeRuleSet(rs);
    expect(code.startsWith('r1.')).toBe(true);
    expect(await decodeRuleSet(code)).toEqual(rs);
    expect(await decodeRuleSet(`https://example.com/play/#r=${code}`)).toEqual(rs);
    await expect(decodeRuleSet('hello')).rejects.toThrow(/rule code/);
    await expect(decodeRuleSet('r1.zzzz')).rejects.toThrow(/damaged/);
  });
});
