/**
 * The versus screen (0.62.0): pick a preset rule set, then set each player's seat, team and side,
 * the map, units per player, level and victory. The last setup is kept per browser, so a rematch
 * with friends is one press. See ADR 0067.
 *
 * 0.63.0 (ADR 0068): every match rule is a setting (More rules), and a rule set can be saved by
 * name or shared as a code.
 */
import { h } from './dom';
import { SoundFX } from '../audio/SoundEffects';
import { focusablesIn } from '../input/FocusNav';
import { MAPS } from '../data/maps';
import { PRESET_TEAMS, VERSUS_MAP_IDS, VERSUS_PRESETS } from '../data/versus';
import { JOBS, PLAYER_JOB_IDS } from '../data/jobs';
import { WEATHER } from '../core/Weather';
import { decodePayload, encodePayload } from '../core/Scenario';
import { SaveManager } from '../core/SaveManager';
import { squadToTeam, TeamSpec } from '../core/Teams';
import { loadTeams, TeamBuilder } from './TeamBuilder';
import {
  defaultRules, DupeRule, MatchRules, MAX_LEVEL, MAX_SEATS, MAX_SUPPLIES, MAX_UNITS, MIN_LEVEL, MIN_SEATS, normalizeRules, normalizeRuleSet, normalizeSetup,
  clockText, GIL_STEP, GRACES, JP_STEP, MAX_GIL, MAX_JP, ROUND_CAPS, RuleSet, TIME_BANKS, TURN_TIMERS, ruleSetOf, SEAT_CSS, SeatControl, suppliesFor, validateSetup, VersusSeat, VersusSetup, VersusVictory, WeatherRule, WEATHER_RULES, withRuleSet
} from '../core/Versus';

const STORE = 'chess_rpg_tactics_versus_v1';
const RULESETS = 'chess_rpg_tactics_rulesets_v1';
/** Rule codes start with this, so a pasted link or bare code both work. */
const RULE_CODE = 'r1.';

/** A rule set saved in this browser (0.63.0). */
interface SavedRuleSet { id: string; name: string; set: RuleSet }

function loadRuleSets(): SavedRuleSet[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RULESETS) || '[]') as SavedRuleSet[];
    return Array.isArray(raw) ? raw.flatMap((x) => {
      const set = normalizeRuleSet(x?.set);
      return set && typeof x.name === 'string' ? [{ id: String(x.id), name: x.name.slice(0, 24), set }] : [];
    }) : [];
  } catch { return []; }
}

function storeRuleSets(list: SavedRuleSet[]): void {
  try { localStorage.setItem(RULESETS, JSON.stringify(list)); } catch { /* private mode: not kept */ }
}

/** A rule set as text to copy and paste. */
export async function encodeRuleSet(rs: RuleSet): Promise<string> {
  return RULE_CODE + await encodePayload(rs);
}

/** A pasted rule code or a `#r=` link back to a rule set; throws a readable error. */
export async function decodeRuleSet(text: string): Promise<RuleSet> {
  const code = text.trim().replace(/^.*#r=/, '');
  if (!code.startsWith(RULE_CODE)) throw new Error('That isn\'t a rule code.');
  const rs = normalizeRuleSet(await decodePayload(code.slice(RULE_CODE.length), 20_000));
  if (!rs) throw new Error('That rule code is damaged.');
  return rs;
}

const ruleKey = (rs: RuleSet) => JSON.stringify({ ...rs, mapId: undefined });
const presetSet = (p: (typeof VERSUS_PRESETS)[number], mapId: string): RuleSet =>
  ({ seats: p.seats, sides: p.sides, units: p.units, level: p.level, victory: p.victory, mapId, rules: normalizeRules({ ...defaultRules(), ...p.rules }) });
const SIDE_NAMES = ['A', 'B', 'C', 'D'];
const DEFAULT_TEAMS = ['hearth', 'raiders', 'thornwood', 'stormbreak'];

export function defaultSetup(): VersusSetup {
  return {
    seats: [0, 1].map((i) => ({ name: `Player ${i + 1}`, control: 'human' as SeatControl, teamId: DEFAULT_TEAMS[i], side: i })),
    mapId: 'random', units: 4, level: 8, victory: 'last', rules: defaultRules()
  };
}

/** The setup saved last time, if it still makes a valid match. */
export function loadSetup(): VersusSetup {
  try {
    const s = normalizeSetup(JSON.parse(localStorage.getItem(STORE) || 'null'));
    if (s) return s;
  } catch { /* storage blocked or old data: start fresh */ }
  return defaultSetup();
}

function saveSetup(s: VersusSetup): void {
  try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* private mode: not kept */ }
}

