// Online groundwork (0.65.0): rolls recorded and replayed, battle state as data, clock settings.
import { describe, it, expect } from 'vitest';
import { BattleGrid } from '../src/core/Grid';
import { Battle, TurnIntent } from '../src/core/Battle';
import { planTurn } from '../src/core/EnemyAI';
import { recordingRng, seededRng, tapeRng } from '../src/core/Rng';
import { applySnapshot, stateHash, takeSnapshot } from '../src/core/Snapshot';
import { buildVersusUnits, clockText, defaultRules, normalizeRules, VERSUS_RULES, VersusSetup } from '../src/core/Versus';
import { MAPS } from '../src/data/maps';

const setup = (): VersusSetup => ({
  seats: [
    { name: 'Ana', control: 'ai', teamId: 'thornwood', side: 0 },
    { name: 'Ben', control: 'ai', teamId: 'mire', side: 1 }
  ],
  mapId: 'river_ruins', units: 4, level: 8, victory: 'last', rules: defaultRules()
});

/** A match and its AI, with dice we can swap. */
function match() {
  const map = MAPS.river_ruins();
  const grid = new BattleGrid(map);
  const { units, pouches } = buildVersusUnits(setup(), map);
  const battle = new Battle({ units, grid, seed: 77, rules: VERSUS_RULES, versus: 'last', pouchOf: (u) => pouches[u.seat ?? 0] });
  const decide = (): TurnIntent => {
    const u = battle.active!;
    const p = planTurn(u, units, grid, { caution: 'full', pouch: pouches[u.seat ?? 0] });
    return { moveTo: p.moveTo, ability: p.ability, target: p.targetTile, facing: p.facing };
  };
  return { battle, units, grid, pouches, decide };
}

describe('rolls on tape', () => {
  it('a turn played with the room\'s recorded rolls comes out the same in a second battle', () => {
    const room = match();
    const rec = recordingRng(room.battle.ctx.rng);
    (room.battle.ctx as { rng: () => number }).rng = rec.rng;
    const copy = match();
    const tape = tapeRng(() => { throw new Error('ran out of rolls'); });
    (copy.battle.ctx as { rng: () => number }).rng = tape.rng;
    for (let turn = 0; turn < 30; turn++) {
      const u = room.battle.nextTurn();
      const v = copy.battle.nextTurn();
      if (!u) break;
      expect(v?.id).toBe(u.id);
      const intent = room.decide();
      room.battle.apply(intent);
      tape.feed(rec.take());
      copy.battle.apply(intent);
      expect(tape.left()).toBe(0);
      expect(stateHash(takeSnapshot(copy.units, copy.grid.mapData.tiles, 0))).toBe(stateHash(takeSnapshot(room.units, room.grid.mapData.tiles, 0)));
    }
    expect(tape.missed()).toBe(0);
  });

  it('tape dice fall back when the rolls run out, and count the misses', () => {
    const t = tapeRng(seededRng(1));
    t.feed([0.25]);
    expect(t.rng()).toBe(0.25);
    expect(typeof t.rng()).toBe('number');
    expect(t.missed()).toBe(1);
  });
});

describe('battle state as data', () => {
  it('a snapshot put onto a fresh battle makes it the same battle', () => {
    const a = match();
    for (let i = 0; i < 12 && a.battle.nextTurn(); i++) a.battle.apply(a.decide());
    const snap = takeSnapshot(a.units, a.grid.mapData.tiles, a.battle.rounds.round, a.pouches);
    const b = match();
    applySnapshot(b.units, b.grid.mapData.tiles, JSON.parse(JSON.stringify(snap)), b.pouches);
    expect(stateHash(takeSnapshot(b.units, b.grid.mapData.tiles, a.battle.rounds.round, b.pouches))).toBe(stateHash(snap));
    expect(b.units.map((u) => u.currentHp)).toEqual(a.units.map((u) => u.currentHp));
  });

  it('a viewer doesn\'t get the other side\'s hidden traps', () => {
    const a = match();
    const ranger = a.units.find((u) => u.jobId === 'ranger')!;
    ranger.traps = [{ kind: 'snare', x: 5, z: 5 } as never];
    const mine = takeSnapshot(a.units, a.grid.mapData.tiles, 1, undefined, ranger.alliance);
    const theirs = takeSnapshot(a.units, a.grid.mapData.tiles, 1, undefined, 'side1');
    expect(mine.units.find((u) => u.id === ranger.id)?.traps).toHaveLength(1);
    expect(theirs.units.find((u) => u.id === ranger.id)?.traps).toBeUndefined();
  });
});

describe('clock settings', () => {
  it('turn timer, time bank, timeout, grace: only the listed values', () => {
    expect(normalizeRules({ turnTimer: 60, timeBank: 300, onTimeout: 'wait', grace: 30, afterGrace: 'forfeit', blindPick: true }))
      .toMatchObject({ turnTimer: 60, timeBank: 300, onTimeout: 'wait', grace: 30, afterGrace: 'forfeit', blindPick: true });
    expect(normalizeRules({ turnTimer: 61, timeBank: -1, onTimeout: 'x', grace: 9999 }))
      .toMatchObject({ turnTimer: 0, timeBank: 0, onTimeout: 'auto', grace: 120, afterGrace: 'ai', blindPick: false });
    expect([clockText(45), clockText(90), clockText(600)]).toEqual(['45 s', '1:30', '10 min']);
  });
});
