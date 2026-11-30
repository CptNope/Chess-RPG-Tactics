// Online rooms (0.66.0): the lobby, the match, clocks and drop-outs, driven without a network.
import { describe, it, expect } from 'vitest';
import { RoomLogic, Outbound, IDLE_LIMIT } from '../src/core/Room';
import { ClientMsg, newRoomCode, isRoomCode, ServerMsg, PROTOCOL, resolveAbility } from '../src/core/Online';
import { Battle } from '../src/core/Battle';
import { BattleGrid } from '../src/core/Grid';
import { applySnapshot, stateHash, takeSnapshot } from '../src/core/Snapshot';
import { tapeRng, seededRng } from '../src/core/Rng';
import { applyWeather } from '../src/core/Weather';
import { buildVersusUnits, VERSUS_RULES, VersusSetup } from '../src/core/Versus';
import { MAPS } from '../src/data/maps';

const VERSION = '9.9.9';

/** A room with a clock we move by hand, and the messages each token has received. */
function room(seed = 1) {
  let now = 1_000_000;
  const dice = seededRng(seed);
  const r = new RoomLogic(null, 'ABCDEF', VERSION, () => now, dice);
  const inbox: Record<string, ServerMsg[]> = {};
  const deliver = (out: Outbound[]) => { for (const o of out) (inbox[o.to] ||= []).push(o.msg); return out; };
  const hello = (name: string, token?: string) => {
    const res = r.hello({ t: 'hello', name, token, version: VERSION, protocol: PROTOCOL });
    deliver(res.out);
    return res.token;
  };
  const send = (token: string, msg: ClientMsg) => deliver(r.handle(token, msg));
  const last = <T extends ServerMsg['t']>(token: string, t: T) => [...(inbox[token] || [])].reverse().find((m) => m.t === t) as Extract<ServerMsg, { t: T }> | undefined;
  const all = <T extends ServerMsg['t']>(token: string, t: T) => (inbox[token] || []).filter((m) => m.t === t) as Extract<ServerMsg, { t: T }>[];
  return { r, inbox, hello, send, last, all, deliver, tick: (ms: number) => { now += ms; return deliver(r.wake()); }, get now() { return now; } };
}

/** Host and guest seated, settings applied, guest ready. */
function seated(rules: Partial<VersusSetup['rules']> = {}, teams = ['hearth', 'court']) {
  const t = room();
  const a = t.hello('Ana');
  const b = t.hello('Ben');
  const setup = structuredClone(t.last(a, 'lobby')!.setup);
  setup.mapId = 'river_ruins';
  setup.rules = { ...setup.rules, ...rules };
  t.send(a, { t: 'settings', setup });
  t.send(a, { t: 'team', teamId: teams[0] });
  t.send(b, { t: 'team', teamId: teams[1] });
  t.send(b, { t: 'ready', ready: true });
  return { ...t, a, b };
}

/** Plays every person's turn with AUTO until the match ends. */
function autoToEnd(t: ReturnType<typeof seated>) {
  for (let i = 0; i < 400 && t.r.state.phase === 'match'; i++) {
    const u = t.r.active!;
    t.send(u.seat === 0 ? t.a : t.b, { t: 'auto', seq: 0 });
  }
}

describe('room codes', () => {
  it('six letters with no look-alikes', () => {
    const c = newRoomCode(seededRng(4));
    expect(isRoomCode(c)).toBe(true);
    expect(isRoomCode('ABCDE1')).toBe(false);
    expect(isRoomCode('ABCDEI')).toBe(false);
  });
});

