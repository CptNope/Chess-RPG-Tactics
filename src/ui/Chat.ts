/**
 * Room chat (0.67.0): the lines of an online room and a box to type in. One ChatBox lives for the
 * whole time you're in a room: the lobby shows it inside the room screen, and during the match
 * it sits in the chat panel (ChatDock). Lines arrive from the room, so what you send shows up
 * when the room has passed it on, in the same order for everyone.
 *
 * Everything is set as text, never HTML: a line can't add markup to the page.
 */
import type { ChatLine } from '../core/Online';
import { CHAT_MAX } from '../core/Online';
import { SEAT_CSS } from '../core/Versus';
import { h } from './dom';

const MUTE_KEY = 'chess_rpg_tactics_chat_muted_v1';

function loadMuted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}

export class ChatBox {
  readonly el: HTMLElement;
  private readonly logEl: HTMLElement;
  private readonly input: HTMLInputElement;
  private readonly muteBtn: HTMLButtonElement;
  private lines: ChatLine[] = [];
  /** Your seat, so your own lines can be told apart; null when you aren't seated. */
  you: number | null = null;
  /** Hides what other players say (your own lines and the room's notes still show). Kept per browser. */
  muted = loadMuted();
  /** Called with each line that arrives (not the history), after it's shown. */
  onLine: (line: ChatLine) => void = () => {};
  /** Escape in the box. */
  onEscape: () => void = () => {};

  constructor(private readonly send: (text: string) => void) {
    this.logEl = h('div', { class: 'chat-log', role: 'log', 'aria-live': 'polite', 'aria-label': 'Room chat' });
    this.input = h('input', {
      class: 'ws-input chat-input', type: 'text', maxlength: String(CHAT_MAX), placeholder: 'Say something…', 'aria-label': 'Chat message',
      autocomplete: 'off', enterkeyhint: 'send', 'data-k': 'chat-input'
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // Close the chat, not the turn's menus
        e.preventDefault();
        e.stopPropagation();
        this.input.blur();
        this.onEscape();
      }
    });
    const form = h('form', { class: 'chat-form' },
      this.input,
      h('button', { class: 'ws-btn', type: 'submit', 'data-k': 'chat-send' }, 'Send'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.input.value.trim();
      if (!text) return;
      this.send(text);
      this.input.value = '';
    });
    this.muteBtn = h('button', {
      class: 'ws-btn chat-mute', type: 'button', 'data-k': 'chat-mute', 'aria-pressed': String(this.muted),
      title: 'Hide what other players say (only on this device)',
      onclick: () => this.setMuted(!this.muted)
    }, '');
    this.el = h('div', { class: 'chat-box' }, this.logEl, h('div', { class: 'chat-row' }, form, this.muteBtn));
    this.render();
  }

  /** The room's history (on joining or coming back). */
  set(lines: ChatLine[]): void {
    this.lines = lines.slice(-100);
    this.render();
  }

  add(line: ChatLine): void {
    this.lines.push(line);
    if (this.lines.length > 100) this.lines.shift();
    this.render(); // at most 100 short lines, and it clears the "no messages yet" line
    this.onLine(line);
  }

  clear(): void {
    this.lines = [];
    this.input.value = '';
    this.render();
  }

  /** Whether a line is on screen: muted, only yours and the room's. */
  shows(line: ChatLine): boolean {
    return !this.muted || line.seat === this.you || line.seat < 0;
  }

  focus(): void {
    this.input.focus({ preventScroll: true });
  }

  get typing(): boolean {
    return document.activeElement === this.input;
  }

  setMuted(on: boolean): void {
    this.muted = on;
    try { localStorage.setItem(MUTE_KEY, on ? '1' : '0'); } catch { /* private mode */ }
    this.render();
  }

  /** The newest lines as one-line text, for a toast. */
  static plain(line: ChatLine): string {
    return line.seat < 0 ? line.text : `${line.name}: ${line.text}`;
  }

  private lineEl(line: ChatLine): HTMLElement {
    if (line.seat < 0) return h('p', { class: 'chat-line chat-room' }, line.text);
    return h('p', { class: 'chat-line' + (line.seat === this.you ? ' chat-mine' : '') },
      h('span', { class: 'chat-name', style: `--seat:${SEAT_CSS[line.seat] || 'var(--gold)'}` }, line.name),
      ' ', line.text);
  }

  private render(): void {
    const shown = this.lines.filter((l) => this.shows(l));
    this.logEl.replaceChildren(
      ...(shown.length ? shown.map((l) => this.lineEl(l)) : [h('p', { class: 'chat-line chat-room' }, this.muted ? 'Chat from other players is hidden.' : 'No messages yet. Say hi!')]));
    this.logEl.scrollTop = this.logEl.scrollHeight;
    this.muteBtn.textContent = this.muted ? 'Unmute' : 'Mute';
    this.muteBtn.setAttribute('aria-pressed', String(this.muted));
  }
}