let mapNames: Record<string, string> | null = null;
const mapName = (id: string) => {
  mapNames ||= Object.fromEntries(VERSUS_MAP_IDS.map((m) => [m, MAPS[m]().name]));
  return mapNames[id] || id;
};

export class VersusSetupScreen {
  private el: HTMLElement | null = null;
  private setup: VersusSetup = loadSetup();
  private saved: SavedRuleSet[] = loadRuleSets();
  /** More rules shown, the name being typed to save, the code shown or being pasted, and a note. */
  private moreOpen = false;
  private saveName = '';
  private code = '';
  private note = '';
  /** What the rule-set row shows under its buttons. */
  private panel: 'none' | 'save' | 'paste' | 'code' = 'none';
  /** The setup, or the Team Builder (0.64.0). */
  private view: 'setup' | 'teams' = 'setup';
  /** Online settings show (grace, blind pick) when the screen sets up an online room (0.65.0). */
  protected online = false;
  private builder = new TeamBuilder({
    limits: () => this.setup.rules,
    level: () => this.setup.level,
    rerender: () => this.render(),
    back: () => { this.view = 'setup'; this.refreshTeams(); this.render(); }
  });

  constructor(private readonly opts: { start: (s: VersusSetup) => void; back: () => void; focus: (el: HTMLElement | null) => void }) {}

  get isOpen(): boolean {
    return !!this.el;
  }

