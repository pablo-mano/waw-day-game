// The underground stations, as plans in metres. Entrances, corridors and platforms stand close to where OpenStreetMap has them, straightened to right angles.
// Each plan has its own frame: u runs along the first street, v to the right of it (u towards Kabaty on M1, towards Bródno on M2), o is its zero in the city, a its turn.
// rooms: [name, u0, v0, u1, v1, floor, height, look]. Rooms at one level that touch are open to each other.
// flights go down from (u, v), the middle of their upper end, in the direction dir. lanes: e escalator, s stairs, from left to right as one goes down.
//   from: height of the upper end, or 'street'; say: signs over the upper and the lower end
// machines sell tickets: u, v and the way they face
// platforms run along an axis; c is where their middle line is on the other one. side: the only side with a track, w: how far the hall reaches over there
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
  daszynskiego: { // two halls, one at either end of the platform
    o: [-2186.2, 824.5], a: 0.2662, main: 'EN',
    rooms: [
      ['west', -69, -21.5, -60, 31.5, MEZZ, 3.1, 'm2'], ['westGate', -60, -8, -47, 8, MEZZ, 3.1, 'm2'], ['east', 51, -32, 60, 41, MEZZ, 3.1, 'm2'],
      ['eastGate', 38, -5.5, 51, 8, MEZZ, 3.1, 'm2'], ['toEN', 38, -32, 51, -26.4, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'WN', u: -86, v: -18.1, dir: '+u', run: 17, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Prosta'] },
      { id: 'WS', u: -86, v: 28.7, dir: '+u', run: 17, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Prosta'] },
      { id: 'NW', u: -44, v: -18.6, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Towarowa'] },
      { id: 'SW', u: -44, v: 27.7, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Towarowa'] },
      { id: 'EN', u: 22, v: -29.2, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Towarowa'] },
      { id: 'ET', u: 35, v: -8.3, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Tramwaj'] },
      { id: 'ES', u: 35, v: 37.6, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Towarowa'] },
      { id: 'm2w', u: -47, v: 0, dir: '+u', run: 13, from: MEZZ, to: -13, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 38, v: 0, dir: '-u', run: 13, from: MEZZ, to: -13, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -55, -7.9, 7.9], ['u', 46, -5.4, 7.9]], machines: [[-58.6, 7.75, Math.PI], [-56.8, 7.75, Math.PI], [49.6, 7.75, Math.PI], [47.8, 7.75, Math.PI]],
    platforms: [
      { line: 'M2', axis: 'u', c: 0, from: -59.7, to: 59.7, half: 5.5, y: -13, h: 4.9, look: 'm2', col: '#c4202b', name: '#ffffff' },
    ],
  },
  kopernik: { // by the river, with the long corridor to the western stairs
    o: [1145.5, -268.4], a: 0.553, main: 'E',
    rooms: [
      ['west', -68, -21.2, -61, 7, -7.8, 3.1, 'm2'], ['toW', -102, -18, -68, -12.5, -7.8, 3.1, 'm2'], ['westGate', -61, -7, -55, 7, -7.8, 3.1, 'm2'],
      ['east', 40, -11.4, 50, 4, -7.8, 3.1, 'm2'],
    ],
    flights: [
      { id: 'W1', u: -45, v: -18.6, dir: '-u', run: 16, from: 'street', to: -7.8, lanes: 'ese', roof: 'wings', say: ['', 'Wybrzeże Kościuszkowskie'] },
      { id: 'W2', u: -99.4, v: -35, dir: '+v', run: 17, from: 'street', to: -7.8, lanes: 's', roof: 'wings', say: ['', 'Dobra'] },
      { id: 'E', u: 28, v: -8.6, dir: '+u', run: 12, from: 'street', to: -7.8, lanes: 'ese', roof: 'wings', say: ['', 'Bulwary'] },
      { id: 'm2w', u: -55, v: 0, dir: '+u', run: 17, from: -7.8, to: -17, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 40, v: 0, dir: '-u', run: 17, from: -7.8, to: -17, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -59.4, -6.9, 6.9], ['v', -4.4, 40.1, 49.9]], machines: [[-66.6, 6.75, Math.PI], [-64.8, 6.75, Math.PI], [42, -11.15, 0], [43.8, -11.15, 0]],
    platforms: [
      { line: 'M2', axis: 'u', c: 0, from: -59.9, to: 60, half: 5.5, y: -17, h: 4.9, look: 'm2', col: '#3fa9d8', name: '#ffffff' },
    ],
  },
  wilenski: { // passages under two crossings and the tram stops between them
    o: [1417.8, -1810.8], a: 2.1558, main: 'W2',
    rooms: [
      ['spine', 92, -27, 100, 36, MEZZ, 3.1, 'm2'], ['toPlat', 64, -4.8, 92, 5.5, MEZZ, 3.1, 'm2'], ['toN', 95, 36, 104, 46, MEZZ, 3.1, 'm2'], ['along', 100, -9, 130, -3, MEZZ, 3.1, 'm2'],
      ['alongN', 100, 30.5, 130, 36, MEZZ, 3.1, 'm2'], ['tram', 130, -29.4, 137, 36, MEZZ, 3.1, 'm2'], ['toT2', 137, -29.4, 142, -22.8, MEZZ, 3.1, 'm2'],
      ['toS', 101.6, -31, 106.4, -9, MEZZ, 3.1, 'm2'], ['east', -19, -29.3, -11, 20, MEZZ, 3.1, 'm2'], ['eastGate', -31, -6, -19, 6, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'W1', u: 76, v: -7.4, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Dworzec Wileński'] },
      { id: 'W2', u: 76, v: -23.4, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Targowa'] },
      { id: 'W3', u: 76, v: 33.4, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Targowa'] },
      { id: 'N', u: 101.5, v: 62, dir: '-v', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'al. Solidarności'] },
      { id: 'T1', u: 152, v: 12, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'al. Solidarności'] },
      { id: 'T2', u: 157, v: -25.7, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'al. Solidarności'] },
      { id: 'T3', u: 132.4, v: -43.4, dir: '+v', run: 14, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Tramwaj'] },
      { id: 'S', u: 104, v: -46, dir: '+v', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Targowa'] },
      { id: 'E1', u: 5, v: -8.9, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Targowa'] },
      { id: 'E2', u: -35, v: 17.4, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Targowa'] },
      { id: 'E3', u: -35, v: -26.6, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Targowa'] },
      { id: 'm2w', u: 64, v: 0, dir: '-u', run: 14, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: -31, v: 0, dir: '-u', run: 14, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', 73, -4.7, 5.4], ['u', -24.6, -5.9, 5.9]], machines: [[90, 5.25, Math.PI], [88.2, 5.25, Math.PI], [-20.6, -5.75, 0], [-22.4, -5.75, 0]],
    platforms: [
      { line: 'M2', axis: 'u', c: 0, from: -60, to: 60, half: 5.5, y: -14, h: 4.9, look: 'm2', col: '#1f4590', name: '#ffffff' },
    ],
  },
  plocka: { // two halls over the platform, copper
    o: [-3314.2, 561.3], a: -1.3688, main: 'B',
    rooms: [
      ['w', 66, -16.5, 73, 11.5, MEZZ, 3.1, 'm2'], ['gw', 52, -5.9, 66, 5, MEZZ, 3.1, 'm2'], ['e', -90, -15, -82.5, 20, MEZZ, 3.1, 'm2'], ['ge', -82.5, -4.8, -64, 4.8, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'A', u: 88, v: 8.8, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Płocka'] },
      { id: 'B', u: 51, v: 8.8, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Płocka'] },
      { id: 'C', u: 88, v: -13.8, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Szpital Wolski'] },
      { id: 'D', u: 51, v: -13.8, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Szpital Wolski'] },
      { id: 'E1', u: -86.2, v: -29, dir: '+v', run: 14, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Wolska'] },
      { id: 'E2', u: -67.5, v: 16.6, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Wolska'] },
      { id: 'E3', u: -86.4, v: 34, dir: '-v', run: 14, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Wolska'] },
      { id: 'm2w', u: 52, v: 0, dir: '-u', run: 15, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: -64, v: 0, dir: '+u', run: 15, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', 59, -5.8, 4.9], ['u', -73, -4.7, 4.7]], machines: [[68, -16.25, 0], [70, -16.25, 0]],
    platforms: [
      { line: 'M2', axis: 'u', c: 0, from: -60, to: 60, half: 5.5, y: -14, h: 4.9, look: 'm2', col: '#a8622f', name: '#ffffff' },
    ],
  },
  mlynow: { // blue as the water of the pools nearby
    o: [-3743.4, -18.2], a: -0.1529, main: 'W3',
    rooms: [
      ['w', -71, -17.5, -63, 20.5, MEZZ, 3.1, 'm2'], ['gw', -63, -4.8, -50, 4.8, MEZZ, 3.1, 'm2'], ['e', 84, -20, 91, 16.7, MEZZ, 3.1, 'm2'], ['ge', 64, -4.8, 84, 4.8, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'W1', u: -86, v: -14.6, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Płocka'] },
      { id: 'W2', u: -86, v: 17.5, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Płocka'] },
      { id: 'W3', u: -47.5, v: 13.6, dir: '-u', run: 15.5, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'E1', u: 106, v: -17.4, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'E2', u: 69, v: -17.4, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'E3', u: 69, v: 14, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Młynarska'] },
      { id: 'E4', u: 106, v: 14.2, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Młynarska'] },
      { id: 'm2w', u: -50, v: 0, dir: '+u', run: 15, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 64, v: 0, dir: '-u', run: 15, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -56.8, -4.7, 4.7], ['u', 74, -4.7, 4.7]], machines: [[-65, 20.25, Math.PI], [-67, 20.25, Math.PI], [86, -19.75, 0]],
    platforms: [
      { line: 'M2', axis: 'u', c: 0, from: -60, to: 60, half: 5.5, y: -14, h: 4.9, look: 'm2', col: '#2a6fc0', name: '#ffffff' },
    ],
  },
  janusza: { // the green one, with a long passage to the west
    o: [-4816.1, -187.3], a: -0.1558, main: 'E3',
    rooms: [
      ['w', -98.5, -10.2, -90.5, 28, MEZZ, 3.1, 'm2'], ['gw', -90.5, -4.8, -61, 4.9, MEZZ, 3.1, 'm2'], ['wn', -90.5, 20, -83, 28, MEZZ, 3.1, 'm2'],
      ['far', -128.2, 17, -98.5, 23, MEZZ, 3.1, 'm2'], ['farS', -128.2, 23, -123.8, 25, MEZZ, 3.1, 'm2'], ['e', 62, -13, 69.5, 31, MEZZ, 3.1, 'm2'],
      ['ge', 48, -4.9, 62, 4.9, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'W1', u: -75.5, v: -7.6, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'W2', u: -86.7, v: 43, dir: '-v', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Księcia Janusza'] },
      { id: 'W3', u: -126, v: 40, dir: '-v', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Księcia Janusza'] },
      { id: 'E1', u: 47, v: -9.3, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'E2', u: 84.5, v: -10, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'E3', u: 47, v: 28, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'E4', u: 84.5, v: 28.1, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Górczewska'] },
      { id: 'm2w', u: -61, v: 0.1, dir: '+u', run: 15, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 48, v: 0.1, dir: '-u', run: 15, from: MEZZ, to: -14, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -76, -4.7, 4.8], ['u', 55.5, -4.8, 4.8]], machines: [[-88.5, 20.25, 0], [-86.5, 20.25, 0], [63.5, 30.75, Math.PI]],
    platforms: [
      { line: 'M2', axis: 'u', c: 0.2, from: -58.3, to: 61.6, half: 5.4, y: -14, h: 4.9, look: 'm2', col: '#4f9a2e', name: '#ffffff' },
    ],
  },
  stadion: { // two platforms with two tracks each, for the third line one day
    o: [1909, -1038.7], a: 1.5894, main: 'W',
    rooms: [
      ['w', -67, -21, -59, 22, MEZZ, 3.1, 'm2'], ['w1', -59, -15, -48, -6, MEZZ, 3.1, 'm2'], ['w2', -59, 6.5, -48, 16, MEZZ, 3.1, 'm2'], ['e', 59, -21, 67, 20, MEZZ, 3.1, 'm2'],
      ['e1', 48, -15, 59, -6, MEZZ, 3.1, 'm2'], ['e2', 48, 6.5, 59, 16, MEZZ, 3.1, 'm2'], ['mid', -59, -5, 59, 5.5, MEZZ, 3.1, 'm2'], ['c1', 8, -28, 15, -5, MEZZ, 3.1, 'm2'],
      ['c2', 31, 5.5, 38, 40, MEZZ, 3.1, 'm2'],
    ],
    flights: [
      { id: 'W', u: -83, v: -3.8, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Stadion Narodowy'] },
      { id: 'N1', u: -8, v: -25.4, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Sokola'] },
      { id: 'N2', u: 31, v: -25.4, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'wings', say: ['', 'Sokola'] },
      { id: 'E', u: 83, v: -16.7, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Sokola'] },
      { id: 'S1', u: 15, v: 36.5, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Warszawa Stadion'] },
      { id: 'S2', u: 54, v: 37.4, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'wings', say: ['', 'Warszawa Stadion'] },
      { id: 'm1w', u: -48, v: -10.7, dir: '+u', run: 13, from: MEZZ, to: -12, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2w', u: -48, v: 11.2, dir: '+u', run: 13, from: MEZZ, to: -12, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm1e', u: 48, v: -10.7, dir: '-u', run: 13, from: MEZZ, to: -12, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
      { id: 'm2e', u: 48, v: 11.2, dir: '-u', run: 13, from: MEZZ, to: -12, lanes: 'ese', look: 'm2', say: ['M2', 'exit'] },
    ],
    gates: [['u', -54, -14.9, -6.1], ['u', -54, 6.6, 15.9], ['u', 54, -14.9, -6.1], ['u', 54, 6.6, 15.9]], machines: [[-65, -20.75, 0], [-63, -20.75, 0], [61, 19.75, Math.PI], [63, 19.75, Math.PI]],
    platforms: [
      { line: 'M2', axis: 'u', c: -10.7, from: -60, to: 60, half: 5.5, y: -12, h: 4.9, look: 'm2', col: '#3b9b47', name: '#ffffff' },
      { line: 'M2', axis: 'u', c: 11.2, from: -60, to: 60, half: 5.5, y: -12, h: 4.9, look: 'm2', col: '#3b9b47', name: '#ffffff' },
    ],
  },
  ratusz: { // a passage over the platform joins the two ends
    o: [-962.4, -858.4], a: -1.1291, main: 'E',
    rooms: [
      ['n', -6, -17, 2, 26, MEZZ, 3.1, 'm1'], ['toC', -12, 26, -1, 46, MEZZ, 3.1, 'm1'], ['mid', 2, -12, 66, -5, MEZZ, 3.1, 'm1'], ['gN', 2, -4, 15, 5, MEZZ, 3.1, 'm1'],
      ['s', 66, -14, 74, 16, MEZZ, 3.1, 'm1'], ['gS', 53, -4, 66, 5, MEZZ, 3.1, 'm1'], ['far', 74, -9, 123, -1, MEZZ, 3.1, 'm1'],
    ],
    flights: [
      { id: 'A', u: -2, v: -28, dir: '+v', run: 11, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Plac Bankowy'] },
      { id: 'B', u: -18, v: 13.6, dir: '+u', run: 12, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Plac Bankowy'] },
      { id: 'C', u: -9.6, v: 58, dir: '-v', run: 12, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Ratusz'] },
      { id: 'D', u: 52, v: 13.2, dir: '+u', run: 14, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Tramwaj'] },
      { id: 'E', u: 69.8, v: -27, dir: '+v', run: 13, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'al. Solidarności'] },
      { id: 'H', u: 138, v: -4.9, dir: '-u', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Andersa'] },
      { id: 'm1n', u: 15, v: 0, dir: '+u', run: 12, from: MEZZ, to: -12, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1s', u: 53, v: 0, dir: '-u', run: 12, from: MEZZ, to: -12, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
    ],
    gates: [['u', 8, -3.9, 4.9], ['u', 60, -3.9, 4.9]], machines: [[-4, 25.75, Math.PI], [68, 15.75, Math.PI], [70, 15.75, Math.PI]],
    platforms: [
      { line: 'M1', axis: 'u', c: 0, from: -60, to: 60, half: 5.5, y: -12, h: 4.2, look: 'm1', col: '#1b2a56', name: '#ffffff' },
    ],
  },
  politechnika: { // the platform is bent a little in reality, straight here
    o: [19.9, 2095.9], a: -1.8303, main: 'S3',
    rooms: [
      ['s', -100, -18, -91, 31, -7.6, 3.1, 'm1'], ['gS', -91, -6, -62, 5, -7.6, 3.1, 'm1'], ['n', 100, -52, 109, 32, -7.6, 3.1, 'm1'], ['gN', 62, -6, 100, 5, -7.6, 3.1, 'm1'],
      ['toN1', 109, 25, 123, 32, -7.6, 3.1, 'm1'], ['nj', 86, -60, 100, -41, -7.6, 3.1, 'm1'],
    ],
    flights: [
      { id: 'S1', u: -115, v: 27.6, dir: '+u', run: 15, from: 'street', to: -7.6, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Waryńskiego'] },
      { id: 'S2', u: -115, v: -10.8, dir: '+u', run: 15, from: 'street', to: -7.6, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Trasa Łazienkowska'] },
      { id: 'S3', u: -77, v: 22.6, dir: '-u', run: 14, from: 'street', to: -7.6, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Waryńskiego'] },
      { id: 'S4', u: -77, v: -15.6, dir: '-u', run: 14, from: 'street', to: -7.6, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Trasa Łazienkowska'] },
      { id: 'N1', u: 137, v: 28.5, dir: '-u', run: 14, from: 'street', to: -7.6, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Nowowiejska'] },
      { id: 'N2', u: 109, v: -57, dir: '-u', run: 9, from: 'street', to: -7.6, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Politechnika'] },
      { id: 'N3', u: 73, v: -45, dir: '+u', run: 13, from: 'street', to: -7.6, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Marszałkowska'] },
      { id: 'm1s', u: -62, v: -0.4, dir: '+u', run: 12, from: -7.6, to: -13.6, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1n', u: 62, v: -0.4, dir: '-u', run: 12, from: -7.6, to: -13.6, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
    ],
    gates: [['u', -76, -5.9, 4.9], ['u', 80, -5.9, 4.9]], machines: [[-93, -17.75, 0], [-95, -17.75, 0], [98, -59.75, 0], [90, -41.25, Math.PI]],
    platforms: [
      { line: 'M1', axis: 'u', c: -0.4, from: -59.5, to: 59.5, half: 5.5, y: -13.6, h: 4.2, look: 'm1', col: '#5d4a7c', name: '#ffffff' },
    ],
  },
  gdanski: { // a hall at either end, and the passage to the railway station
    o: [-1418.3, -2287.5], a: -1.2553, main: 'E1',
    rooms: [
      ['w', 49, -8, 60, 6, MEZZ, 3.1, 'm1'], ['gw', 39, -4, 49, 4, MEZZ, 3.1, 'm1'], ['e', -19, -9.8, -5, 12, MEZZ, 3.1, 'm1'], ['ge', -5, -4, 6, 4, MEZZ, 3.1, 'm1'],
      ['link', -5, -9, 49, -4.6, MEZZ, 3.1, 'm1'], ['p1', -60, 12, -14, 19.5, MEZZ, 3.1, 'm1'], ['p2', -67, -12, -60, 19.5, MEZZ, 3.1, 'm1'],
    ],
    flights: [
      { id: 'WN', u: 54.6, v: -24, dir: '+v', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Słomińskiego'] },
      { id: 'WS', u: 55.5, v: 21, dir: '-v', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Andersa'] },
      { id: 'T', u: 14.6, v: -23, dir: '+v', run: 14, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Tramwaj'] },
      { id: 'E1', u: -12.4, v: -24.8, dir: '+v', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Słomińskiego'] },
      { id: 'E2', u: -7.4, v: 26, dir: '-v', run: 14, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Andersa'] },
      { id: 'P', u: -63.5, v: -28, dir: '+v', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Warszawa Gdańska'] },
      { id: 'm1w', u: 39, v: 0, dir: '-u', run: 12, from: MEZZ, to: -12, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1e', u: 6, v: 0, dir: '+u', run: 12, from: MEZZ, to: -12, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
    ],
    gates: [['u', 45.2, -3.9, 3.9], ['u', -0.5, -3.9, 3.9]], machines: [[50.3, 5.75, Math.PI], [-17, -9.55, 0], [-62, 19.25, Math.PI]],
    platforms: [
      { line: 'M1', axis: 'u', c: 0, from: -60, to: 60, half: 5.5, y: -12, h: 4.2, look: 'm1', col: '#1b2a56', name: '#ffffff' },
    ],
  },
  centrum: { // a platform on either side of the tracks
    o: [-327, 723.5], a: -1.1791, main: 'P1',
    rooms: [
      ['s', 66, -26, 78, 30, MEZZ, 3.1, 'm1'], ['sA', 57, 12.9, 66, 18.9, MEZZ, 3.1, 'm1'], ['sB', 57, -18.5, 66, -12.5, MEZZ, 3.1, 'm1'], ['t', 78, -26, 110, -17, MEZZ, 3.1, 'm1'],
      ['tN', 104, -29, 110, -26, MEZZ, 3.1, 'm1'], ['n', -80, -24, -69, 24, MEZZ, 3.1, 'm1'], ['nA', -69, 15.6, -60, 21.4, MEZZ, 3.1, 'm1'], ['nB', -69, -21.8, -60, -16, MEZZ, 3.1, 'm1'],
      ['nn', -96, -24, -80, -10, MEZZ, 3.1, 'm1'], ['q1', -130, -15.5, -96, -10, MEZZ, 3.1, 'm1'], ['q2', -137, -79, -130, -10, MEZZ, 3.1, 'm1'],
      ['a', 28, 13.1, 42, 18.7, -11.5, 3.1, 'm1'], ['b', 28, -18.3, 42, -12.4, -11.5, 3.1, 'm1'], ['c', -49, 13.1, -37, 21.3, -11.5, 3.1, 'm1'], ['d', -49, -21.7, -37, -12.4, -11.5, 3.1, 'm1'],
    ],
    flights: [
      { id: 'P1', u: 94, v: -2, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Rotunda'] },
      { id: 'P2', u: 107, v: -46, dir: '+v', run: 17, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Tramwaj'] },
      { id: 'P3', u: 106, v: -1, dir: '-v', run: 16, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'al. Jerozolimskie'] },
      { id: 'P4', u: 74, v: 46, dir: '-v', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Rotunda'] },
      { id: 'N1', u: -111, v: -19.7, dir: '+u', run: 15, from: 'street', to: MEZZ, lanes: 'ese', roof: 'flat', look: 'm1', say: ['', 'Marszałkowska'] },
      { id: 'N3', u: -114, v: -37.4, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Złota'] },
      { id: 'N4', u: -153, v: -38.6, dir: '+u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Plac Defilad'] },
      { id: 'N5', u: -114, v: -76.5, dir: '-u', run: 16, from: 'street', to: MEZZ, lanes: 's', roof: 'flat', look: 'm1', say: ['', 'Złota'] },
      { id: 'm1a', u: 57, v: 15.9, dir: '-u', run: 15, from: MEZZ, to: -11.5, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1b', u: 57, v: -15.5, dir: '-u', run: 15, from: MEZZ, to: -11.5, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1c', u: -60, v: 18.5, dir: '+u', run: 11, from: MEZZ, to: -11.5, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
      { id: 'm1d', u: -60, v: -18.9, dir: '+u', run: 11, from: MEZZ, to: -11.5, lanes: 'ese', look: 'm1', say: ['M1', 'exit'] },
    ],
    gates: [['u', 61.8, 13, 18.8], ['u', 61.8, -18.4, -12.6], ['u', -64.8, 15.7, 21.3], ['u', -64.8, -21.7, -16.1]], machines: [[70, -25.75, 0], [72, -25.75, 0], [-74, 23.75, Math.PI], [-76, 23.75, Math.PI]],
    platforms: [
      { line: 'M1', axis: 'u', c: 9.1, from: -61.3, to: 66.9, half: 4, y: -11.5, h: 4.2, look: 'm1', col: '#1b2a56', name: '#ffffff', side: -1, w: 8.7 },
      { line: 'M1', axis: 'u', c: -8.3, from: -61.3, to: 66.9, half: 4.1, y: -11.5, h: 4.2, look: 'm1', col: '#1b2a56', name: '#ffffff', side: 1, w: 8.7 },
    ],
  },
};
