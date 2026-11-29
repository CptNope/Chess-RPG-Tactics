/**
 * The Team Builder (0.64.0, ADR 0069), inside the versus screen: build teams to the match's JP and
 * gil budgets the campaign's way, keep them in this browser, and share them as team codes.
 */
import { h } from './dom';
import { SoundFX } from '../audio/SoundEffects';
import { JOBS, PLAYER_JOB_IDS } from '../data/jobs';
import { ITEMS } from '../data/items';
import { JOB_LEVEL_JP, JobSystem } from '../core/JobSystem';
import type { Unit } from '../core/types';
import { decodePayload, encodePayload } from '../core/Scenario';
import {
  abilityJp, blankMember, buyableGear, gearGil, jobLevelOf, jpSpent, MAX_JOB_LEVEL, MAX_MEMBERS, memberToUnit, MemberSpec,
  normalizeTeam, openJobs, setJobJp, SLOTS, TeamSpec, unlearn, validateTeam
} from '../core/Teams';
import type { TeamLimits } from '../core/Teams';

const LIBRARY = 'chess_rpg_tactics_teams_v1';
const TEAM_CODE = 't1.';
const JP_STEP = 50;

export interface SavedTeam { id: string; spec: TeamSpec }

export function loadTeams(): SavedTeam[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LIBRARY) || '[]');
    return Array.isArray(raw) ? raw.flatMap((x) => {
      const spec = normalizeTeam(x?.spec);
      return spec && typeof x.id === 'string' ? [{ id: x.id, spec }] : [];
    }) : [];
  } catch { return []; }
}

function storeTeams(list: SavedTeam[]): void {
  try { localStorage.setItem(LIBRARY, JSON.stringify(list)); } catch { /* private mode: not kept */ }
}

