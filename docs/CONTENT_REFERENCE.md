# Content Reference

> **Generated file — do not edit by hand.** Run `npm run docs:gen` after changing anything in `src/data/` or the Trials generator. CI fails if this file is out of date.

Every number here is read straight from the game data, so it always matches what ships.

**Contents:** [Jobs](#jobs) · [Job levels](#job-levels--requirements) · [Job mastery](#job-mastery) · [Abilities](#abilities) · [Monsters](#monsters) · [Status effects](#status-effects) · [Geomancy](#geomancy-terrain-spells) · [Items](#items) · [Supplies](#supplies) · [Shop](#shop--gil) · [World map](#world-map) · [Side battles](#side-battles) · [Side stories](#side-stories) · [Difficulty](#difficulty) · [Armory](#armory--drops) · [Battlefields](#battlefields) · [Campaign](#campaign) · [Trials of the Zodiac](#trials-of-the-zodiac)

## Jobs

26 jobs. Stat multipliers scale a unit's base stats while it holds that job (base HP = 120 + 18 × level).

| Job | Role | Move | Jump | HP | MP | ATK | MAG | SPD | Abilities |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Squire** `squire` | Vanguard | 4 | 2 | 1.00× | 0.80× | 1.00× | 0.80× | 1.00× | 6 |
| **Knight** `knight` | Vanguard | 4 | 2 | 1.30× | 0.70× | 1.25× | 0.70× | 0.95× | 5 |
| **Archer** `archer` | Marksman | 3 | 3 | 0.95× | 0.80× | 1.10× | 0.80× | 1.05× | 5 |
| **Black Mage** `black_mage` | Mage | 3 | 2 | 0.80× | 1.40× | 0.70× | 1.35× | 0.95× | 7 |
| **White Mage** `white_mage` | Healer | 3 | 2 | 0.85× | 1.30× | 0.70× | 1.25× | 1.00× | 8 |
| **Dragoon** `dragoon` | Lancer | 3 | 4 | 1.20× | 0.80× | 1.30× | 0.80× | 1.00× | 4 |
| **Ninja** `ninja` | Skirmisher | 4 | 3 | 0.90× | 0.70× | 1.20× | 0.90× | 1.25× | 5 |
| **Geomancer** `geomancer` | Terramancer | 4 | 3 | 1.05× | 1.00× | 1.05× | 1.15× | 1.00× | 5 |
| **Time Weaver** `time_mage` | Chronomancer | 3 | 2 | 0.85× | 1.35× | 0.70× | 1.25× | 1.05× | 6 |
| **Chemist** `chemist` | Alchemist | 4 | 3 | 1.00× | 0.90× | 0.95× | 0.80× | 1.00× | 6 |
| **Monk** `monk` | Brawler | 4 | 3 | 1.20× | 0.60× | 1.20× | 0.60× | 1.05× | 6 |
| **Thief** `thief` | Rogue | 5 | 3 | 0.90× | 0.70× | 1.00× | 0.70× | 1.25× | 6 |
| **Summoner** `summoner` | Summoner | 3 | 2 | 0.80× | 1.50× | 0.60× | 1.30× | 0.90× | 10 |
| **Oracle** `oracle` | Hexer | 3 | 2 | 0.90× | 1.20× | 0.70× | 1.20× | 1.00× | 6 |
| **Paladin** `paladin` | Templar | 3 | 2 | 1.25× | 0.90× | 1.15× | 0.95× | 0.95× | 6 |
| **Spellblade** `spellblade` | Battlemage | 4 | 3 | 1.05× | 1.10× | 1.10× | 1.10× | 1.00× | 5 |
| **Bard** `bard` | Troubadour | 3 | 2 | 0.85× | 1.10× | 0.80× | 1.05× | 1.05× | 6 |
| **Dancer** `dancer` | Performer | 4 | 3 | 0.90× | 0.90× | 1.00× | 0.85× | 1.15× | 6 |
| **Beast Tamer** `tamer` | Tamer | 4 | 3 | 1.05× | 0.80× | 1.05× | 0.80× | 1.00× | 6 |
| **Gunner** `gunner` | Marksman | 3 | 3 | 0.95× | 0.75× | 1.10× | 0.70× | 1.05× | 7 |
| **Dark Knight** `dark_knight` | Bruiser | 3 | 2 | 1.15× | 0.60× | 1.20× | 0.85× | 0.95× | 7 |
| **Shaman** `shaman` | Warden | 3 | 2 | 0.95× | 1.15× | 0.80× | 1.10× | 1.00× | 7 |
| **Ranger** `ranger` | Trapper | 4 | 3 | 1.00× | 0.80× | 1.15× | 0.70× | 1.10× | 7 |
| **Aeromancer** `aeromancer` | Aeromancer | 4 | 3 | 0.90× | 1.15× | 0.60× | 1.10× | 1.10× | 6 |
| **Sapper** `sapper` | Sapper | 4 | 3 | 1.10× | 0.80× | 1.05× | 0.70× | 0.95× | 6 |
| **Necromancer** `necromancer` | Necromancer | 3 | 2 | 0.90× | 1.25× | 0.60× | 1.20× | 0.95× | 6 |

```mermaid
xychart-beta
  title "Job stat multipliers (ATK vs MAG)"
  x-axis ["Squire", "Knight", "Archer", "Black Mage", "White Mage", "Dragoon", "Ninja", "Geomancer", "Time Weaver", "Chemist", "Monk", "Thief", "Summoner", "Oracle", "Paladin", "Spellblade", "Bard", "Dancer", "Beast Tamer", "Gunner", "Dark Knight", "Shaman", "Ranger", "Aeromancer", "Sapper", "Necromancer"]
  y-axis "Multiplier" 0.6 --> 1.5
  bar [1, 1.25, 1.1, 0.7, 0.7, 1.3, 1.2, 1.05, 0.7, 0.95, 1.2, 1, 0.6, 0.7, 1.15, 1.1, 0.8, 1, 1.05, 1.1, 1.2, 0.8, 1.15, 0.6, 1.05, 0.6]
  line [0.8, 0.7, 0.8, 1.35, 1.25, 0.8, 0.9, 1.15, 1.25, 0.8, 0.6, 0.7, 1.3, 1.2, 0.95, 1.1, 1.05, 0.85, 0.8, 0.7, 0.85, 1.1, 0.7, 1.1, 0.7, 1.2]
```

*Bars = ATK multiplier, line = MAG multiplier.*

## Job levels & requirements

A job levels up with the lifetime JP a unit earns in it (spending JP never lowers it).

| Job level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 (Master) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Lifetime JP | 0 | 100 | 250 | 450 | 700 | 1000 | 1400 | 1900 |

| Job | Requires |
| :--- | :--- |
| **Squire** | — (open to everyone) |
| **Knight** | Squire Lv 2 |
| **Archer** | Squire Lv 2 |
| **Black Mage** | — (open to everyone) |
| **White Mage** | — (open to everyone) |
| **Dragoon** | Knight Lv 2 |
| **Ninja** | Archer Lv 2 |
| **Geomancer** | — (open to everyone) |
| **Time Weaver** | Black Mage Lv 2 |
| **Chemist** | Squire Lv 2 |
| **Monk** | Squire Lv 3 |
| **Thief** | Archer Lv 2 |
| **Summoner** | White Mage Lv 2 + Black Mage Lv 2 |
| **Oracle** | Time Weaver Lv 2 |
| **Paladin** | Knight Lv 3 + White Mage Lv 2 |
| **Spellblade** | Knight Lv 2 + Black Mage Lv 2 |
| **Bard** | Archer Lv 2 + White Mage Lv 2 |
| **Dancer** | Thief Lv 2 + Monk Lv 2 |
| **Beast Tamer** | Archer Lv 2 + Chemist Lv 2 |
| **Gunner** | Archer Lv 3 + Thief Lv 2 |
| **Dark Knight** | Knight Lv 3 + Black Mage Lv 2 |
| **Shaman** | White Mage Lv 3 + Geomancer Lv 2 |
| **Ranger** | Archer Lv 3 + Thief Lv 2 |
| **Aeromancer** | Black Mage Lv 3 + Time Weaver Lv 2 |
| **Sapper** | Chemist Lv 3 + Geomancer Lv 2 |
| **Necromancer** | Black Mage Lv 3 + Oracle Lv 2 |

Every unit starts at Squire Lv 2. A unit created in an advanced job (a recruit, an enemy) is given the levels that job needs.

## Equipment rules

Each job uses its own weapon types (0.30.0). Shields, heavy armor and helms, and robes belong to some jobs; light clothes, caps, hats, circlets and every accessory suit anyone. Changing job takes off what the new job can't use. Tamed beasts wear only beast gear.

| Job | Can use |
| :--- | :--- |
| **Squire** | Swords, Daggers · Shields · Heavy armor & helms |
| **Knight** | Swords, Spears · Shields · Heavy armor & helms |
| **Archer** | Bows, Daggers |
| **Black Mage** | Staves & rods · Robes |
| **White Mage** | Staves & rods · Robes |
| **Dragoon** | Spears · Heavy armor & helms |
| **Ninja** | Daggers |
| **Geomancer** | Staves & rods, Swords · Heavy armor & helms · Robes |
| **Time Weaver** | Staves & rods · Robes |
| **Chemist** | Daggers, Staves & rods |
| **Monk** | Knuckles |
| **Thief** | Daggers, Knuckles |
| **Summoner** | Staves & rods · Robes |
| **Oracle** | Staves & rods · Robes |
| **Paladin** | Swords · Shields · Heavy armor & helms |
| **Spellblade** | Swords, Daggers · Shields · Robes |
| **Bard** | Bows, Staves & rods · Robes |
| **Dancer** | Daggers, Whips |
| **Beast Tamer** | Whips, Daggers, Bows |
| **Gunner** | Guns, Daggers |
| **Dark Knight** | Swords, Spears · Heavy armor & helms |
| **Shaman** | Staves & rods · Robes |
| **Ranger** | Bows, Daggers |
| **Aeromancer** | Staves & rods · Robes |
| **Sapper** | Swords, Daggers · Heavy armor & helms |
| **Necromancer** | Staves & rods · Robes |

## Job mastery

A permanent bonus for sticking with a job. A unit earns the first amount at job level 5 (700 lifetime JP) and the second, which replaces it, at level 8 (Master, 1900 JP). It keeps the bonus in every job, and bonuses from different jobs add up. Master also brings the job's **signature**: an action usable in any job, once per battle, for no MP, at +30 hit.

| Job | Lv 5 (Veteran) | Lv 8 (Master) | Signature | What it does | Reach |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Squire** | +10 HP | +25 HP | **Valiant Charge** `sig_valiant_charge` | Everything a squire learns, in one blow: heavy damage to an adjacent foe, and Breach. | range 1 |
| **Knight** | +15 HP | +35 HP | **Shield Wall** `sig_shield_wall` | Plants the shield and calls the line in: you and every ally within 2 tiles gain Protect. | around the user, area 2 |
| **Archer** | +1 ATK | +2 ATK | **Heartseeker** `sig_heartseeker` | A single arrow loosed with perfect stillness: very heavy damage up to 6 tiles away. | range 6 |
| **Black Mage** | +1 MAG | +2 MAG | **Meteor** `sig_meteor` | Calls down a burning star: heavy fire damage to every foe within 2 tiles of the target, up to 4 away. | range 4, area 2 |
| **White Mage** | +8 MP | +20 MP | **Benediction** `sig_benediction` | A blessing on the whole line: heals and cleanses every ally within 2 tiles of the target, up to 4 away. | range 4, area 2 |
| **Dragoon** | +1 Jump | +2 Jump | **Skyfall** `sig_skyfall` | A leap so high it lands like a falling tower: heavy damage to the target and every foe beside it, up to 3 away. | range 3, area 1 |
| **Ninja** | +4 Evasion | +8 Evasion | **Thousand Cuts** `sig_thousand_cuts` | Too fast to follow: very heavy damage to an adjacent foe. | range 1 |
| **Geomancer** | +6 MP | +15 MP | **Earthquake** `sig_earthquake` | The ground itself rises up: damage to every foe within 3 tiles of you. | around the user, area 3 |
| **Time Weaver** | +1 Speed | +2 Speed | **Chrono Surge** `sig_chrono_surge` | Speeds the whole battle line: you and every ally within 3 tiles gain Haste. | around the user, area 3 |
| **Chemist** | +8 HP | +20 HP | **Panacea** `sig_panacea` | Every vial at once: heals (from ATK) and cleanses you and every ally within 2 tiles. | around the user, area 2 |
| **Monk** | +1 ATK | +2 ATK | **Final Fist** `sig_final_fist` | Every ounce of ki in one strike: crushing damage to an adjacent foe. | range 1 |
| **Thief** | +3 Evasion | +6 Evasion | **Life Theft** `sig_life_theft` | Steals the one thing that can't be fenced: heavy damage to an adjacent foe, and you heal half of it. | range 1 |
| **Summoner** | +1 MAG | +2 MAG | **Celestial Call** `sig_celestial` | Summons a creature of pure light: heavy holy damage to every foe within 2 tiles of the target, up to 5 away. | range 5, area 2 |
| **Oracle** | +8 MP | +20 MP | **Doomsay** `sig_doomsay` | Speaks the end aloud: dark damage and Sleep on every foe within 1 tile of the target, up to 4 away. | range 4, area 1 |
| **Paladin** | +12 HP | +30 HP | **Sanctuary** `sig_sanctuary` | Hallows the ground: heals you and every ally within 2 tiles, and gives them Regen. | around the user, area 2 |
| **Spellblade** | +1 MAG | +2 MAG | **Runic Tempest** `sig_runic_tempest` | Every rune on the blade at once: heavy lightning damage (ATK) to the target and every foe beside it, up to 2 away. | range 2, area 1 |
| **Bard** | +8 MP | +20 MP | **Grand Finale** `sig_finale` | The last song of the night, sung once: heals you and every ally within 3 tiles, and gives them Haste. | around the user, area 3 |
| **Dancer** | +1 Speed | +2 Speed | **Last Dance** `sig_last_dance` | One dance nobody forgets: damage (ATK) and Slow to every foe within 2 tiles of you. | around the user, area 2 |
| **Beast Tamer** | +10 HP | +25 HP | **Stampede** `sig_stampede` | One call and the wild answers: a charging herd tramples a wide area up to 4 tiles away. Heavy damage (ATK) and Immobilize; beasts take more. | range 4, area 2 |
| **Gunner** | +1 ATK | +2 ATK | **Thunder Volley** `sig_thunder_volley` | Every barrel at once: a roaring volley up to 7 tiles away, at any height. Heavy damage (ATK) to every foe within 1 tile of the aim, and Breach. | range 7, area 1 |
| **Dark Knight** | +12 HP | +30 HP | **Eclipse** `sig_eclipse` | Tears a hole in the light, up to 4 tiles away: heavy dark damage (ATK) to every foe within 2 tiles of the aim, and the knight drinks back a quarter of it. Costs no HP. | range 4, area 2 |
| **Shaman** | +8 MP | +20 MP | **Ancestral Totem** `sig_ancestral_totem` | Calls the ancestors into a great totem for 3 turns: allies within 3 tiles recover 8% of max HP and gain Protect, foes are Slowed, when it is planted and at the start of their turns. | range 3, area 3 |
| **Ranger** | +1 ATK | +2 ATK | **Killing Field** `sig_killing_field` | Seeds the ground with spikes: hides a Spike Trap on every free tile within 1 of the aimed one, past the usual limit. | range 4, area 1 |
| **Aeromancer** | +1 Speed | +2 Speed | **Tempest** `sig_tempest` | A storm up to 3 away: damage (MAG) to every foe within 2 of it, each thrown 2 tiles outward. | range 3, area 2 |
| **Sapper** | +10 HP | +25 HP | **Siege Works** `sig_siege_works` | Raises the ground a step on every walkable tile within 1 of the aimed one: a hill for your squad, built in a moment. | range 3, area 1 |
| **Necromancer** | +1 MAG | +3 MAG | **Army of the Dead** `sig_army_of_the_dead` | Raises every fallen foe within 2 of the aimed tile as a thrall. | range 4, area 2 |

## Abilities

160 learnable abilities: 103 actions, 26 reactions, 22 supports, 9 movement. Every unit also has **Attack** (range 1, power 1; spears and bows extend its range).

```mermaid
pie showData title Abilities by slot type
  "Action" : 103
  "Reaction" : 26
  "Support" : 22
  "Movement" : 9
```

### Squire

*The foundational warrior discipline. Balanced and versatile with basic survival techniques.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Throw Stone** `sq_stone` | Action | 50 | 0 | 4 | 2 | — | 0.6 | physical | — | Hurls a loose rock at a distant target to chip damage. |
| **Focus** `sq_focus` | Action | 100 | 0 | 0 | 0 | — | — | physical | inflicts **focus**, self only | Channel concentration: physical damage +25% for 4 turns. |
| **Counter Tackle** `sq_counter` | Reaction | 120 | — | — | — | — | — | — | — | Retaliates with a blunt shoulder check when struck by melee attacks. |
| **JP Boost** `sq_jp_boost` | Support | 150 | — | — | — | — | — | — | — | Gain 50% additional Job Points from all battlefield actions. |
| **Move +1** `sq_move_plus` | Movement | 200 | — | — | — | — | — | — | — | Increases unit movement radius by 1 tile. |
| **Rally** `sq_rally` | Action | 180 | 0 | 1 | 1.5 | 1 | — | physical | inflicts **focus** | A battle cry: you and adjacent allies gain Focus (+25% physical damage) for 4 turns. |

### Knight

*Heavily armored protector proficient in breaking opponent equipment and holding defensive lines.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Rend Armor** `kn_rend_armor` | Action | 150 | 5 | 1 | 1.5 | — | 1.1 | physical | inflicts **breach** | Shatters foe armor plating: Breach (+25% physical damage taken) for 3 turns. |
| **Shield Bash** `kn_shield_bash` | Action | 180 | 8 | 1 | 1.5 | — | 1 | physical | — | Slams shield into target, knocking them back a tile and dealing physical shock. Into a wall or another unit, it hurts more. |
| **Weapon Guard** `kn_parry` | Reaction | 200 | — | — | — | — | — | — | — | Chance to deflect incoming front-facing physical attacks with blade. |
| **Armor Mastery** `kn_heavy_armor` | Support | 250 | — | — | — | — | — | — | — | Trained to fight in plate: HP from armor, helms and shields +50%. |
| **Bulwark** `kn_bulwark` | Action | 160 | 6 | 0 | 0 | — | — | physical | inflicts **protect**, self only | Brace behind your shield: Protect on yourself (-30% physical damage taken). |

### Archer

*Long-range marksman capitalizing on elevation advantages and calculated trick shots.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Aim +2** `ar_aim` | Action | 100 | 0 | 5 | 3 | — | 1.4 | physical | — | Takes extra time to line up shot for devastating critical puncture. |
| **Leg Shot** `ar_leg_shot` | Action | 160 | 6 | 4 | 2.5 | — | 0.9 | physical | inflicts **immobilize** | Pinpoints tendon to immobilize enemy movement for 2 turns. |
| **Speed Save** `ar_speed_save` | Reaction | 200 | — | — | — | — | — | — | — | Boosts Speed stat whenever sustaining damage in battle. |
| **Jump +1** `ar_jump_plus` | Movement | 180 | — | — | — | — | — | — | — | Allows scaling higher ledges and cliffs effortlessly. |
| **Arrow Rain** `ar_arrow_rain` | Action | 220 | 10 | 5 | 3 | 1 | 0.7 | physical | — | Looses a volley that falls on the target and everyone beside it. |

### Black Mage

*Master of destructive elemental incantations spanning fire, frost, and lightning.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Fire** `bm_fire` | Action | 80 | 10 | 4 | 2 | 1 | 1.3 | fire | — | Engulfs target tile and surrounding foes in searing flame. |
| **Blizzard** `bm_blizzard` | Action | 80 | 10 | 4 | 2 | 1 | 1.3 | ice | — | Summons chilling shards of ice to impale enemy formation. |
| **Thunder** `bm_thunder` | Action | 80 | 10 | 4 | 3.5 | 1 | 1.35 | lightning | — | Strikes target from high clouds with crackling lightning bolt. |
| **Poison Cloud** `bm_poison` | Action | 140 | 8 | 3 | 2 | — | 0.5 | dark | inflicts **poison** | Enshrouds foe in venomous miasma, dealing 10% max HP damage every turn. |
| **Arcane Retaliation** `bm_magic_counter` | Reaction | 200 | — | — | — | — | — | — | — | When struck, lashes back at the attacker with a burst of raw magic. |
| **Arcane Strength** `bm_arcane_strength` | Support | 250 | — | — | — | — | — | — | — | Increases all magical damage output by 25%. |
| **Firestorm** `bm_firestorm` | Action | 300 | 28 | 4 | 3 | 2 | 1.15 | fire | — | A sweeping blaze over a wide area (radius 2). |

### White Mage

*Devoted healer using sanctified incantations to mend wounds, cure status, and protect allies.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Cure** `wm_cure` | Action | 70 | 8 | 4 | 2 | — | Heal 1.4 | holy | — | Restores health to an injured ally with warm holy light. |
| **Protect** `wm_protect` | Action | 120 | 12 | 3 | 2 | — | — | holy | inflicts **protect** | Erects an arcane barrier, softening physical blows by 30% for 3 turns. |
| **Raise** `wm_raise` | Action | 260 | 18 | 3 | 2 | — | — | holy | — | Calls a fallen ally back to their feet with a third of their HP. Bosses cannot be raised. |
| **Auto-Potion** `wm_auto_potion` | Reaction | 200 | — | — | — | — | — | — | — | Instantly drinks a restorative potion when taking direct damage. |
| **Regen Walk** `wm_regen_move` | Movement | 220 | — | — | — | — | — | — | — | Restores 10% of maximum HP on every tile movement step. |
| **Shell** `wm_shell` | Action | 120 | 8 | 4 | 2 | — | — | holy | inflicts **shell** | A ward against spells: Shell (-30% magic damage taken) for 3 turns. |
| **Purify** `wm_purify` | Action | 100 | 6 | 4 | 2 | — | — | holy | cleanses ailments | Washes away poison, blindness, silence, sleep, slow, binding and Breach. |
| **Healing Circle** `wm_heal_circle` | Action | 240 | 18 | 3 | 2 | 1 | Heal 1 | holy | — | Restores HP to the target and every ally beside it. |

### Dragoon

*Skyward knight wielding polearms. Masters of crushing vertical plunge attacks and draconic arts.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Dragon Plunge** `dr_jump` | Action | 120 | 6 | 3 | 4 | — | 1.6 | physical | — | Leaps high into the skies and crashes down on target with crushing kinetic force. |
| **Dragon Breath** `dr_fire_breath` | Action | 180 | 14 | 2 | 2 | 1 | 1.3 | fire | — | Channels dragon wyrm spirit to spew cones of searing fire. |
| **Dragonheart** `dr_dragonheart` | Reaction | 250 | — | — | — | — | — | — | — | Survives a fatal blow with 1 HP and enters Reraise state. |
| **Ignore Elevation** `dr_ignore_height` | Movement | 350 | — | — | — | — | — | — | — | Allows scaling any sheer cliff or watchtower wall regardless of elevation height. |

### Ninja

*Lethal shadow operative boasting immense speed, evasion, shuriken throwing, and dual-wielding.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Throw Shuriken** `ni_shuriken` | Action | 100 | 0 | 4 | 2.5 | — | 1.1 | physical | — | Flicks sharp four-pointed steel stars across distance to lacerate opponents. |
| **Reflexes / Vanish** `ni_shadow_clone` | Reaction | 220 | — | — | — | — | — | — | — | Splits into smoke decoys upon being targeted, granting 40% evasion against attacks. |
| **Dual Wield** `ni_dual_wield` | Support | 350 | — | — | — | — | — | — | — | Equips a weapon in both hands; basic attacks strike twice in rapid succession! |
| **Water Walk** `ni_water_walk` | Movement | 150 | — | — | — | — | — | — | — | Treads effortlessly on water surface and murky bogs without movement penalty. |
| **Smoke Bomb** `ni_smoke_bomb` | Action | 180 | 6 | 3 | 2.5 | 1 | — | dark | inflicts **blind** | A burst of choking smoke: Blind (-40% physical accuracy) on the target and foes beside it. |

### Geomancer

*Terramancer who draws power from the ground underfoot. The same spell becomes fire, ice or venom depending on where they stand.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Elemental** `geo_elemental` | Action | 0 | 0 | 3 | 2.5 | — | 1.15 | physical | changes with terrain | Channels the terrain you stand on: grass = Hell Ivy (immobilize), stone = Rockslide, dirt = Sandstorm (slow), water = Torrent (ice), swamp = Quicksand (poison), wood = Wildfire (fire). |
| **Earth Slash** `geo_earth_slash` | Action | 160 | 8 | 2 | 2 | 1 | 1.1 | physical | — | Splits the ground in a shockwave that strikes the target and every foe beside it. |
| **Earthen Ward** `geo_earthen_ward` | Reaction | 180 | — | — | — | — | — | — | — | When struck while standing on stone, dirt or parapet, the ground hardens into armor (Protect for 3 turns). |
| **Attack Boost** `geo_attack_up` | Support | 220 | — | — | — | — | — | — | — | Increases all physical damage dealt by 20%. |
| **Mountain Stride** `geo_stride` | Movement | 200 | — | — | — | — | — | — | — | Sure-footed climbing: Jump +2. |

### Time Weaver

*Chronomancer manipulating space-time fabric to accelerate allies, slow foes, and bend gravity.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Haste** `tm_haste` | Action | 120 | 12 | 4 | 2 | — | — | time | inflicts **haste** | Accelerates personal time flux, boosting Speed by +50% for 3 turns. |
| **Slow** `tm_slow` | Action | 120 | 12 | 4 | 2 | — | — | time | inflicts **slow** | Weaves temporal drag around foe, cutting their Speed by 33% for 3 turns. |
| **Gravity** `tm_gravity` | Action | 180 | 16 | 4 | 3 | — | 1.2 | time | — | Bends gravitational weight, shearing away 25% of target current HP directly. |
| **Critical Quick** `tm_critical_quick` | Reaction | 220 | — | — | — | — | — | — | — | When struck down to 35% HP or less, instantly charges CT to 100 to act next. |
| **Teleport** `tm_teleport` | Movement | 350 | — | — | — | — | — | — | — | Folds spacetime to instantly blink to any tile within range, bypassing cliffs and walls! |
| **Regen** `tm_regen` | Action | 140 | 10 | 4 | 2 | — | — | time | inflicts **regen** | Speeds the body's healing: Regen (8% HP at the start of each turn) for 4 turns. |

### Chemist

*Field medic and bomb-maker. Patches allies up for free, burns armour with acid and blinds foes with smoke, and makes every supply go further.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Salve** `ch_salve` | Action | 60 | 0 | 3 | 2 | — | Heal 0.9 | physical | scales with ATK | Throws a herbal salve to an ally up to 3 tiles away: heals HP (from ATK). Free. |
| **Purge** `ch_purge` | Action | 90 | 4 | 3 | 2 | — | — | physical | cleanses ailments | A bitter tonic: lifts every ailment from an ally up to 3 tiles away. |
| **Acid Flask** `ch_acid_flask` | Action | 140 | 6 | 3 | 2.5 | — | 0.7 | physical | inflicts **breach** | Hurls a flask of acid up to 3 tiles: light damage, and Breach (+25% physical damage taken) for 3 turns. |
| **Smoke Bomb** `ch_smoke_bomb` | Action | 180 | 10 | 3 | 2.5 | 1 | — | physical | inflicts **blind** | A cloud of choking smoke: Blinds every foe within 1 tile of the target. |
| **Field Dressing** `ch_field_dressing` | Reaction | 200 | — | — | — | — | — | — | — | When a blow leaves you under half HP, bind the wound at once: recover 15% of max HP. |
| **Pharmacology** `ch_pharmacology` | Support | 250 | — | — | — | — | — | — | — | Items you use work 50% better (heal, MP, damage and revives) and reach 1 tile further. |

### Monk

*Bare-knuckle martial artist. Hits hard up close, throws chi at range, and heals the party without spending MP.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Aura Wave** `mo_aura_wave` | Action | 60 | 0 | 3 | 2 | — | 0.85 | physical | — | Throws a blast of chi at a foe up to 3 tiles away. |
| **Chakra** `mo_chakra` | Action | 150 | 0 | 0 | 0 | 1 | Heal 0.7 | physical | cleanses ailments, scales with ATK | Breath and focus: you and adjacent allies recover HP (from ATK) and shake off ailments. Free. |
| **Pummel** `mo_pummel` | Action | 200 | 6 | 1 | 1.5 | — | 1.45 | physical | — | A flurry of heavy blows on an adjacent foe. |
| **Iron Will** `mo_iron_will` | Reaction | 200 | — | — | — | — | — | — | — | The first time you drop to half HP in a battle, you gain Focus and Protect. |
| **Brawler** `mo_brawler` | Support | 250 | — | — | — | — | — | — | — | Unarmed or knuckle Attacks deal +30% damage. |
| **Ki Flow** `mo_ki_flow` | Movement | 220 | — | — | — | — | — | — | — | Every tile walked restores 6% HP and MP (up to 30%). |

### Thief

*Fast and slippery. Steals gear straight off enemies, blinds and hobbles them, and strikes hardest from behind.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Steal** `th_steal` | Action | 50 | 0 | 1 | 1.5 | — | — | physical | steals gear | Lifts a piece of gear off an adjacent foe and adds it to your armory. Easier from the side or behind. |
| **Sand Toss** `th_sand_toss` | Action | 120 | 0 | 2 | 2 | — | 0.35 | physical | inflicts **blind** | A handful of grit in the eyes: light damage and Blind (-40% physical accuracy). |
| **Hamstring** `th_hamstring` | Action | 180 | 4 | 1 | 1.5 | — | 0.9 | physical | inflicts **slow** | A low cut that slows the target for 3 turns. |
| **Quick Hands** `th_quick_hands` | Reaction | 200 | — | — | — | — | — | — | — | When struck, a 40% chance to gain Haste. |
| **Backstab** `th_backstab` | Support | 260 | — | — | — | — | — | — | — | Flank hits deal a further +15% and back hits +30%. |
| **Fleet Foot** `th_fleet` | Movement | 240 | — | — | — | — | — | — | — | Move +1 and Jump +1. |

### Summoner

*Calls elemental spirits that strike or mend a wide area. The biggest spells in the game, paid for with a deep MP pool.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Salamander** `su_salamander` | Action | 120 | 24 | 4 | 3 | 2 | 1 | fire | — | Calls a fire spirit that scorches a wide area (radius 2). |
| **Undine** `su_undine` | Action | 160 | 24 | 4 | 3 | 2 | 1 | ice | — | Calls a water spirit whose freezing tide floods a wide area (radius 2). |
| **Storm Roc** `su_storm_roc` | Action | 220 | 28 | 4 | 3 | 2 | 1.1 | lightning | — | Calls a great thunderbird over a wide area (radius 2). |
| **Sylph** `su_sylph` | Action | 200 | 26 | 4 | 3 | 2 | Heal 0.7 | holy | inflicts **regen** | Calls a wind spirit that heals allies in a wide area and leaves them with Regen. |
| **Golem** `su_golem` | Action | 260 | 22 | 3 | 3 | 2 | — | physical | inflicts **protect** | Calls a stone guardian: Protect on every ally in a wide area. |
| **Cinderwing** `su_cinderwing` | Action | 450 | 36 | 4 | 3 | 2 | Heal 1 | holy | **lands next turn**, full force over the area, +30 hit, raises the fallen at 34% HP | Calls the firebird of rebirth. Arrives at the start of your next turn: heals allies in a wide area (radius 2) and raises the fallen there with a third of their HP. |
| **Tidewyrm** `su_tidewyrm` | Action | 520 | 40 | 4 | 3 | 3 | 1.25 | ice | inflicts **slow**, **lands next turn**, full force over the area, +30 hit | Calls a sea serpent. Arrives at the start of your next turn: a great wave over a very wide area (radius 3) that Slows whoever it hits. |
| **Elder Wyrm** `su_elder_wyrm` | Action | 640 | 48 | 5 | 3 | 2 | 1.35 | dark | **lands next turn**, full force over the area, +30 hit | Calls the oldest dragon under the mountains. Arrives at the start of your next turn: a starfire blast that hits every foe in a wide area (radius 2) at full force, up to 5 tiles away. |
| **Mana Spring** `su_mana_spring` | Reaction | 180 | — | — | — | — | — | — | — | When struck, recover 15% of max MP. |
| **Conserve** `su_conserve` | Support | 300 | — | — | — | — | — | — | — | Every MP cost is halved (rounded up). |

### Oracle

*Reader of omens who wins fights before they start: blinds, silences and lulls foes to sleep, and drains their life.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Dim Sight** `or_dim_sight` | Action | 60 | 6 | 4 | 2.5 | — | — | dark | inflicts **blind** | Clouds the eyes: Blind (-40% physical accuracy) for 3 turns. |
| **Hush** `or_hush` | Action | 120 | 8 | 4 | 2.5 | — | — | dark | inflicts **silence** | Steals the voice: Silence (no MP abilities) for 3 turns. |
| **Lullaby** `or_lullaby` | Action | 200 | 14 | 4 | 2.5 | 1 | — | dark | inflicts **sleep** | Sings the target and foes beside it to sleep. Sleepers lose their turns until struck. |
| **Soul Drain** `or_soul_drain` | Action | 220 | 12 | 4 | 2.5 | — | 1 | dark | drains 50% | Dark magic that heals you for half the damage dealt. |
| **Hex Ward** `or_hex_ward` | Reaction | 200 | — | — | — | — | — | — | — | When struck, a 35% chance to Blind the attacker. |
| **Hex Mastery** `or_hex_mastery` | Support | 260 | — | — | — | — | — | — | — | Ailments you inflict land 20% more often. |

### Paladin

*An advanced job. A knight sworn to the light: strikes with holy steel, heals by touch and wards the line against spells.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Holy Blade** `pa_holy_blade` | Action | 80 | 6 | 1 | 1.5 | — | 1.05 | holy | scales with ATK | A consecrated strike: holy damage from ATK that Protect and facing do not change. |
| **Lay on Hands** `pa_lay_on_hands` | Action | 120 | 8 | 1 | 1.5 | — | Heal 1.3 | holy | scales with ATK | Heals an adjacent ally (or yourself) with strength of arm rather than magic. |
| **Rebuke** `pa_rebuke` | Action | 180 | 10 | 3 | 2.5 | — | 0.45 | holy | inflicts **silence**, scales with ATK | A bolt of judgment up to 3 tiles away: light holy damage and Silence. |
| **Aegis** `pa_aegis` | Action | 160 | 10 | 1 | 1.5 | 1 | — | holy | inflicts **shell** | Raises a ward: Shell on you and adjacent allies. |
| **Divine Grace** `pa_divine_grace` | Reaction | 200 | — | — | — | — | — | — | — | When struck, a 30% chance to recover 15% of max HP. |
| **Zeal** `pa_zeal` | Support | 260 | — | — | — | — | — | — | — | Holy damage and healing you deal +20%. |

### Spellblade

*An advanced job. A duelist who channels spells through a sword: elemental strikes that hit with weapon strength.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Flame Edge** `sb_flame_edge` | Action | 60 | 6 | 1 | 1.5 | — | 1.1 | fire | scales with ATK | Wreathes the blade in fire: fire damage from ATK. |
| **Frost Edge** `sb_frost_edge` | Action | 150 | 8 | 1 | 1.5 | — | 0.9 | ice | inflicts **slow**, scales with ATK | A freezing cut: ice damage from ATK, and Slow. |
| **Thunder Lunge** `sb_thunder_lunge` | Action | 180 | 8 | 2 | 2 | — | 1 | lightning | scales with ATK | A crackling thrust that reaches 2 tiles: lightning damage from ATK. |
| **Runic** `sb_runic` | Reaction | 200 | — | — | — | — | — | — | — | When struck by a spell, the blade drinks it in: recover 20% of max MP. |
| **Arcane Edge** `sb_arcane_edge` | Support | 260 | — | — | — | — | — | — | — | Your Attack carries your magic: bonus damage from MAG. |

### Bard

*A travelling singer whose songs carry over the din of battle. Holds a spot and keeps the squad hasted, healed and fierce for as long as the song lasts.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Battle Hymn** `bd_battle_hymn` | Action | 80 | 6 | 0 | 2 | 2 | — | holy | inflicts **focus** | Song: you and allies within 2 tiles gain Focus (+25% physical damage). Plays again at the start of your next 3 turns while you hold your ground. |
| **Mending Air** `bd_mending_air` | Action | 140 | 10 | 0 | 2 | 2 | Heal 0.45 | holy | — | Song: heals you and allies within 2 tiles (from MAG), and again at the start of each of your next 3 turns while you hold your ground. |
| **Discord** `bd_discord` | Action | 180 | 10 | 4 | 3 | — | 0.8 | dark | inflicts **silence** | A jarring chord up to 4 tiles away: dark damage (MAG) and Silence. |
| **Quickening Ballad** `bd_quickening` | Action | 320 | 18 | 0 | 2 | 2 | — | time | inflicts **haste** | Song: you and allies within 2 tiles gain Haste, renewed at the start of each of your next 3 turns while you hold your ground. |
| **Healing Refrain** `bd_refrain` | Reaction | 200 | — | — | — | — | — | — | — | When a blow lands on you, hum through the pain: 50% chance to gain Regen. |
| **Resonance** `bd_resonance` | Support | 260 | — | — | — | — | — | — | — | Your songs and dances reach 1 tile further. |

### Dancer

*A blade-dancer in flowing silks. Dances in the thick of the enemy, cutting, blinding and slowing everyone around her each turn she keeps dancing.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Blade Waltz** `dn_blade_waltz` | Action | 90 | 0 | 0 | 2 | 2 | 0.45 | physical | scales with ATK | Dance: every foe within 2 tiles takes a light cut (ATK), and again at the start of each of your next 3 turns while you hold your ground. Free. |
| **Feint** `dn_feint` | Action | 120 | 0 | 1 | 1.5 | — | 1 | physical | inflicts **breach** | A false step, then a real cut: damage to an adjacent foe and Breach (+25% physical damage taken). |
| **Veil of Silks** `dn_veil_of_silks` | Action | 150 | 8 | 0 | 2 | 2 | — | physical | inflicts **blind** | Dance: foes within 2 tiles are Blinded by whirling silks, again at the start of each of your next 3 turns while you hold your ground. |
| **Leaden Reel** `dn_leaden_reel` | Action | 280 | 14 | 0 | 2 | 2 | — | time | inflicts **slow** | Dance: foes within 2 tiles are Slowed, again at the start of each of your next 3 turns while you hold your ground. |
| **Captivate** `dn_captivate` | Reaction | 220 | — | — | — | — | — | — | — | When struck in melee, turn the blow into a dance: 35% chance the attacker falls asleep. |
| **Encore** `dn_encore` | Support | 240 | — | — | — | — | — | — | — | Your songs and dances play on for 2 more turns. |

### Beast Tamer

*An advanced job. A drover of wild things: wears a beast down, then wins it over. A tamed monster fights for you, and joins your squad if it lives to see the victory.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Tame** `ta_tame` | Action | 80 | 8 | 2 | 2 | — | — | physical | — | Win over a monster up to 2 tiles away (never a boss). The more hurt it is, the likelier it gives in; easier asleep. It fights for you, and joins your squad if it lives to see the victory. |
| **Snare** `ta_snare` | Action | 110 | 0 | 3 | 3 | — | 0.6 | physical | inflicts **immobilize** | Throws a weighted net up to 3 tiles away: light damage (ATK) and Immobilize. Beasts get tangled more often. |
| **Treat** `ta_treat` | Action | 140 | 6 | 3 | 3 | — | Heal 0.7 | holy | — | Tosses an ally a trail treat up to 3 tiles away: restores HP. Twice as much for a beast. |
| **Soothe** `ta_soothe` | Action | 180 | 10 | 3 | 3 | — | — | physical | inflicts **sleep** | A low hum up to 3 tiles away that puts a foe to Sleep. People often shrug it off; beasts rarely do. |
| **Snarl** `ta_snarl` | Reaction | 200 | — | — | — | — | — | — | — | When struck in melee, snarl like a wolf: 35% chance the attacker is Slowed. |
| **Beast Lore** `ta_beast_lore` | Support | 240 | — | — | — | — | — | — | — | Knows where a beast is soft: +25% damage to monsters, and Tame works 15% more often. |

### Gunner

*An advanced job. A marksman with powder and shot: a gun reaches any tile in range however high or low it is, and hits just as hard uphill as down. Weaker at close quarters.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Steady Shot** `gu_steady_shot` | Action | 80 | 0 | 5 | 99 | — | 1.4 | physical | — | Braces, breathes out and fires: heavy damage (ATK) up to 5 tiles away, at any height. |
| **Hobble Shot** `gu_hobble_shot` | Action | 120 | 6 | 5 | 99 | — | 0.8 | physical | inflicts **slow** | A low shot at the knee, up to 5 tiles away at any height: light damage (ATK) and Slow. |
| **Flash Powder** `gu_flash_powder` | Action | 150 | 10 | 4 | 99 | 1 | — | physical | inflicts **blind** | Fires a charge of flash powder up to 4 tiles away: every foe within 1 tile of it is Blinded. |
| **Breaching Round** `gu_breaching_round` | Action | 200 | 8 | 5 | 99 | — | 1 | physical | inflicts **breach** | A heavy ball that punches through plate, up to 5 tiles away at any height: damage (ATK) and Breach, so the target takes 25% more physical damage. |
| **Scattershot** `gu_scattershot` | Action | 260 | 12 | 4 | 99 | 1 | 0.85 | physical | — | A blast of grapeshot up to 4 tiles away: damage (ATK) to everyone within 1 tile of the aim, friend or foe. |
| **Return Fire** `gu_return_fire` | Reaction | 220 | — | — | — | — | — | — | — | When struck from 2 or more tiles away with a gun in hand, 50% chance to shoot back if the attacker is in range. |
| **Long Barrel** `gu_long_barrel` | Support | 260 | — | — | — | — | — | — | — | A longer barrel and a steadier eye: a gun's Attack reaches 2 tiles further. |

### Dark Knight

*An advanced job. A knight who took up the black arts and pays for them in blood: its techniques cost HP, not MP, so silence can't stop them. Strikes hard with dark steel, drinks life back, and is most dangerous when hurt.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Shadow Blade** `dk_shadow_blade` | Action | 80 | 6% HP | 1 | 1.5 | — | 1.5 | dark | scales with ATK | Pays 6% of max HP: a blow wreathed in darkness, heavy dark damage (ATK). |
| **Soul Rend** `dk_soul_rend` | Action | 140 | 5% HP | 1 | 1.5 | — | 1 | dark | drains 60%, scales with ATK | Pays 5% of max HP: tears at the target's spirit for dark damage (ATK), and drinks back 60% of it. |
| **Dread** `dk_dread` | Action | 180 | 5% HP | 3 | 3 | — | — | dark | inflicts **immobilize** | Pays 5% of max HP: a stare full of the dark, up to 3 tiles away. The target is rooted to the spot (Immobilize). |
| **Night Ring** `dk_night_ring` | Action | 240 | 10% HP | 0 | 1.5 | 1 | 1.1 | dark | scales with ATK | Pays 10% of max HP: darkness bursts out from the knight, dealing dark damage (ATK) to every foe within 1 tile. |
| **Black Oath** `dk_black_oath` | Action | 300 | 12% HP | 0 | 0 | — | — | dark | inflicts **haste**, self only | Pays 12% of max HP to swear on the dark: Haste. |
| **Vengeance** `dk_vengeance` | Reaction | 240 | — | — | — | — | — | — | — | Below half HP, strikes back at any adjacent attacker with a dark blow (ATK). |
| **Blood Pact** `dk_blood_pact` | Support | 280 | — | — | — | — | — | — | — | Techniques that cost HP cost half as much. |

### Shaman

*An advanced job. Speaks with the spirits of the land and plants them as totems: each one stands for a few turns and mends, wards, binds or strikes whoever starts a turn near it. Keeps two at once; place them well and the field works for you.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Spirit Lash** `sh_spirit_lash` | Action | 50 | 5 | 4 | 3 | — | 1.1 | lightning | — | A lash of restless spirits: lightning damage (MAG). |
| **Mending Totem** `sh_mending_totem` | Action | 100 | 10 | 3 | 3 | 2 | — | holy | plants a **mending totem** (reach 2) | Plants a totem for 3 turns: allies within 2 tiles recover 8% of max HP when it is planted and at the start of their turns. |
| **Warding Totem** `sh_warding_totem` | Action | 150 | 12 | 3 | 3 | 2 | — | holy | plants a **warding totem** (reach 2) | Plants a totem for 3 turns: allies within 2 tiles gain Protect when it is planted and at the start of their turns. |
| **Binding Totem** `sh_binding_totem` | Action | 200 | 14 | 3 | 3 | 2 | — | time | plants a **binding totem** (reach 2) | Plants a totem for 3 turns: foes within 2 tiles are Slowed when it is planted and at the start of their turns. |
| **Storm Totem** `sh_storm_totem` | Action | 260 | 18 | 3 | 3 | 2 | — | lightning | plants a **storm totem** (reach 2) | Plants a totem for 3 turns: lightning strikes foes within 2 tiles (MAG) when it is planted and at the start of their turns. |
| **Spirit Ward** `sh_spirit_ward` | Reaction | 220 | — | — | — | — | — | — | — | When struck within reach of one of your own totems, the spirits mend you: recover 15% of max HP. |
| **Deep Roots** `sh_deep_roots` | Support | 250 | — | — | — | — | — | — | — | Your totems stand 2 turns longer. |

### Ranger

*An advanced job. A hunter who fights on ground of its own choosing: hides snares, spikes, smoke and sleeping gas where foes must walk, and shoots what they stumble into. Foes never see a Ranger's traps until they spring them.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Snare Trap** `rg_snare` | Action | 60 | 4 | 3 | 3 | — | — | physical | hides a **snare trap** | Hides a snare on an empty tile within 3: the first foe to walk into it stops there, Immobilized. Foes can't see your traps. |
| **Pinning Shot** `rg_pinning_shot` | Action | 80 | 5 | 5 | 2.5 | — | 1.3 | physical | inflicts **immobilize** | A shot through the foot: physical damage that Immobilizes for 2 turns. |
| **Spike Trap** `rg_spike_trap` | Action | 140 | 6 | 3 | 3 | — | — | physical | hides a **spikes trap** | Hides spikes on an empty tile within 3: the first foe to walk into it stops there and takes heavy physical damage (ATK). |
| **Smoke Trap** `rg_smoke_trap` | Action | 170 | 6 | 3 | 3 | — | — | physical | hides a **smoke trap** | Hides a smoke pot on an empty tile within 3: the first foe to walk into it stops there, Blinded. |
| **Slumber Trap** `rg_slumber_trap` | Action | 230 | 9 | 3 | 3 | — | — | physical | hides a **slumber trap** | Hides sleeping gas on an empty tile within 3: the first foe to walk into it stops there and falls asleep. |
| **Ambush** `rg_ambush` | Reaction | 240 | — | — | — | — | — | — | — | When a foe springs one of your traps within reach of your weapon, you strike it at once. |
| **Trapsmith** `rg_trapsmith` | Support | 260 | — | — | — | — | — | — | — | You can keep 5 traps hidden at once instead of 3. |

### Aeromancer

*An advanced job. Commands the wind: throws foes into walls, off ledges and onto burning ground, pulls allies out of danger, and scatters a crowd.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Gust** `ae_gust` | Action | 60 | 4 | 4 | 4 | — | 0.8 | physical | — | A blast of wind up to 4 away: light damage (MAG), and the target is thrown 2 tiles back. Into a wall or another unit, it hurts; off a ledge, it hurts more. |
| **Draft** `ae_draft` | Action | 120 | 8 | 4 | 4 | — | — | physical | — | Pulls anyone up to 4 away 2 tiles toward you, friend or foe: out of danger, off high ground, or into reach. It can't miss; bosses hold their ground. |
| **Cyclone** `ae_cyclone` | Action | 180 | 14 | 4 | 4 | 1 | 0.7 | physical | — | A whirlwind up to 4 away: damage (MAG) to every foe within 1 of it, each thrown a tile outward. |
| **Downburst** `ae_downburst` | Action | 240 | 18 | 4 | 4 | — | 1.45 | physical | — | A column of wind slams down on one foe up to 4 away: heavy damage (MAG). |
| **Wind Ward** `ae_wind_ward` | Reaction | 220 | — | — | — | — | — | — | — | When a blow from 3 or more tiles away lands, the wind lifts you: Haste, if you don't have it. |
| **Gale Force** `ae_gale_force` | Support | 260 | — | — | — | — | — | — | — | Your winds throw and pull 1 tile farther. |

### Sapper

*An advanced job. Reshapes the battlefield: barricades that block the way, earth raised for high ground or dug out from under a foe, and charges that blast walls down.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Barricade** `sp_barricade` | Action | 60 | 6 | 2 | 2 | — | — | physical | — | Throws up a wooden barricade on an empty tile up to 2 away. Nobody can walk through it for 3 rounds. |
| **Earthwork** `sp_earthwork` | Action | 120 | 8 | 2 | 2 | — | — | physical | — | Raises a tile up to 2 away (or your own) a step, for the rest of the battle: high ground for whoever stands there. Fills in water. |
| **Undermine** `sp_undermine` | Action | 160 | 8 | 2 | 2 | — | 0.9 | physical | scales with ATK | Digs out the ground under a foe up to 2 away: physical damage (ATK), and the tile sinks a step. |
| **Blasting Charge** `sp_blasting_charge` | Action | 220 | 14 | 3 | 3 | 1 | 1.25 | fire | scales with ATK | A charge thrown up to 3 tiles: fire damage (ATK) around it. Brings down barricades and leaves the ground burning. |
| **Dig In** `sp_dig_in` | Reaction | 200 | — | — | — | — | — | — | — | When a physical blow lands, you dig in: Protect, if you don't have it. |
| **Fieldworks** `sp_fieldworks` | Support | 250 | — | — | — | — | — | — | — | Your barricades stand 5 rounds instead of 3, and your earth rises or sinks 1.5 steps instead of 1. |

### Necromancer

*An advanced job. Works with the fallen: raises a fallen foe to fight for you for a few turns, makes bodies burst among the living, and withers what still stands. An enemy Necromancer can raise your fallen against you.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Grave Bolt** `nc_grave_bolt` | Action | 60 | 5 | 4 | 3 | — | 1.15 | dark | — | A bolt of grave-cold from up to 4 tiles: dark damage (MAG). |
| **Wither** `nc_wither` | Action | 120 | 8 | 4 | 3 | — | 0.6 | dark | inflicts **slow** | Withers a foe up to 4 tiles away: light dark damage and Slow. |
| **Raise Thrall** `nc_raise_thrall` | Action | 160 | 16 | 3 | 3 | — | — | dark | — | Raises a fallen foe within 3 tiles to fight on your side, with 40% of its HP, for 3 of its turns. Then it crumbles, and can't be raised again. Not a boss. |
| **Corpse Burst** `nc_corpse_burst` | Action | 200 | 12 | 4 | 3 | 1 | 1.3 | dark | — | Makes a body within 4 tiles burst: dark damage to everyone within 1 of it (MAG). The body is spent. |
| **Soul Siphon** `nc_soul_siphon` | Reaction | 220 | — | — | — | — | — | — | — | When struck, drinks back a quarter of the damage as HP. |
| **Dark Pact** `nc_dark_pact` | Support | 260 | — | — | — | — | — | — | — | Your thralls rise with 60% of their HP and last 5 turns. |

## Monsters

11 monsters: enemies, never a job a squad member can take up, though a Beast Tamer can tame one into the squad (0.28). They wear no gear, know all their actions from level 1, and have innate statuses and immunities instead of gear traits. Met at the Howling Hollow, Briar Barrow and Cinder Spring side battles, on Trials floors from 3 up (the Barrow's from 8, the creatures of fire, frost and bog from 13), from Chapter II in the story, and in Workshop scenarios.

| Monster | Kind | Move | Jump | HP | MP | ATK | MAG | SPD | Starts with | Immune to | Thrives on |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Dire Wolf** `wolf` | Beast | 5 | 2 | 1.00× | 0.50× | 1.45× | 0.30× | 1.20× | — | — | — |
| **Wyvern** `wyvern` | Beast | 4 | 8 | 1.15× | 0.50× | 1.40× | 0.60× | 1.05× | — | immobilize | — |
| **Bog Ooze** `ooze` | Ooze | 3 | 1 | 1.45× | 0.40× | 1.15× | 0.50× | 0.80× | regen | poison, blind, sleep | — |
| **Marsh Wisp** `wisp` | Spirit | 4 | 8 | 1.05× | 1.40× | 0.85× | 1.30× | 1.15× | — | poison, sleep, immobilize | — |
| **Stonehide Brute** `brute` | Brute | 3 | 1 | 1.45× | 0.30× | 1.40× | 0.30× | 0.75× | protect | poison | — |
| **Basilisk** `basilisk` | Beast | 4 | 2 | 1.45× | 0.60× | 1.45× | 0.60× | 1.00× | — | immobilize, blind | — |
| **Bone Knight** `bone_knight` | Undead | 4 | 3 | 1.30× | 0.60× | 1.50× | 0.50× | 1.20× | — | poison, sleep, blind | — |
| **Thornling** `thornling` | Plant | 3 | 1 | 1.35× | 0.70× | 1.35× | 0.90× | 1.00× | regen | sleep, blind | — |
| **Emberback** `salamander` | Beast | 4 | 2 | 1.05× | 0.70× | 1.15× | 1.00× | 1.00× | — | — | embers |
| **Frost Sprite** `frost_sprite` | Spirit | 4 | 8 | 1.05× | 1.40× | 0.85× | 1.30× | 1.15× | — | slow, sleep, poison | — |
| **Bog Lurker** `bog_lurker` | Beast | 3 | 1 | 1.40× | 0.60× | 1.30× | 0.70× | 0.90× | — | poison, blind | miasma |

### Dire Wolf

*Hunts in packs. Fast on its feet, it closes in from the flank and bites hard; its howl spurs the pack on.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Bite** `mon_bite` | Action | 0 | 0 | 1 | 2 | — | 1.1 | physical | — | Sinks its fangs in. |
| **Lunge** `mon_lunge` | Action | 0 | 0 | 2 | 2 | — | 0.9 | physical | — | Leaps at a foe two tiles away. |
| **Pack Howl** `mon_howl` | Action | 0 | 6 | 0 | 2 | 2 | — | physical | inflicts **focus** | Focus for the wolf and every ally within 2 tiles. |

### Wyvern

*A winged drake. It flies over walls and cliffs, swoops from above and stings with a venomous tail.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Tail Sting** `mon_tail_sting` | Action | 0 | 0 | 1 | 2 | — | 0.9 | physical | inflicts **poison** | A venomous sting: damage and Poison. |
| **Swoop** `mon_swoop` | Action | 0 | 0 | 3 | 8 | — | 1.1 | physical | — | Dives on a foe up to 3 tiles away, from any height. |
| **Wing Gust** `mon_wing_gust` | Action | 0 | 6 | 2 | 2 | 1 | 0.7 | physical | — | A blast of wind over a small area, up to 2 tiles away, throwing foes a tile outward. |

### Bog Ooze

*A slow, sticky mass from the mire. It seals its own wounds, eats through armor and holds what it touches.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Acid Touch** `mon_acid` | Action | 0 | 0 | 1 | 2 | — | 0.85 | physical | inflicts **breach** | Burns through armor: damage and Breach. |
| **Engulf** `mon_engulf` | Action | 0 | 0 | 1 | 2 | — | 0.7 | physical | inflicts **immobilize** | Swallows a foe's legs: damage and Immobilize. |
| **Bog Spit** `mon_bog_spit` | Action | 0 | 6 | 3 | 2 | 1 | 0.55 | physical | inflicts **poison** | Spits muck over a small area up to 3 tiles away: damage and Poison. |

### Marsh Wisp

*A drifting light that leads travellers astray. Frail, but it burns from afar, lulls the unwary to sleep and feeds on life.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Wisp Flame** `mon_wisp_flame` | Action | 0 | 4 | 4 | 3 | — | 1.25 | fire | — | Cold fire from up to 4 tiles away. |
| **Lure** `mon_lure` | Action | 0 | 14 | 2 | 3 | — | — | dark | inflicts **sleep** | A dancing light that may lull a foe up to 2 tiles away to Sleep. Easy to resist. |
| **Drain Light** `mon_drain_light` | Action | 0 | 10 | 3 | 3 | — | 1 | dark | drains 50% | Feeds on a foe's life: damage, and the wisp heals half of it. |

### Stonehide Brute

*A hulking thing of living rock. Slow, but it shrugs off blows, pounds the ground around it and hurls boulders.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Smash** `mon_smash` | Action | 0 | 0 | 1 | 2 | — | 1.2 | physical | — | A crushing blow. |
| **Ground Pound** `mon_ground_pound` | Action | 0 | 0 | 0 | 2 | 1 | 0.8 | physical | inflicts **immobilize** | Hits every foe next to it: damage and Immobilize. |
| **Hurl Boulder** `mon_hurl_boulder` | Action | 0 | 4 | 4 | 3 | — | 0.95 | physical | — | Throws a rock at a foe up to 4 tiles away. |

### Basilisk

*A long, low lizard in plates of olive scale. Slow to move, hard to hurt, and its stare roots you where you stand.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Tail Lash** `mon_tail_lash` | Action | 0 | 0 | 1 | 2 | — | 1.3 | physical | — | A heavy sweep of the tail that sends a foe back a tile. |
| **Stone Gaze** `mon_stone_gaze` | Action | 0 | 8 | 4 | 3 | — | — | dark | inflicts **immobilize** | Its stare roots a foe up to 4 tiles away: Immobilize. |
| **Dread Stare** `mon_dread_stare` | Action | 0 | 10 | 3 | 3 | — | 0.8 | dark | inflicts **slow** | A long, heavy look at a foe up to 3 tiles away: damage and Slow. |

### Bone Knight

*A knight long dead, still on guard in a rusted helm. It feels no poison, never sleeps, and fights on with a notched sword and a dented shield.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Rusted Blade** `mon_rusted_blade` | Action | 0 | 0 | 1 | 2 | — | 1.3 | physical | — | A notched, rusty cut. |
| **Shield Bash** `mon_shield_bash` | Action | 0 | 0 | 1 | 2 | — | 0.7 | physical | inflicts **slow** | Slams its shield into a foe: damage and Slow. |
| **Grave Chill** `mon_grave_chill` | Action | 0 | 8 | 3 | 3 | 1 | 0.8 | dark | — | A breath from the grave over a small area up to 3 tiles away: dark damage. |

### Thornling

*A knot of briars that walked off on its roots. It mends itself, lashes with poisoned thorns and blinds with clouds of pollen.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Thorn Lash** `mon_thorn_lash` | Action | 0 | 0 | 3 | 2 | — | 1 | physical | inflicts **poison** | A thorny vine lashes a foe up to 3 tiles away: damage and Poison. |
| **Bramble Burst** `mon_bramble_burst` | Action | 0 | 6 | 0 | 2 | 1 | 0.75 | physical | inflicts **immobilize** | Briars burst out at every foe next to it: damage and Immobilize. |
| **Pollen Cloud** `mon_pollen` | Action | 0 | 8 | 3 | 3 | 1 | 0.3 | physical | inflicts **blind** | A puff of pollen over a small area up to 3 tiles away: light damage and Blind. |

### Emberback

*A fire lizard from the volcanic vents, a crest of flame down its back. It spits flame that leaves the ground burning, and basks in the embers: they heal it instead of hurting it.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Tail Whip** `mon_tail_whip` | Action | 0 | 0 | 1 | 2 | — | 1.1 | physical | — | Whips its tail at a foe next to it. |
| **Flame Spit** `mon_flame_spit` | Action | 0 | 6 | 3 | 2.5 | 1 | 0.85 | fire | — | Spits fire over a small area up to 3 tiles away. The ground there burns for 2 rounds. |
| **Kindle** `mon_kindle` | Action | 0 | 8 | 0 | 2 | 1 | 0.7 | fire | — | Flames burst out at every foe next to it, and the ground around it catches fire. |

### Frost Sprite

*A shard of living ice on the wind. It flies over anything, freezes from afar, slows what it chills, and its cold puts out burning ground.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Frost Bolt** `mon_frost_bolt` | Action | 0 | 4 | 4 | 3 | — | 1.2 | ice | — | A dart of ice from up to 4 tiles away. |
| **Rime Burst** `mon_rime_burst` | Action | 0 | 10 | 3 | 3 | 1 | 0.75 | ice | inflicts **slow** | Frost bursts over a small area up to 3 tiles away: damage and Slow. It puts out burning ground. |
| **Hoarfrost Veil** `mon_hoarfrost` | Action | 0 | 12 | 0 | 2 | 2 | — | ice | inflicts **shell** | A veil of frost: Shell for the sprite and every ally within 2 tiles, and the embers around go out. |

### Bog Lurker

*A squat, wide-jawed thing that waits under the bog. It spits venom that hangs in the air as miasma, drags its prey down, and breathes the miasma like air: it heals it.*

| Ability | Slot | JP | Cost | Range | Height | Area | Power | Element | Effect | Description |
| :--- | :--- | ---: | ---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Snap** `mon_snap` | Action | 0 | 0 | 1 | 2 | — | 1.2 | physical | — | Snaps its jaws on a foe next to it. |
| **Venom Spit** `mon_venom_spit` | Action | 0 | 6 | 3 | 2 | 1 | 0.55 | physical | inflicts **poison** | Spits venom over a small area up to 3 tiles away: damage and Poison. It lingers there as miasma for 2 rounds. |
| **Drag Under** `mon_drag_under` | Action | 0 | 0 | 1 | 2 | — | 0.8 | physical | inflicts **immobilize** | Grabs a foe next to it and drags at its legs: damage and Immobilize. |

## Status effects

| Status | Kind | Lasts (turns) | Effect |
| :--- | :--- | :---: | :--- |
| **haste** | Buff | 3 | Speed ×1.5 (bosses get a permanent Haste when enraged) |
| **slow** | Ailment | 3 | Speed ×0.67 (minimum 2) |
| **protect** | Buff | 3 | Physical damage taken ×0.7 |
| **immobilize** | Ailment | 2 | Move becomes 0 |
| **poison** | Ailment | 3 | Lose 10% max HP at the start of each turn |
| **focus** | Buff | 4 | Physical power ×1.25 |
| **shell** | Buff | 3 | Spell damage taken ×0.7 |
| **regen** | Buff | 4 | Recover 8% max HP at the start of each turn (Regen from gear lasts the whole battle) |
| **encore** | Buff | 4 |  |
| **calling** | Buff | 2 |  |
| **blind** | Ailment | 3 | Physical accuracy −40 |
| **silence** | Ailment | 3 | Abilities that cost MP are sealed |
| **sleep** | Ailment | 2 | Turns pass without acting; any damage wakes the unit, and sleepers cannot dodge (100% hit) |
| **breach** | Ailment | 3 | Physical damage taken ×1.25 |
| **thrall** | Buff | 3 |  |

Gear with a **guard** trait blocks the ailments it lists; cleansing abilities (Purify, Chakra) remove every ailment.

## Geomancy terrain spells

The Geomancer's **Elemental** becomes a different spell depending on the caster's tile.

| Caster stands on | Spell | Element | Status | Power scale |
| :--- | :--- | :--- | :--- | :---: |
| grass | **Hell Ivy** | dark | immobilize | 0.85× |
| stone | **Rockslide** | physical | — | 1.15× |
| parapet | **Rockslide** | physical | — | 1.15× |
| dirt | **Sandstorm** | physical | slow | 0.85× |
| water | **Torrent** | ice | — | 1.05× |
| swamp | **Quicksand** | dark | poison | 0.80× |
| wood | **Wildfire** | fire | — | 1.10× |
| sand | **Dust Devil** | physical | blind | 0.90× |
| snow | **Whiteout** | ice | slow | 0.90× |

## Items

81 items across five gear slots.

### Weapon (29)

| Item | Type | Range | Stats | Traits | Price | How to get | Who |
| :--- | :--- | :---: | :--- | :--- | ---: | :--- | :--- |
| **Iron Broadsword** `iron_sword` | sword | 1 | ATTACK +4 | — | 100 | Starting gear | Squire, Knight, Geomancer, Paladin, Spellblade, Dark Knight, Sapper |
| **Platinum Blade** `platinum_blade` | sword | 1 | ATTACK +9, HP +15 | — | 350 | Choose "Storm the fortress inner sanctum for the final confrontation!" · Trials drop | Squire, Knight, Geomancer, Paladin, Spellblade, Dark Knight, Sapper |
| **Holy Dragon Lance** `dragon_lance` | spear | 2 | ATTACK +8, JUMP +1 | — | 400 | Starting gear | Knight, Dragoon, Dark Knight |
| **Longbow of the Gale** `hunting_bow` | bow | 5 | ATTACK +6 | — | 250 | Starting gear | Archer, Bard, Beast Tamer, Ranger |
| **Chrono Scepter** `chrono_rod` | staff | 1 | ATTACK +3, MAGIC +7, MP +20 | — | 300 | Starting gear | Black Mage, White Mage, Geomancer, Time Weaver, Chemist, Summoner, Oracle, Bard, Shaman, Necromancer, Aeromancer |
| **Twin Shadow Daggers** `assassin_daggers` | dagger | 1 | ATTACK +7, SPEED +1, EVASION +10 | — | 320 | Choose "Pursue the fleeing sorcerer into the Gloomy Mire! The harder road: bog, poison, and lights that put you to sleep." · Trials drop | Squire, Archer, Ninja, Chemist, Thief, Spellblade, Dancer, Beast Tamer, Gunner, Ranger, Sapper |
| **Gaia Staff** `gaia_staff` | staff | 1 | MAGIC +5, ATTACK +3, HP +10 | — | 300 | Win CHAPTER II-A · Trials drop | Black Mage, White Mage, Geomancer, Time Weaver, Chemist, Summoner, Oracle, Bard, Shaman, Necromancer, Aeromancer |
| **Windslayer Bow** `sniper_bow` | bow | 6 | ATTACK +7, SPEED +1 | — | 420 | Choose "Ascend to the Zodiac Summit for the final battle!" · Trials drop | Archer, Bard, Beast Tamer, Ranger |
| **Zodiac Blade** `zodiac_blade` | sword | 1 | ATTACK +13, MAGIC +4, SPEED +1 | — | 900 | Win CHAPTER III | Squire, Knight, Geomancer, Paladin, Spellblade, Dark Knight, Sapper |
| **Iron Knuckles** `iron_knuckles` | knuckles | 1 | ATTACK +5 | — | 120 | Starting gear | Monk, Thief |
| **Tiger Claws** `tiger_claws` | knuckles | 1 | ATTACK +10, SPEED +1 | — | 480 | Trials drop | Monk, Thief |
| **Cutpurse Knife** `thief_knife` | dagger | 1 | ATTACK +5, SPEED +1, EVASION +5 | — | 140 | Starting gear | Squire, Archer, Ninja, Chemist, Thief, Spellblade, Dancer, Beast Tamer, Gunner, Ranger, Sapper |
| **Drover's Whip** `drovers_whip` | whip | 2 | ATTACK +5, SPEED +1 | — | 260 | Starting gear | Dancer, Beast Tamer |
| **Moonfang** `moonfang` | dagger | 1 | ATTACK +9, SPEED +1, EVASION +12 | — | 520 | Choose "Ride for Emberwick Harbor and find out who is hunting the second seal!" · Trials drop | Squire, Archer, Ninja, Chemist, Thief, Spellblade, Dancer, Beast Tamer, Gunner, Ranger, Sapper |
| **Halberd** `halberd` | spear | 2 | ATTACK +11 | — | 460 | Trials drop | Knight, Dragoon, Dark Knight |
| **Dawnbringer** `dawn_blade` | sword | 1 | ATTACK +10, HP +10 | holy +25% | 640 | Win CHAPTER VI · Trials drop | Squire, Knight, Geomancer, Paladin, Spellblade, Dark Knight, Sapper |
| **Flintlock Pistol** `flintlock` | gun | 4 | ATTACK +7 | — | 300 | Starting gear of a job | Gunner |
| **Long Musket** `long_musket` | gun | 6 | ATTACK +10, SPEED -1 | — | 540 | Starting gear of a job | Gunner |
| **Thunderlock Rifle** `thunderlock` | gun | 6 | ATTACK +13, SPEED +1 | — | 880 | Starting gear of a job | Gunner |
| **Siege Crossbow** `siege_crossbow` | bow | 4 | ATTACK +11, SPEED -1 | — | 480 | Trials drop | Archer, Bard, Beast Tamer, Ranger |
| **Flame Rod** `flame_rod` | staff | 1 | ATTACK +2, MAGIC +6 | fire +25% | 380 | Win CHAPTER I · Trials drop | Black Mage, White Mage, Geomancer, Time Weaver, Chemist, Summoner, Oracle, Bard, Shaman, Necromancer, Aeromancer |
| **Frost Rod** `frost_rod` | staff | 1 | ATTACK +2, MAGIC +6 | ice +25% | 380 | Trials drop | Black Mage, White Mage, Geomancer, Time Weaver, Chemist, Summoner, Oracle, Bard, Shaman, Necromancer, Aeromancer |
| **Storm Rod** `storm_rod` | staff | 1 | ATTACK +2, MAGIC +6 | lightning +25% | 380 | Trials drop | Black Mage, White Mage, Geomancer, Time Weaver, Chemist, Summoner, Oracle, Bard, Shaman, Necromancer, Aeromancer |
| **Sage's Staff** `sage_staff` | staff | 1 | MAGIC +9, MP +30 | guards silence | 560 | Trials drop | Black Mage, White Mage, Geomancer, Time Weaver, Chemist, Summoner, Oracle, Bard, Shaman, Necromancer, Aeromancer |
| **Saltglass Blade** `saltglass_blade` | sword | 1 | ATTACK +12, MAGIC +4, SPEED +1 | ice +25% | 820 | Win CHAPTER VII | Squire, Knight, Geomancer, Paladin, Spellblade, Dark Knight, Sapper |
| **Runeblade** `runeblade` | sword | 1 | ATTACK +8, MAGIC +6, MP +15 | — | 560 | Win CHAPTER V · Trials drop | Squire, Knight, Geomancer, Paladin, Spellblade, Dark Knight, Sapper |
| **Starsteel Pike** `starsteel_pike` | spear | 2 | ATTACK +12, JUMP +1 | — | 780 | Wenna the Pedlar only | Knight, Dragoon, Dark Knight |
| **Fordwarden's Bow** `fordwarden_bow` | bow | 5 | ATTACK +8, SPEED +1, EVASION +5 | — | 520 | First win at Thornwood Ford | Archer, Bard, Beast Tamer, Ranger |
| **Glasswing Lance** `glasswing_lance` | spear | 2 | ATTACK +14, SPEED +1, JUMP +1 | — | 900 | First win at Glasswing Dunes | Knight, Dragoon, Dark Knight |

### Shield (5)

| Item | Kind | Stats | Traits | Price | How to get | Who |
| :--- | :--- | :--- | :--- | ---: | :--- | :--- |
| **Bronze Buckler** `buckler` | shield | EVASION +12 | — | 80 | Starting gear | Squire, Knight, Paladin, Spellblade |
| **Kite Shield** `kite_shield` | shield | EVASION +22, HP +15 | — | 220 | Choose "Rush to reinforce the garrison at Night Battlement!" · Trials drop | Squire, Knight, Paladin, Spellblade |
| **Aegis Barrier** `aegis_shield` | shield | EVASION +32, HP +30, MP +15 | — | 450 | Choose "Storm the fortress inner sanctum for the final confrontation!" · Trials drop | Squire, Knight, Paladin, Spellblade |
| **Mirror Shield** `mirror_shield` | shield | EVASION +18, MP +10 | starts with shell | 420 | Win CHAPTER II-B · Trials drop | Squire, Knight, Paladin, Spellblade |
| **Oathkeeper** `oath_shield` | shield | EVASION +20, HP +20 | guards sleep, blind | 500 | Win CHAPTER IV · Trials drop | Squire, Knight, Paladin, Spellblade |

### Head (9)

| Item | Kind | Stats | Traits | Price | How to get | Who |
| :--- | :--- | :--- | :--- | ---: | :--- | :--- |
| **Steel Bascinet** `iron_helm` | heavy | HP +30 | — | 120 | Starting gear | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Pointed Wizard Hat** `wizard_hat` | light | HP +15, MP +25, MAGIC +3 | — | 150 | Starting gear | Anyone |
| **Shadow Headband** `shinobi_band` | light | HP +20, SPEED +1, EVASION +5 | — | 180 | Starting gear | Anyone |
| **Crystal Helm** `crystal_helm` | heavy | HP +30, MP +10, EVASION +3 | — | 380 | Win CHAPTER II-B · Trials drop | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Leather Cap** `leather_cap` | light | HP +15 | — | 60 | Starting gear | Anyone |
| **Barbute** `barbute` | heavy | HP +45, ATTACK +2 | — | 340 | Trials drop | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Sage's Circlet** `sage_circlet` | light | HP +10, MP +15, MAGIC +5 | — | 360 | Trials drop | Anyone |
| **Circlet of Clarity** `clarity_circlet` | light | HP +15, MP +10 | guards blind, silence, sleep | 440 | Trials drop | Anyone |
| **Watchfire Helm** `watchfire_helm` | heavy | HP +40 | guards sleep, blind | 480 | First win at Watchfire Ridge | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |

### Body (14)

| Item | Kind | Stats | Traits | Price | How to get | Who |
| :--- | :--- | :--- | :--- | ---: | :--- | :--- |
| **Reinforced Hauberk** `chainmail` | heavy | HP +50 | — | 180 | Starting gear | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Platinum Plate Mail** `platinum_armor` | heavy | HP +90, SPEED -1 | — | 450 | Choose "Rush to reinforce the garrison at Night Battlement!" · Trials drop | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Astral Silk Robe** `silk_robe` | robe | HP +30, MP +45, MAGIC +5 | — | 260 | Starting gear | Black Mage, White Mage, Geomancer, Time Weaver, Summoner, Oracle, Spellblade, Bard, Shaman, Necromancer, Aeromancer |
| **Nightwalker Tunic** `shinobi_garb` | light | HP +35, SPEED +1, EVASION +12 | — | 300 | Starting gear | Anyone |
| **Wyrmscale Mail** `dragon_mail` | heavy | HP +55, ATTACK +2, EVASION +4 | — | 520 | Win CHAPTER III · Trials drop | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Leather Vest** `leather_vest` | light | HP +25, EVASION +3 | — | 90 | Starting gear | Anyone |
| **Brawler's Gi** `brawler_gi` | light | HP +40, ATTACK +3, EVASION +6 | — | 380 | Trials drop | Anyone |
| **Summoner's Robe** `summoner_robe` | robe | HP +25, MP +60, MAGIC +6 | — | 440 | Trials drop | Black Mage, White Mage, Geomancer, Time Weaver, Summoner, Oracle, Spellblade, Bard, Shaman, Necromancer, Aeromancer |
| **Frostfang Mail** `frostfang_mail` | heavy | HP +90, ATTACK +2 | guards slow | 880 | Choose "Climb Frostfang Pass and break the Court's fort before the Pale Heir reaches the sea." | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Templar Mail** `templar_mail` | heavy | HP +75, SPEED -1 | starts with shell | 560 | Choose "Make for Stormbreak Cape and stop the Drowned Regent at the water's edge!" · Trials drop | Squire, Knight, Dragoon, Geomancer, Paladin, Dark Knight, Sapper |
| **Wolfpelt Mantle** `wolfpelt_mantle` | light | HP +25, EVASION +6, MOVE +1 | guards poison | 560 | First win at Howling Hollow | Anyone |
| **Hide Barding** `hide_barding` | beast | HP +30, ATTACK +1 | — | 200 | Starting gear of a job | Tamed beasts |
| **Chain Barding** `chain_barding` | beast | HP +50, ATTACK +2, EVASION -3 | — | 440 | Starting gear of a job | Tamed beasts |
| **Runed Barding** `runed_barding` | beast | HP +40, MP +15 | guards sleep, silence | 560 | Starting gear of a job | Tamed beasts |

### Accessory (24)

| Item | Kind | Stats | Traits | Price | How to get | Who |
| :--- | :--- | :--- | :--- | ---: | :--- | :--- |
| **Battle Greaves** `battle_boots` | light | JUMP +1 | — | 150 | Starting gear | Anyone |
| **Featherlight Boots** `feather_boots` | light | MOVE +1 | — | 350 | Starting gear | Anyone |
| **Hermes Slippers** `hermes_shoes` | light | SPEED +2 | — | 400 | Choose "Ascend to the Zodiac Summit for the final battle!" · Trials drop | Anyone |
| **Gauntlet of Might** `power_wrist` | light | ATTACK +4 | — | 200 | Win CHAPTER I · Trials drop | Anyone |
| **Ring of Arcana** `mage_ring` | light | MAGIC +4, MP +25 | — | 220 | Choose "Pursue the fleeing sorcerer into the Gloomy Mire! The harder road: bog, poison, and lights that put you to sleep." · Trials drop | Anyone |
| **Zodiac Ribbon** `ribbon` | light | HP +20, MP +20, SPEED +1, EVASION +5 | guards poison, slow, immobilize, blind, silence, sleep, breach | 800 | Win CHAPTER III · Trials drop | Anyone |
| **Pale Pearl** `pale_pearl` | light | MP +30, MAGIC +3, HP +20 | guards silence | 720 | Choose "Go down to the drowned city and stop the Pale Heir before the old kingdom rises with it." | Anyone |
| **Tidecrown** `tidecrown` | light | HP +40, MAGIC +6, SPEED +1 | guards sleep, poison | 1200 | Win CHAPTER IX | Anyone |
| **Verdant Charm** `verdant_charm` | light | HP +10 | starts with regen | 600 | Win CHAPTER II-A · Trials drop | Anyone |
| **Warding Amulet** `warding_amulet` | light | HP +10 | starts with protect + shell | 520 | Choose "Sail for Greywatch Isle before the Tidecaller finds the seal!" · Trials drop | Anyone |
| **Purity Bangle** `purity_bangle` | light | HP +10 | guards poison, slow, immobilize, breach | 420 | Trials drop | Anyone |
| **Sprinter's Anklet** `sprinter_anklet` | light | MOVE +1, JUMP +1 | — | 620 | Trials drop | Anyone |
| **Berserker Band** `berserker_band` | light | ATTACK +7, EVASION -5 | — | 460 | Trials drop | Anyone |
| **Lucky Coin** `lucky_coin` | light | HP +10, EVASION +10 | guards blind | 380 | Wenna the Pedlar only | Anyone |
| **Wayfarer Boots** `wayfarer_boots` | light | MOVE +1, SPEED +1 | — | 760 | Wenna the Pedlar only | Anyone |
| **Chanting Censer** `chanting_censer` | light | MAGIC +4, MP +20 | guards silence | 540 | First win at Drowned Shrine | Anyone |
| **Fenhollow Spring-Stone** `fenhollow_stone` | light | MAGIC +5, MP +20, HP +10 | guards poison, sleep | 560 | Bria's side story at Fenhollow | Anyone |
| **Saltmere Coin** `saltmere_coin` | light | ATTACK +4, SPEED +1, EVASION +8 | guards blind | 560 | Sable's side story at Saltmere | Anyone |
| **Dunehome Whistle** `dunehome_whistle` | light | HP +20, MOVE +1, JUMP +1 | guards immobilize, slow | 560 | Kestrel's side story at Dunehome | Anyone |
| **Cinderwalk Charm** `cinderwalk_charm` | light | HP +20, MAGIC +3, EVASION +3 | unharmed by embers, miasma | 640 | First win at Cinder Spring | Anyone |
| **Basilisk Eye** `basilisk_eye` | light | HP +15, MAGIC +4, SPEED +1 | guards immobilize, slow | 600 | First win at Briar Barrow | Anyone |
| **Leather Collar** `leather_collar` | beast | HP +20, EVASION +4 | — | 160 | Starting gear of a job | Tamed beasts |
| **Spiked Collar** `spiked_collar` | beast | ATTACK +5 | — | 320 | Starting gear of a job | Tamed beasts |
| **Glowstone Charm** `glowstone_charm` | beast | MAGIC +6, MP +15 | — | 340 | Starting gear of a job | Tamed beasts |

## Supplies

Used in battle with the **ITEM** command; one is spent each time. The squad shares them and can carry 9 of each. A new squad starts with 3 × Potion and 1 × Phoenix Feather. Items always hit and do a fixed amount.

| Supply | Effect | Reach | Area | Buy | Sell | Stocked |
| :--- | :--- | :---: | :---: | ---: | ---: | :--- |
| **Potion** `potion` | Restores 80 HP | 2 | — | 40 | 20 | Always |
| **Remedy** `remedy` | Cures every ailment | 2 | — | 60 | 30 | Always |
| **Blast Flask** `blast_flask` | 70 fire damage to each foe hit | 3 | 1 | 110 | 55 | After the first victory |
| **Ether** `ether` | Restores 40 MP | 2 | — | 120 | 60 | After the first victory |
| **Hi-Potion** `hi_potion` | Restores 200 HP | 2 | — | 150 | 75 | After the first victory |
| **Frost Flask** `frost_flask` | 45 ice damage to each foe hit | 3 | 1 | 160 | 80 | After the first victory |
| **Phoenix Feather** `phoenix_feather` | Raises a fallen ally at 25% HP | 2 | — | 250 | 125 | Always |
| **Elixir** `elixir` | Restores 9999 HP | 2 | — | 600 | 300 | After the first victory |

## Shop & gil

A new game starts with **300 gil**. A defeated enemy pays 20 + 10 × its level (×3 for a boss); winning adds 150 in the campaign or 100 + 20 × floor in the Trials. Stealing gear you already own fences it for half its price. Workshop battles pay nothing.

| Stage | Price cap | Items on the shelves |
| :--- | ---: | ---: |
| Before the first victory | 380 | 35 |
| Chapter I won | 480 | 49 |
| Chapter II won | 580 | 57 |
| Campaign cleared / Trials | none | 64 |

Never sold (won only): Zodiac Blade, Zodiac Ribbon, Wyrmscale Mail, Fordwarden's Bow, Chanting Censer, Watchfire Helm, Wolfpelt Mantle, Basilisk Eye, Tidecrown, Glasswing Lance, Cinderwalk Charm, Fenhollow Spring-Stone, Saltmere Coin, Dunehome Whistle.

Trading happens at the market on the world map. It buys spare gear and supplies back for half price; gear a unit is wearing and the relics and trophies above can't be sold.

**Wenna the Pedlar**, a travelling merchant, sets up at a won battlefield or an open side-battle camp once the first battle is won, and moves to another after every win (story or side battle). She sells two things: one piece from the market's next shelf, early, at ×1.25 its price (until every shelf is open), and one of her own goods, which nobody else sells: Lucky Coin, Wayfarer Boots, Starsteel Pike. A ware bought stays on her blanket as sold until she moves on.

## World map

Where the squad stands between missions. Roads join the places; the squad walks the shortest way along them. There are two maps: the realm, and the Far Shore across the sea (0.34), where ships sail between the two harbours once Chapter VI is won.

```mermaid
flowchart LR
  market["Larkmoor Market<br/><i>buy and sell</i>"]
  ruins["Riverside Ruins<br/><i>CHAPTER I</i>"]
  mire["Gloomy Mire<br/><i>CHAPTER II-A</i>"]
  battlement["Night Battlement<br/><i>CHAPTER II-B</i>"]
  summit["Zodiac Summit<br/><i>CHAPTER III</i>"]
  trials["Gate of Trials<br/><i>post-game</i>"]
  harbor["Emberwick Harbor<br/><i>CHAPTER IV</i>"]
  isle["Greywatch Isle<br/><i>CHAPTER V</i>"]
  cape["Stormbreak Cape<br/><i>CHAPTER VI</i>"]
  thornwood["Thornwood Ford<br/><i>side battle</i>"]
  shrine["Drowned Shrine<br/><i>side battle</i>"]
  ridge["Watchfire Ridge<br/><i>side battle</i>"]
  hollow["Howling Hollow<br/><i>side battle</i>"]
  barrow["Briar Barrow<br/><i>side battle</i>"]
  cinder["Cinder Spring<br/><i>side battle</i>"]
  fenhollow["Fenhollow<br/><i>Bria's story</i>"]
  saltmere["Saltmere<br/><i>Sable's story</i>"]
  subgraph far_shore["The Far Shore"]
    anchorage["The Anchorage<br/><i>ship to the realm</i>"]
    saltglass["Saltglass Shore<br/><i>CHAPTER VII</i>"]
    frostfang["Frostfang Pass<br/><i>CHAPTER VIII</i>"]
    drowned_city["The Drowned City<br/><i>CHAPTER IX</i>"]
    dunehome["Dunehome<br/><i>Kestrel's story</i>"]
    glasswing["Glasswing Dunes<br/><i>side battle</i>"]
  end
  market --- ruins
  market --- battlement
  ruins --- mire
  ruins --- battlement
  mire --- summit
  battlement --- summit
  summit --- trials
  market --- thornwood
  thornwood --- battlement
  mire --- shrine
  summit --- ridge
  ruins --- harbor
  market --- harbor
  market --- isle
  thornwood --- cape
  battlement --- hollow
  ruins --- barrow
  barrow --- battlement
  ridge --- cinder
  mire --- fenhollow
  harbor --- saltmere
  market --- saltmere
  anchorage --- saltglass
  saltglass --- frostfang
  frostfang --- drowned_city
  anchorage --- glasswing
  glasswing --- saltglass
  anchorage --- dunehome
  dunehome --- saltglass
  harbor -. "⛵ by sea" .- anchorage
```

| Place | Kind | What happens there | Roads to |
| :--- | :--- | :--- | :--- |
| **Larkmoor Market** | market | Buy and sell gear and supplies | Riverside Ruins, Night Battlement, Thornwood Ford, Emberwick Harbor, Greywatch Isle, Saltmere |
| **Riverside Ruins** | mission | CHAPTER I: Ambush at Riverside Ruins | Larkmoor Market, Gloomy Mire, Night Battlement, Emberwick Harbor, Briar Barrow |
| **Gloomy Mire** | mission | CHAPTER II-A: The Sunken Crypts (Gloomy Mire) | Riverside Ruins, Zodiac Summit, Drowned Shrine, Fenhollow |
| **Night Battlement** | mission | CHAPTER II-B: The Siege of Night Battlement | Larkmoor Market, Riverside Ruins, Zodiac Summit, Thornwood Ford, Howling Hollow, Briar Barrow |
| **Zodiac Summit** | mission | CHAPTER III: The Awakening at the Summit | Gloomy Mire, Night Battlement, Gate of Trials, Watchfire Ridge |
| **Gate of Trials** | trials | Enter the Trials of the Zodiac (after the story) | Zodiac Summit |
| **Emberwick Harbor** | mission | CHAPTER IV: Fire on the Water | Riverside Ruins, Larkmoor Market, Saltmere |
| **Greywatch Isle** | mission | CHAPTER V: The Greywatch Light | Larkmoor Market |
| **Stormbreak Cape** | mission | CHAPTER VI: The Drowned Regent | Thornwood Ford |
| **Thornwood Ford** | skirmish | Side battle: Thornwood Bandits | Larkmoor Market, Night Battlement, Stormbreak Cape |
| **Drowned Shrine** | skirmish | Side battle: Mire Cultists | Gloomy Mire |
| **Watchfire Ridge** | skirmish | Side battle: Night Raiders | Zodiac Summit, Cinder Spring |
| **Howling Hollow** | skirmish | Side battle: Wild Beasts | Night Battlement |
| **Briar Barrow** | skirmish | Side battle: Barrow Things | Riverside Ruins, Night Battlement |
| **Cinder Spring** | skirmish | Side battle: Ashen Zealots | Watchfire Ridge |
| **Fenhollow** | story | Side story: Bria, "The Spring at Fenhollow" | Gloomy Mire |
| **Saltmere** | story | Side story: Sable, "What Was Owed" | Emberwick Harbor, Larkmoor Market |
| **The Anchorage** | port | Take ship back to Emberwick Harbor | Saltglass Shore, Glasswing Dunes, Dunehome |
| **Saltglass Shore** | mission | CHAPTER VII: The Saltglass Shore | The Anchorage, Frostfang Pass, Glasswing Dunes, Dunehome |
| **Frostfang Pass** | mission | CHAPTER VIII: Frostfang Pass | Saltglass Shore, The Drowned City |
| **The Drowned City** | mission | CHAPTER IX: The Pale Heir | Frostfang Pass |
| **Dunehome** | story | Side story: Kestrel, "The Empty Cages" | The Anchorage, Saltglass Shore |
| **Glasswing Dunes** | skirmish | Side battle: Dune Beasts | The Anchorage, Saltglass Shore |

### Camp scenes

After each story battle but the last, the squad makes camp on the world map. Sitting by the fire plays a short scene, once per playthrough, and every squad member gains 30 JP in their current job.

| After | Scene | Speakers |
| :--- | :--- | :--- |
| CHAPTER I | Smoke on the River | Tobin, Corvin, Maren, Rowan |
| CHAPTER II-A | Bog Lights | Bria, Tobin, Corvin, Rowan |
| CHAPTER II-B | On the Ramparts | Maren, Bria, Tobin, Rowan |
| CHAPTER III | After the Seal | Rowan, Bria, Corvin, Maren |
| CHAPTER IV | The Charts | Sable, Rowan, Tobin, Maren |
| CHAPTER V | The Night Before the Cape | Bria, Corvin, Tobin, Sable, Rowan |
| CHAPTER VI | The Last Night Ashore | Tobin, Sable, Maren, Bria, Rowan |
| CHAPTER VII | Fire in the Dunes | Kestrel, Tobin, Corvin |
| CHAPTER VIII | The Top of the Pass | Corvin, Sable, Maren, Bria, Rowan |
| CHAPTER IX | The Ship Home | Tobin, Kestrel, Sable, Maren, Rowan |

## Difficulty

Chosen at New Game and changeable from the Menu. Applies to every battle but Workshop scenarios.

| Difficulty | Enemy levels | Boss HP | Enemy raises per battle |
| :--- | :---: | :---: | :---: |
| **Easy** | -1 | ×0.7 | 0 |
| **Normal** | 0 | ×1 | 1 |
| **Hard** | +1 | ×1.15 | 2 |

## Side battles

Optional battles at places on the world map (⚑). They can be fought any number of times and never move the story on. Enemies are the squad's average level (rounded down), one level higher for each earlier win there up to +2, with a leader one level above the rest; four of them, five once the place is at full strength. A win pays the usual bounties plus 160 gil the first time and 80 after.

| Place | Trophy (first win) |
| :--- | :--- |
| **Thornwood Ford** | Fordwarden's Bow |
| **Drowned Shrine** | Chanting Censer |
| **Watchfire Ridge** | Watchfire Helm |
| **Howling Hollow** | Wolfpelt Mantle |
| **Briar Barrow** | Basilisk Eye |
| **Glasswing Dunes** | Glasswing Lance |
| **Cinder Spring** | Cinderwalk Charm |

| Place | Battlefield | Enemies | Drawn from | Goal | Opens after |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Thornwood Ford** | Riverside Ruins | Thornwood Bandits | Cutpurse (Thief), Bandit Trapper (Ranger), Poacher (Archer), Footpad (Squire), Bruiser (Monk), Deserter (Knight) | Defeat every enemy | CHAPTER I |
| **Drowned Shrine** | Gloomy Mire | Mire Cultists | Hexer (Black Mage), Augur (Oracle), Caller (Summoner), Seer (Time Weaver), Acolyte (White Mage), Shade (Ninja), Grave Cultist (Necromancer) | Defeat every enemy | CHAPTER II-A or CHAPTER II-B or CHAPTER III |
| **Watchfire Ridge** | Night Battlement | Night Raiders | Raider (Knight), Lancer (Dragoon), Marksman (Archer), Shade (Ninja), Duelist (Spellblade), Warden (Geomancer), Raider Sapper (Sapper) | Survive 6 rounds | CHAPTER II-A or CHAPTER II-B or CHAPTER III |
| **Howling Hollow** | Zodiac Summit | Wild Beasts | Pack Leader (Dire Wolf), Dire Wolf (Dire Wolf), Wyvern (Wyvern), Bog Ooze (Bog Ooze), Marsh Wisp (Marsh Wisp), Stonehide Brute (Stonehide Brute), Bog Lurker (Bog Lurker) | Defeat every enemy | CHAPTER I |
| **Briar Barrow** | Gloomy Mire | Barrow Things | Barrow Guard (Bone Knight), Basilisk (Basilisk), Thornling (Thornling), Bone Knight (Bone Knight), Briar Thornling (Thornling), Barrow Wisp (Marsh Wisp), Barrow Rime (Frost Sprite) | Defeat every enemy | CHAPTER III |
| **Glasswing Dunes** | Saltglass Shore | Dune Beasts | Glasswing Wyvern (Wyvern), Dune Basilisk (Basilisk), Sea Thornling (Thornling), Dune Jackal (Dire Wolf), Glass Golem (Stonehide Brute), Drowned Sentry (Bone Knight) | Defeat every enemy | CHAPTER VII |
| **Cinder Spring** | Cinder Caldera | Ashen Zealots | Ember Shaman (Shaman), Pyromancer (Black Mage), Cinder Monk (Monk), Ash Guard (Knight), Smoke Archer (Archer), Lava Warden (Geomancer), Emberback (Emberback), Ash Wind Caller (Aeromancer) | Hold the marked ground 3 rounds, or defeat every enemy | CHAPTER IV |

## Side stories

Each story recruit's own chapter, at their home village on the world map (✦). It shows once the recruit is in the squad and its chapter is won, is told once per playthrough, and the recruit always fights it. Enemies are the squad's average level (rounded down) or the story's floor, whichever is higher; the boss is one level above. Winning means defeating the boss.

| Place | Recruit | Chapter | Battlefield | Enemies | Floor | Opens after | Relic |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **Fenhollow** | Bria | The Spring at Fenhollow | Fenhollow Spring (Gloomy Mire) | ★ Mire Mother (Bog Ooze), Bog Ooze (Bog Ooze), Bog Ooze (Bog Ooze), Marsh Wisp (Marsh Wisp), Marsh Wisp (Marsh Wisp), Reed Thornling (Thornling) | 6 | CHAPTER III | Fenhollow Spring-Stone |
| **Saltmere** | Sable | What Was Owed | Saltmere Quay (Emberwick Harbor) | ★ First Mate Grell (Gunner), Corsair Cutthroat (Thief), Deck Gunner (Gunner), Corsair Brawler (Monk), Bilge Ooze (Bog Ooze), Ship Chanter (White Mage) | 8 | CHAPTER V | Saltmere Coin |
| **Dunehome** | Kestrel | The Empty Cages | Dunehome Ruins (Saltglass Shore) | ★ Huntmaster Corra (Beast Tamer), Court Trapper (Archer), Court Trapper (Archer), Cage Warden (Knight), Court Chaplain (White Mage), Broken Wolf (Dire Wolf) | 10 | CHAPTER VII | Dunehome Whistle |

## Armory & drops

| Pool | Items |
| :--- | :--- |
| Starting armory (18) | Iron Broadsword, Holy Dragon Lance, Longbow of the Gale, Chrono Scepter, Bronze Buckler, Steel Bascinet, Pointed Wizard Hat, Shadow Headband, Reinforced Hauberk, Astral Silk Robe, Nightwalker Tunic, Battle Greaves, Featherlight Boots, Iron Knuckles, Cutpurse Knife, Leather Cap, Leather Vest, Drover's Whip |
| Trials rare drops (36) | Platinum Blade, Kite Shield, Aegis Barrier, Platinum Plate Mail, Hermes Slippers, Gauntlet of Might, Ring of Arcana, Twin Shadow Daggers, Gaia Staff, Windslayer Bow, Crystal Helm, Wyrmscale Mail, Zodiac Ribbon, Tiger Claws, Moonfang, Halberd, Dawnbringer, Siege Crossbow, Flame Rod, Frost Rod, Storm Rod, Sage's Staff, Mirror Shield, Barbute, Sage's Circlet, Circlet of Clarity, Brawler's Gi, Summoner's Robe, Templar Mail, Verdant Charm, Warding Amulet, Purity Bangle, Sprinter's Anklet, Berserker Band, Runeblade, Oathkeeper |

## Battlefields

| Map | Id | Size | Theme | Height range | Terrain mix | Impassable tiles | Ground (0.48) | Squad deploys on |
| :--- | :--- | :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| **Riverside Ruins** | `river_ruins` | 16×16 | day | 0.6–3.4 | grass 68%, stone 14%, water 11%, dirt 6%, wood 2% | 7 | — | (5, 14) (6, 14) (4, 13) (6, 13) (5, 15) (3, 14) |
| **Night Battlement** | `night_fortress` | 16×16 | night | 0.5–4.5 | stone 61%, parapet 17%, water 12%, dirt 9%, wood 1% | 4 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Gloomy Mire** | `gloomy_swamp` | 16×16 | swamp | 0.4–3 | swamp 41%, grass 36%, wood 14%, dirt 5%, stone 2%, water 2% | 5 | — | (6, 14) (7, 14) (8, 14) (7, 15) (6, 15) (8, 15) |
| **Zodiac Summit** | `zodiac_summit` | 16×16 | night | 1–5 | parapet 35%, grass 24%, stone 16%, dirt 12%, water 11%, wood 2% | 6 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Emberwick Harbor** | `ember_harbor` | 16×16 | day | 0.4–4 | stone 36%, wood 30%, water 27%, dirt 6% | 72 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Greywatch Isle** | `greywatch_isle` | 16×16 | night | 0.4–7 | water 44%, dirt 21%, stone 15%, grass 15%, parapet 5% | 90 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Stormbreak Cape** | `stormbreak_cape` | 16×16 | night | 0.4–5.4 | grass 27%, stone 23%, dirt 21%, parapet 18%, water 10%, wood 2% | 14 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Saltglass Shore** | `saltglass_shore` | 16×16 | desert | 0.4–5 | sand 57%, stone 21%, water 18%, wood 4% | 6 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Frostfang Pass** | `frostfang_pass` | 16×16 | snow | 1–7 | snow 53%, stone 27%, dirt 10%, parapet 6%, wood 3%, water 2% | 55 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **The Drowned City** | `drowned_city` | 16×16 | night | 0.4–5 | stone 51%, water 26%, parapet 9%, swamp 8%, sand 5%, wood 1% | 6 | — | (6, 14) (8, 14) (7, 15) (5, 15) (9, 15) (7, 13) |
| **Cinder Caldera** | `cinder_caldera` | 16×16 | night | 1–2.6 | stone 65%, dirt 35% | 4 | miasma 6, embers 42, hold zone 16, spring 4 | (7, 14) (8, 14) (6, 14) (9, 14) (7, 15) (8, 15) |

## Campaign

```mermaid
flowchart LR
  chapter_1["CHAPTER I<br/>Ambush at Riverside Ruins<br/><i>Riverside Ruins</i>"]
  chapter_2a["CHAPTER II-A<br/>The Sunken Crypts (Gloomy Mire)<br/><i>Gloomy Mire</i>"]
  chapter_2b["CHAPTER II-B<br/>The Siege of Night Battlement<br/><i>Night Battlement</i>"]
  chapter_3["CHAPTER III<br/>The Awakening at the Summit<br/><i>Zodiac Summit</i>"]
  chapter_4["CHAPTER IV<br/>Fire on the Water<br/><i>Emberwick Harbor</i>"]
  chapter_5["CHAPTER V<br/>The Greywatch Light<br/><i>Greywatch Isle</i>"]
  chapter_6["CHAPTER VI<br/>The Drowned Regent<br/><i>Stormbreak Cape</i>"]
  chapter_7["CHAPTER VII<br/>The Saltglass Shore<br/><i>Saltglass Shore</i>"]
  chapter_8["CHAPTER VIII<br/>Frostfang Pass<br/><i>Frostfang Pass</i>"]
  chapter_9["CHAPTER IX<br/>The Pale Heir<br/><i>The Drowned City</i>"]
  epilogue(["Epilogue (to be continued)<br/>New Game+ / Trials"])
  chapter_1 -->|"Pursue the fleeing sorcerer into the Gloomy Mire! The harder road: bog, poison, and lights that put you to sleep."| chapter_2a
  chapter_1 -->|"Rush to reinforce the garrison at Night Battlement"| chapter_2b
  chapter_2a -->|"Ascend to the Zodiac Summit for the final battle"| chapter_3
  chapter_2b -->|"Storm the fortress inner sanctum for the final confrontation"| chapter_3
  chapter_3 -->|"Ride for Emberwick Harbor and find out who is hunting the second seal"| chapter_4
  chapter_4 -->|"Sail for Greywatch Isle before the Tidecaller finds the seal"| chapter_5
  chapter_5 -->|"Make for Stormbreak Cape and stop the Drowned Regent at the water's edge"| chapter_6
  chapter_6 -->|"Take ship at Emberwick Harbor and follow the Regent's court across the sea to the Far Shore."| chapter_7
  chapter_7 -->|"Climb Frostfang Pass and break the Court's fort before the Pale Heir reaches the sea."| chapter_8
  chapter_8 -->|"Go down to the drowned city and stop the Pale Heir before the old kingdom rises with it."| chapter_9
  chapter_9 --> epilogue
```

| Chapter | Map | Goal | Ground (0.53) | Weather (0.55) | Enemies | Boss | Recruit | Win reward | Branch rewards |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **CHAPTER I**: Ambush at Riverside Ruins | Riverside Ruins | Rout | — | — | 5 | Bandit Chief (Knight L2) | — | Gauntlet of Might, Flame Rod | Ring of Arcana + Twin Shadow Daggers / Platinum Plate Mail + Kite Shield |
| **CHAPTER II-A**: The Sunken Crypts (Gloomy Mire) | Gloomy Mire | Rout | miasma 6, spring 2 | — | 6 | Arch-Warlock (Time Weaver L4) | Bria (Geomancer) | Gaia Staff, Verdant Charm | Hermes Slippers + Windslayer Bow |
| **CHAPTER II-B**: The Siege of Night Battlement | Night Battlement | Hold 3, or rout | hold zone 4, snare trap 1, spikes trap 1 | — | 5 | Dragoon Commander (Dragoon L3) | Bria (Geomancer) | Crystal Helm, Mirror Shield | Aegis Barrier + Platinum Blade |
| **CHAPTER III**: The Awakening at the Summit | Zodiac Summit | Rout | — | — | 4 | Zodiac Champion (Dragoon L5) | — | Zodiac Blade, Zodiac Ribbon, Wyrmscale Mail | Moonfang |
| **CHAPTER IV**: Fire on the Water | Emberwick Harbor | Rout | embers 7 | — | 6 | Captain Varrow (Ninja L7) | Sable (Thief) | Oathkeeper | Warding Amulet |
| **CHAPTER V**: The Greywatch Light | Greywatch Isle | Hold 3, or rout | hold zone 8 | — | 6 | Tidecaller Maelis (Summoner L7) | — | Runeblade | Templar Mail |
| **CHAPTER VI**: The Drowned Regent | Stormbreak Cape | Rout | spring 2 | Rain | 7 | The Drowned Regent (Paladin L9) | — | Dawnbringer | undefined |
| **CHAPTER VII**: The Saltglass Shore | Saltglass Shore | Rout | embers 6, snare trap 1, smoke trap 1 | — | 7 | Herald Isaine (Spellblade L10) | Kestrel (Beast Tamer) | Saltglass Blade | Frostfang Mail |
| **CHAPTER VIII**: Frostfang Pass | Frostfang Pass | Rout | spring 2 | Snow | 6 | Marshal Hale (Knight L11) | — | — | Pale Pearl |
| **CHAPTER IX**: The Pale Heir | The Drowned City | Rout | miasma 8 | — | 6 | The Pale Heir (Summoner L12) | — | Tidecrown | — |

<details><summary><b>CHAPTER I</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Bandit Chief | Knight | 2 | (13, 2) | ★ |
| Rogue Warlock | Time Weaver | 3 | (12, 3) |  |
| Brigand Bowman | Archer | 3 | (14, 3) |  |
| Shadow Shinobi | Ninja | 3 | (5, 4) |  |
| Bridge Cutthroat | Thief | 2 | (3, 3) |  |

</details>

<details><summary><b>CHAPTER II-A</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Arch-Warlock | Time Weaver | 4 | (2, 0) | ★ |
| Bog Poisoner | Black Mage | 3 | (3, 1) |  |
| Swamp Shinobi | Ninja | 3 | (7, 4) |  |
| Mire Skirmisher | Ninja | 4 | (12, 2) |  |
| Bog Ooze | Bog Ooze | 4 | (9, 2) |  |
| Marsh Wisp | Marsh Wisp | 3 | (6, 7) |  |

</details>

<details><summary><b>CHAPTER II-B</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Dragoon Commander | Dragoon | 3 | (7, 1) | ★ |
| Rampart Sniper | Archer | 3 | (4, 8) |  |
| Tower Sniper | Archer | 3 | (10, 8) |  |
| Iron Vanguard | Knight | 3 | (7, 7) |  |
| War Wyvern | Wyvern | 3 | (8, 7) |  |

</details>

<details><summary><b>CHAPTER III</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Zodiac Champion | Dragoon | 5 | (7, 2) | ★ |
| Zealot Medic | White Mage | 4 | (8, 0) |  |
| Black Archmage | Black Mage | 4 | (10, 3) |  |
| Altar Guardian | Stonehide Brute | 3 | (9, 6) |  |

</details>

<details><summary><b>CHAPTER IV</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Captain Varrow | Ninja | 7 | (7, 1) | ★ |
| Corsair Mate | Spellblade | 6 | (9, 1) |  |
| Deck Gunner | Archer | 6 | (11, 0) |  |
| Bilge Ooze | Bog Ooze | 6 | (3, 4) |  |
| Corsair Brawler | Monk | 6 | (12, 5) |  |
| Ship Chanter | White Mage | 5 | (5, 1) |  |

</details>

<details><summary><b>CHAPTER V</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Tidecaller Maelis | Summoner | 7 | (7, 2) | ★ |
| Tower Acolyte | White Mage | 6 | (9, 1) |  |
| Tide Augur | Oracle | 6 | (5, 3) |  |
| Greywatch Sentinel | Knight | 6 | (7, 5) |  |
| Storm Wyvern | Wyvern | 5 | (10, 4) |  |
| Cliff Basilisk | Basilisk | 6 | (6, 1) |  |

</details>

<details><summary><b>CHAPTER VI</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| The Drowned Regent | Paladin | 9 | (7, 1) | ★ |
| Drowned Chaplain | White Mage | 8 | (9, 1) |  |
| Drowned Wisp | Marsh Wisp | 7 | (5, 1) |  |
| Barrow Brute | Stonehide Brute | 8 | (7, 4) |  |
| Wraith Duelist | Spellblade | 8 | (3, 7) |  |
| Wraith Lancer | Dragoon | 8 | (12, 7) |  |
| Drowned Knight | Bone Knight | 8 | (12, 3) |  |

</details>

<details><summary><b>CHAPTER VII</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Herald Isaine | Spellblade | 10 | (7, 1) | ★ |
| Court Pugilist | Monk | 9 | (5, 3) |  |
| Court Crossbow | Archer | 9 | (10, 2) |  |
| Court Chaplain | White Mage | 9 | (8, 0) |  |
| Tide Augur | Oracle | 9 | (6, 1) |  |
| Dune Basilisk | Basilisk | 9 | (13, 6) |  |
| Wreck Thornling | Thornling | 9 | (13, 10) |  |

</details>

<details><summary><b>CHAPTER VIII</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| Marshal Hale | Knight | 11 | (7, 1) | ★ |
| Frost Wyvern | Wyvern | 10 | (10, 2) |  |
| Court Hexer | Black Mage | 10 | (9, 0) |  |
| Court Seer | Time Weaver | 10 | (6, 0) |  |
| Pass Wolf | Dire Wolf | 10 | (12, 6) |  |
| Vael Revenant | Bone Knight | 10 | (4, 5) |  |

</details>

<details><summary><b>CHAPTER IX</b> enemy roster</summary>

| Enemy | Job | Level | Tile | Boss |
| :--- | :--- | :---: | :---: | :---: |
| The Pale Heir | Summoner | 12 | (7, 0) | ★ |
| Heir's Guard | Bone Knight | 11 | (5, 3) |  |
| Heir's Guard | Bone Knight | 11 | (9, 3) |  |
| Tide Priest | White Mage | 11 | (8, 1) |  |
| Drowned Wisp | Marsh Wisp | 10 | (3, 5) |  |
| Canal Basilisk | Basilisk | 11 | (13, 4) |  |

</details>

## Trials of the Zodiac

Unlocked after the campaign. Each floor is generated from its number with a seeded RNG, so floor *N* is always the same battle. Enemy level = 3 + floor; a Warden boss appears every 5th floor; each clear drops one armory item you do not own yet.

| Floor | Seal | Map | Enemies | Level | Boss | Jobs |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | Seal of Aries | Riverside Ruins | 4 | 4 |  | Archer, Black Mage, Monk |
| 2 | Seal of Taurus | Gloomy Mire | 4 | 5 |  | White Mage, Aeromancer, Chemist |
| 3 | Seal of Gemini | Night Battlement | 4 | 6 |  | Dark Knight, Stonehide Brute, Black Mage, Bard |
| 4 | Seal of Cancer | Zodiac Summit | 4 | 7 |  | Aeromancer, Sapper, Bog Ooze |
| 5 | Seal of Leo: The Warden Wakes | Riverside Ruins | 5 | 8 | ★ | Dragoon, Sapper, Bog Ooze, Squire, Necromancer |
| 6 | Seal of Virgo | Gloomy Mire | 5 | 9 |  | Necromancer, Dancer, Gunner, Dire Wolf, Monk |
| 7 | Seal of Libra | Night Battlement | 5 | 10 |  | Dark Knight, Gunner, Sapper, Monk |
| 8 | Seal of Scorpio | Zodiac Summit | 5 | 11 |  | White Mage, Aeromancer, Spellblade, Stonehide Brute, Dire Wolf |
| 9 | Seal of Sagittarius | Riverside Ruins | 6 | 12 |  | Gunner, Bard, Bone Knight, Shaman, Marsh Wisp, Basilisk |
| 10 | Seal of Capricorn: The Warden Wakes | Gloomy Mire | 6 | 13 | ★ | Dragoon, Monk, Chemist, Stonehide Brute, Basilisk, Geomancer |
| 11 | Seal of Aquarius | Night Battlement | 6 | 14 |  | Knight, Basilisk, Bone Knight, Geomancer, Dire Wolf, Bog Ooze |
| 12 | Seal of Pisces | Zodiac Summit | 6 | 15 |  | Paladin, Gunner, Time Weaver, Archer, Ninja, Wyvern |
| 13 | Seal of Aries | Riverside Ruins | 6 | 16 |  | Dark Knight, Sapper, Dire Wolf, Dragoon, Bog Ooze, Squire |
| 14 | Seal of Taurus | Gloomy Mire | 6 | 17 |  | Frost Sprite, Squire, Paladin, Basilisk, Bone Knight, Thornling |
| 15 | Seal of Gemini: The Warden Wakes | Night Battlement | 6 | 18 | ★ | Dragoon, Aeromancer, Geomancer, Oracle, Dancer, Bone Knight |

*Floors continue forever; the table shows the first 15.*
