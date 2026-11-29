# ADR 0068: Versus rule sets

## Status
Accepted (0.63.0, 2026-11-29).

## Context
- The versus plan's V2 is "Team Builder and rule sets" ([ONLINE_VERSUS.md](../ONLINE_VERSUS.md) §3.2).
- The person wants every match setting to be configurable.
- 0.62 (ADR 0067) shipped hot-seat with five fixed presets and four settings: players, units, level and victory.
- The Team Builder needs the rules first: its JP and gil budgets are rules.
- So V2 ships in two parts: the rules (0.63) and the builder (next).

## Decision
**One rules object.** `MatchRules` in `core/Versus.ts`, saved with the setup:

| Rule | Default | Choices | How it's honoured |
| :--- | :---: | :--- | :--- |
| Supplies each | 3 | 0–10 | A third are Phoenix Feathers (none without raising), the rest Potions (`suppliesFor`) |
| Raising the fallen | on | on / off | Off takes revive spells, Rebirth and Feathers away (`ruledOut`, `applyRules`) |
| Grand summons | on | on / off | Off takes every ability that charges a turn away |
| Signatures | on | on / off | Off marks every signature used (they come from mastered jobs, for built and campaign teams) |
| Weather | clear | clear / rain / snow / fog / random | `pickWeather`, with the match's dice |
| Round limit | none | 10, 15, 20, 25, 30, 40, 50 | Past it, the side with the biggest share of its HP left wins; a tie is a draw (`versusOutcome`, engine reason `rounds`) |
| First turns | by speed | by speed / shuffled | Shuffled rolls each unit's CT from 0 to 60 |
| Same job | any | any / up to 2 / one each | `teamRuleProblem`, checked against each team as fielded |
| Banned jobs | none | any of the 26 | Same check; the Start button says which seat breaks it |

**Rule sets.**
- A `RuleSet` is everything about a match except who plays it: seats, sides, units, level, victory, map and rules. The presets are rule sets too.
- A new preset, **Blitz**: no raising, shuffled first turns, called after 15 rounds.
- Players can save rule sets by name (kept per browser) and share one as a **rule code** (`r1.` + the Workshop's compressed encoding) or a `#r=` link.
  - A link opens the versus screen playing under it.
  - Pasting a code or a whole link into **Use a code** does the same.
  - Applying a rule set keeps the names, teams and who plays each seat.
- Everything read from storage, a code or a link goes through `normalizeRules` / `normalizeRuleSet` / `normalizeSetup`:
  - unknown fields drop;
  - bad values fall back to the default;
  - unknown jobs and monsters leave the ban list.
- A setup saved by 0.62 loads with the default rules.

**Screen.** The rules sit under **More rules**, folded away until asked for; the button says "(changed)" when they differ from the defaults. Banned jobs are struck through. Reset rules puts them back.

**Engine.** `BattleSetup.roundCap` ends a match past the limit with reason `rounds`. `buildVersusUnits` takes the match's dice for shuffled CT, so runs and replays stay deterministic.

## Consequences
- The Team Builder adds its budget rules (JP per unit, gil per team) and team sources (preset, built, campaign squad) to the same object.
- Rule codes carry a version prefix (`r1.`), so a later format can still read old codes.
- Online rooms (V3) take a rule set from the host and validate it on the server with the same `normalizeRuleSet`.
