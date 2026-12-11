// Fixed layout and look for When the Mountain Calls.
export const COLS = 66;
export const ROWS = 24;
export const TILE = 15;
export const FONT = "16px 'DejaVu Sans Mono', monospace";
export const MAP_X = 20;
export const MAP_Y = 24;
export const HUD_X = 1030;
export const LOG_Y = 478;
export const DEFAULT_SEED = 7;

export const COLORS = {
  bg: '#0d1117',
  wall: '#6e7681',
  floor: '#8b949e',
  door: '#d2a8ff',
  player: '#ffd700',
  quest: '#ff7b72',
  gear: '#79c0ff',
  food: '#7ee787',
  wolf: '#f0883e',
  chasm: '#58a6ff',
  ice: '#a5d6ff',
  rubble: '#8b949e',
  dark: '#161b22',
  panel: '#c9d1d9',
  dim: '#7d8590',
  good: '#7ee787',
  bad: '#ff7b72',
  gold: '#e3b341',
};

// Region names, 3x3, index 0..8 left to right, top to bottom.
export const REGIONS = [
  'Base Camp', 'Wolf Hollow', 'Rope Crag',
  'Ice Shelf', 'Lantern Deep', 'Chasm Gate',
  'Crampon Rise', 'Dark Hollow', 'Summit Shrine',
];

// One quest per seed, always exactly one.
export const QUESTS = [
  {
    key: 'relic',
    name: 'Recover the Relic',
    clue: 'The relic sleeps in the Summit Shrine, past the chasm.',
    site: 'Summit Shrine',
    verb: 'Take the relic',
  },
  {
    key: 'curse',
    name: 'Break the Curse',
    clue: 'The curse breaks at the Summit Shrine, past the chasm.',
    site: 'Summit Shrine',
    verb: 'Break the curse',
  },
  {
    key: 'beast',
    name: 'Drive Out the Beast',
    clue: 'The beast nests in the Summit Shrine, past the chasm.',
    site: 'Summit Shrine',
    verb: 'Drive out the beast',
  },
];

export function questForSeed(seed) {
  return QUESTS[Number(seed) % 3];
}
