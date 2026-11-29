/**
 * Hot-seat versus (0.62.0): the preset teams, the maps a match can be played on, and the preset
 * rule sets. See docs/ONLINE_VERSUS.md and ADR 0067.
 *
 * Every preset has five members. A match with fewer units per player takes them from the top,
 * and the first leads the team under the Leader victory: a sturdy middleweight where the team
 * has one, since the Checkmate sims showed a frail leader decides the match (ADR 0067). No team has a
 * Beast Tamer or a monster: taming switches a unit's side for good, which versus leaves for later.
 */
import type { MatchRules, VersusVictory } from '../core/Versus';

export interface PresetMember {
  name: string;
  jobId: string;
}

export interface PresetTeam {
  id: string;
  name: string;
  /** One line on how the team plays. */
  blurb: string;
  members: PresetMember[];
}

export const PRESET_TEAMS: PresetTeam[] = [
  {
    id: 'hearth', name: 'Hearth Company', blurb: 'An even mix: a sword, a fist, a lance and a bow, with a healer as the fifth.',
    members: [
      { name: 'Aldric', jobId: 'squire' }, { name: 'Bren', jobId: 'monk' }, { name: 'Kestrel', jobId: 'dragoon' },
      { name: 'Wren', jobId: 'archer' }, { name: 'Linnet', jobId: 'white_mage' }
    ]
  },
  {
    id: 'shieldwall', name: 'Greywatch Shieldwall', blurb: 'A holy knight, a fighting monk and a gun, kept standing by a healer.',
    members: [
      { name: 'Dame Orla', jobId: 'paladin' }, { name: 'Brother Haskel', jobId: 'monk' }, { name: 'Pell', jobId: 'gunner' },
      { name: 'Sister Ivy', jobId: 'white_mage' }, { name: 'Brannoc', jobId: 'knight' }
    ]
  },
  {
    id: 'embers', name: 'Ember Circle', blurb: 'Spells from afar behind one guard: strike first or not at all.',
    members: [
      { name: 'Sir Garrick', jobId: 'knight' }, { name: 'Magister Vael', jobId: 'black_mage' }, { name: 'Seren', jobId: 'summoner' },
      { name: 'Tamsin', jobId: 'white_mage' }, { name: 'Odile', jobId: 'time_mage' }
    ]
  },
  {
    id: 'thornwood', name: 'Thornwood Outlaws', blurb: 'Traps, arrows and knives: quick, slippery and mean.',
    members: [
      { name: 'Mother Sorrel', jobId: 'chemist' }, { name: 'Rook', jobId: 'thief' }, { name: 'Fenna', jobId: 'ranger' },
      { name: 'Sly Tam', jobId: 'archer' }, { name: 'Hob', jobId: 'ninja' }
    ]
  },
  {
    id: 'mire', name: 'Mire Covenant', blurb: 'Curses, totems and the risen dead: it grows stronger as the fight drags on.',
    members: [
      { name: 'Hierophant Mal', jobId: 'necromancer' }, { name: 'Sir Corse', jobId: 'dark_knight' }, { name: 'Old Moss', jobId: 'shaman' },
      { name: 'Weird Agna', jobId: 'oracle' }, { name: 'Vesper', jobId: 'black_mage' }
    ]
  },
  {
    id: 'raiders', name: 'Night Raiders', blurb: 'Fast hands from every side: they pick off the weakest first.',
    members: [
      { name: 'Flint', jobId: 'gunner' }, { name: 'Magpie', jobId: 'thief' }, { name: 'Talon', jobId: 'dragoon' },
      { name: 'Sable', jobId: 'dancer' }, { name: 'Shade', jobId: 'ninja' }
    ]
  },
  {
    id: 'stormbreak', name: 'Stormbreak Corps', blurb: 'Wind, earthworks and the ground itself: they move the battle where they want it.',
    members: [
      { name: 'Captain Dunstan', jobId: 'sapper' }, { name: 'Ysolde', jobId: 'aeromancer' }, { name: 'Marl', jobId: 'gunner' },
      { name: 'Tern', jobId: 'geomancer' }, { name: 'Abbess Cora', jobId: 'white_mage' }
    ]
  },
  {
    id: 'court', name: 'The Pale Court', blurb: 'Runed blades and songs: every member makes the others better.',
    members: [
      { name: 'Lady Morwen', jobId: 'dark_knight' }, { name: 'Aubric', jobId: 'spellblade' }, { name: 'Lute', jobId: 'bard' },
      { name: 'Cassia', jobId: 'oracle' }, { name: 'Halden', jobId: 'time_mage' }
    ]
  }
];

export const PRESET_TEAM_IDS = PRESET_TEAMS.map((t) => t.id);

/** Maps a match can be played on: every story map works, since zones are worked out per map. */
export const VERSUS_MAP_IDS = [
  'river_ruins', 'night_fortress', 'gloomy_swamp', 'zodiac_summit', 'ember_harbor', 'greywatch_isle',
  'stormbreak_cape', 'saltglass_shore', 'frostfang_pass', 'drowned_city', 'cinder_caldera'
];

export interface VersusPreset {
  id: string;
  name: string;
  blurb: string;
  seats: number;
  /** Alliance group per seat: [0, 1] is a duel, [0, 1, 1, 0] a 2v2. */
  sides: number[];
  units: number;
  level: number;
  victory: VersusVictory;
  /** Rules that differ from the defaults (0.63.0). */
  rules?: Partial<MatchRules>;
}

/** The preset rule sets. Players can save and share their own (0.63.0). */
export const VERSUS_PRESETS: VersusPreset[] = [
  { id: 'duel', name: 'Classic duel', blurb: '1 v 1, four units each, last side standing.', seats: 2, sides: [0, 1], units: 4, level: 8, victory: 'last' },
  { id: 'checkmate', name: 'Checkmate', blurb: '1 v 1: KO the other side’s leader (its first unit) to win.', seats: 2, sides: [0, 1], units: 4, level: 8, victory: 'leader' },
  { id: 'brawl', name: 'Four-way brawl', blurb: 'Everyone for themselves, three units each.', seats: 4, sides: [0, 1, 2, 3], units: 3, level: 8, victory: 'last' },
  { id: 'pairs', name: 'Two on two', blurb: 'Bottom corners against top corners, three units each.', seats: 4, sides: [0, 1, 1, 0], units: 3, level: 8, victory: 'last' },
  { id: 'skirmish', name: 'Low-level scramble', blurb: '1 v 1 at level 4: few tricks, every hit counts.', seats: 2, sides: [0, 1], units: 4, level: 4, victory: 'last' },
  { id: 'blitz', name: 'Blitz', blurb: '1 v 1, no raising, random turn order, called after 15 rounds: most HP left wins.', seats: 2, sides: [0, 1], units: 4, level: 8, victory: 'last', rules: { raise: false, startCt: 'random', roundCap: 15 } }
];
