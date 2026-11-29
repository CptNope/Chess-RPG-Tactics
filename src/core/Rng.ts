/**
 * Dice (0.41.0). A battle owns one seeded generator, and every roll in it (hit, crit, status,
 * reaction) comes from that generator, so the same seed and the same choices give the same
 * battle. That's what replays, the balance sim and, later, a server that rolls for every player
 * need.
 */

/** A small, fast seeded generator (mulberry32). Returns numbers in [0, 1). */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh seed for a new battle. */
export function newSeed(): number {
  return Math.floor(Math.random() * 4294967296) >>> 0;
}

/**
 * Dice that write down every roll (0.65.0). Online, the room rolls with its secret seed and sends
 * each turn's rolls; `take` hands them over and starts a fresh list.
 */
export function recordingRng(inner: () => number): { rng: () => number; take: () => number[] } {
  let rolls: number[] = [];
  return {
    rng: () => {
      const v = inner();
      rolls.push(v);
      return v;
    },
    take: () => {
      const out = rolls;
      rolls = [];
      return out;
    }
  };
}

/**
 * Dice that replay rolls sent by the room (0.65.0), in order, so a browser draws a turn exactly as
 * the room played it. When the rolls run out it falls back, and the room's state puts things right.
 */
export function tapeRng(fallback: () => number = Math.random): { rng: () => number; feed: (rolls: number[]) => void; reset: () => void; left: () => number; missed: () => number } {
  const tape: number[] = [];
  let missed = 0;
  return {
    rng: () => {
      if (tape.length) return tape.shift()!;
      missed++;
      return fallback();
    },
    feed: (rolls) => { tape.push(...rolls); },
    /** Drops rolls left from a turn drawn differently, so the next turn starts clean. */
    reset: () => { tape.length = 0; },
    left: () => tape.length,
    missed: () => missed
  };
}
