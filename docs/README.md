# Documentation

Start with whichever box describes you.

```mermaid
flowchart LR
    You{"I want to…"} --> Play["play the game"]
    You --> Build["change the code"]
    You --> Plan["see what's next"]
    Play --> GG["Gameplay Guide"]
    Play --> CC["Controls & Camera"]
    Play --> CR["Content Reference"]
    Build --> AR["Architecture"]
    Build --> CO["Contributing"]
    Build --> TE["Testing"]
    Build --> SYS["Combat · Jobs · Enemy AI"]
    Build --> ADR["ADRs"]
    Plan --> RM["Roadmap"]
    Plan --> CL["Changelog"]
    click GG "GAMEPLAY_GUIDE.md"
    click CC "CONTROLS_AND_CAMERA.md"
    click CR "CONTENT_REFERENCE.md"
    click AR "ARCHITECTURE.md"
    click CO "../CONTRIBUTING.md"
    click TE "TESTING.md"
    click RM "ROADMAP.md"
    click CL "../CHANGELOG.md"
```

---

## Guides

| Guide | For | What's inside |
| :--- | :--- | :--- |
| **[Gameplay Guide](GAMEPLAY_GUIDE.md)** | Players | Commands, items, positioning, the campaign and world map, the market, bosses, growth, Trials, devices, tips |
| **[Controls & Camera](CONTROLS_AND_CAMERA.md)** | Players · devs | Full input matrix for mouse, keyboard, touch, pen and controller; gesture state machine; responsive breakpoints; camera math |
| **[Content Reference](CONTENT_REFERENCE.md)** | Players · designers | *Generated from the game data:* every job, ability, status, item, supply, map, world-map place, chapter and Trial floor |
| **[Architecture](ARCHITECTURE.md)** | Developers | Module map, game state machine, turn sequence, action pipeline, input flow, data model, saves, build |
| **[Combat System](COMBAT_SYSTEM.md)** | Developers · designers | CT clock, facing geometry, height, damage formulas, terrain costs, bosses, reactions, hit resolution, items |
| **[Job & Ability System](JOB_SYSTEM.md)** | Developers · designers | Five slots, jobs at a glance, prerequisites, EXP/JP/levels, effective stats, armory |
| **[Enemy AI](ENEMY_AI.md)** | Developers | Planner search, scoring table, guarantees, known limits |
| **[Testing](TESTING.md)** | Developers | CI layers, unit test map, browser play-tests, release checklist |
| **[Roadmap](ROADMAP.md)** | Everyone | Release timeline, Now / Next / Later, impact vs effort, known issues |
| **[Online Versus](ONLINE_VERSUS.md)** | Everyone | The plan for 2–4 player online battles on Cloudflare: modes, team building with a JP budget, server design, releases, cost |
| **[Contributing](../CONTRIBUTING.md)** | Developers | Setup, workflow, recipes for abilities, jobs, maps, chapters, items and UI |
| **[Changelog](../CHANGELOG.md)** | Everyone | Every release |

---

## Architectural Decision Records

