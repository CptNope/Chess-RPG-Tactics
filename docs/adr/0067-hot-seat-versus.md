# ADR 0067: Hot-seat versus

## Status
Accepted (0.62.0, 2026-11-29).

## Context
- The online versus plan ([ONLINE_VERSUS.md](../ONLINE_VERSUS.md)) starts with V1: 2–4 players on one device, before any server. It proves the rules and is where the balance gets tuned.
- The plan put groundwork part 3 in V1: the game would take its turns from the engine's events instead of its own loop in `main.ts`.
- Reading the code for V1 showed that hot-seat doesn't need it:
  - The rules already ask "who controls this unit" (`team`: `'player'` is a person, `'enemy'` the AI) apart from "whose side is it on" (`alliance`, 0.41).
  - A match on one device runs the same local loop the campaign does.
- Part 3 is the riskiest change left: `main.ts` is 3,300 lines and the whole campaign runs through it. It's only needed once a server decides turns.

## Decision
**Hot-seat versus ships on the game's existing loop. Groundwork part 3 moves to V3 (online duels)**, where the server makes it necessary and a server is there to test it against.

**The match.** "Versus" on the title screen opens a setup screen (`ui/VersusSetup.ts`):
- 2–4 seats. Each is a person or the AI, with a name, a preset team and a side (A–D). Seats on the same side are allies; at least one seat is a person.
- Units per player (1–5), level (1–20), and a map (any of the 11 story maps, or random).
- Victory: **last side standing**, or **Leader** (Checkmate). Under Leader, a team's first unit leads it (♛), and when it falls its whole team leaves the field (`fled`: gone, and it can't be raised).
- Five preset rule sets: Classic duel, Checkmate, Four-way brawl, Two on two, Low-level scramble.
- The last setup is kept per browser.

**Rules** (`core/Versus.ts`, used by both the game and the engine):
- `buildVersusUnits` builds each seat's units at the match level. Each unit knows every action of its job (grand summons from level 6) and, from level 4, its veteran reaction and support, as enemies do. Each seat shares one pouch (2 Potions, 1 Phoenix Feather).
- `versusZones` works starting zones out on any map: two players across the middle; three on the south edge and the north corners; four in the corners. Each team gathers round the free tile nearest its corner (no hazards, no hold zone). On all 11 maps every zone tile is reachable with a jump of 2.
- `versusOutcome`: the last alliance standing wins, with every seat on it.
- `VERSUS_RULES`: nobody earns JP or EXP. A match never saves, so the campaign is untouched.
- The engine takes `versus` in `BattleSetup` and logs `retire` when a seat leaves, so `runBattle` and replays cover matches.

**Hot-seat:**
- When a person's unit comes up and the device is with someone else, a "Player 2's turn: pass the device" screen covers the board until they press Ready.
- A Ranger's hidden traps show only for the side holding the device. During the hand-over, nobody's traps show.

**Telling sides apart:**
- Every unit stands on a ring in its seat's colour (blue, red, green, gold).
- Its HP bar is edged in that colour and carries the seat number, because red and green can look alike.
- Odd seats wear the enemy palette.
- The turn order, the unit card and the log name the seat; a leader wears a crown.

**AI.** An AI seat plays carefully, from its seat's pouch, with no cap on raises. Under Leader the AI:
- weighs damage to a foe's leader ×1.4 and adds 80 to finishing one;
- counts its own leader as precious (+30);
- never walks its leader where it would likely fall (the squad's AUTO hold-back, 0.45).

**Turned off in versus:** steal keeps nothing (gear comes off for the match only), and there's no Team menu, saving, map switch or Workshop during a match. No preset has a Beast Tamer or a monster, since taming changes a unit's side for good.

## Tuning
`npm run versus` (scripts/versus-sim.ts) plays the presets against each other, AI against AI, round the maps:
- **Duels** (4 v 4, Lv 8, 22 per pair): from 63% (Thornwood Outlaws, Hearth Company) down to 38% (Mire Covenant).
  - First line-ups ran from 83% (Thornwood) to 18% (Shieldwall).
  - Moving a Ninja, a Thief and a Knight to the bench, and bringing a Gunner, a Monk and a Dancer in, closed the gap.
- **Checkmate:** 62% (Night Raiders) to 40% (Ember Circle).
  - With each team's first unit as its leader as written, frail leaders decided matches: a Thief or a Dancer leading lost 70–75%.
  - Each team is now led by a sturdier member that stays in its first four, so plain duels keep the same four units.
  - Hanging the leader back moved little by itself; choosing the leader did the work.
- **Four-way brawls** (3 each, 120 matches, two seeds): 11–45% where 25% is even.
  - Free-for-all is noisy at this sample size.
  - The Pale Court sits lowest in both seeds (11%, 15%), with no healer in its first three.
  - Hand play is where FFA gets tuned (ONLINE_VERSUS.md, Risks).

## Consequences
- V2 (Team Builder, rule sets) builds on `VersusSetup`: a built team is another `teamId` source, and a rule set adds fields that `validateSetup` checks.
- V3 starts with groundwork part 3 and a spike that proves a socket opens from the itch embed.
- Online matches will need to filter traps per viewer, as `showTrapsOf` already does on one device.
