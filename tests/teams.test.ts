// The Team Builder's rules (0.64.0): JP the campaign's way, gear to a budget, campaign squads.
import { describe, it, expect } from 'vitest';
import {
  abilityJp, blankMember, gearGil, memberToUnit, normalizeTeam, openJobs, setJobJp, squadToTeam, TeamSpec, unitToMember, validateTeam
} from '../src/core/Teams';
import { JobSystem } from '../src/core/JobSystem';
import { buildVersusUnits, defaultRules, validateSetup, VersusSetup } from '../src/core/Versus';
import { MAPS } from '../src/data/maps';
import { JOBS } from '../src/data/jobs';
import { ITEMS } from '../src/data/items';
import { decodeTeam, encodeTeam } from '../src/ui/TeamBuilder';

const limits = { jp: 1500, gil: 3000 };
const team = (...members: TeamSpec['members']): TeamSpec => ({ name: 'Test', members });

/** A Dragoon the builder's way: Squire 2 opens the Knight, Knight 2 the Dragoon. */
function dragoon(): TeamSpec['members'][number] {
  const m = blankMember('Kes');
  setJobJp(m, 'squire', 100);
  setJobJp(m, 'knight', 100);
  setJobJp(m, 'dragoon', 300);
  m.jobId = 'dragoon';
  m.learned = ['dr_jump'];
  m.gear = { weapon: 'dragon_lance' };
  return m;
}