/**
 * The chat during an online match (0.67.0): a panel over the board that opens from the Chat
 * button (or the chat key), with an unread count on the button and a short toast for new lines
 * while it's closed.
 */
export class ChatDock {
  private readonly panel: HTMLElement;
  private readonly slot: HTMLElement;
  private readonly toast: HTMLElement;
  private readonly badge: HTMLElement;
  private readonly button: HTMLButtonElement | null;
  private unread = 0;
  private toastTimer = 0;
  private open = false;

  constructor(private readonly box: ChatBox) {
    this.slot = h('div', { class: 'chat-slot' });
    this.panel = h('section', { id: 'chat-panel', class: 'hud-panel chat-panel hidden', 'aria-label': 'Chat' },
      h('div', { class: 'chat-head' },
        h('h2', {}, 'CHAT'),
        h('button', { class: 'close-btn', type: 'button', 'aria-label': 'Close chat', onclick: () => this.hide() }, '×')),
      this.slot);
    this.toast = h('div', { id: 'chat-toast', class: 'chat-toast hidden', role: 'status' });
    this.toast.addEventListener('click', () => this.show());
    document.body.append(this.panel, this.toast);
    this.button = document.getElementById('btn-chat') as HTMLButtonElement | null;
    this.badge = h('span', { class: 'chat-badge hidden', 'aria-hidden': 'true' });
    this.button?.append(this.badge);
    this.button?.addEventListener('click', () => this.toggle());
  }

  get isOpen(): boolean {
    return this.open;
  }

  /** The box joins the panel (it may have been in the lobby screen). */
  attach(): void {
    this.slot.append(this.box.el);
  }

  show(): void {
    this.attach();
    this.open = true;
    this.panel.classList.remove('hidden');
    this.button?.setAttribute('aria-expanded', 'true');
    this.setUnread(0);
    this.hideToast();
    this.box.focus();
  }

  hide(): void {
    this.open = false;
    this.panel.classList.add('hidden');
    this.button?.setAttribute('aria-expanded', 'false');
    if (this.box.typing) (document.activeElement as HTMLElement).blur();
  }

  toggle(): void {
    if (this.open) this.hide(); else this.show();
  }

  /** A line arrived during the match: count it and show it briefly if the panel is closed. */
  notify(text: string): void {
    if (this.open) return;
    this.setUnread(this.unread + 1);
    this.toast.textContent = text;
    this.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.hideToast(), 6000);
  }

  /** Leaving the room or the match. */
  reset(): void {
    this.hide();
    this.setUnread(0);
    this.hideToast();
  }

  private hideToast(): void {
    clearTimeout(this.toastTimer);
    this.toast.classList.add('hidden');
  }

  private setUnread(n: number): void {
    this.unread = n;
    this.badge.textContent = n > 9 ? '9+' : String(n);
    this.badge.classList.toggle('hidden', n === 0);
    this.button?.setAttribute('aria-label', n ? `Chat, ${n} new` : 'Chat');
  }
}
