# ADR 0066: Shoves

## Status
Accepted (0.61.0, 2026-11-29).

## Context
- 0.60 built knockback for the Aeromancer.
- The Knight's Shield Bash had said "knocking them back" since the first release without ever doing it.
- Two monster moves describe the same thing: a Wyvern's Wing Gust (a blast of wind) and a Basilisk's Tail Lash (a heavy sweep).

## Decision
1. **Shield Bash** (Knight) knocks its target back a tile, and hits softer for it (power 1.3 → 1.0).
2. **Wing Gust** (Wyvern) throws every foe in its area a tile outward.
3. **Tail Lash** (Basilisk) sends its target back a tile.

They follow the 0.60 rules: walls, units and drops hurt, a foe's trap springs, bosses hold their ground. Enemy Knights, Wyverns and Basilisks shove the squad too.

## Tuning
All 150 battles per level, unless noted.
- **First try** (Shield Bash at 1.3): Chapter V fell from 47 / 53 / 81% to 54 / 32 / 61% (300 battles).
  - Its Greywatch Sentinel (a Knight) bashed the squad back 113 times in 150 battles, and every attacker it shoved had to walk back in. With only Tail Lash shoving, V was 53 / 54 / 74%.
  - Lowering the Sentinel or any other level-6 enemy to 5 overshot (about 80%): at 6 they have their veteran reaction and support, a sharp step.
  - A 2-round hold barely helped, and neither did a weaker boss. Moving the Sentinel back swung V wildly.
- **Kept:** Shield Bash trades damage for control (power 1.0). V is 45 / 53 / 88% (300 battles: 54 / 53 / 88%).
- **Every chapter against main:** within noise, IX a little easier (29% → 43% at Lv 12). Howling Hollow 97 / 94% and Glasswing Shore 84 / 65%, unchanged.
- **Mirror duels:** Knight 47% → 42%, beside the Paladin.

## Consequences
- The engine's knockback now runs on both sides of most battles. AUTO doesn't plan around being shoved; the enemy's `windWorth` does the shoving.
