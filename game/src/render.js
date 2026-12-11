// What the judge sees: the map, the panel, the choice, the outcome — all on screen.
import { COLS, ROWS, TILE, FONT, MAP_X, MAP_Y, HUD_X, LOG_Y, COLORS, REGIONS } from './config.js';
import { gearList } from './gear.js';

function tileGlyph(world, x, y) {
  const tile = world.tileAt(x, y);
  if (world.site.x === x && world.site.y === y) return { ch: '*', color: COLORS.quest };
  const item = world.itemAt(x, y);
  if (item) {
    if (item.kind === 'food') return { ch: 'o', color: COLORS.food };
    return { ch: '!', color: COLORS.gear };
  }
  const wolf = world.wolfAt(x, y);
  if (wolf) return { ch: 'w', color: COLORS.wolf };
  if (tile === '≈') return { ch: '≈', color: COLORS.ice };
  if (tile === '~') return { ch: '~', color: COLORS.chasm };
  if (tile === 'X') return { ch: 'X', color: COLORS.rubble };
  if (tile === '+') return { ch: '+', color: COLORS.door };
  if (tile === '#') return { ch: '#', color: COLORS.wall };
  if (tile === '.') {
    if (!world.gear.lantern && world.map.dark.some((cell) => cell.x === x && cell.y === y)) {
      return { ch: ' ', color: COLORS.dark };
    }
    return { ch: '.', color: COLORS.floor };
  }
  return { ch: tile, color: COLORS.floor };
}

function drawMap(ctx, world) {
  ctx.font = FONT;
  ctx.textBaseline = 'top';
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const cell = tileGlyph(world, x, y);
      ctx.fillStyle = cell.color;
      ctx.fillText(cell.ch, MAP_X + x * TILE, MAP_Y + y * TILE);
    }
  }
  ctx.fillStyle = COLORS.player;
  ctx.font = `bold ${FONT}`;
  ctx.fillText('@', MAP_X + world.player.x * TILE, MAP_Y + world.player.y * TILE);
  ctx.font = FONT;
}

function drawPanel(ctx, world) {
  const x = HUD_X;
  let y = 24;
  const line = (text, color = COLORS.panel, bold = false) => {
    ctx.fillStyle = color;
    ctx.font = bold ? `bold ${FONT}` : FONT;
    ctx.fillText(text, x, y);
    ctx.font = FONT;
    y += 22;
  };
  // The panel is 250px wide: about 26 monospace chars a line. Wrap long lines.
  const wrap = (text, color = COLORS.panel, bold = false) => {
    const words = text.split(' ');
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > 26 && current !== '') {
        line(current, color, bold);
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current !== '') line(current, color, bold);
  };
  line('WHEN THE MOUNTAIN CALLS', COLORS.gold, true);
  line(`Seed ${world.seed}`);
  wrap(`Region ${world.region() + 1}/9: ${REGIONS[world.region()]}`);
  wrap(`Quest: ${world.quest.name}`, COLORS.quest, true);
  wrap(`Clue: ${world.quest.clue}`, COLORS.dim);
  wrap(`Gear: ${gearList(world.gear).join(', ') || 'none'}`);
  line(`HP ${world.player.hp}/10   Food ${world.player.food}/10`);
  line(`Turns ${world.player.turns}`);
  wrap(world.questDone ? 'Quest done — return to Base Camp!' : 'Reach the Summit Shrine (*)', world.questDone ? COLORS.good : COLORS.panel);
  if (!world.gear.rope) wrap('Need rope to cross the chasm.', COLORS.dim);
  if (!world.gear.lantern) wrap('Dark Hollow needs a lantern.', COLORS.dim);
  if (!world.gear.crampons) wrap('Ice shelf needs crampons.', COLORS.dim);
  y += 8;
  wrap('Move: arrows/WASD. E: interact.', COLORS.dim);
}

function drawLog(ctx, world) {
  let y = LOG_Y;
  ctx.fillStyle = COLORS.gold;
  ctx.font = `bold ${FONT}`;
  ctx.fillText('LOG', MAP_X, y);
  ctx.font = FONT;
  y += 24;
  for (const entry of world.logLines) {
    ctx.fillStyle = COLORS.panel;
    ctx.fillText(entry.slice(0, 110), MAP_X, y);
    y += 22;
  }
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('ASCII art original — When the Mountain Calls. No external art. Credits: design, code and art by the entry author.', MAP_X, 692);
}

function drawEncounter(ctx, world) {
  const menu = world.encounter;
  const boxX = 260;
  const boxY = 190;
  const boxW = 760;
  const boxH = 240;
  ctx.fillStyle = 'rgba(13, 17, 23, 0.94)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = COLORS.gold;
  ctx.strokeRect(boxX, boxY, boxW, boxH);
  ctx.fillStyle = COLORS.gold;
  ctx.font = `bold ${FONT}`;
  ctx.fillText(menu.def.name.toUpperCase(), boxX + 24, boxY + 20);
  ctx.font = FONT;
  ctx.fillStyle = COLORS.panel;
  ctx.fillText(menu.def.prompt, boxX + 24, boxY + 52);
  let y = boxY + 92;
  for (const option of menu.def.options) {
    ctx.fillStyle = COLORS.panel;
    ctx.fillText(`${option.label}   (${option.price})`, boxX + 24, y);
    y += 32;
  }
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Press 1, 2 or 3. Every choice costs something — and changes the ending.', boxX + 24, y + 8);
}

function drawOutcome(ctx, world) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = world.outcome.won ? COLORS.good : COLORS.bad;
  ctx.font = "bold 44px 'DejaVu Sans Mono', monospace";
  ctx.fillText(world.outcome.won ? 'QUEST COMPLETE' : 'THE MOUNTAIN KEEPS YOU', 640, 220);
  ctx.fillStyle = COLORS.panel;
  ctx.font = `bold ${FONT}`;
  ctx.fillText(world.outcome.why, 640, 300);
  ctx.font = FONT;
  ctx.fillText(`Seed ${world.seed} — ${world.quest.name} — ${world.player.turns} turns — HP ${world.player.hp}/10 — Food ${world.player.food}/10`, 640, 340);
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Press R to try another seed. ASCII art original — When the Mountain Calls.', 640, 400);
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, 1280, 720);
  if (world.phase === 'over') {
    drawOutcome(ctx, world);
    return;
  }
  drawMap(ctx, world);
  drawPanel(ctx, world);
  drawLog(ctx, world);
  if (world.phase === 'encounter') drawEncounter(ctx, world);
}
