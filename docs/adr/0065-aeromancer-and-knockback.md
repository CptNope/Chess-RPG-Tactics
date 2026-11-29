# ADR 0065: The Aeromancer and knockback

## Status
Accepted (0.60.0, 2026-11-29).

## Context
- Since 0.48 the ground does things: embers, miasma, springs, traps, barricades, ledges, hold zones.
- But the only way onto any of it was walking there yourself. Moving someone else, the oldest trick in tactics games, didn't exist.

## Decision
1. **Aeromancer**, an advanced job after Black Mage 3 and Time Weaver 2 (26 jobs). Staff and robes; HP ×0.9, MAG ×1.1, Speed ×1.1, Move 4, Jump 3.
   - **Gust** (4 MP): light damage at up to 4 tiles, and the target is thrown 2 tiles back.
   - **Draft** (8 MP): pulls anyone up to 4 away 2 tiles toward the caster. It can't miss and does no harm.
   - **Cyclone** (14 MP): damage within 1 of a point up to 4 away, everyone thrown a tile outward.
   - **Downburst** (18 MP): heavy single-target damage at up to 4.
   - **Wind Ward** (reaction): Haste when a blow from 3+ tiles away lands.
   - **Gale Force** (support): throws and pulls go a tile farther.
   - Signature: **Tempest**, damage within 2 of a point, everyone thrown 2 tiles.
2. **Knockback** (`Knockback.ts`, `Ability.knockback`, negative for a pull):
   - **Direction:** a unit moves straight along the longer axis away from the caster (or from the middle of an area), a tile at a time.
   - **Collisions:** a wall stops it (unwalkable, a barricade, off the map, or more than a step up), and so does another unit. On a push it takes 10% of its max HP, and a unit it hits takes 5%.
   - **Falls:** a drop of more than 2 costs 8% per step beyond (at most 40%).
   - **Traps and hazards:** a trap of the other side's on the way springs, and the push ends there. Hazards work where it lands, at its next turn.
   - **Bosses** hold their ground.
   - **Order:** a damaging gust throws only after its blow lands. A pure pull (Draft) happens at the start of the action, can't miss and draws no counter.
3. **Engine:**
   - `ActionStart.pulled` and `ActionHit.pushed` (a `PushResult`: path, damage, what it hit, the fall, a trap).
   - `Battle.check`: "Nobody there to move." / "A boss holds its ground." for Draft.
   - `push(..., dry)` previews without changing anything, for the AI.
4. **Screen:** the unit slides along its path, with a `[WIND]` log line, damage popups (and on whoever it hit), a sprung trap shown, and a first-time **Thrown by the wind** tip. Draft uses the two-click aim.
5. **AI** (`windWorth`):
   - **A foe:** wall, unit or fall damage (×80 per max HP, +40 for a sure kill), +20 for a trap, ±8 for burning or healing ground where it lands, +10 for knocking it off a hold zone, less when it slams into the caster's own side.
   - **An ally (Draft):** the danger it leaves, from its own threat map, +25 when it was about to fall and won't now.
   - Gusts count 0.8 of that, since they first have to land.
6. An **Ash Wind Caller** can join the zealots at Cinder Spring; Aeromancers can be recruited; Trials title **Stormherald**.

## Tuning
All `SWAP=p3`, 150 battles per chapter: II-B Lv 4, IV Lv 7, VII Lv 10, VIII Lv 11.

| Job | II-B | IV | VII | VIII | Mean |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Aeromancer | 50 | 11 | 1 | 33 | 24 |
| Black Mage | 25 | 65 | 1 | 25 | 29 |
| Necromancer | 31 | 63 | 0 | 15 | 27 |

- **First version** (range 3, Gust 6 MP and power 0.6): 60 / 7 / 0 / 37 in a 60-battle sweep. Draft on allies was its most common move (131 of 207 turns in II-B).
  - **Rescues carry II-B.** With them II-B is 57%. Only rescuing allies facing 3/4 of their HP, or a lethal blow, dropped it to about 17%.
  - **They don't explain IV.** IV stayed at 5–7% either way; with Draft off entirely it was 20%.
- **Kept:**
  - Rescue only allies below 60% HP facing at least half their HP.
  - Gust is the everyday spell (4 MP, power 0.8).
  - The three attack spells reach 4, like the Black Mage's. At range 3 it spent about 150 turns of every run with nothing in reach.
- **Tried and dropped:** more HP (×1.0) changed nothing.
- **Where it stands:** strongest where there are walls, traps and a gate (II-B), weakest on the open piers of IV, where an area spell does more than a push. Its mean is a little under the Black Mage's.
- **Mirror duels** (Lv 10, 20 per pair): 30% on flat ground, with no walls, ledges or hazards to throw anyone into.
- **Cinder Spring** with the Ash Wind Caller: 70 / 100 / 100%, unchanged.

## Consequences
- Positions can now change outside a unit's own turn. Anything that remembers where units stood must read them again after an action: the scene redraws, and the AI recomputes each turn.
- Knockback is open to other jobs: a shield bash that shoves, or a monster's charge.
