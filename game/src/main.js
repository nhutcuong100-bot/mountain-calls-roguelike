// Boot the game: a fresh seeded world, a canvas, and the screenshot presets.
import { createWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { DEFAULT_SEED } from './config.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? DEFAULT_SEED) || DEFAULT_SEED;
const shot = params.get('shot');
const world = createWorld(seed);
const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

function draw() {
  render(ctx, world);
}

if (shot) {
  stageShot(shot, world);
  draw();
  document.title = `When the Mountain Calls — ${shot}`;
} else {
  attachInput(world, draw);
  draw();
}
