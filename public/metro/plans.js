// The underground stations, as plans in metres. Entrances, corridors, stairs and platforms stand where OpenStreetMap has them.
// Each plan has its own frame: u runs along the first street, v to the right of it, o is its zero in the city, a its turn.
// rooms: [name, u0, v0, u1, v1, floor, height, look]. Rooms at one level that touch are open to each other.
// flights go down from (u, v), the middle of their upper end, in the direction dir. lanes: e escalator, s stairs, from left to right as one goes down.
//   from: height of the upper end, or 'street'; say: signs over the upper and the lower end
// machines sell tickets: u, v and the way they face
// platforms run along an axis; c is where their middle line is on the other one
const MEZZ = -6.2;

export const PLANS = {
  swietokrzyska: {
    o: [-470, 262], a: .3218, main: 'S',
    rooms: [
      ['north', -24, -150.5, -10, -132.7, MEZZ, 3.1, 'm1'], ['northWest', -33.4, -149, -24, -144.8, MEZZ, 3.1, 'm1'],
      ['passage', -29, -144.8, -24.5, -29, MEZZ, 3.1, 'm1'], // the long corridor beside line M1, with pictures on its wall
      ['south', -24.5, -48.4, -6, -22, MEZZ, 3.1, 'm1'], ['northEast', -6, -29.5, 1.85, -25.4, MEZZ, 3.1, 'm2'], ['bend', -3.15, -39.6, 1.85, -29.5, MEZZ, 3.1, 'm2'],
      ['neck', -20, -22, -9, -8, MEZZ, 3.1, 'm2'], ['crossing', -23, -8, 1, 23, MEZZ, 3.1, 'm2'], ['southWest', -32.3, 17.8, -23, 22.8, MEZZ, 3.1, 'm2'],
      ['gate2', 1, -.6, 6, 7, MEZZ, 3.1, 'm2'], ['along', 1, -8, 60, -3.6, MEZZ, 3.1, 'm2'], ['along2', 1, 9.2, 60, 13.5, MEZZ, 3.1, 'm2'], ['toSouth', 6.5, 13.5, 11.5, 40.2, MEZZ, 3.1, 'm2'],
      ['toNorth', 44.5, -22.4, 49.5, -8, MEZZ, 3.1, 'm2'], ['east', 60, -13, 68, 14.6, MEZZ, 3.1, 'm2'], ['eastEnd', 68, 10.3, 70.2, 14.6, MEZZ, 3.1, 'm2'],
      ['link', -20.2, -31.6, -13.8, -23.5, -12, 3.1, 'm1'], ['deep', -20.2, -8.5, -13.8, 5.6, -19.2, 3.1, 'm2'], ['deepEast', -13.8, .8, 5.7, 5.6, -19.2, 3.1, 'm2'],
    ],
    flights: [
      { id: 'NW', u: -48.6, v: -146.9, dir: '+u', run: 15.2, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', say: ['', 'Marszałkowska'] },
      { id: 'N', u: -.65, v: -51.6, dir: '+v', run: 12, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Marszałkowska'] },
      { id: 'NE', u: 47, v: -39.3, dir: '+v', run: 16.9, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Jasna'] },
      { id: 'E1', u: 82.6, v: -10.6, dir: '-u', run: 14.6, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Świętokrzyska'] },
      { id: 'E2', u: 87, v: 12.4, dir: '-u', run: 16.8, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Świętokrzyska'] },
      { id: 'SE', u: 62.9, v: 28.4, dir: '-v', run: 13.8, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Marszałkowska'] },
      { id: 'S', u: 9, v: 51, dir: '-v', run: 10.8, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Plac Centralny'] },
      { id: 'SW', u: -44.4, v: 20.3, dir: '+u', run: 12.1, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Park Świętokrzyski'] },
      { id: 'm1n', u: -17, v: -132.7, dir: '+v', run: 11.1, from: MEZZ, to: -12, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1s', u: -17, v: -48.4, dir: '-v', run: 14.4, from: MEZZ, to: -12, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm12', u: -17, v: -23.5, dir: '+v', run: 15, from: -12, to: -19.2, lanes: 'ese', look: 'm2', say: ['M2', 'M1'] },
      { id: 'm2w', u: 6, v: 3.2, dir: '+u', run: 27, from: MEZZ, to: -19.2, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 68, v: 3.2, dir: '+u', run: 26, from: MEZZ, to: -19.2, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['v', -135.6, -24, -10], ['v', -44.5, -24.5, -6], ['u', 3.2, -.6, 7], ['u', 64.7, 0, 6.4]], // rows of ticket gates: across which axis, where, from, to
    fences: [[64.7, -.12, 68, 0], [64.7, 6.4, 68, 6.52]], machines: [[-20.5, -22.25, Math.PI], [-22.9, -22.25, Math.PI], [-2.2, -7.75, 0], [.2, 22.75, Math.PI], [-1.6, 22.75, Math.PI], [66.5, 14.35, Math.PI]],
    platforms: [
      { line: 'M1', axis: 'v', c: -17, from: -151.6, to: -31.6, half: 5, y: -12, h: 4.2, look: 'm1' },
      { line: 'M2', axis: 'u', c: 3.2, from: 5.7, to: 126.6, half: 6, y: -19.2, h: 4.9, look: 'm2', col: '#f7c600', name: '#17181a' },
    ],
  },
};