describe('building a member', () => {
  it('a fresh Squire is a valid team on its own', () => {
    expect(validateTeam(team(blankMember('Ash')), limits, 'built')).toEqual([]);
  });

  it('JP put into a job raises its level and opens the jobs after it, as in the campaign', () => {
    const m = blankMember('Kes');
    expect(openJobs(m)).not.toContain('knight');
    setJobJp(m, 'squire', 100);
    expect(openJobs(m)).toContain('knight');
    expect(openJobs(m)).not.toContain('dragoon');
    expect(validateTeam(team(dragoon()), limits, 'built')).toEqual([]);
    // Taking the Squire JP out locks the Knight: its JP can't have been earned
    const d = dragoon();
    setJobJp(d, 'squire', 50);
    expect(validateTeam(team(d), limits, 'built').join(' ')).toMatch(/has JP in Knight, which needs Squire Lv 2/);
  });

  it('each job\'s abilities are bought with its own JP; taking JP out unlearns the dearest and unequips them', () => {
    const m = blankMember('Ash');
    setJobJp(m, 'squire', 200);
    m.learned = ['sq_stone', 'sq_counter']; // 50 + 120
    m.reaction = 'sq_counter';
    expect(abilityJp(m, 'squire')).toBe(170);
    expect(validateTeam(team(m), limits, 'built')).toEqual([]);
    m.learned.push('sq_move_plus'); // +200: 370 of 200
    expect(validateTeam(team(m), limits, 'built').join(' ')).toMatch(/learned 370 JP of Squire abilities with 200 JP/);
    m.learned.pop();
    setJobJp(m, 'squire', 100); // Counter (120) no longer fits; Throw Stone does
    expect(m.learned).toEqual(['sq_stone']);
    expect(m.reaction).toBeNull();
  });

  it('only what is learned can be equipped, and a secondary needs an action', () => {
    const m = blankMember('Ash');
    m.reaction = 'sq_counter';
    m.secondary = 'knight';
    const issues = validateTeam(team(m), limits, 'built').join(' ');
    expect(issues).toMatch(/reaction isn't learned/);
    expect(issues).toMatch(/secondary skillset/);
  });

  it('the JP budget is per unit; the gil budget per team; a built team buys from the shop', () => {
    const m = blankMember('Ash');
    setJobJp(m, 'squire', 1600);
    expect(validateTeam(team(m), limits, 'built').join(' ')).toMatch(/1600 JP into jobs; the budget is 1500/);
    const rich = team(...[0, 1, 2, 3].map((i) => ({ ...blankMember(`M${i}`), gear: { weapon: 'iron_sword', body: 'chainmail' } })));
    expect(gearGil(rich)).toBe(4 * (ITEMS.iron_sword.price + ITEMS.chainmail.price));
    expect(validateTeam(rich, { jp: 1500, gil: 500 }, 'built').join(' ')).toMatch(/gear costs \d+ gil; the budget is 500/);
    const relic = team({ ...blankMember('R'), gear: { weapon: 'zodiac_blade' } });
    expect(validateTeam(relic, { jp: 1500, gil: 99999 }, 'built').join(' ')).toMatch(/isn't sold/);
    expect(validateTeam(relic, limits, 'campaign')).toEqual([]); // a campaign squad keeps what it owns
  });

  it('gear has to suit the main job', () => {
    const m = { ...blankMember('Vael'), gear: { body: 'chainmail' } };
    setJobJp(m, 'black_mage', 0);
    m.jobId = 'black_mage';
    expect(JobSystem.canEquip({ jobId: 'black_mage' } as never, ITEMS.chainmail)).toBe(false);
    expect(validateTeam(team(m), limits, 'built').join(' ')).toMatch(/can't use Chainmail|can't use/);
  });

  it('a member becomes a unit with what it earned, learned and wears', () => {
    const d = dragoon();
    const u = memberToUnit(d, 'u1', 'player', 10);
    expect(u.jobId).toBe('dragoon');
    expect(u.level).toBe(10);
    expect(JobSystem.jobLevel(u, 'knight')).toBe(2);
    expect(JobSystem.getCombatActionAbilities(u).map((a) => a.id)).toContain('dr_jump');
    expect(u.equipment.weapon?.id).toBe('dragon_lance');
    expect(u.equipment.body).toBeNull(); // nothing bought, nothing worn
    expect(u.currentHp).toBe(u.maxHp);
  });
});

describe('campaign squads and codes', () => {
  it('a save\'s squad: the party first, no beasts, five at most, and valid as a campaign team', () => {
    const mk = (id: string, job: string) => {
      const u = JobSystem.createUnit(id, id, 'player', job, 0, 0, 'N', 6);
      JobSystem.ensureJobPoints(u);
      return u;
    };
    const units = [mk('a', 'squire'), mk('b', 'knight'), mk('c', 'archer'), mk('d', 'dragoon'), mk('e', 'monk'), mk('f', 'thief'), mk('w', 'wolf')];
    const t = squadToTeam(units, ['f', 'c'], 'Slot 1 squad');
    expect(t.members.map((m) => m.name)).toEqual(['c', 'f', 'a', 'b', 'd']);
    expect(t.members[0].level).toBe(6);
    expect(validateTeam(t, limits, 'campaign')).toEqual([]);
    expect(unitToMember(units[1]).jp.squire).toBeGreaterThanOrEqual(100);
  });

  it('a team from storage or a code is cleaned up; garbage is refused', () => {
    expect(normalizeTeam(null)).toBeNull();
    expect(normalizeTeam({ members: [] })).toBeNull();
    const t = normalizeTeam({ name: 'X'.repeat(40), members: [{ name: 'A', jobId: 'squire', jp: { squire: 120, ghost: 5, knight: 'lots' }, learned: ['sq_stone', 7], gear: { weapon: 'iron_sword', head: 'nope' } }] });
    expect(t?.name).toHaveLength(24);
    expect(t?.members[0]).toMatchObject({ jp: { squire: 120 }, learned: ['sq_stone'], gear: { weapon: 'iron_sword' } });
  });

  it('a team code or link round-trips', async () => {
    const t = team(dragoon(), blankMember('Ash'));
    const code = await encodeTeam(t);
    expect(code.startsWith('t1.')).toBe(true);
    expect(await decodeTeam(code)).toEqual(normalizeTeam(t));
    expect(await decodeTeam(`https://x.test/#t=${code}`)).toEqual(normalizeTeam(t));
    await expect(decodeTeam('r1.abc')).rejects.toThrow(/team code/);
  });
});

describe('teams in a match', () => {
  const setup = (custom: VersusSetup['seats'][number]['custom'], over: Partial<VersusSetup> = {}): VersusSetup => ({
    seats: [
      { name: 'Ana', control: 'human', teamId: 'hearth', side: 0, custom },
      { name: 'Ben', control: 'ai', teamId: 'raiders', side: 1 }
    ],
    mapId: 'river_ruins', units: 4, level: 8, victory: 'last', rules: defaultRules(), ...over
  });

  it('a built team must fit the match\'s budgets and be allowed', () => {
    const ok = setup({ source: 'built', spec: team(dragoon(), blankMember('Ash')) });
    expect(validateSetup(ok)).toBeNull();
    expect(validateSetup({ ...ok, rules: { ...defaultRules(), jp: 250 } })).toMatch(/Ana's team \(Test\): Kes puts 500 JP/);
    expect(validateSetup({ ...ok, rules: { ...defaultRules(), sources: { preset: true, built: false, campaign: true } } })).toMatch(/built teams aren't allowed/);
    expect(validateSetup({ ...ok, rules: { ...defaultRules(), bannedJobs: ['dragoon'] } })).toMatch(/Dragoon, which is banned/);
    expect(validateSetup(setup(undefined, { rules: { ...defaultRules(), sources: { preset: false, built: true, campaign: true } } }))).toMatch(/preset teams aren't allowed/);
  });

  it('built units play as built; campaign squads at the match level unless it keeps theirs', () => {
    const map = MAPS.river_ruins();
    const built = buildVersusUnits(setup({ source: 'built', spec: team(dragoon()) }), map).units.filter((u) => u.seat === 0);
    expect(built).toHaveLength(1);
    expect(built[0]).toMatchObject({ jobId: 'dragoon', level: 8, alliance: 'side0', team: 'player' });
    expect(built[0].equippedAbilities.reaction).toBeNull(); // no veteran extras: it has what it learned
    const camp = { source: 'campaign' as const, spec: team({ ...dragoon(), level: 3 }) };
    expect(buildVersusUnits(setup(camp), map).units[0].level).toBe(8);
    expect(buildVersusUnits(setup(camp, { rules: { ...defaultRules(), levelSync: false } }), map).units[0].level).toBe(3);
    expect(JOBS[built[0].jobId].name).toBe(JOBS.dragoon.name);
  });
});