```mermaid
timeline
    title ADRs by release
    0.1.0 : 0001 Vite + Three.js : 0002 CT turns : 0003 Five slots : 0004 Pixel sprites : 0005 Height pathfinding : 0006 Pages CI
    0.3.0 : 0007 Synth audio : 0008 Multi-map themes
    0.4.0 : 0009 Map editor : 0010 Equipment : 0011 Branching campaign
    0.5.x : 0012 VFX and HUD overlays : 0013 Performance
    0.6.0 : 0014 Reactions, BGM, log, saves
    0.7.0 : 0015 Action pipeline, AI, progression, Trials
    0.8.0 : 0016 Multi-device input, responsive HUD
    0.9.0 : 0017 Lighting, atmosphere and quality tiers
    0.10.0 : 0018 Workshop scenarios, 16x16 maps, character art
    0.11.0 : 0019 Pixel-art effects, path walking, balance sim
    0.12.0 : 0020 itch.io distribution
    0.13.0 : 0021 Ability flags, statuses, gear traits
    0.14.0 : 0022 Job tree, gil economy
    0.15.0 : 0023 Items, world map, market
    0.16.0 : 0024 Side battles, mastery, onboarding
    0.17.0 : 0025 Act II
    0.18.0 : 0026 Difficulty, save slots
    0.19.0 : 0027 Chemist, installable app
    0.20.0 : 0028 Smarter foes, text size
    0.21.0 : 0029 Merchant, camp scenes, trophies
    0.22.0 : 0030 Bard, Dancer, performances
    0.23.0 : 0031 Master signatures
    0.24.0 : 0032 Summons and grand summons
    0.25.0 : 0033 Recruiting and the party
    0.26.0 : 0034 Monsters
    0.27.0 : 0035 Monsters in the story
    0.28.0 : 0036 Beast Tamer
    0.29.0 : 0037 Beast gear
    0.30.0 : 0038 Equipment rules
    0.31.0 : 0039 Smarter enemies
    0.32.0 : 0040 More monsters
    0.34.0 : 0041 Act III, the Far Shore
    0.35.0 : 0042 Act III's finale
    0.36.0 : 0043 The Gunner
    0.37.0 : 0044 Reserve training
    0.38.0 : 0045 Effects per ability
    0.41.0 : 0046 Battle-engine groundwork
    0.42.0 : 0047 Scenario chains
    0.43.0 : 0048 Recruit side stories
    0.44.0 : 0049 Battle-engine turn loop
    0.45.0 : 0050 Balance pass, AUTO holds back
    0.46.0 : 0051 The Dark Knight, HP costs
    0.47.0 : 0052 The Shaman, totems
    0.48.0 : 0053 Hazards and hold zones
    0.49.0 : 0054 The Ranger, hidden traps
    0.50.0 : 0055 Spells change the ground
    0.51.0 : 0056 Creatures of fire, frost and bog
    0.52.0 : 0057 The Necromancer and thralls
    0.53.0 : 0058 Ground in the story
    0.54.0 : 0059 The Sapper and earthworks
    0.55.0 : 0060 Weather
    0.56.0 : 0061 Ground in Acts II and III
    0.57.0 : 0062 Mirror duels
    0.58.0 : 0063 Knights move 4
    0.59.0 : 0064 Aiming grand summons
    0.60.0 : 0065 The Aeromancer and knockback
    0.61.0 : 0066 Shoves
    0.62.0 : 0067 Hot-seat versus
    0.63.0 : 0068 Versus rule sets
    0.64.0 : 0069 The Team Builder
    0.65.0 : 0070 Turn clock, online groundwork
    0.66.0 : 0071 Online rooms
```

