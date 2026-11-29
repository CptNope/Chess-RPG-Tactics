# ADR 0070: Turn clock and online groundwork

## Status
Accepted (0.65.0, 2026-11-29).

## Context
- V3 (online duels, [ONLINE_VERSUS.md](../ONLINE_VERSUS.md)) needs three things the game didn't have:
  - a clock for turns;
  - a way for a browser to draw a turn exactly as the room played it, with the room's dice;
  - a way to put a browser back in step when it drew a turn differently.
- The person asked that online matches have as many settings as possible, all decided by the host.
- The plan's groundwork part 3 was "the game drives its turns from the engine's events". That means rewriting the game's 3,300-line turn loop.

## Decision
**A turn clock, in hot-seat too.** New rules in `MatchRules` (ADR 0068), under More rules:
- **Turn timer:** none or 15 s–5 min per turn.
- **Time bank:** none or 1–15 min per player, used once a turn's own time is gone (a chess clock).
- **When time runs out:** AUTO plays the turn, or the unit waits where it stands. A running animation finishes first.
- **Online only:**
  - a dropped player's grace (none or 30 s–10 min);
  - what happens after it (the AI takes over, or they forfeit);
  - whether teams stay hidden until the start.

The clock shows at the top right during a person's turn: ⏱ for the turn's own time, then BANK. It starts after the hand-over screen, and the AI's turns aren't timed.

**Rolls on tape instead of an event-driven loop** (groundwork part 3, revised):
- `recordingRng` writes down every roll the room makes.
- `tapeRng` replays a list of rolls in order, and counts the misses if they run out.
- A browser that plays a turn with the room's rolls through the game's existing code gets the same result. The test plays 30 turns of a match in two engines, one rolling and one on tape: same units, same state, no misses.
- The room's seed stays secret, so rolls can't be predicted.
- The game's own animation code keeps working. The 3,300-line loop isn't rewritten; it gets its rolls from a different source.

**Battle state as data** (`core/Snapshot.ts`):
- `takeSnapshot` records every unit's changing fields (place, HP, MP, CT, statuses, performances, summons, totems, traps, thralls, gear) plus the ground and the round. `applySnapshot` puts them back.
- `stateHash` fingerprints a snapshot.
- With a viewer, a snapshot leaves out the other sides' hidden traps. A browser drawing a foe walking into a trap it can't see gets the walk wrong, and the room's snapshot corrects it.

**Turns as plans.** The game's AI turn is split: `playPlan` plays any decided turn (walk, act, face, next turn). AUTO, the AI and, online, turns the room sends all go through it.

## Consequences
- V3's browser:
  - **Other players' turns:** feed the room's rolls into the tape, play the turn with `playPlan`, then take the room's snapshot.
  - **Your own turn:** sent as an intent (move, act, face) and drawn when the room answers. Online turns are move-then-act, as the engine's `TurnIntent` is.
- If online turns drift apart in practice, the fix is a fuller event-driven client, not more snapshots.
