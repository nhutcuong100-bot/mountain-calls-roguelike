// Gear: what the pass gives you, and what each piece opens.
export const GEAR = {
  rope: {
    key: 'rope',
    name: 'Rope',
    glyph: '!',
    text: 'Rope: cross the chasm at Chasm Gate.',
  },
  lantern: {
    key: 'lantern',
    name: 'Lantern',
    glyph: '!',
    text: 'Lantern: light the Dark Hollow.',
  },
  crampons: {
    key: 'crampons',
    name: 'Crampons',
    glyph: '!',
    text: 'Crampons: cross the ice shelf unhurt.',
  },
};

export function gearList(has) {
  return Object.keys(GEAR).filter((key) => has[key]).map((key) => GEAR[key].name);
}
