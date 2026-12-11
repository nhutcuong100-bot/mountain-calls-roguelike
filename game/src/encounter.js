// Ordinary encounters: a real tactical choice in a normal fight, not a boss.
// Each option names its price up front; each ends the encounter differently.
export const ENCOUNTERS = {
  wolves: {
    name: 'Wolf pack',
    prompt: 'A wolf pack circles you, teeth out. Choose:',
    options: [
      {
        key: '1',
        label: '1 - Fight them off',
        price: '-2 HP, +2 food',
        apply: (world) => {
          world.player.hp -= 2;
          world.player.food = Math.min(10, world.player.food + 2);
          world.log('You drive the pack off with your knife. -2 HP, +2 food.');
        },
      },
      {
        key: '2',
        label: '2 - Sneak past',
        price: '-1 food, wolves stay',
        apply: (world) => {
          world.player.food -= 1;
          world.log('You slip past low and slow. -1 food. The pack stays.');
        },
      },
      {
        key: '3',
        label: '3 - Throw food to them',
        price: '-2 food, pack leaves',
        apply: (world) => {
          world.player.food -= 2;
          world.log('You toss food aside; the pack feeds and leaves. -2 food.');
        },
      },
    ],
  },
  rockfall: {
    name: 'Rockfall',
    prompt: 'The slope above you lets go: rocks rain down. Choose:',
    options: [
      {
        key: '1',
        label: '1 - Climb over the fall',
        price: '-1 HP',
        apply: (world) => {
          world.player.hp -= 1;
          world.log('You scramble over the rocks, scraped. -1 HP.');
        },
      },
      {
        key: '2',
        label: '2 - Wait it out',
        price: '-1 food, -3 turns',
        apply: (world) => {
          world.player.food -= 1;
          world.player.turns += 3;
          world.log('You shelter until the slope settles. -1 food.');
        },
      },
      {
        key: '3',
        label: '3 - Detour around',
        price: 'no cost, longer way',
        apply: (world) => {
          world.log('You pick your way around the fall. No cost, longer way.');
        },
      },
    ],
  },
  storm: {
    name: 'Mountain storm',
    prompt: 'A white storm rolls over the ridge. Choose:',
    options: [
      {
        key: '1',
        label: '1 - Push through it',
        price: '-2 HP',
        apply: (world) => {
          world.player.hp -= 2;
          world.log('You push through the whiteout, frozen. -2 HP.');
        },
      },
      {
        key: '2',
        label: '2 - Shelter and rest',
        price: '-2 food, +1 HP',
        apply: (world) => {
          world.player.food -= 2;
          world.player.hp = Math.min(10, world.player.hp + 1);
          world.log('You shelter, eat, and rest. -2 food, +1 HP.');
        },
      },
      {
        key: '3',
        label: '3 - Drop low and go around',
        price: '-1 food',
        apply: (world) => {
          world.player.food -= 1;
          world.log('You drop below the storm line. -1 food.');
        },
      },
    ],
  },
};
