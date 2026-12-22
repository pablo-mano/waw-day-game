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
  nowyswiat: { // the deepest of them: the way down turns round on a landing half way
    o: [122.8, 76], a: .2969, main: 'N',
    rooms: [
      ['hall', -33, -11.2, -17, 13, MEZZ, 3.1, 'm2'], ['north', -47, -11.2, -33, -6.2, MEZZ, 3.1, 'm2'], ['lift', -37, 4.6, -33, 13, MEZZ, 3.1, 'm2'], ['toSouth', -29.6, 13, -24.4, 25.6, MEZZ, 3.1, 'm2'], ['south', -35.8, 25.6, -18.6, 31, MEZZ, 3.1, 'm2'],
      ['landing', -62, -2.8, -52, 11.6, -14.6, 3.1, 'm2'],
    ],
    flights: [
      { id: 'N', u: -59.2, v: -8.7, dir: '+u', run: 12.2, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Świętokrzyska'] },
      { id: 'SW', u: -33.1, v: 14.8, dir: '+v', run: 10.8, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Kubusia Puchatka'] },
      { id: 'SE', u: -21.3, v: 14.8, dir: '+v', run: 10.8, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Kubusia Puchatka'] },
      { id: 'm2a', u: -37, v: 8.8, dir: '-u', run: 15, from: MEZZ, to: -14.6, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2b', u: -52, v: 0, dir: '+u', run: 15, from: -14.6, to: -23, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -32.9, 4.7, 12.9]], machines: [[-19.5, 12.75, Math.PI], [-21.3, 12.75, Math.PI], [-23, 12.75, Math.PI]],
    platforms: [{ line: 'M2', axis: 'u', c: 0, from: -61.6, to: 61.6, half: 5, y: -23, h: 4.9, look: 'm2', col: '#6f3192', name: '#ffffff' }],
  },
  onz: { // a ring of passages under the roundabout, with the platform below its middle
    o: [-1152.3, 492.7], a: .3171, main: 'EN',
    rooms: [
      ['west', -38, -44, -29, 47, MEZZ, 3.1, 'm2'], ['east', 53, -44, 62, 47, MEZZ, 3.1, 'm2'], ['north', -29, -44, 53, -37.5, MEZZ, 3.1, 'm2'], ['south', -29, 40.5, 53, 47, MEZZ, 3.1, 'm2'],
      ['toNW', -18.4, -52, -13.6, -44, MEZZ, 3.1, 'm2'], ['toN1', 26.7, -47, 32.1, -44, MEZZ, 3.1, 'm2'], ['toN2', 47.6, -47, 52, -44, MEZZ, 3.1, 'm2'], ['toS1', -12.7, 47, -7.7, 56, MEZZ, 3.1, 'm2'], ['toS2', 9.8, 47, 15.4, 56, MEZZ, 3.1, 'm2'], ['toS3', 47.6, 47, 52.4, 56, MEZZ, 3.1, 'm2'],
      ['westGate', -29, -9, -14, 9, MEZZ, 3.1, 'm2'], ['eastGate', 38, -9, 53, 9, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'NW', u: -16, v: -66, dir: '+v', run: 14, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Jana Pawła II'] },
      { id: 'N1', u: 29.4, v: -60, dir: '+v', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Tramwaj'] },
      { id: 'N2', u: 49.8, v: -60, dir: '+v', run: 13, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Jana Pawła II'] },
      { id: 'EN', u: 75, v: -25.3, dir: '-u', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Świętokrzyska'] },
      { id: 'ES', u: 75, v: 24.8, dir: '-u', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Świętokrzyska'] },
      { id: 'S3', u: 50, v: 69, dir: '-v', run: 13, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Jana Pawła II'] },
      { id: 'S2', u: 12.6, v: 69, dir: '-v', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Tramwaj'] },
      { id: 'S1', u: -10.2, v: 69, dir: '-v', run: 13, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Jana Pawła II'] },
      { id: 'WS', u: -51, v: 32, dir: '+u', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Prosta'] },
      { id: 'W', u: -51, v: -9, dir: '+u', run: 13, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Tramwaj'] },
      { id: 'WN', u: -51, v: -26.2, dir: '+u', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Prosta'] },
      { id: 'm2w', u: -14, v: 0, dir: '+u', run: 13, from: MEZZ, to: -13, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 38, v: 0, dir: '-u', run: 13, from: MEZZ, to: -13, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -23, -8.9, 8.9], ['u', 47, -8.9, 8.9]], machines: [[-27.6, 8.75, Math.PI], [-25.8, 8.75, Math.PI], [51.6, 8.75, Math.PI], [49.8, 8.75, Math.PI], [-27.6, -8.75, 0], [51.6, -8.75, 0]],
    platforms: [{ line: 'M2', axis: 'u', c: .1, from: -59.6, to: 60.4, half: 5.4, y: -13, h: 4.9, look: 'm2', col: '#d3d6d5', name: '#17181a' }],
  },
};
