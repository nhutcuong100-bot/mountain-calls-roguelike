// Keyboard turns: arrows, WASD and vi keys move; E interacts; 1/2/3 answer; R restarts.
const MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
};

export function attachInput(world, onChange) {
  window.addEventListener('keydown', (event) => {
    if (world.phase === 'over') {
      if (event.key === 'r' || event.key === 'R') {
        world.reset();
        onChange();
      }
      return;
    }
    if (world.phase === 'encounter') {
      if (event.key === '1' || event.key === '2' || event.key === '3') {
        world.resolveEncounter(event.key);
        onChange();
      }
      return;
    }
    const move = MOVES[event.key];
    if (move) {
      event.preventDefault();
      world.step(move[0], move[1]);
      onChange();
      return;
    }
    if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
      world.interact();
      onChange();
    }
  });
}
