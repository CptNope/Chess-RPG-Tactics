/**
 * The versus screen (0.62.0): pick a preset rule set, then set each player's seat, team and side,
 * the map, units per player, level and victory. The last setup is kept per browser, so a rematch
 * with friends is one press. See ADR 0067.
 */
import { h } from './dom';
import { SoundFX } from '../audio/SoundEffects';
import { focusablesIn } from '../input/FocusNav';
import { MAPS } from '../data/maps';
import { PRESET_TEAMS, VERSUS_MAP_IDS, VERSUS_PRESETS } from '../data/versus';
import { JOBS } from '../data/jobs';
import {
  MAX_LEVEL, MAX_SEATS, MAX_UNITS, MIN_LEVEL, MIN_SEATS, SEAT_CSS, SeatControl, validateSetup, VersusSetup, VersusVictory
} from '../core/Versus';

const STORE = 'chess_rpg_tactics_versus_v1';
const SIDE_NAMES = ['A', 'B', 'C', 'D'];
const DEFAULT_TEAMS = ['hearth', 'raiders', 'thornwood', 'stormbreak'];

export function defaultSetup(): VersusSetup {
  return {
    seats: [0, 1].map((i) => ({ name: `Player ${i + 1}`, control: 'human' as SeatControl, teamId: DEFAULT_TEAMS[i], side: i })),
    mapId: 'random', units: 4, level: 8, victory: 'last'
  };
}

/** The setup saved last time, if it still makes a valid match. */
export function loadSetup(): VersusSetup {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null') as VersusSetup | null;
    if (s && !validateSetup(s)) return s;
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


  constructor(private readonly opts: { start: (s: VersusSetup) => void; back: () => void; focus: (el: HTMLElement | null) => void }) {}

  get isOpen(): boolean {
    return !!this.el;
  }

  open(): void {
    this.setup = loadSetup();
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

  /** Builds the seats a preset asks for, keeping the names and teams already picked. */
  private applyPreset(id: string): void {
    const p = VERSUS_PRESETS.find((x) => x.id === id);
    if (!p) return;
    const old = this.setup.seats;
    this.setup = {
      ...this.setup, units: p.units, level: p.level, victory: p.victory,
      seats: p.sides.map((side, i) => ({
        name: old[i]?.name || `Player ${i + 1}`, control: old[i]?.control || 'human', teamId: old[i]?.teamId || DEFAULT_TEAMS[i], side
      }))
    };
  }

  /** The preset this setup matches, if any. */
  private presetOf(): string | null {
    const s = this.setup;
    return VERSUS_PRESETS.find((p) => p.seats === s.seats.length && p.units === s.units && p.level === s.level && p.victory === s.victory
      && p.sides.every((side, i) => s.seats[i].side === side))?.id || null;
  }

  private setSeats(n: number): void {
    const seats = this.setup.seats.slice(0, n);
    while (seats.length < n) {
      const i = seats.length;
      seats.push({ name: `Player ${i + 1}`, control: 'ai', teamId: DEFAULT_TEAMS[i], side: i });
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

  private stepper(key: string, label: string, value: number, min: number, max: number, set: (v: number) => void): HTMLElement {
    return h('div', { class: 'ws-field' },
      h('span', { class: 'ws-label', id: `vs-l-${key}` }, label),
      h('div', { class: 'ws-stepper', role: 'group', 'aria-labelledby': `vs-l-${key}` },
        h('button', { class: 'ws-btn', 'data-k': `${key}-`, 'aria-label': `${label}: fewer`, disabled: value <= min, onclick: () => this.change(() => set(value - 1)) }, '◀'),
        h('span', { class: 'ws-value', 'aria-live': 'polite' }, String(value)),
        h('button', { class: 'ws-btn', 'data-k': `${key}+`, 'aria-label': `${label}: more`, disabled: value >= max, onclick: () => this.change(() => set(value + 1)) }, '▶')));
  }

  private seatCard(i: number): HTMLElement {
    const seat = this.setup.seats[i];
    const team = PRESET_TEAMS.find((t) => t.id === seat.teamId) || PRESET_TEAMS[0];
    const sides = this.setup.seats.length;
    const roster = team.members.slice(0, this.setup.units).map((m, k) => `${k === 0 && this.setup.victory === 'leader' ? '♛ ' : ''}${m.name} (${JOBS[m.jobId].name})`).join(' · ');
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
        h('select', {
          class: 'hud-select', 'data-k': `team-${i}`,
          onchange: (e: Event) => edit(() => { seat.teamId = (e.target as HTMLSelectElement).value; })
        }, ...PRESET_TEAMS.map((t) => h('option', { value: t.id, selected: t.id === seat.teamId }, t.name)))),
      h('p', { class: 'vs-blurb' }, team.blurb),
      h('p', { class: 'vs-roster' }, roster),
      sides > 2 ? h('div', { class: 'ws-seg vs-side', role: 'group', 'aria-label': `Seat ${i + 1}: side` },
        h('span', { class: 'ws-label' }, 'Side'),
        ...SIDE_NAMES.slice(0, sides).map((n, s) => h('button', {
          class: 'ws-btn' + (seat.side === s ? ' active' : ''), 'aria-pressed': String(seat.side === s), 'data-k': `side-${i}-${s}`,
          'aria-label': `Side ${n}`, onclick: () => edit(() => { seat.side = s; })
        }, n))) : null);
  }

  private render(): void {
    if (!this.el) return;
    const s = this.setup;
    // Keep focus where it was across a re-render
    const focusKey = (document.activeElement as HTMLElement | null)?.dataset?.k || '';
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
      this.seg('preset', 'Rule set', VERSUS_PRESETS.map((p) => [p.id, p.name] as [string, string]), this.presetOf(), (id) => this.applyPreset(id)),
      h('p', { class: 'vs-blurb' }, VERSUS_PRESETS.find((p) => p.id === this.presetOf())?.blurb || 'Your own mix of settings.'),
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
