# ADR 0064: Aiming grand summons

## Status
Accepted (0.59.0, 2026-11-28).

## Context
- The mirror duels (ADR 0062) put the Summoner 22nd of 24 (12–18%).
- A trace of its duels showed the cause. Grand summons (which land on the caster's next turn) were most of its turns: Tidewyrm 701 times, Elder Wyrm 236. Of the calls that landed, Tidewyrm hit nobody 149 times out of 342, and Elder Wyrm 127 times out of 161. The instant summons, which can't miss their aim, were barely used (Salamander 16, Undine 12).
- The AI scored a grand summon as the blow it would be now, × 0.7. But foes see the marked area, and their own walk steers away from it hard (−50; −30 for a spot to act from), so they nearly always step out.

## Decision
1. A damaging grand summon counts each foe in its area by **the chance it is still there** when it lands (`stayChance`):
   - **1** when the foe can't move (asleep or held by Immobilize), or every tile it can reach is inside the area.
   - **0.15** otherwise (`LEAVES_ANYWAY`): a foe with a way out takes it.
2. The flat × 0.7 stays only for a healing grand summon (Cinderwing): allies don't flee it.
3. Allies in the area count in full, as before.

A first try counted the share of a foe's reachable tiles inside the area. That cut the Elder Wyrm's calls, but Tidewyrm's big area (3) still left a third of its landings empty, and the duels didn't move (12%).

## Tuning
- **Mirror duels:** Summoner 12% → **30%** at Lv 10 and **33%** at Lv 5 (20 per pair). Now 21st, ahead of the Oracle, White Mage and Time Weaver, and level with the Chemist and Squire.
- **Trace after:** Tidewyrm hits nobody on 43 of 334 landings (was 149 of 342). Salamander is used 264 times, Golem 210, Storm Roc 109.
- **Enemy Summoners:**
  - Chapter V's Tidecaller Maelis (300 battles): 51 / 69 / 81% → 54 / 54 / 77%. She calls less blindly, so Lv 8 is harder. That's where V stood before 0.58's Knight change (53%).
  - The Drowned Shrine's cultists (below grand-summon level) are unchanged: 94 / 83%.

## Consequences
- The squad's AUTO Summoners aim the same way.
- Of the duels' follow-ups, only the Dragoon is left. It stays as it is for now: 0.58 chose to raise the Knight rather than lower the Dragoon.