describe('the lobby', () => {
  it('the first in hosts; seats fill in order; a full room says so', () => {
    const t = room();
    const a = t.hello('Ana');
    expect(t.last(a, 'welcome')).toMatchObject({ seat: 0, code: 'ABCDEF' });
    expect(t.last(a, 'lobby')).toMatchObject({ you: 0, host: true });
    const b = t.hello('Ben');
    expect(t.last(b, 'lobby')).toMatchObject({ you: 1, host: false });
    expect(t.last(a, 'lobby')!.seats.map((s) => s.name)).toEqual(['Ana', 'Ben']);
    const res = t.r.hello({ t: 'hello', name: 'Cy', version: VERSION, protocol: PROTOCOL });
    expect(res.out[0].msg).toMatchObject({ t: 'error', message: 'That room is full.', fatal: true });
  });

  it('a browser on another version is told to reload', () => {
    const t = room();
    const res = t.r.hello({ t: 'hello', name: 'Ana', version: '0.1.0', protocol: PROTOCOL });
    expect(res.out[0].msg).toMatchObject({ t: 'error', fatal: true, message: expect.stringMatching(/Reload/) });
  });

  it('only the host changes settings; players keep their own names and teams; settings un-ready everyone', () => {
    const t = seated();
    expect(t.r.state.seats[1]!.ready).toBe(true);
    const setup = structuredClone(t.r.state.setup);
    setup.level = 12;
    setup.seats[1].teamId = 'mire'; // the host can't pick Ben's team
    t.send(t.b, { t: 'settings', setup });
    expect(t.last(t.b, 'error')?.message).toMatch(/Only the host/);
    t.send(t.a, { t: 'settings', setup });
    expect(t.r.state.setup.level).toBe(12);
    expect(t.r.state.setup.seats[1].teamId).toBe('court');
    expect(t.r.state.seats[1]!.ready).toBe(false);
    const fewer = structuredClone(t.r.state.setup);
    fewer.seats = fewer.seats.slice(0, 1).concat([{ ...fewer.seats[0], side: 1 }]);
    fewer.seats.pop();
    t.send(t.a, { t: 'settings', setup: { ...fewer, seats: [fewer.seats[0]] } as VersusSetup });
    expect(t.last(t.a, 'error')).toBeDefined();
  });

  it('the host can add seats, give them to the AI, and remove a player', () => {
    const t = seated();
    const setup = structuredClone(t.r.state.setup);
    setup.seats.push({ name: 'P3', control: 'human', teamId: 'mire', side: 2 });
    t.send(t.a, { t: 'settings', setup });
    t.send(t.b, { t: 'ready', ready: true });
    expect(t.last(t.a, 'lobby')!.problem).toMatch(/Seat 3 is waiting/);
    t.send(t.a, { t: 'seat', seat: 2, action: 'ai' });
    expect(t.r.state.setup.seats[2]).toMatchObject({ control: 'ai', name: 'AI 3' });
    t.send(t.a, { t: 'seat', seat: 1, action: 'kick' });
    expect(t.last(t.b, 'error')).toMatchObject({ fatal: true });
    expect(t.r.state.seats[1]).toBeNull();
  });

  it('hidden teams: nobody sees the others\' picks before the start', () => {
    const t = seated({ blindPick: true });
    const seen = t.last(t.a, 'lobby')!;
    expect(seen.setup.seats[0].teamId).toBe('hearth');
    expect(seen.setup.seats[1].teamId).toBe('hidden');
    expect(seen.hidden).toEqual([false, true]);
  });

  it('a player can bring a built team; the room checks it against the rules', () => {
    const t = seated({ jp: 250 });
    t.send(t.b, { t: 'team', custom: { source: 'built', spec: { name: 'Mine', members: [{ name: 'Z', jobId: 'squire', jp: { squire: 400 }, learned: [], secondary: null, reaction: null, support: null, movement: null, gear: {} }] } } });
    t.send(t.b, { t: 'ready', ready: true });
    expect(t.last(t.a, 'lobby')!.problem).toMatch(/Z puts 400 JP/);
    t.send(t.a, { t: 'start' });
    expect(t.last(t.a, 'error')?.message).toMatch(/400 JP/);
  });

  it('the host can\'t start until everyone is ready', () => {
    const t = seated();
    t.send(t.b, { t: 'ready', ready: false });
    t.send(t.a, { t: 'start' });
    expect(t.last(t.a, 'error')?.message).toMatch(/Ben isn't ready/);
  });
});

describe('the match', () => {
  it('starts for both, plays to the end with AUTO, and a browser following the room\'s rolls stays in step', () => {
    const t = seated();
    t.send(t.a, { t: 'start' });
    const start = t.last(t.b, 'start')!;
    expect(start).toMatchObject({ you: 1, mapId: 'river_ruins' });
    expect(t.r.state.phase).toBe('match');

    // Ben's browser: build the battle from the setup, take the state, follow the rolls
    const map = MAPS[start.mapId]();
    applyWeather(map, start.weather as never);
    const grid = new BattleGrid(map);
    const { units, pouches } = buildVersusUnits(start.setup, map);
    const tape = tapeRng();
    const replica = new Battle({ units, grid, seed: 0, rules: VERSUS_RULES, versus: start.setup.victory, pouchOf: (u) => pouches[u.seat ?? 0] });
    (replica.ctx as { rng: () => number }).rng = tape.rng;
    const sync = (snap: typeof start.snapshot) => {
      applySnapshot(units, map.tiles, snap, pouches);
      replica.rounds.round = snap.round;
      replica.rounds.acted = new Set(snap.acted || []);
    };
    sync(start.snapshot);
    replica.turns.activeUnit = units.find((u) => u.id === start.next!.unitId)!;

    autoToEnd(t);
    const played = t.all(t.b, 'played');
    expect(played.length).toBeGreaterThan(8);
    let drift = 0;
    for (const p of played) {
      expect(replica.active?.id).toBe(p.unitId);
      tape.feed(p.rolls);
      const u = replica.active!;
      const ability = resolveAbility(p.intent.ability, u, pouches[u.seat ?? 0]);
      replica.apply({ moveTo: p.intent.moveTo, ability, target: p.intent.target, facing: p.intent.facing });
      replica.nextTurn();
      const mine = takeSnapshot(units, map.tiles, replica.rounds.round, pouches, 'side1', replica.rounds.acted);
      if (stateHash(mine) !== stateHash(p.snapshot)) drift++;
      sync(p.snapshot);
      if (p.next) replica.turns.activeUnit = units.find((x) => x.id === p.next!.unitId)!;
    }
    expect(drift).toBe(0);
    expect(tape.missed()).toBe(0);
    const end = t.last(t.a, 'end')!;
    expect(['side0', 'side1', null]).toContain(end.winner);
    expect(t.r.state.phase).toBe('over');
  });

  it('refuses a turn out of turn, or an illegal one', () => {
    const t = seated();
    t.send(t.a, { t: 'start' });
    const u = t.r.active!;
    const other = u.seat === 0 ? t.b : t.a;
    const mine = u.seat === 0 ? t.a : t.b;
    t.send(other, { t: 'auto', seq: 0 });
    expect(t.last(other, 'error')?.message).toMatch(/isn't your turn/);
    t.send(mine, { t: 'intent', seq: 0, intent: { moveTo: { x: 0, z: 0 }, ability: null, target: null, facing: 'N' } });
    expect(t.last(mine, 'error')?.message).toMatch(/Out of reach/);
    t.send(mine, { t: 'intent', seq: 0, intent: { moveTo: { x: u.x, z: u.z }, ability: 'bm_meteor', target: { x: u.x, z: u.z }, facing: 'N' } });
    expect(t.last(mine, 'error')?.message).toMatch(/isn't available/);
  });

  it('a turn that runs out is played as the rules say, bank first', () => {
    const t = seated({ turnTimer: 15, timeBank: 60, onTimeout: 'wait' });
    t.send(t.a, { t: 'start' });
    const u = t.r.active!;
    const before = { x: u.x, z: u.z };
    expect(t.r.nextWake()).toBe(t.now + 15_000 + 60_000);
    t.tick(20_000);
    expect(t.r.active?.id).toBe(u.id); // still in the bank
    t.tick(56_000);
    const p = t.last(t.a, 'played')!;
    expect(p).toMatchObject({ how: 'timeout', unitId: u.id, note: expect.stringMatching(/waits/) });
    expect({ x: u.x, z: u.z }).toEqual(before);
    expect(t.r.state.match!.banks[u.seat!]).toBe(0);
  });

  it('a dropped player gets the grace, then the AI plays for them; coming back in time resumes', () => {
    const t = seated({ grace: 30, afterGrace: 'ai' });
    t.send(t.a, { t: 'start' });
    t.deliver(t.r.dropped(t.b));
    expect(t.last(t.a, 'note')?.text).toMatch(/Ben dropped out.*30 s/);
    // Back within the grace, with the token: the match as it stands
    t.tick(10_000);
    const again = t.hello('Ben', t.b);
    expect(again).toBe(t.b);
    expect(t.last(t.b, 'start')).toMatchObject({ rejoin: true, you: 1 });
    // Gone again, past the grace: the AI takes over and the match runs to the end
    t.deliver(t.r.dropped(t.b));
    t.tick(31_000);
    expect(t.r.state.match!.takenOver).toEqual([1]);
    for (let i = 0; i < 400 && t.r.state.phase === 'match'; i++) {
      expect(t.r.active?.seat).toBe(0);
      t.send(t.a, { t: 'auto', seq: 0 });
    }
    expect(t.r.state.phase).toBe('over');
  });

  it('or they forfeit, and the others win', () => {
    const t = seated({ grace: 0, afterGrace: 'forfeit' });
    t.send(t.a, { t: 'start' });
    t.deliver(t.r.dropped(t.b));
    t.tick(1);
    expect(t.last(t.a, 'end')).toMatchObject({ winner: 'side0', seats: [0] });
  });

  it('a room woken from storage rebuilds the same battle from its log', () => {
    const t = seated();
    t.send(t.a, { t: 'start' });
    for (let i = 0; i < 6 && t.r.state.phase === 'match'; i++) t.send(t.r.active!.seat === 0 ? t.a : t.b, { t: 'auto', seq: 0 });
    const copy = new RoomLogic(JSON.parse(JSON.stringify(t.r.state)), 'ABCDEF', VERSION, () => t.now);
    const hash = (r: RoomLogic) => stateHash(takeSnapshot(r.battleUnits, [], 0));
    expect(hash(copy)).toBe(hash(t.r));
    expect(copy.active?.id).toBe(t.r.active?.id);
  });

  it('after the match the host can call a rematch: back to the lobby, same settings', () => {
    const t = seated({ level: 6 } as never);
    t.send(t.a, { t: 'start' });
    autoToEnd(t);
    t.send(t.a, { t: 'rematch' });
    expect(t.r.state.phase).toBe('lobby');
    expect(t.last(t.b, 'lobby')).toMatchObject({ you: 1 });
  });

  it('a host who forfeits by leaving hands the rematch to whoever is still here (0.66.2)', () => {
    const t = seated();
    t.send(t.a, { t: 'start' });
    t.send(t.a, { t: 'forfeit' });
    expect(t.last(t.b, 'end')).toMatchObject({ winner: 'side1', seats: [1] });
    t.deliver(t.r.dropped(t.a));
    const p = t.last(t.b, 'presence')!;
    expect(p.seats.map((s) => [s.host, s.connected])).toEqual([[false, false], [true, true]]);
    expect(t.last(t.b, 'note')!.text).toBe('Ana left the room. Ben can call a rematch.');
    t.send(t.b, { t: 'rematch' });
    expect(t.r.state.phase).toBe('lobby');
    expect(t.last(t.b, 'lobby')).toMatchObject({ you: 1, host: true });
  });

  it('a host already gone when the match ends passes the rematch on at once', () => {
    const t = seated({ grace: 0, afterGrace: 'forfeit' });
    t.send(t.a, { t: 'start' });
    t.deliver(t.r.dropped(t.a));
    t.tick(1);
    expect(t.last(t.b, 'end')).toMatchObject({ seats: [1] });
    expect(t.last(t.b, 'presence')!.seats[1].host).toBe(true);
    expect(t.last(t.b, 'note')!.text).toBe('Ben can call a rematch.');
  });

  it('a guest leaving after the match leaves the host as host', () => {
    const t = seated({ level: 6 } as never);
    t.send(t.a, { t: 'start' });
    autoToEnd(t);
    t.deliver(t.r.dropped(t.b));
    expect(t.last(t.a, 'presence')!.seats[0].host).toBe(true);
    expect(t.last(t.a, 'note')!.text).toBe('Ben left the room.');
  });

  it('an empty room idles out', () => {
    const t = room();
    const a = t.hello('Ana');
    t.deliver(t.r.dropped(a));
    expect(t.r.expired()).toBe(false);
    t.tick(IDLE_LIMIT + 1);
    expect(t.r.expired()).toBe(true);
  });
});

describe('room chat (0.67.0)', () => {
  it('a line reaches everyone in the room, with the speaker\'s seat and name', () => {
    const t = room();
    const a = t.hello('Ana');
    const b = t.hello('Ben');
    t.send(b, { t: 'chat', text: '  good   luck!  ' });
    for (const who of [a, b]) {
      const m = t.last(who, 'chat')!;
      expect(m.line).toMatchObject({ seat: 1, name: 'Ben', text: 'good luck!' });
    }
  });

  it('cleans lines: one line of plain text, cut to 200 characters, and empty ones dropped', () => {
    const t = room();
    const a = t.hello('Ana');
    t.send(a, { t: 'chat', text: 'line one\nline two\u0007‮' });
    expect(t.last(a, 'chat')!.line.text).toBe('line one line two');
    t.send(a, { t: 'chat', text: 'x'.repeat(500) });
    expect(t.last(a, 'chat')!.line.text).toHaveLength(200);
    const before = t.all(a, 'chat').length;
    t.send(a, { t: 'chat', text: '   ' });
    t.send(a, { t: 'chat', text: 42 as unknown as string });
    expect(t.all(a, 'chat')).toHaveLength(before);
  });

  it('a player who floods the chat is told to slow down, and only they hear it', () => {
    const t = room();
    const a = t.hello('Ana');
    const b = t.hello('Ben');
    for (let i = 0; i < 7; i++) t.send(a, { t: 'chat', text: `hi ${i}` });
    expect(t.all(b, 'chat').map((m) => m.line.text)).toEqual(['hi 0', 'hi 1', 'hi 2', 'hi 3', 'hi 4']);
    const told = t.last(a, 'chat')!.line;
    expect(told.seat).toBe(-1);
    expect(told.text).toMatch(/slow down/i);
    // A few seconds later they can talk again
    t.tick(10_001);
    t.send(a, { t: 'chat', text: 'back' });
    expect(t.last(b, 'chat')!.line.text).toBe('back');
  });

  it('someone who joins, or comes back mid-match, gets the recent chat', () => {
    const t = seated();
    t.send(t.a, { t: 'chat', text: 'ready when you are' });
    const c = t.hello('Cy'); // a full two-seat room turns them away, so test the rejoin instead
    expect(c).toBe('');
    t.send(t.a, { t: 'start' });
    t.deliver(t.r.dropped(t.b));
    t.inbox[t.b] = [];
    t.hello('Ben', t.b);
    expect(t.last(t.b, 'chatlog')!.lines.map((l) => l.text)).toEqual(['ready when you are']);
    // The room keeps the last 50 lines
    for (let i = 0; i < 60; i++) { t.tick(3_000); t.send(t.a, { t: 'chat', text: `line ${i}` }); }
    expect(t.r.state.chat).toHaveLength(50);
    expect(t.r.state.chat!.at(-1)!.text).toBe('line 59');
  });

  it('a new player in the lobby sees what was said before they arrived', () => {
    const t = room();
    const a = t.hello('Ana');
    t.send(a, { t: 'chat', text: 'anyone?' });
    const b = t.hello('Ben');
    expect(t.last(b, 'chatlog')!.lines).toMatchObject([{ seat: 0, name: 'Ana', text: 'anyone?' }]);
  });
});