/** Adds a team to the library (a new copy) and returns it. */
export function addTeam(spec: TeamSpec): SavedTeam {
  const entry = { id: `tm${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, spec: structuredClone(spec) };
  storeTeams([...loadTeams(), entry]);
  return entry;
}

export async function encodeTeam(t: TeamSpec): Promise<string> {
  return TEAM_CODE + await encodePayload(t);
}

/** A pasted team code or `#t=` link back to a team; throws a readable error. */
export async function decodeTeam(text: string): Promise<TeamSpec> {
  const code = text.trim().replace(/^.*#t=/, '');
  if (!code.startsWith(TEAM_CODE)) throw new Error('That isn\'t a team code.');
  const t = normalizeTeam(await decodePayload(code.slice(TEAM_CODE.length), 40_000));
  if (!t) throw new Error('That team code is damaged.');
  return t;
}

const passiveTag: Record<string, string> = { reaction: 'R', support: 'S', movement: 'M' };

export class TeamBuilder {
  private teams: SavedTeam[] = loadTeams();
  /** The team being edited (a working copy) and which saved team it came from. */
  private draft: TeamSpec | null = null;
  private draftId: string | null = null;
  private member = 0;
  private note = '';
  private code = '';
  private pasting = false;

  constructor(private readonly opts: {
    limits: () => TeamLimits;
    level: () => number;
    rerender: () => void;
    back: () => void;
  }) {}

  /** Opens with a team just received (a `#t=` link): it's added to the library. */
  receive(spec: TeamSpec): void {
    this.teams = loadTeams();
    addTeam(spec);
    this.teams = loadTeams();
    this.note = `"${spec.name || 'A team'}" added to your teams.`;
  }

  reset(): void {
    this.teams = loadTeams();
    this.draft = null;
    this.code = '';
    this.pasting = false;
  }

  private change(fn: () => void): void {
    fn();
    SoundFX.playMenuBlip();
    this.opts.rerender();
  }

  private btn(key: string, text: string, onclick: () => void, extra: Record<string, unknown> = {}): HTMLButtonElement {
    return h('button', { class: 'ws-btn', 'data-k': key, onclick: () => this.change(onclick), ...extra }, text);
  }

  render(): HTMLElement {
    return this.draft ? this.renderEditor(this.draft) : this.renderList();
  }

  // ---------------------------------------------------------------------------
  // The library
  // ---------------------------------------------------------------------------

  private renderList(): HTMLElement {
    const limits = this.opts.limits();
    return h('div', { class: 'tb' },
      h('p', { class: 'vs-intro' }, `Build a team the campaign's way: put JP into jobs to raise them and open the next ones, learn abilities with each job's JP, and buy gear. This match allows ${limits.jp} JP a unit and ${limits.gil} gil a team (change them under More rules).`),
      h('div', { class: 'vs-share' },
        this.btn('tb-new', '+ New team', () => {
          this.draft = { name: `Team ${this.teams.length + 1}`, members: [blankMember('Ash'), blankMember('Bryn'), blankMember('Cass'), blankMember('Dell')] };
          this.draftId = null;
          this.member = 0;
          this.note = '';
        }, { class: 'ws-btn ws-primary' }),
        this.btn('tb-paste', 'Use a team code', () => { this.pasting = !this.pasting; this.code = ''; })),
      this.pasting ? h('div', { class: 'vs-panel' },
        h('input', { class: 'ws-input vs-code', type: 'text', placeholder: 'Paste a team code or link', 'aria-label': 'Team code', 'data-k': 'tb-code-in' }),
        h('button', {
          class: 'ws-btn ws-primary', 'data-k': 'tb-code-ok', onclick: () => {
            const text = (document.querySelector('[data-k="tb-code-in"]') as HTMLInputElement | null)?.value || '';
            decodeTeam(text).then((spec) => this.change(() => { this.receive(spec); this.pasting = false; }))
              .catch((e: Error) => this.change(() => { this.note = e.message; }));
          }
        }, 'Add it')) : null,
      this.code ? h('div', { class: 'vs-panel' },
        h('input', { class: 'ws-input vs-code', type: 'text', readonly: true, value: this.code, 'aria-label': 'Team code', 'data-k': 'tb-code-out', onfocus: (e: Event) => (e.target as HTMLInputElement).select() }),
        this.btn('tb-code-done', 'Done', () => { this.code = ''; })) : null,
      h('p', { class: 'vs-note', 'aria-live': 'polite' }, this.note),
      this.teams.length ? h('div', { class: 'tb-list' }, ...this.teams.map((t) => {
        const issues = validateTeam(t.spec, limits, 'built');
        return h('section', { class: 'tb-card' + (issues.length ? ' invalid' : ''), 'aria-label': t.spec.name },
          h('h3', {}, t.spec.name || 'Unnamed team'),
          h('p', { class: 'vs-roster' }, t.spec.members.map((m) => `${m.name} (${JOBS[m.jobId]?.name || m.jobId})`).join(' · ')),
          h('p', { class: 'vs-blurb' }, issues.length ? `Not playable under these rules: ${issues[0]}` : `Fits these rules: ${t.spec.members.reduce((n, m) => Math.max(n, jpSpent(m)), 0)} JP at most, ${gearGil(t.spec)} gil of gear.`),
          h('div', { class: 'vs-share' },
            this.btn(`tb-edit-${t.id}`, 'Edit', () => { this.draft = structuredClone(t.spec); this.draftId = t.id; this.member = 0; this.note = ''; }),
            this.btn(`tb-copy-${t.id}`, 'Copy', () => { addTeam({ ...t.spec, name: `${t.spec.name} (copy)`.slice(0, 24) }); this.teams = loadTeams(); }),
            h('button', {
              class: 'ws-btn', 'data-k': `tb-share-${t.id}`, onclick: () => {
                void encodeTeam(t.spec).then((code) => {
                  this.code = code;
                  navigator.clipboard?.writeText(code).then(() => { this.note = 'Team code copied.'; }, () => { this.note = 'Copy this code and send it.'; }).finally(() => this.opts.rerender());
                });
              }
            }, 'Share code'),
            this.btn(`tb-del-${t.id}`, 'Delete', () => {
              storeTeams(this.teams.filter((x) => x.id !== t.id));
              this.teams = loadTeams();
              this.note = `"${t.spec.name}" deleted.`;
            }, { class: 'ws-btn ws-danger' })));
      })) : h('p', { class: 'vs-blurb' }, 'No teams yet.'),
      h('div', { class: 'result-actions vs-actions' }, this.btn('tb-back', 'Back to versus', () => this.opts.back(), { class: 'primary' })));
  }

  // ---------------------------------------------------------------------------
  // The editor
  // ---------------------------------------------------------------------------

  private renderEditor(t: TeamSpec): HTMLElement {
    const limits = this.opts.limits();
    const level = this.opts.level();
    const m = t.members[Math.min(this.member, t.members.length - 1)];
    const issues = validateTeam(t, limits, 'built');
    const gilLeft = limits.gil - gearGil(t);
    return h('div', { class: 'tb' },
      h('div', { class: 'vs-settings' },
        h('label', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'Team name'),
          h('input', { class: 'ws-input', type: 'text', maxlength: '24', value: t.name, 'data-k': 'tb-name', onchange: (e: Event) => this.change(() => { t.name = (e.target as HTMLInputElement).value.slice(0, 24); }) })),
        h('div', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'Gil for gear'),
          h('span', { class: 'tb-budget' + (gilLeft < 0 ? ' over' : '') }, `${gilLeft} of ${limits.gil} left`))),
      h('div', { class: 'ws-seg tb-tabs', role: 'tablist', 'aria-label': 'Members' },
        ...t.members.map((x, i) => h('button', {
          class: 'ws-btn' + (x === m ? ' active' : ''), role: 'tab', 'aria-selected': String(x === m), 'data-k': `tb-m-${i}`,
          onclick: () => this.change(() => { this.member = i; })
        }, `${i === 0 ? '♛ ' : ''}${x.name || '?'}`)),
        t.members.length < MAX_MEMBERS ? this.btn('tb-add', '+ Add', () => {
          t.members.push(blankMember(['Eko', 'Fen', 'Gale', 'Hollis', 'Ivo'][t.members.length] || 'New'));
          this.member = t.members.length - 1;
        }) : null),
      this.memberPanel(t, m, limits.jp, level),
      issues.length ? h('ul', { class: 'tb-issues', 'aria-live': 'polite' }, ...issues.slice(0, 6).map((x) => h('li', {}, x))) : h('p', { class: 'vs-note' }, 'This team fits the match’s budgets.'),
      h('div', { class: 'result-actions vs-actions' },
        this.btn('tb-cancel', 'Cancel', () => { this.draft = null; }),
        this.btn('tb-save', 'Save team', () => {
          const list = loadTeams();
          if (this.draftId && list.some((x) => x.id === this.draftId)) storeTeams(list.map((x) => (x.id === this.draftId ? { id: x.id, spec: t } : x)));
          else this.draftId = addTeam(t).id;
          this.teams = loadTeams();
          this.note = `"${t.name}" saved${issues.length ? ', but it doesn’t fit this match’s rules yet' : ''}.`;
          this.draft = null;
        }, { class: 'primary' })));
  }

  private memberPanel(t: TeamSpec, m: MemberSpec, jpBudget: number, level: number): HTMLElement {
    const jpLeft = jpBudget - jpSpent(m);
    const open = new Set(openJobs(m));
    const u = memberToUnit(m, 'preview', 'player', level);
    const usable = buyableGear().filter((it) => jobCan(m.jobId, it.id));
    const learnedOf = (type: 'reaction' | 'support' | 'movement') => PLAYER_JOB_IDS.flatMap((j) => JOBS[j].abilities.filter((a) => a.type === type && m.learned.includes(a.id)));
    const secondaries = PLAYER_JOB_IDS.filter((j) => j !== m.jobId && JOBS[j].abilities.some((a) => a.type === 'action' && m.learned.includes(a.id)));
    const select = (key: string, label: string, value: string | null, options: [string, string][], set: (v: string | null) => void) =>
      h('label', { class: 'ws-field' }, h('span', { class: 'ws-label' }, label),
        h('select', { class: 'hud-select', 'data-k': key, onchange: (e: Event) => this.change(() => set((e.target as HTMLSelectElement).value || null)) },
          h('option', { value: '', selected: !value }, '— none —'),
          ...options.map(([v, text]) => h('option', { value: v, selected: v === value }, text))));
    const withJp = PLAYER_JOB_IDS.filter((j) => (m.jp[j] || 0) > 0 || j === m.jobId);
    return h('div', { class: 'tb-member' },
      h('div', { class: 'vs-settings' },
        h('label', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'Name'),
          h('input', { class: 'ws-input', type: 'text', maxlength: '16', value: m.name, 'data-k': 'tb-mname', onchange: (e: Event) => this.change(() => { m.name = (e.target as HTMLInputElement).value.trim().slice(0, 16); }) })),
        h('label', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'Main job'),
          h('select', {
            class: 'hud-select', 'data-k': 'tb-job', onchange: (e: Event) => this.change(() => {
              m.jobId = (e.target as HTMLSelectElement).value;
              if (m.secondary === m.jobId) m.secondary = null;
              for (const slot of SLOTS) if (m.gear[slot] && !jobCan(m.jobId, m.gear[slot]!)) delete m.gear[slot];
            })
          }, ...PLAYER_JOB_IDS.map((j) => h('option', { value: j, selected: j === m.jobId, disabled: !open.has(j) && j !== m.jobId }, `${JOBS[j].name}${open.has(j) ? '' : ' (locked)'}`)))),
        h('div', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'JP into jobs'),
          h('span', { class: 'tb-budget' + (jpLeft < 0 ? ' over' : '') }, `${jpLeft} of ${jpBudget} left`)),
        t.members.length > 1 ? h('div', { class: 'ws-field' }, h('span', { class: 'ws-label' }, ' '),
          this.btn('tb-remove', 'Remove member', () => { t.members.splice(t.members.indexOf(m), 1); this.member = 0; }, { class: 'ws-btn ws-danger' })) : null),
      h('p', { class: 'vs-hint' }, `At Lv ${level}: HP ${u.maxHp} · MP ${u.maxMp} · Move ${u.move} · Jump ${u.jump} · Speed ${u.speed} · Evade ${u.evasion}%`),
      h('details', { class: 'tb-section', open: true },
        h('summary', {}, 'Jobs: JP earned and job level'),
        h('div', { class: 'tb-jobs' }, ...PLAYER_JOB_IDS.map((j) => {
          const jp = m.jp[j] || 0;
          const lv = jobLevelOf(m, j);
          const unlocked = open.has(j) || jp > 0;
          const next = JOB_LEVEL_JP.find((x) => x > jp);
          return h('div', { class: 'tb-job' + (unlocked ? '' : ' locked') + (j === m.jobId ? ' main' : '') },
            h('span', { class: 'tb-job-name' }, JOBS[j].name),
            h('span', { class: 'tb-job-lv' }, unlocked ? `Lv ${lv >= MAX_JOB_LEVEL ? '★' : lv} · ${jp}` : needs(m, j)),
            h('button', { class: 'ws-btn', 'data-k': `tb-jp-${j}-`, 'aria-label': `${JOBS[j].name}: ${JP_STEP} JP less`, disabled: jp <= 0, onclick: () => this.change(() => setJobJp(m, j, jp - JP_STEP)) }, '−'),
            h('button', { class: 'ws-btn', 'data-k': `tb-jp-${j}+`, 'aria-label': `${JOBS[j].name}: ${JP_STEP} JP more`, disabled: !unlocked || jpLeft < JP_STEP, onclick: () => this.change(() => setJobJp(m, j, jp + JP_STEP)) }, '+'),
            h('button', {
              class: 'ws-btn', 'data-k': `tb-jp-${j}^`, 'aria-label': `${JOBS[j].name}: up a level`, disabled: !unlocked || next === undefined || jpLeft < (next ?? 0) - jp,
              onclick: () => this.change(() => setJobJp(m, j, next ?? jp))
            }, 'Lv+'));
        }))),
      h('details', { class: 'tb-section', open: true },
        h('summary', {}, 'Abilities: bought with each job’s JP'),
        ...withJp.map((j) => {
          const left = (m.jp[j] || 0) - abilityJp(m, j);
          return h('div', { class: 'tb-abilities' },
            h('span', { class: 'ws-label' }, `${JOBS[j].name}: ${left} JP to spend`),
            h('div', { class: 'vs-bans' }, ...JOBS[j].abilities.map((a) => {
              const on = m.learned.includes(a.id);
              return h('button', {
                class: 'ws-btn tb-ab' + (on ? ' active' : ''), 'aria-pressed': String(on), 'data-k': `tb-ab-${a.id}`, title: a.description,
                disabled: !on && a.jpCost > left,
                onclick: () => this.change(() => { if (on) unlearn(m, a.id); else m.learned = [...m.learned, a.id]; })
              }, `${passiveTag[a.type] ? `[${passiveTag[a.type]}] ` : ''}${a.name} · ${a.jpCost}`);
            })));
        })),
      h('div', { class: 'vs-settings' },
        select('tb-sec', 'Secondary skillset', m.secondary, secondaries.map((j) => [j, JOBS[j].name]), (v) => { m.secondary = v; }),
        select('tb-react', 'Reaction', m.reaction, learnedOf('reaction').map((a) => [a.id, a.name]), (v) => { m.reaction = v; }),
        select('tb-support', 'Support', m.support, learnedOf('support').map((a) => [a.id, a.name]), (v) => { m.support = v; }),
        select('tb-move', 'Movement', m.movement, learnedOf('movement').map((a) => [a.id, a.name]), (v) => { m.movement = v; })),
      h('div', { class: 'vs-settings' }, ...SLOTS.map((slot) =>
        select(`tb-gear-${slot}`, slot[0].toUpperCase() + slot.slice(1), m.gear[slot] || null,
          usable.filter((it) => it.slot === slot).map((it) => [it.id, `${it.name} · ${it.price}`]),
          (v) => { if (v) m.gear[slot] = v; else delete m.gear[slot]; }))));
  }
}

/** True when the job can wear the item. */
function jobCan(jobId: string, itemId: string): boolean {
  const it = ITEMS[itemId];
  return !!it && JobSystem.canEquip({ jobId } as Unit, it);
}

/** What a locked job needs, short. */
function needs(m: MemberSpec, jobId: string): string {
  const pre = JOBS[jobId].prerequisites || [];
  return 'needs ' + pre.filter((p) => jobLevelOf(m, p.jobId) < p.level).map((p) => `${JOBS[p.jobId].name} ${p.level}`).join(', ');
}