  /** Opens the screen; with a rule set (a `#r=` link), plays under it; with a team (`#t=`), adds it to the builder. */
  open(incoming?: RuleSet, team?: TeamSpec): void {
    this.setup = loadSetup();
    this.saved = loadRuleSets();
    this.view = 'setup';
    this.builder.reset();
    this.refreshTeams();
    if (team) {
      this.builder.receive(team);
      this.view = 'teams';
    }
    this.code = '';
    this.panel = 'none';
    this.note = '';
    if (incoming) {
      this.setup = withRuleSet(this.setup, incoming, (i) => this.newSeat(i));
      this.moreOpen = true;
      this.note = 'Rule set loaded from a link.';
    }
    this.el = h('div', { id: 'versus-screen', class: 'modal-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'versus-title' });
    document.body.appendChild(this.el);
    document.body.classList.add('versus-open');
    this.render();
    this.opts.focus(this.el.querySelector<HTMLElement>('[data-k="start"]'));
  }

  close(): void {
    this.el?.remove();
    this.el = null;
    document.body.classList.remove('versus-open');
  }

  /** Seats that brought a team from the builder get its latest version; one deleted since goes back to a preset. */
  private refreshTeams(): void {
    const teams = loadTeams();
    for (const [i, seat] of this.setup.seats.entries()) {
      if (seat.custom?.source !== 'built') continue;
      const t = teams.find((x) => x.id === seat.custom!.ref);
      if (t) seat.custom = { source: 'built', ref: t.id, spec: structuredClone(t.spec) };
      else { delete seat.custom; seat.teamId = DEFAULT_TEAMS[i] || PRESET_TEAMS[0].id; }
    }
    saveSetup(this.setup);
  }

  /** The teams a seat can bring: presets, built teams, campaign squads, as the rules allow. */
  private teamOptions(): HTMLElement[] {
    const src = this.setup.rules.sources;
    const groups: HTMLElement[] = [];
    if (src.preset) groups.push(h('optgroup', { label: 'Preset teams' }, ...PRESET_TEAMS.map((t) => h('option', { value: `p:${t.id}` }, t.name))));
    const built = loadTeams();
    if (src.built && built.length) groups.push(h('optgroup', { label: 'Your teams (Team Builder)' }, ...built.map((t) => h('option', { value: `b:${t.id}` }, t.spec.name || 'Unnamed team'))));
    if (src.campaign) {
      const slots = SaveManager.slotsInUse().filter((n) => (SaveManager.loadGame(n)?.units || []).some((u) => u.team === 'player'));
      if (slots.length) groups.push(h('optgroup', { label: 'Campaign squads' }, ...slots.map((n) => h('option', { value: `c:${n}` }, `Squad from save slot ${n}`))));
    }
    return groups;
  }

  /** What the seat's team select shows. */
  private teamValue(seat: VersusSeat): string {
    if (seat.custom?.source === 'built') return `b:${seat.custom.ref}`;
    if (seat.custom?.source === 'campaign') return `c:${seat.custom.ref}`;
    return `p:${seat.teamId}`;
  }

  /** A seat picks a team from the select. */
  private pickTeam(seat: VersusSeat, value: string): void {
    const [kind, id] = [value.slice(0, 1), value.slice(2)];
    if (kind === 'p') { seat.teamId = id; delete seat.custom; return; }
    if (kind === 'b') {
      const t = loadTeams().find((x) => x.id === id);
      if (t) seat.custom = { source: 'built', ref: t.id, spec: structuredClone(t.spec) };
      return;
    }
    const save = SaveManager.loadGame(Number(id));
    if (save) seat.custom = { source: 'campaign', ref: id, spec: squadToTeam(save.units || [], save.party, `Slot ${id} squad`) };
  }

  private newSeat(i: number): VersusSeat {
    return { name: `Player ${i + 1}`, control: i < 2 ? 'human' : 'ai', teamId: DEFAULT_TEAMS[i], side: i };
  }

  /** Plays under a preset or saved rule set, keeping the names and teams already picked (and the map, for a preset). */
  private applySet(rs: RuleSet): void {
    this.setup = withRuleSet(this.setup, rs, (i) => this.newSeat(i));
  }

  /** The preset or saved rule set this setup matches, if any (the map aside). */
  private currentSet(): string | null {
    const key = ruleKey(ruleSetOf(this.setup));
    return VERSUS_PRESETS.find((p) => ruleKey(presetSet(p, '')) === key)?.id
      || this.saved.find((x) => ruleKey(x.set) === key)?.id || null;
  }

  private setSeats(n: number): void {
    const seats = this.setup.seats.slice(0, n);
    while (seats.length < n) {
      const i = seats.length;
      seats.push({ ...this.newSeat(i), control: 'ai' });
    }
    // Free-for-all by default when seats are added; sides already set stay
    this.setup = { ...this.setup, seats, units: Math.min(this.setup.units, n > 2 ? 3 : MAX_UNITS) };
  }

  private change(fn: () => void): void {
    fn();
    SoundFX.playMenuBlip();
    saveSetup(this.setup);
    this.render();
  }

  private seg<T extends string | number>(key: string, label: string, options: [T, string][], current: T | null, pick: (v: T) => void): HTMLElement {
    return h('div', { class: 'ws-field' },
      h('span', { class: 'ws-label', id: `vs-l-${key}` }, label),
      h('div', { class: 'ws-seg', role: 'group', 'aria-labelledby': `vs-l-${key}` }, ...options.map(([v, text]) =>
        h('button', { class: 'ws-btn' + (v === current ? ' active' : ''), 'data-k': `${key}-${v}`, 'aria-pressed': String(v === current), onclick: () => this.change(() => pick(v)) }, text))));
  }

  private stepper(key: string, label: string, value: number, min: number, max: number, set: (v: number) => void, show: (v: number) => string = String): HTMLElement {
    return h('div', { class: 'ws-field' },
      h('span', { class: 'ws-label', id: `vs-l-${key}` }, label),
      h('div', { class: 'ws-stepper', role: 'group', 'aria-labelledby': `vs-l-${key}` },
        h('button', { class: 'ws-btn', 'data-k': `${key}-`, 'aria-label': `${label}: fewer`, disabled: value <= min, onclick: () => this.change(() => set(value - 1)) }, '◀'),
        h('span', { class: 'ws-value', 'aria-live': 'polite' }, show(value)),
        h('button', { class: 'ws-btn', 'data-k': `${key}+`, 'aria-label': `${label}: more`, disabled: value >= max, onclick: () => this.change(() => set(value + 1)) }, '▶')));
  }

  private seatCard(i: number): HTMLElement {
    const seat = this.setup.seats[i];
    const team = PRESET_TEAMS.find((t) => t.id === seat.teamId) || PRESET_TEAMS[0];
    const sides = this.setup.seats.length;
    const members = seat.custom ? seat.custom.spec.members : team.members;
    const roster = members.slice(0, this.setup.units).map((m, k) => `${k === 0 && this.setup.victory === 'leader' ? '♛ ' : ''}${m.name} (${JOBS[m.jobId]?.name || m.jobId})`).join(' · ');
    const blurb = seat.custom?.source === 'built' ? `Built in the Team Builder: ${seat.custom.spec.name}.`
      : seat.custom?.source === 'campaign' ? `Your campaign squad, ${this.setup.rules.levelSync ? `at level ${this.setup.level}` : 'at its own levels'}, with everything it has learned and wears.`
        : team.blurb;
    const edit = (fn: () => void) => this.change(fn);
    return h('section', { class: 'vs-seat', style: `--seat:${SEAT_CSS[i]}`, 'aria-label': `Seat ${i + 1}` },
      h('div', { class: 'vs-seat-head' },
        h('span', { class: 'vs-chip', 'aria-hidden': 'true' }),
        h('input', {
          class: 'ws-input vs-name', type: 'text', maxlength: '16', value: seat.name, 'aria-label': `Seat ${i + 1} name`, 'data-k': `name-${i}`,
          onchange: (e: Event) => edit(() => { seat.name = (e.target as HTMLInputElement).value.trim().slice(0, 16) || `Player ${i + 1}`; })
        })),
      h('div', { class: 'ws-seg vs-control', role: 'group', 'aria-label': `Seat ${i + 1}: who plays` },
        ...(['human', 'ai'] as SeatControl[]).map((c) => h('button', {
          class: 'ws-btn' + (seat.control === c ? ' active' : ''), 'aria-pressed': String(seat.control === c), 'data-k': `ctl-${i}-${c}`,
          onclick: () => edit(() => { seat.control = c; })
        }, c === 'human' ? 'Person' : 'AI'))),
      h('label', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'Team'),
        (() => {
          const sel = h('select', {
            class: 'hud-select', 'data-k': `team-${i}`,
            onchange: (e: Event) => edit(() => this.pickTeam(seat, (e.target as HTMLSelectElement).value))
          }, ...this.teamOptions());
          sel.value = this.teamValue(seat);
          return sel;
        })()),
      h('p', { class: 'vs-blurb' }, blurb),
      h('p', { class: 'vs-roster' }, roster),
      sides > 2 ? h('div', { class: 'ws-seg vs-side', role: 'group', 'aria-label': `Seat ${i + 1}: side` },
        h('span', { class: 'ws-label' }, 'Side'),
        ...SIDE_NAMES.slice(0, sides).map((n, s) => h('button', {
          class: 'ws-btn' + (seat.side === s ? ' active' : ''), 'aria-pressed': String(seat.side === s), 'data-k': `side-${i}-${s}`,
          'aria-label': `Side ${n}`, onclick: () => edit(() => { seat.side = s; })
        }, n))) : null);
  }

  private btn(key: string, text: string, onclick: () => void, extra: Record<string, unknown> = {}): HTMLButtonElement {
    return h('button', { class: 'ws-btn', 'data-k': key, onclick, ...extra }, text);
  }

  /** Presets and saved rule sets, and saving, sharing and pasting one (0.63.0). */
  private ruleSetRow(): HTMLElement {
    const cur = this.currentSet();
    const preset = VERSUS_PRESETS.find((p) => p.id === cur);
    const mine = this.saved.find((x) => x.id === cur);
    const pick = (key: string, text: string, on: boolean, rs: () => RuleSet) => h('button', {
      class: 'ws-btn' + (on ? ' active' : ''), 'data-k': key, 'aria-pressed': String(on), onclick: () => this.change(() => { this.applySet(rs()); this.note = ''; })
    }, text);
    const panel = this.panel === 'save'
      ? h('div', { class: 'vs-panel' },
        h('input', {
          class: 'ws-input', type: 'text', maxlength: '24', value: this.saveName, placeholder: 'Name this rule set', 'aria-label': 'Rule set name', 'data-k': 'save-name',
          oninput: (e: Event) => { this.saveName = (e.target as HTMLInputElement).value; }
        }),
        this.btn('save-ok', 'Save', () => this.change(() => {
          const name = this.saveName.trim().slice(0, 24);
          if (!name) { this.note = 'Give the rule set a name first.'; return; }
          const existing = this.saved.find((x) => x.name.toLowerCase() === name.toLowerCase());
          const entry = { id: existing?.id || `rs${Date.now().toString(36)}`, name, set: ruleSetOf(this.setup) };
          this.saved = existing ? this.saved.map((x) => (x === existing ? entry : x)) : [...this.saved, entry];
          storeRuleSets(this.saved);
          this.panel = 'none';
          this.note = existing ? `"${name}" updated.` : `"${name}" saved in this browser.`;
        }), { class: 'ws-btn ws-primary' }),
        this.btn('save-cancel', 'Cancel', () => this.change(() => { this.panel = 'none'; })))
      : this.panel === 'code'
        ? h('div', { class: 'vs-panel' },
          h('input', { class: 'ws-input vs-code', type: 'text', readonly: true, value: this.code, 'aria-label': 'Rule code', 'data-k': 'code', onfocus: (e: Event) => (e.target as HTMLInputElement).select() }),
          this.btn('code-close', 'Done', () => this.change(() => { this.panel = 'none'; })))
        : this.panel === 'paste'
          ? h('div', { class: 'vs-panel' },
            h('input', { class: 'ws-input vs-code', type: 'text', placeholder: 'Paste a rule code or link', 'aria-label': 'Rule code to use', 'data-k': 'paste' }),
            this.btn('paste-ok', 'Use it', () => {
              const text = this.el?.querySelector<HTMLInputElement>('[data-k="paste"]')?.value || '';
              decodeRuleSet(text)
                .then((rs) => this.change(() => { this.applySet(rs); this.panel = 'none'; this.moreOpen = true; this.note = 'Rule set loaded.'; }))
                .catch((err: Error) => this.change(() => { this.note = err.message; }));
            }, { class: 'ws-btn ws-primary' }),
            this.btn('paste-cancel', 'Cancel', () => this.change(() => { this.panel = 'none'; })))
          : null;
    return h('div', { class: 'ws-field vs-ruleset' },
      h('span', { class: 'ws-label', id: 'vs-l-preset' }, 'Rule set'),
      h('div', { class: 'ws-seg', role: 'group', 'aria-labelledby': 'vs-l-preset' },
        ...VERSUS_PRESETS.map((p) => pick(`preset-${p.id}`, p.name, cur === p.id, () => presetSet(p, this.setup.mapId))),
        ...this.saved.map((x) => pick(`saved-${x.id}`, `★ ${x.name}`, cur === x.id, () => x.set))),
      h('p', { class: 'vs-blurb' }, preset?.blurb || (mine ? `Your rule set, saved in this browser.` : 'Your own mix of settings.')),
      h('div', { class: 'vs-share' },
        this.btn('save', mine ? 'Save as…' : 'Save rule set', () => this.change(() => { this.panel = 'save'; this.saveName = mine?.name || ''; })),
        mine ? this.btn('delete', `Delete "${mine.name}"`, () => this.change(() => {
          this.saved = this.saved.filter((x) => x !== mine);
          storeRuleSets(this.saved);
          this.note = `"${mine.name}" deleted.`;
        }), { class: 'ws-btn ws-danger' }) : null,
        this.btn('share', 'Share code', () => {
          void encodeRuleSet(ruleSetOf(this.setup)).then((code) => {
            this.code = code;
            let copied = false;
            navigator.clipboard?.writeText(code).then(() => { copied = true; }, () => undefined).finally(() =>
              this.change(() => { this.panel = 'code'; this.note = copied ? 'Rule code copied: paste it to a friend.' : 'Copy this code and send it to a friend.'; }));
          });
        }),
        this.btn('paste-open', 'Use a code', () => this.change(() => { this.panel = 'paste'; }))),
      panel,
      h('p', { class: 'vs-note', 'aria-live': 'polite' }, this.note));
  }

  /** Every other rule (0.63.0), folded away until asked for. */
  private moreRules(): HTMLElement {
    const r = this.setup.rules;
    const set = <K extends keyof MatchRules>(k: K, v: MatchRules[K]) => { r[k] = v; };
    const onOff = (key: 'raise' | 'summons' | 'signatures' | 'levelSync' | 'blindPick', label: string) =>
      this.seg(`r-${key}`, label, [['on', 'On'], ['off', 'Off']] as ['on' | 'off', string][], r[key] ? 'on' : 'off', (v) => { r[key] = v === 'on'; });
    const supplies = suppliesFor(r);
    const supplyText = Object.entries(supplies).map(([id, n]) => `${n} ${id === 'potion' ? 'Potion' : 'Phoenix Feather'}${n > 1 ? 's' : ''}`).join(', ') || 'none';
    const changed = JSON.stringify(r) !== JSON.stringify(normalizeRules(defaultRules()));
    const head = h('button', {
      class: 'ws-btn vs-more', 'data-k': 'more', 'aria-expanded': String(this.moreOpen), 'aria-controls': 'vs-more-rules',
      onclick: () => this.change(() => { this.moreOpen = !this.moreOpen; })
    }, `${this.moreOpen ? '▾' : '▸'} More rules${changed ? ' (changed)' : ''}`);
    if (!this.moreOpen) return h('div', { class: 'vs-more-wrap' }, head);
    return h('div', { class: 'vs-more-wrap open' }, head,
      h('div', { id: 'vs-more-rules', class: 'vs-settings' },
        h('div', { class: 'ws-field' },
          this.stepper('r-supplies', 'Supplies each', r.supplies, 0, MAX_SUPPLIES, (v) => set('supplies', v)),
          h('span', { class: 'vs-hint' }, supplyText)),
        onOff('raise', 'Raising the fallen'),
        onOff('summons', 'Grand summons'),
        onOff('signatures', 'Signatures'),
        this.seg('r-weather', 'Weather', WEATHER_RULES.map((w) => [w, w === 'none' ? 'Clear' : w === 'random' ? 'Random' : WEATHER[w].name] as [WeatherRule, string]), r.weather, (v) => set('weather', v)),
        this.stepper('r-cap', 'Round limit', ROUND_CAPS.indexOf(r.roundCap), 0, ROUND_CAPS.length - 1, (i) => set('roundCap', ROUND_CAPS[i]), (i) => (ROUND_CAPS[i] ? String(ROUND_CAPS[i]) : 'None')),
        this.seg('r-ct', 'First turns', [['normal', 'By speed'], ['random', 'Shuffled']] as ['normal' | 'random', string][], r.startCt, (v) => set('startCt', v)),
        this.stepper('r-jp', 'JP per built unit', r.jp / JP_STEP, 0, MAX_JP / JP_STEP, (v) => set('jp', v * JP_STEP), (v) => String(v * JP_STEP)),
        this.stepper('r-gil', 'Gil per built team', r.gil / GIL_STEP, 0, MAX_GIL / GIL_STEP, (v) => set('gil', v * GIL_STEP), (v) => String(v * GIL_STEP)),
        onOff('levelSync', 'Campaign squads at match level'),
        this.seg('r-dupes', 'Same job', [['any', 'Any'], ['two', 'Up to 2'], ['unique', 'One each']] as [DupeRule, string][], r.dupes, (v) => set('dupes', v))),
      r.roundCap ? h('p', { class: 'vs-blurb' }, `After round ${r.roundCap}, the side with the biggest share of its HP left wins.`) : null,
      h('div', { class: 'vs-settings' },
        this.stepper('r-timer', 'Turn timer', TURN_TIMERS.indexOf(r.turnTimer), 0, TURN_TIMERS.length - 1, (i) => set('turnTimer', TURN_TIMERS[i]), (i) => (TURN_TIMERS[i] ? clockText(TURN_TIMERS[i]) : 'None')),
        this.stepper('r-bank', 'Time bank each', TIME_BANKS.indexOf(r.timeBank), 0, TIME_BANKS.length - 1, (i) => set('timeBank', TIME_BANKS[i]), (i) => (TIME_BANKS[i] ? clockText(TIME_BANKS[i]) : 'None')),
        this.seg('r-timeout', 'When time runs out', [['auto', 'AUTO plays'], ['wait', 'Unit waits']] as ['auto' | 'wait', string][], r.onTimeout, (v) => set('onTimeout', v)),
        this.online ? this.stepper('r-grace', 'Dropped player: grace', GRACES.indexOf(r.grace), 0, GRACES.length - 1, (i) => set('grace', GRACES[i]), (i) => (GRACES[i] ? clockText(GRACES[i]) : 'None')) : null,
        this.online ? this.seg('r-after', 'Then', [['ai', 'AI takes over'], ['forfeit', 'They forfeit']] as ['ai' | 'forfeit', string][], r.afterGrace, (v) => set('afterGrace', v)) : null,
        this.online ? onOff('blindPick', 'Hide teams until the start') : null),
      r.turnTimer || r.timeBank ? h('p', { class: 'vs-blurb' }, `${r.turnTimer ? `Each turn has ${clockText(r.turnTimer)}` : 'Turns have no limit of their own'}${r.timeBank ? `; each player also has ${clockText(r.timeBank)} in the bank to top up slow turns` : ''}. When it's gone, ${r.onTimeout === 'auto' ? 'AUTO plays the turn' : 'the unit waits where it stands'}. The AI's turns aren't timed.`) : null,
      h('div', { class: 'ws-field' },
        h('span', { class: 'ws-label', id: 'vs-l-src' }, 'Teams allowed'),
        h('div', { class: 'vs-bans', role: 'group', 'aria-labelledby': 'vs-l-src' },
          ...([['preset', 'Preset teams'], ['built', 'Built teams'], ['campaign', 'Campaign squads']] as ['preset' | 'built' | 'campaign', string][]).map(([k, text]) => {
            const on = r.sources[k];
            const last = on && Object.values(r.sources).filter(Boolean).length === 1;
            return h('button', {
              class: 'ws-btn' + (on ? ' active' : ''), 'data-k': `src-${k}`, 'aria-pressed': String(on), disabled: last,
              onclick: () => this.change(() => { r.sources = { ...r.sources, [k]: !on }; })
            }, text);
          }))),
      h('div', { class: 'ws-field' },
        h('span', { class: 'ws-label', id: 'vs-l-ban' }, `Banned jobs${r.bannedJobs.length ? ` (${r.bannedJobs.length})` : ''}`),
        h('div', { class: 'vs-bans', role: 'group', 'aria-labelledby': 'vs-l-ban' },
          ...PLAYER_JOB_IDS.map((id) => {
            const banned = r.bannedJobs.includes(id);
            return h('button', {
              class: 'ws-btn vs-ban' + (banned ? ' banned' : ''), 'data-k': `ban-${id}`, 'aria-pressed': String(banned),
              onclick: () => this.change(() => { r.bannedJobs = banned ? r.bannedJobs.filter((j) => j !== id) : [...r.bannedJobs, id].sort(); })
            }, JOBS[id].name);
          }))),
      changed ? h('div', { class: 'vs-share' }, this.btn('r-reset', 'Reset rules', () => this.change(() => { this.setup.rules = defaultRules(); }))) : null);
  }

  private render(): void {
    if (!this.el) return;
    const s = this.setup;
    // Keep focus where it was across a re-render
    const focusKey = (document.activeElement as HTMLElement | null)?.dataset?.k || '';
    if (this.view === 'teams') {
      const tb = h('div', { class: 'modal-window hud-panel vs-window' },
        h('div', { class: 'modal-header' },
          h('h2', { id: 'versus-title' }, 'TEAM BUILDER'),
          h('button', { class: 'ws-btn', 'data-k': 'back', onclick: () => { SoundFX.playMenuBlip(); this.view = 'setup'; this.refreshTeams(); this.render(); } }, 'Back')),
        this.builder.render());
      this.el.replaceChildren(tb);
      const again = focusKey ? tb.querySelector<HTMLElement>(`[data-k="${CSS.escape(focusKey)}"]`) : null;
      if (again) again.focus({ preventScroll: true });
      return;
    }
    const problem = validateSetup(s);
    const allies = new Set(s.seats.map((x) => x.side)).size < s.seats.length;
    const humans = s.seats.filter((x) => x.control === 'human').length;
    const win = h('div', { class: 'modal-window hud-panel vs-window' },
      h('div', { class: 'modal-header' },
        h('h2', { id: 'versus-title' }, 'VERSUS'),
        h('button', { class: 'ws-btn', 'data-k': 'back', onclick: () => { SoundFX.playMenuBlip(); this.opts.back(); } }, 'Back')),
      h('p', { class: 'vs-intro' }, humans > 1
        ? 'Hot-seat: pass the device when a turn changes hands. A match never touches your campaign save.'
        : 'Play against the AI on this device. A match never touches your campaign save.'),
      this.ruleSetRow(),
      h('div', { class: 'vs-settings' },
        this.seg('seats', 'Players', [...Array(MAX_SEATS - MIN_SEATS + 1).keys()].map((k) => [k + MIN_SEATS, String(k + MIN_SEATS)] as [number, string]), s.seats.length, (n) => this.setSeats(n)),
        this.stepper('units', 'Units each', s.units, 1, MAX_UNITS, (v) => { s.units = v; }),
        this.stepper('level', 'Level', s.level, MIN_LEVEL, MAX_LEVEL, (v) => { s.level = v; }),
        this.seg('victory', 'Victory', [['last', 'Last standing'], ['leader', 'Leader']] as [VersusVictory, string][], s.victory, (v) => { s.victory = v; }),
        h('label', { class: 'ws-field' }, h('span', { class: 'ws-label' }, 'Map'),
          h('select', { class: 'hud-select', 'data-k': 'map', onchange: (e: Event) => this.change(() => { s.mapId = (e.target as HTMLSelectElement).value; }) },
            h('option', { value: 'random', selected: s.mapId === 'random' }, 'Random'),
            ...VERSUS_MAP_IDS.map((id) => h('option', { value: id, selected: id === s.mapId }, mapName(id)))))),
      s.victory === 'leader' ? h('p', { class: 'vs-blurb' }, '♛ Each team’s first unit leads it. When a leader falls, its whole team leaves the field.') : null,
      this.moreRules(),
      h('div', { class: 'vs-share' },
        h('button', { class: 'ws-btn', 'data-k': 'open-builder', onclick: () => { SoundFX.playMenuBlip(); this.view = 'teams'; this.builder.reset(); this.render(); } }, 'Team Builder…')),
      h('div', { class: 'vs-seats' }, ...s.seats.map((_, i) => this.seatCard(i))),
      s.seats.length > 2 ? h('p', { class: 'vs-blurb' }, allies ? 'Seats on the same side are allies: they can’t hurt each other, and share heals and buffs.' : 'Everyone for themselves. Give two seats the same side to make a team.') : null,
      h('div', { class: 'result-actions vs-actions' },
        h('p', { class: 'vs-problem', 'aria-live': 'polite' }, problem || ''),
        h('button', {
          class: 'primary', 'data-k': 'start', disabled: !!problem,
          onclick: () => { if (validateSetup(this.setup)) return; SoundFX.playMenuBlip(); saveSetup(this.setup); this.opts.start(structuredClone(this.setup)); }
        }, 'Start match')));
    this.el.replaceChildren(win);

    const again = focusKey ? win.querySelector<HTMLElement>(`[data-k="${CSS.escape(focusKey)}"]`) : null;
    if (again) again.focus({ preventScroll: true });
    else if (focusKey) focusablesIn(win)[0]?.focus({ preventScroll: true });
  }
}
