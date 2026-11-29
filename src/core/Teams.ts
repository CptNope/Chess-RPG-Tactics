/**
 * Versus teams (0.64.0, ADR 0069): a team as data, in one format whether it was built in the Team
 * Builder or taken from a campaign save. A team travels as a team code (`t1.`), and nothing
 * trusts one: every unit is rebuilt with JobSystem and checked against the match's rules.
 *
 * The builder spends JP the campaign's way. JP put into a job is JP *earned* there: it raises the
 * job's level, and the levels unlock the next jobs in the tree. Each job's abilities are bought
 * with that job's JP. So a Dragoon pays for the Squire and Knight levels on its way.
 */
import type { EquipmentSlot, Item, Unit } from './types';
import { JobSystem, MAX_JOB_LEVEL } from './JobSystem';
import { JOBS, PLAYER_JOB_IDS } from '../data/jobs';
import { ITEMS } from '../data/items';
import { shopStock } from './Economy';

export const MAX_MEMBERS = 5;
export const SLOTS: EquipmentSlot[] = ['weapon', 'shield', 'head', 'body', 'accessory'];
export type TeamSource = 'built' | 'campaign';

export interface MemberSpec {
  name: string;
  /** The main job. */
  jobId: string;
  /** JP earned per job: the job levels, and what each job's abilities are bought with. */
  jp: Record<string, number>;
  /** Abilities learned, from any job. */
  learned: string[];
  secondary: string | null;
  reaction: string | null;
  support: string | null;
  movement: string | null;
  gear: Partial<Record<EquipmentSlot, string>>;
  /** A campaign unit's own level, used when the match doesn't level-sync. */
  level?: number;
}

export interface TeamSpec {
  name: string;
  members: MemberSpec[];
}

/** What the builder can buy: everything a shop sells, nothing unique, no beast gear. */
export function buyableGear(): Item[] {
  return shopStock(3).filter((it) => !it.beast);
}

const BUYABLE = () => new Set(buyableGear().map((it) => it.id));

/** A fresh member: a Squire with nothing spent. */
export function blankMember(name: string): MemberSpec {
  return { name, jobId: 'squire', jp: {}, learned: [], secondary: null, reaction: null, support: null, movement: null, gear: {} };
}

/** JP a member has put into jobs. */
export const jpSpent = (m: MemberSpec) => Object.values(m.jp).reduce((t, n) => t + (n || 0), 0);

/** JP a member has spent on one job's abilities. */
export function abilityJp(m: MemberSpec, jobId: string): number {
  return (JOBS[jobId]?.abilities || []).filter((a) => m.learned.includes(a.id)).reduce((t, a) => t + a.jpCost, 0);
}

/** Gil a team's gear costs. */
export function gearGil(t: TeamSpec): number {
  return t.members.reduce((sum, m) => sum + SLOTS.reduce((s, slot) => s + (m.gear[slot] ? ITEMS[m.gear[slot]!]?.price || 0 : 0), 0), 0);
}

/** A member as a unit, at a level, for checking or for the match. */
export function memberToUnit(m: MemberSpec, id: string, team: Unit['team'], level: number, x = 0, z = 0): Unit {
  const u = JobSystem.createUnit(id, m.name, team, JOBS[m.jobId] ? m.jobId : 'squire', x, z, 'N', level);
  u.jobJpEarned = { ...m.jp };
  u.jobPoints = Object.fromEntries(PLAYER_JOB_IDS.map((j) => [j, Math.max(0, (m.jp[j] || 0) - abilityJp(m, j))]));
  u.unlockedAbilities = Object.fromEntries(m.learned.map((a) => [a, true]));
  u.equippedAbilities = { primaryJobId: u.jobId, secondaryJobId: m.secondary, reaction: m.reaction, support: m.support, movement: m.movement };
  for (const slot of SLOTS) u.equipment[slot] = m.gear[slot] ? ITEMS[m.gear[slot]!] || null : null;
  JobSystem.recalculateDerivedStats(u);
  u.currentHp = u.maxHp;
  u.currentMp = u.maxMp;
  return u;
}

/** Jobs a member can take as its main job: their prerequisites met with the JP it has put in. */
export function openJobs(m: MemberSpec): string[] {
  const u = { jobJpEarned: m.jp, jobId: '' } as unknown as Unit;
  return PLAYER_JOB_IDS.filter((j) => JobSystem.missingPrerequisites(u, j).length === 0);
}

/** A member's level in a job. */
export const jobLevelOf = (m: MemberSpec, jobId: string) => JobSystem.jobLevel({ jobJpEarned: m.jp } as unknown as Unit, jobId);

