// Screenshot scenes: each one plays the real rules forward from a fresh world,
// steered by a shortest-path pilot, so the frame is what a real run looks like
// and the same seed always gives the same frame.
import { COLS, ROWS } from './config.js';

function key(x, y) {
  return `${x},${y}`;
}

function neighbours(world, x, y) {
  const found = [];
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const nx = x + dx;
    const ny = y + dy;
    // The pilot routes around the ice shelf until it owns crampons.
    if (!world.gear.crampons && world.tileAt(nx, ny) === '≈') continue;
    if (world.walkable(nx, ny)) found.push([nx, ny]);
  }
  return found;
}

/** Shortest walkable path from the player to (tx, ty); empty when none exists. */
export function findPath(world, tx, ty) {
  const start = key(world.player.x, world.player.y);
  const prev = new Map([[start, null]]);
  const queue = [[world.player.x, world.player.y]];
  while (queue.length > 0) {
    const [x, y] = queue.shift();
    if (x === tx && y === ty) break;
    for (const [nx, ny] of neighbours(world, x, y)) {
      const k = key(nx, ny);
      if (!prev.has(k)) {
        prev.set(k, [x, y]);
        queue.push([nx, ny]);
      }
    }
  }
  const target = key(tx, ty);
  if (!prev.has(target)) return [];
  const path = [];
  let current = [tx, ty];
  while (current) {
    path.unshift(current);
    current = prev.get(key(current[0], current[1]));
  }
  return path.slice(1);
}

function walkPath(world, path, autoResolve = true) {
  for (const [tx, ty] of path) {
    if (world.phase === 'over') return false;
    if (world.phase === 'encounter') {
      if (!autoResolve) return false;
      // Cheapest safe answer: sneak past wolves, detour the rockfall, drop low in the storm.
      const kind = world.encounter.kind;
      world.resolveEncounter(kind === 'wolves' ? '2' : '3');
      if (world.phase !== 'play') return false;
    }
    const dx = Math.sign(tx - world.player.x);
    const dy = Math.sign(ty - world.player.y);
    world.step(dx, dy);
  }
  if (world.phase === 'encounter' && autoResolve) {
    const kind = world.encounter.kind;
    world.resolveEncounter(kind === 'wolves' ? '2' : '3');
  }
  return world.phase === 'play';
}

function walkTo(world, tx, ty, autoResolve = true) {
  const path = findPath(world, tx, ty);
  return walkPath(world, path, autoResolve);
}

function collectGear(world) {
  // Gear first (rope, lantern, crampons), then every food cache on the way.
  for (const item of [...world.items]) {
    if (!walkTo(world, item.x, item.y)) return false;
  }
  return true;
}

function goQuest(world) {
  if (!collectGear(world)) return false;
  if (!walkTo(world, world.site.x, world.site.y)) return false;
  world.interact();
  return world.questDone;
}

/**
 * Set `world` to the named scene and return the phase to draw.
 * start: a few steps into the pass. encounter: a wolf pack with its choice open.
 * return: quest done, the old pass collapsed, halfway home through the dark.
 * end: the run's outcome screen after a full win.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'encounter') {
    // Walk straight to the first wolf pack and stop with its choice menu open.
    const wolf = world.wolves[0];
    walkTo(world, wolf.x - 1, wolf.y, false);
    if (world.phase === 'play') world.step(1, 0);
    return world.phase;
  }
  if (name === 'return') {
    if (!goQuest(world)) return world.phase;
    walkTo(world, world.map.rooms[7].cx, world.map.rooms[7].cy);
    return world.phase;
  }
  if (name === 'end') {
    if (!goQuest(world)) return world.phase;
    walkTo(world, world.camp.x, world.camp.y);
    return world.phase;
  }
  for (let i = 0; i < 6; i += 1) world.step(1, 0);
  for (let i = 0; i < 2; i += 1) world.step(0, 1);
  return world.phase;
}