| # | Decision | Release |
| :---: | :--- | :---: |
| [0001](adr/0001-vite-threejs-isometric-engine.md) | Vite + TypeScript + Three.js for a 2.5D isometric engine | 0.1.0 |
| [0002](adr/0002-ct-speed-tick-turn-system.md) | Speed-based CT turns instead of team turns | 0.1.0 |
| [0003](adr/0003-five-slot-ability-architecture.md) | Five-slot ability equipping | 0.1.0 |
| [0004](adr/0004-billboard-pixel-art-sprites.md) | Procedural pixel-art textures and directional billboards | 0.1.0 |
| [0005](adr/0005-height-jump-pathfinding.md) | Height-constrained Dijkstra pathfinding | 0.1.0 |
| [0006](adr/0006-github-actions-pages-deployment.md) | GitHub Actions deploy to GitHub Pages | 0.1.0 |
| [0007](adr/0007-web-audio-api-sound-synthesizer.md) | Web Audio retro sound synthesis | 0.3.0 |
| [0008](adr/0008-multi-map-theme-architecture.md) | Multi-map generator and thematic lighting | 0.3.0 |
| [0009](adr/0009-in-game-3d-map-editor.md) | In-game 3D map editor (superseded by 0018) | 0.4.0 |
| [0010](adr/0010-equipment-and-inventory-architecture.md) | Five-slot equipment and weapon range | 0.4.0 |
| [0011](adr/0011-branching-campaign-state-machine.md) | Branching campaign and dialogue engine | 0.4.0 |
| [0012](adr/0012-vfx-particles-and-projected-hud.md) | VFX, camera shake, projected overlays (spell particles replaced by 0019) | 0.5.0 |
| [0013](adr/0013-engine-performance-and-memory-pooling.md) | Performance, pooling, decoupled animation loop | 0.5.1 |
| [0014](adr/0014-reactions-bgm-combat-log-persistence.md) | Reactions, procedural BGM, battle log, saves | 0.6.0 |
| [0015](adr/0015-action-pipeline-ai-progression-trials.md) | Unified action pipeline, planning AI, persistent squad, Trials | 0.7.0 |
| [0016](adr/0016-multi-device-input-and-responsive-hud.md) | Multi-device input and responsive HUD | 0.8.0 |
| [0017](adr/0017-lighting-atmosphere-and-quality-tiers.md) | Lighting, atmosphere, merged terrain and quality tiers | 0.9.0 |
| [0018](adr/0018-workshop-scenarios-and-character-art.md) | Workshop scenarios, 16×16 battlefields, procedural character art (supersedes 0009) | 0.10.0 |
| [0020](adr/0020-itch-io-distribution.md) | Distributing on itch.io from the same build: package checks, bundled fonts, title screen, platform detection, butler | 0.12.0 |
| [0021](adr/0021-data-driven-abilities-statuses-and-gear-traits.md) | Data-driven ability flags, statuses and gear traits for the Monk, Thief, Summoner and Oracle; one source for veteran kits | 0.13.0 |
| [0022](adr/0022-job-tree-and-gil-economy.md) | Job levels from lifetime JP, an enforced job tree, a shared-armory shop with price-cap tiers, status pips | 0.14.0 |
| [0027](adr/0027-chemist-and-installable-app.md) | A support ability as the one place items get stronger; ailment-carrying flasks; a build-generated service worker that precaches one version and never runs inside itch | 0.19.0 |
| [0028](adr/0028-smarter-foes-and-text-size.md) | Walking distance for the planner's approach, parry and support-target terms, a lighter Chapter III found by isolating roster changes in the sim; one CSS variable behind every font size | 0.20.0 |
| [0029](adr/0029-world-map-events.md) | A merchant derived from progress rather than saved, with only her current visit's sales kept; camp scenes in the ordinary dialogue box over an inert map; trophies as relics, back-filled for old saves | 0.21.0 |
| [0030](adr/0030-bard-dancer-performances.md) | Performances as an area around the performer that replays at turn start through the normal action path; Encore as a status; ending rules in one module | 0.22.0 |
| [0031](adr/0031-master-signatures.md) | A signature per job earned at Master, kept in every job, once per battle; derived from lifetime JP so saves need nothing new | 0.23.0 |
| [0032](adr/0032-summons.md) | Each summon's creature drawn as an effect over the board; grand summons mark the area and land on the caller's next turn | 0.24.0 |
| [0033](adr/0033-recruiting-and-the-party.md) | A seeded recruiting board at the market; a barracks of ten and a party of six picked before battle, the leader always in | 0.25.0 |
| [0035](adr/0035-monsters-in-the-story.md) | Monsters replace story enemies of similar strength, checked chapter by chapter with the sim; natural stats stand in for gear | 0.27.0 |
| [0036](adr/0036-beast-tamer.md) | Tame wins a hurt monster over on the spot; survivors join the squad as beasts that keep their job and wear no gear | 0.28.0 |
| [0037](adr/0037-beast-gear.md) | Beasts wear only beast gear (barding and a collar), people never do; one `canEquip` rule; sold on its own market shelf | 0.29.0 |
| [0040](adr/0040-more-monsters.md) | Basilisk, Bone Knight and Thornling at a new side battle and the deeper Trials, tuned with the sim against the other side battles | 0.32.0 |
| [0041](adr/0041-act-three-the-far-shore.md) | Act III ships in parts: a second world map across the sea, sand and snow, Kestrel, and two chapters tuned against Chapter VI | 0.34.0 |
| [0042](adr/0042-act-three-finale.md) | Chapter IX ends the act in the Drowned City; the ship's stores trade at the Anchorage; a side battle sized for the shore (`SkirmishDef.size`) | 0.35.0 |
| [0043](adr/0043-gunner.md) | The Gunner: shots that ignore height (`Ability.ignoresHeight`), guns for the Gunner alone, Return Fire and Long Barrel | 0.36.0 |
| [0044](adr/0044-reserve-training.md) | The reserve trains at camp: half a share of each win, the same as a party member who fell | 0.37.0 |
| [0045](adr/0045-per-ability-effects.md) | Arrows and shots in flight, swings per weapon, area bursts; the AI teamwork experiment that changed nothing, shelved | 0.38.0 |
| [0046](adr/0046-battle-engine-groundwork.md) | Groundwork for versus: sides and alliances (`isFoe`), one seeded RNG per battle, `BattleRules`, and the action resolver in `src/core`, shared by the game and the balance sim | 0.41.0 |
| [0047](adr/0047-scenario-chains.md) | Scenario chains: Workshop scenarios strung into mini campaigns, carried as copies, shared as `#c=` links, with progress kept per chain | 0.42.0 |
| [0048](adr/0048-recruit-side-stories.md) | Recruit side stories: a chapter each for Bria, Sable and Kestrel at their home villages, opened by the recruit and the story, told once, foes at the squad's level, a relic each | 0.43.0 |
| [0049](adr/0049-battle-engine-turn-loop.md) | Groundwork part 2: the turn loop in `core/Battle.ts` (`nextTurn`, `apply(intent)`, `check`, events), one victory check (`battleOutcome`), whole battles replayed from seed and intents; the sim on the engine, and what its CT refunds revealed about Chapter IV | 0.44.0 |
| [0050](adr/0050-balance-pass-and-auto-holds-back.md) | Balance pass on the engine: Chapter IV's drop was AUTO walking lone units into deadly spots (`holdBack`, a 1.3 threat margin, squad only); Chapter V's wyvern and two Mire enemies down a level; why the job sweep doesn't rank jobs | 0.45.0 |
| [0051](adr/0051-dark-knight-and-hp-costs.md) | The Dark Knight: techniques paid in HP (`hpCost`, never fatal, Silence can't seal it, the AI weighs the price); a like-for-like job sweep (`SWAP`); Black Oath cut to 12% after tracing | 0.46.0 |
| [0052](adr/0052-shaman-and-totems.md) | The Shaman: totems that stand on a tile and pulse on whoever starts a turn near them (`Totems.ts`, kept on the Shaman); the AI plants and avoids them; two-click aiming | 0.47.0 |
| [0053](adr/0053-hazards-and-hold-zones.md) | Hazards on tiles (embers, miasma, springs) at turn start; hold zones and the Hold objective (`RoundState.held`); the AI weighs the ground; the Cinder Spring; Workshop Ground tool | 0.48.0 |
| [0054](adr/0054-ranger-and-hidden-traps.md) | The Ranger: traps kept on the setter, hidden from the other side; a move stops at the first foe's trap on its path (`walkInto`); `scoreTrap`; the first hidden state for online versus | 0.49.0 |
| [0055](adr/0055-spells-change-the-ground.md) | Spells change the ground by rule (fire with an area: embers; ice: douse; Poison: miasma) for a few rounds, remembering the map's own; `ground` events; `groundWorth` | 0.50.0 |
| [0056](adr/0056-creatures-of-fire-frost-and-bog.md) | Emberback, Frost Sprite, Bog Lurker make ground by the 0.50 rules; `innate.thrives`; hurt units mind the ground on a walk; Cinder Spring back to four zealots | 0.51.0 |
| [0057](adr/0057-necromancer-and-thralls.md) | The Necromancer raises fallen foes as thralls (40% HP, 3 turns, then spent) and bursts bodies; enemy Necromancers raise your fallen; `crumble` events; Soul Siphon gets the damage taken | 0.52.0 |
| [0058](adr/0058-ground-in-the-story.md) | Hazards in II-A and IV; Chapter II-B is a Hold battle with traps on the approach (`TileData.trap`, `layMapTraps`); the enemy guards a zone (`guardZone`); Workshop trap painting and `^` link cells | 0.53.0 |
| [0059](adr/0059-sapper-and-earthworks.md) | The Sapper: barricades (`TileData.works`), earth raised and lowered, demolition; `scoreWorks`; chapters carry their own ground (`CampaignChapter.ground`), fixing 0.53's leak onto shared maps | 0.54.0 |
| [0060](adr/0060-weather.md) | Rain, snow and fog for a whole battle on the map copy (`MapData.weather`): element damage, no embers in rain, Move −1 in snow, −15 to hit from afar in fog; Chapters VI and VIII, two side battles, Trials, Workshop | 0.55.0 |
| [0061](adr/0061-ground-in-act-ii-and-iii.md) | Chapters V–IX get ground of their own: a hold at Greywatch, springs in VI and VIII, saltglass and traps in VII, miasma in IX; tuned per chapter | 0.56.0 |
| [0062](adr/0062-mirror-duels.md) | `npm run duels`: every job against every other, 3 v 3 on flat ground; first rankings at Lv 5 and 10; an Undermine bug it found; Knight and Dragoon flagged, no balance change yet | 0.57.0 |
| [0063](adr/0063-knight-move-4.md) | Knights move 4 (duels 28% → 47%); the Bandit Chief down a level; AUTO weighs a hold zone and the foes alike; `duels --only` | 0.58.0 |
| [0064](adr/0064-aiming-grand-summons.md) | A grand summon counts each foe by its chance of still being in the area (`stayChance`: 1 if it can't get out, else 0.15); Summoner duels 12% → 30% | 0.59.0 |
| [0065](adr/0065-aeromancer-and-knockback.md) | The Aeromancer; knockback (walls, units, falls, traps; bosses hold); `push` with a dry run; `windWorth` | 0.60.0 |
| [0066](adr/0066-shoves.md) | Shield Bash (power 1.3 → 1.0), Wing Gust and Tail Lash knock back a tile; Chapter V retuned | 0.61.0 |
| [0067](adr/0067-hot-seat-versus.md) | Hot-seat versus for 2–4 players: preset teams, zones per map, Leader victory; the engine-driven loop moves to online duels | 0.62.0 |
| [0068](adr/0068-versus-rule-sets.md) | Every versus rule a setting; rule sets saved and shared as codes and `#r=` links | 0.63.0 |
| [0069](adr/0069-team-builder.md) | Versus teams built to a JP and gil budget the campaign's way, campaign squads as teams, team codes; one validated team format | 0.64.0 |
| [0070](adr/0070-turn-clock-and-online-groundwork.md) | Versus turn timer and time bank; groundwork part 3 as rolls on tape plus state snapshots instead of an event-driven loop | 0.65.0 |
| [0071](adr/0071-online-rooms.md) | Online rooms on Cloudflare: the room as plain logic, a match as a seed and a log, browsers drawing turns from the room's rolls and state; the host sets every rule | 0.66.0 |
| [0039](adr/0039-smarter-enemies.md) | A threat map lets the planner think a turn ahead (light on Normal, full on Hard and AUTO); enemies carry item pouches by role; leftovers are salvaged | 0.31.0 |
| [0038](adr/0038-equipment-rules.md) | Each job has weapon types and armor weights it can use; starting gear complies, so balance holds; job changes swap gear; old saves fixed on load | 0.30.0 |
| [0034](adr/0034-monsters.md) | Monsters are jobs flagged `monster`, with innate statuses and immunities instead of gear, their own art, and player job lists filtered | 0.26.0 |
| [0026](adr/0026-difficulty-and-save-slots.md) | Difficulty as three dials on enemies only; three slots with slot 1 on the old key; imports treated as untrusted; refunds on defeat; the Gate after Act I | 0.18.0 |
| [0025](adr/0025-act-two.md) | A second act as data on the existing chapter graph; finished saves continue; one enemy raise per battle; how Act II was balanced | 0.17.0 |
| [0024](adr/0024-side-battles-mastery-and-onboarding.md) | Generated, replayable side battles as a fourth battle mode; mastery derived from lifetime JP; revive as an ability flag the AI can use; non-blocking tips, undo and battle speed | 0.16.0 |
| [0023](adr/0023-items-world-map-and-market.md) | Consumables resolved as abilities by the one engine, a world map as the hub between missions (branch by marching), trading only at the market, selling | 0.15.0 |
| [0019](adr/0019-pixel-art-effects-and-path-walking.md) | Pixel-art battle effects (pixelfx), path walking, Workshop strokes, balance sim (replaces 0012's spell particles) | 0.11.0 |

New ADRs use the template in [Contributing](../CONTRIBUTING.md#adr-template).

---

## Keeping docs current

| Doc | Kept current by |
| :--- | :--- |
| Content Reference | `npm run docs:gen`; CI fails if it's stale |
| Everything else | Updated in the same PR as the change (see the [definition of done](ROADMAP.md#5-definition-of-done-any-roadmap-item)) |
| Screenshots in `docs/images/` | Re-captured when the HUD changes visibly |
