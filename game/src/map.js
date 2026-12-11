// The seeded mountain pass: nine connected regions, carved once per seed.
import { COLS, ROWS } from './config.js';

const REGION_W = 22;
const REGION_H = 8;

function regionOf(x, y) {
  const rx = Math.min(2, Math.floor(x / REGION_W));
  const ry = Math.min(2, Math.floor(y / REGION_H));
  return ry * 3 + rx;
}

function regionCenter(index) {
  const rx = index % 3;
  const ry = Math.floor(index / 3);
  return { x: rx * REGION_W + 11, y: ry * REGION_H + 4 };
}

export function buildMap(rng) {
  const tiles = [];
  for (let y = 0; y < ROWS; y += 1) {
    tiles.push(new Array(COLS).fill('#'));
  }
  const carve = (x, y, ch) => {
    if (x >= 0 && x < COLS && y >= 0 && y < ROWS) tiles[y][x] = ch;
  };
  const room = (x0, y0, w, h) => {
    for (let y = y0; y < y0 + h; y += 1) {
      for (let x = x0; x < x0 + w; x += 1) carve(x, y, '.');
    }
  };
  const corridorH = (x0, x1, y) => {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 1) carve(x, y, '.');
  };
  const corridorV = (y0, y1, x) => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y += 1) carve(x, y, '.');
  };

  // One room per region, jittered by the seed.
  const rooms = [];
  for (let r = 0; r < 9; r += 1) {
    const rx = r % 3;
    const ry = Math.floor(r / 3);
    const w = rng.int(13, 16);
    const h = rng.int(5, 6);
    const x0 = rx * REGION_W + rng.int(2, REGION_W - w - 2);
    const y0 = ry * REGION_H + rng.int(1, REGION_H - h - 1);
    room(x0, y0, w, h);
    rooms.push({ x0, y0, w, h, cx: x0 + Math.floor(w / 2), cy: y0 + Math.floor(h / 2) });
  }
  // Connect the regions: a chain that crosses the whole pass, plus a side link.
  const links = [[0, 1], [1, 2], [2, 5], [5, 8], [0, 3], [3, 4], [4, 5], [3, 6], [6, 7], [7, 8], [4, 7]];
  for (const [a, b] of links) {
    const ra = rooms[a];
    const rb = rooms[b];
    if (ra.cy === rb.cy) corridorH(ra.cx, rb.cx, ra.cy);
    else if (ra.cx === rb.cx) corridorV(ra.cy, rb.cy, ra.cx);
    else {
      corridorH(ra.cx, rb.cx, ra.cy);
      corridorV(ra.cy, rb.cy, rb.cx);
    }
  }
  // Doors where corridors meet room edges read as passes.
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (tiles[y][x] === '.' && ((x % REGION_W === 0 && x > 0) || (y % REGION_H === 0 && y > 0))) {
        if (rng.next() < 0.3) tiles[y][x] = '+';
      }
    }
  }

  // The chasm: a band across the Chasm Gate corridor (region 5), crossed only with rope.
  const chasm = [];
  const gate = rooms[5];
  for (let x = gate.x0 + 2; x < gate.x0 + gate.w - 2; x += 1) {
    carve(x, gate.cy, '~');
    chasm.push({ x, y: gate.cy });
  }
  // The ice shelf: a slick slope in region 3.
  const ice = [];
  const shelf = rooms[3];
  for (let x = shelf.x0 + 3; x < shelf.x0 + 8; x += 1) {
    carve(x, shelf.cy + 1, '≈');
    ice.push({ x, y: shelf.cy + 1 });
  }
  // The dark hollow: region 7 stays unlit without a lantern.
  const dark = [];
  const hollow = rooms[7];
  for (let y = hollow.y0; y < hollow.y0 + hollow.h; y += 1) {
    for (let x = hollow.x0; x < hollow.x0 + hollow.w; x += 1) dark.push({ x, y });
  }

  return { tiles, rooms, chasm, ice, dark, regionOf, regionCenter };
}