export interface TeamLimits {
  /** JP each built unit may put into jobs; ignored for campaign squads. */
  jp: number;
  /** Gil a built team may spend on gear; ignored for campaign squads. */
  gil: number;
}

/**
 * Every reason a team can't be played, empty when it can. A campaign squad keeps what it earned,
 * learned and owns, so only built teams are held to the budgets, the job tree and the shop; both
 * must be whole (real jobs, abilities and gear, and only learned abilities equipped).
 */
export function validateTeam(t: TeamSpec, limits: TeamLimits, source: TeamSource): string[] {
  const out: string[] = [];
  const built = source === 'built';
  if (!t.name.trim()) out.push('The team needs a name.');
  if (!t.members.length) out.push('The team has nobody in it.');
  if (t.members.length > MAX_MEMBERS) out.push(`A team has at most ${MAX_MEMBERS} members.`);
  const buyable = BUYABLE();
  t.members.forEach((m, i) => {
    const who = m.name.trim() || `Member ${i + 1}`;
    if (!m.name.trim()) out.push(`Member ${i + 1} needs a name.`);
    const job = JOBS[m.jobId];
    if (!job || job.monster) { out.push(`${who}: unknown job.`); return; }
    for (const [j, n] of Object.entries(m.jp)) if (!JOBS[j] || JOBS[j].monster || !Number.isFinite(n) || n < 0) out.push(`${who}: bad JP for ${j}.`);
    if (built && jpSpent(m) > limits.jp) out.push(`${who} puts ${jpSpent(m)} JP into jobs; the budget is ${limits.jp}.`);
    // JP can only be earned in a job that's open: each job with JP needs its prerequisites. A
    // campaign unit earned its JP and abilities in play (recruits arrive knowing some), so these
    // checks are the builder's
    if (built) for (const j of Object.keys(m.jp)) {
      if (j === m.jobId || !JOBS[j] || !(m.jp[j] > 0)) continue;
      const miss = JobSystem.missingPrerequisites({ jobJpEarned: m.jp } as unknown as Unit, j);
      if (miss.length) out.push(`${who} has JP in ${JOBS[j].name}, which needs ${miss.map((p) => `${JOBS[p.jobId].name} Lv ${p.level}`).join(', ')}.`);
    }
    if (built && !openJobs(m).includes(m.jobId)) {
      const miss = JobSystem.missingPrerequisites({ jobJpEarned: m.jp } as unknown as Unit, m.jobId).map((p) => `${JOBS[p.jobId].name} Lv ${p.level}`).join(', ');
      out.push(`${who} can't be a ${job.name} yet: needs ${miss}.`);
    }
    // Learned abilities: real, and paid for out of their own job's JP
    const owner = (id: string) => PLAYER_JOB_IDS.find((j) => JOBS[j].abilities.some((a) => a.id === id));
    for (const id of m.learned) if (!owner(id)) out.push(`${who}: unknown ability ${id}.`);
    if (built) for (const j of PLAYER_JOB_IDS) {
      const spent = abilityJp(m, j);
      if (spent > (m.jp[j] || 0)) out.push(`${who} learned ${spent} JP of ${JOBS[j].name} abilities with ${m.jp[j] || 0} JP there.`);
    }
    // What's equipped has to be learned, of the right kind
    if (m.secondary) {
      if (m.secondary === m.jobId || !JOBS[m.secondary] || !JOBS[m.secondary].abilities.some((a) => a.type === 'action' && m.learned.includes(a.id))) out.push(`${who}: no actions learned for that secondary skillset.`);
    }
    for (const kind of ['reaction', 'support', 'movement'] as const) {
      const id = m[kind];
      if (id && !(m.learned.includes(id) && JobSystem.findAbility(id)?.type === kind)) out.push(`${who}: that ${kind} isn't learned.`);
    }
    // Gear the main job can use; a built team's from the shop
    for (const slot of SLOTS) {
      const id = m.gear[slot];
      if (!id) continue;
      const item = ITEMS[id];
      if (!item || item.slot !== slot) out.push(`${who}: unknown ${slot}.`);
      else if (!JobSystem.canEquip({ jobId: m.jobId } as Unit, item)) out.push(`${who}: a ${job.name} can't use ${item.name}.`);
      else if (built && !buyable.has(id)) out.push(`${who}: ${item.name} isn't sold.`);
    }
  });
  if (built && gearGil(t) > limits.gil) out.push(`The gear costs ${gearGil(t)} gil; the budget is ${limits.gil}.`);
  return out;
}

