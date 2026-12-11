// The run itself: turns, gear, encounters, the quest, and the pass that changes.
import { COLS, ROWS, DEFAULT_SEED, questForSeed } from './config.js';
import { makeRng } from './random.js';
import { buildMap } from './map.js';
import { ENCOUNTERS } from './encounter.js';

export function createWorld(seed = DEFAULT_SEED) {
  const rng = makeRng(seed);
  const map = buildMap(rng);
  const quest = questForSeed(seed);
  const camp = { x: map.rooms[0].cx, y: map.rooms[0].cy };
  const site = { x: map.rooms[8].cx, y: map.rooms[8].cy };

  const placeIn = (room, dx, dy) => ({
    x: Math.max(1, Math.min(COLS - 2, room.cx + dx)),
    y: Math.max(1, Math.min(ROWS - 2, room.cy + dy)),
  });

  const world = {
    seed,
    quest,
    map,
    camp,
    site,
    player: { x: camp.x, y: camp.y, hp: 10, food: 10, turns: 0 },
    gear: { rope: false, lantern: false, crampons: false },
    items: [
      // Route order: what a climber meets walking camp -> shrine.
      { ...placeIn(map.rooms[1], -2, 1), kind: 'food' },
      { ...placeIn(map.rooms[2], 1, 0), kind: 'rope' },
      { ...placeIn(map.rooms[3], 2, -1), kind: 'food' },
      { ...placeIn(map.rooms[4], -1, 0), kind: 'lantern' },
      { ...placeIn(map.rooms[6], 1, 1), kind: 'crampons' },
      { ...placeIn(map.rooms[6], -2, -1), kind: 'food' },
    ],
    wolves: [
      { ...placeIn(map.rooms[1], 2, 0), alive: true, sneaked: false },
      { ...placeIn(map.rooms[4], 2, 1), alive: true, sneaked: false },
      { ...placeIn(map.rooms[7], -2, 0), alive: true, sneaked: false },
    ],
    rockfallAt: placeIn(map.rooms[5], -3, 0),
    stormAt: placeIn(map.rooms[3], -2, 0),
    rockfallDone: false,
    stormDone: false,
    questDone: false,
    collapsed: false,
    collapsedTiles: new Set(),
    phase: 'play',
    encounter: null,
    outcome: null,
    logLines: [`Seed ${seed}. Quest: ${quest.name}. ${quest.clue}`],
  };

  world.log = (line) => {
    world.logLines.push(line);
    if (world.logLines.length > 6) world.logLines.shift();
  };

  world.tileAt = (x, y) => world.map.tiles[y][x];

  world.region = () => world.map.regionOf(world.player.x, world.player.y);

  world.walkable = (x, y) => {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    const tile = world.tileAt(x, y);
    if (tile === '#' || tile === 'X') return false;
    if (tile === '~' && !world.gear.rope) return false;
    return true;
  };

  world.itemAt = (x, y) => world.items.find((item) => item.x === x && item.y === y);
  world.wolfAt = (x, y) => world.wolves.find((wolf) => wolf.alive && wolf.x === x && wolf.y === y);

  world.nearWolf = () => {
    for (const wolf of world.wolves) {
      if (!wolf.alive || wolf.sneaked) continue;
      if (Math.max(Math.abs(wolf.x - world.player.x), Math.abs(wolf.y - world.player.y)) === 1) return wolf;
    }
    return null;
  };

  world.collapsePass = () => {
    const a = world.map.rooms[5];
    const b = world.map.rooms[8];
    const x = b.cx;
    for (let y = Math.min(a.cy, b.cy); y <= Math.max(a.cy, b.cy); y += 1) {
      if (world.map.tiles[y][x] === '.' || world.map.tiles[y][x] === '+') {
        world.map.tiles[y][x] = 'X';
        world.collapsedTiles.add(`${x},${y}`);
      }
    }
    for (let xx = Math.min(a.cx, b.cx); xx <= Math.max(a.cx, b.cx); xx += 1) {
      if (world.map.tiles[a.cy][xx] === '.' || world.map.tiles[a.cy][xx] === '+') {
        world.map.tiles[a.cy][xx] = 'X';
        world.collapsedTiles.add(`${xx},${a.cy}`);
      }
    }
    world.collapsed = true;
    world.log('THE PASS HAS CHANGED: the way you came is rubble. Go back through the Dark Hollow.');
  };

  world.finishQuest = () => {
    world.questDone = true;
    world.log(`Quest done: ${world.quest.name}. Now get back to Base Camp alive.`);
    world.collapsePass();
  };

  world.die = (why) => {
    world.phase = 'over';
    world.outcome = { won: false, why };
    world.log(`You died: ${why}. The mountain keeps you.`);
  };

  world.win = () => {
    world.phase = 'over';
    world.outcome = { won: true, why: `${world.quest.name} — and you made it home.` };
    world.log('You made it back to Base Camp. Quest complete.');
  };

  world.openEncounter = (kind, wolf) => {
    world.phase = 'encounter';
    world.encounter = { kind, def: ENCOUNTERS[kind], wolf: wolf ?? null };
    world.log(`${ENCOUNTERS[kind].name}! Choose 1, 2 or 3.`);
  };

  world.resolveEncounter = (key) => {
    const current = world.encounter;
    if (!current) return;
    const option = current.def.options.find((entry) => entry.key === key);
    if (!option) return;
    option.apply(world);
    if (current.kind === 'wolves' && current.wolf) {
      if (key === '1' || key === '3') current.wolf.alive = false;
      if (key === '2') current.wolf.sneaked = true;
    }
    if (current.kind === 'rockfall') world.rockfallDone = true;
    if (current.kind === 'storm') world.stormDone = true;
    world.encounter = null;
    world.phase = 'play';
    world.checkEnd();
  };

  world.checkEnd = () => {
    if (world.player.hp <= 0) world.die('your wounds');
    else if (world.player.food < 0) world.die('hunger on the pass');
    else if (world.questDone && world.player.x === world.camp.x && world.player.y === world.camp.y) world.win();
  };

  world.pickup = () => {
    const item = world.itemAt(world.player.x, world.player.y);
    if (!item) return;
    world.items = world.items.filter((entry) => entry !== item);
    if (item.kind === 'food') {
      world.player.food = Math.min(10, world.player.food + 3);
      world.log('Found a food cache. +3 food.');
    } else {
      world.gear[item.kind] = true;
      world.log(`Picked up: ${item.kind}.`);
    }
  };

  world.step = (dx, dy) => {
    if (world.phase !== 'play') return;
    const nx = world.player.x + dx;
    const ny = world.player.y + dy;
    if (!world.walkable(nx, ny)) {
      const tile = nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS ? world.tileAt(nx, ny) : '#';
      if (tile === '~') world.log('The chasm needs rope. Find rope first.');
      else if (tile === 'X') world.log('Rubble blocks the old pass. The way back changed.');
      return;
    }
    const tile = world.tileAt(nx, ny);
    world.player.x = nx;
    world.player.y = ny;
    world.player.turns += 1;
    if (tile === '≈' && !world.gear.crampons) {
      world.player.hp -= 2;
      world.log('You slip on the ice shelf. -2 HP. Crampons would help.');
    }
    if (world.player.turns % 25 === 0) world.player.food -= 1;
    world.pickup();
    if (world.player.hp <= 0 || world.player.food < 0) {
      world.checkEnd();
      return;
    }
    const wolf = world.nearWolf();
    if (wolf) {
      world.openEncounter('wolves', wolf);
      return;
    }
    if (!world.rockfallDone && nx === world.rockfallAt.x && ny === world.rockfallAt.y) {
      world.openEncounter('rockfall');
      return;
    }
    if (!world.stormDone && nx === world.stormAt.x && ny === world.stormAt.y) {
      world.openEncounter('storm');
      return;
    }
    world.checkEnd();
  };

  world.interact = () => {
    if (world.phase !== 'play') return;
    if (!world.questDone && world.player.x === world.site.x && world.player.y === world.site.y) {
      world.finishQuest();
    }
  };

  world.reset = () => {
    // Copy only the run's data fields, never the methods: the methods close over
    // this world, and copying them would point them at the fresh object instead.
    const fresh = createWorld(seed);
    const data = ['seed', 'quest', 'map', 'camp', 'site', 'player', 'gear', 'items', 'wolves',
      'rockfallAt', 'stormAt', 'rockfallDone', 'stormDone', 'questDone', 'collapsed',
      'collapsedTiles', 'phase', 'encounter', 'outcome', 'logLines'];
    for (const key of data) world[key] = fresh[key];
  };

  return world;
}
