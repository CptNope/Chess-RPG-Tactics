# ADR 0069: The Team Builder

## Status
Accepted (0.64.0, 2026-11-29). Completes versus V2 with ADR 0068.

## Context
The person asked for versus with each player's own team: a preset, one built from a set JP budget, or their campaign squad ([ONLINE_VERSUS.md](../ONLINE_VERSUS.md) §3). Presets came in 0.62 and the rules object in 0.63.

## Decision
**One team format** (`core/Teams.ts`). A `TeamSpec` is a name and up to five `MemberSpec`s. Each member has:
- a name and a main job;
- **JP earned per job**;
- the abilities learned, from any job;
- the secondary skillset, reaction, support and movement;
- gear by slot;
- for a campaign unit, its own level.

The format is the same whether the team was built here or taken from a save. `memberToUnit` turns a member into a unit at any level.

**The builder spends JP the campaign's way:**
- JP put into a job is JP *earned* there: it raises the job's level, and the levels open the next jobs in the tree.
- A job's abilities are bought with that job's own JP.
- A unit that wants to be a Dragoon pays for the Squire and Knight levels on its way.
- Taking JP out of a job unlearns its dearest abilities first until the rest fit, and unequips whatever it unlearned.
- The screen shows every job with its level and JP, with −/+ 50 and **Lv+** (up to the next level), and greys out locked jobs with what they need.

**Nothing trusts a team.** `validateTeam(team, limits, source)` lists every reason a team can't play.
- **Both kinds:**
  - real jobs, abilities and gear;
  - only learned abilities equipped;
  - a secondary with at least one learned action;
  - gear the main job can use.
- **Built teams only:**
  - within the JP budget per unit;
  - JP only in jobs whose prerequisites are met;
  - the main job open;
  - each job's abilities paid for from its own JP;
  - gear from the shop (no relics, no beast gear) within the gil budget per team.
- **Campaign squads** keep what they earned, learned and own. Recruits arrive knowing some abilities, so they aren't held to the budgets or the shop.
- `validateSetup` runs this for every seat, then the bans and duplicate limits (ADR 0068).

**New rules** in `MatchRules`:
- JP per built unit: 1,500 by default, 0–10,000 in steps of 250.
- Gil per built team: 3,000 by default, 0–50,000 in steps of 500.
- Campaign squads at the match level: on by default; off, they play at their own levels.
- Which team sources are allowed: presets, built teams, campaign squads; all on by default, at least one.

**Seats.** A seat picks from presets, "Your teams" (the builder's library) and "Campaign squads".
- A campaign squad is read from a save slot: the party picked last comes first, no beasts, five at most.
- The seat keeps a copy of a built team plus a reference to it, so editing the team in the builder updates the seat, and deleting it sends the seat back to a preset.
- Built units play exactly as built: no veteran extras.

**Sharing.**
- Teams are kept in this browser.
- **Share code** gives a `t1.` team code (the Workshop's compressed encoding).
- **Use a team code** takes a code or a link, and a `#t=` link opens the builder with the team added.
- `normalizeTeam` cleans whatever comes in: unknown jobs' JP, unknown gear and bad values drop out.

## Consequences
- **Presets against built teams.** At level 8 a preset unit knows every action of its job and has its veteran passives, which costs far more than 1,500 JP. A built team at the default budget is weaker than a preset, so the budget is the dial: raise it, or turn presets off for built-only matches. Built against built, and squad against squad, are even by construction.
- **Online (V3):**
  - The server runs `validateTeam` and `validateSetup` on what each player sends.
  - Campaign squads stay friendly-only, since a save lives in the player's browser and can be edited.
  - The default rule set for public play would turn them off.