/** A campaign unit as a member: everything it has earned, learned and wears. */
export function unitToMember(u: Unit): MemberSpec {
  const learned = Object.keys(u.unlockedAbilities || {}).filter((id) => u.unlockedAbilities[id] && PLAYER_JOB_IDS.some((j) => JOBS[j].abilities.some((a) => a.id === id)));
  const gear: MemberSpec['gear'] = {};
  for (const slot of SLOTS) if (u.equipment?.[slot]?.id && ITEMS[u.equipment[slot]!.id]) gear[slot] = u.equipment[slot]!.id;
  return {
    name: String(u.name || 'Ally').slice(0, 16),
    jobId: u.jobId,
    jp: Object.fromEntries(Object.entries(u.jobJpEarned || {}).filter(([j, n]) => JOBS[j] && !JOBS[j].monster && n > 0)),
    learned,
    secondary: u.equippedAbilities?.secondaryJobId || null,
    reaction: u.equippedAbilities?.reaction || null,
    support: u.equippedAbilities?.support || null,
    movement: u.equippedAbilities?.movement || null,
    gear,
    level: u.level
  };
}

/** A save's squad as a team: the party picked last, else the first five; beasts stay home. */
export function squadToTeam(units: Unit[], party: string[] | undefined, name: string): TeamSpec {
  const people = units.filter((u) => u.team === 'player' && JOBS[u.jobId] && !JOBS[u.jobId].monster);
  const ordered = party?.length ? [...people.filter((u) => party.includes(u.id)), ...people.filter((u) => !party.includes(u.id))] : people;
  return { name, members: ordered.slice(0, MAX_MEMBERS).map(unitToMember) };
}

/** A team read from storage or a code: shaped right, or null. The rules are checked separately. */
export function normalizeTeam(raw: unknown): TeamSpec | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.members) || !r.members.length) return null;
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
  const idOrNull = (v: unknown) => (typeof v === 'string' && v ? v : null);
  const members = r.members.slice(0, MAX_MEMBERS).map((x): MemberSpec | null => {
    if (!x || typeof x !== 'object') return null;
    const m = x as Record<string, unknown>;
    const jp: Record<string, number> = {};
    if (m.jp && typeof m.jp === 'object') for (const [j, n] of Object.entries(m.jp)) if (JOBS[j] && Number.isFinite(Number(n))) jp[j] = Math.max(0, Math.round(Number(n)));
    const gear: MemberSpec['gear'] = {};
    if (m.gear && typeof m.gear === 'object') for (const slot of SLOTS) { const g = (m.gear as Record<string, unknown>)[slot]; if (typeof g === 'string' && ITEMS[g]) gear[slot] = g; }
    return {
      name: str(m.name, 16), jobId: str(m.jobId, 40), jp,
      learned: Array.isArray(m.learned) ? [...new Set(m.learned.filter((a): a is string => typeof a === 'string'))] : [],
      secondary: idOrNull(m.secondary), reaction: idOrNull(m.reaction), support: idOrNull(m.support), movement: idOrNull(m.movement), gear,
      ...(Number.isInteger(m.level) && (m.level as number) >= 1 && (m.level as number) <= 99 ? { level: m.level as number } : {})
    };
  });
  if (members.some((m) => !m)) return null;
  return { name: str(r.name, 24), members: members as MemberSpec[] };
}

/** Puts JP into a job, or takes it out: abilities it can no longer pay for are unlearned, and unequipped. */
export function setJobJp(m: MemberSpec, jobId: string, amount: number): void {
  const n = Math.max(0, Math.round(amount));
  if (n) m.jp[jobId] = n;
  else delete m.jp[jobId];
  // Unlearn from the dearest down until the job's abilities fit
  const mine = (JOBS[jobId]?.abilities || []).filter((a) => m.learned.includes(a.id)).sort((a, b) => b.jpCost - a.jpCost);
  let spent = abilityJp(m, jobId);
  for (const a of mine) {
    if (spent <= n) break;
    unlearn(m, a.id);
    spent -= a.jpCost;
  }
}

export function unlearn(m: MemberSpec, id: string): void {
  m.learned = m.learned.filter((x) => x !== id);
  for (const kind of ['reaction', 'support', 'movement'] as const) if (m[kind] === id) m[kind] = null;
  if (m.secondary && !JOBS[m.secondary]?.abilities.some((a) => a.type === 'action' && m.learned.includes(a.id))) m.secondary = null;
}

/** The highest level a job reaches with this much JP. */
export const levelForJp = (jp: number) => JobSystem.jobLevel({ jobJpEarned: { x: jp } } as unknown as Unit, 'x');
export { MAX_JOB_LEVEL };
