// Hand-made landmarks. They replace the plain blocks from the map data, which stay in place, unseen, for collisions and the minimap.
import { centralna, palace, tarasy, varso, lim, zlota } from './centre.js';
import { polin, getto, polinBlocks } from './polin.js';
import { krasinski, PILLARS } from './krasinski.js';
import { lixa } from './wola.js';
import { ujazdow, ujazdowBlocks } from './ujazdow.js';
import { unit, mennica } from './rondo.js';
import { anna, belfry, katedra, krzyz, staszic, kopernik } from './route.js';
import { teatr, grob, prezydencki, bristol, brama, ostrogski, mirowska, squareBlocks } from './squares.js';
import { narodowy, kopernikC, spire } from './modern.js';
import { florian, florianBlocks } from './florian.js';
import { magdalena } from './magdalena.js';
import { koneser, kordegarda, koneserBlocks, koneserSolids } from './koneser.js';
import { zbawiciel, tenement, openArcades, politechnika, pwBlocks } from './zbawiciela.js';
import { museum, museumBlocks } from './museum.js';
import { muzeum, palma, muzeumBlocks } from './muzeum.js';
import { syrena, syrenaBlocks } from './syrena.js';
import { campus, campusBlocks, campusSolids } from './campus.js';
import { sejm, sejmBlocks } from './sejm.js';
import { nozyk, nozykBlocks } from './nozyk.js';
import { zacheta, filharmonia, artsBlocks } from './arts.js';
import { kazimierz, studnia, rynek, nowemiastoBlocks } from './nowemiasto.js';
import { norblin, norblinBlocks, norblinReplaced } from './norblin.js';
import { mpw, mpwBlocks, mpwReplaced } from './powstanie.js';
import { elektrownia, elektrowniaBlocks, elektrowniaSolids } from './elektrownia.js';
import { walls, wallBlocks, barbakan } from './walls.js';
import { prepareLibrary, library, plantLibrary } from './buw.js';
import { levelPark, fountainBlocks } from '../fountains.js';
import { prepareKoszyki, koszyki } from './koszyki.js';
import { DIAL, lew, simonetti, piekarska, mariensztat, instytut } from './clocks.js';
import { snowflakeLogo, wartaLogo, mbankLogo } from './logo.js';
import { around } from '../world.js';
import { castle, column, houses, mermaid, parasols } from './oldtown.js';

const OFFICE_LOGO = snowflakeLogo; // signs for the office at Kasprzaka 4, or null for none
const WARTA_LOGO = wartaLogo, MBANK_LOGO = mbankLogo; // signs for Warsaw Unit and Mennica Legacy Tower, or null for none

const mid = o => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < o.r.length; i += 2) { a = Math.min(a, o.r[i]); c = Math.max(c, o.r[i]); b = Math.min(b, o.r[i + 1]); d = Math.max(d, o.r[i + 1]); } return [(a + c) / 20, (b + d) / 20]; };
const near = (o, x, z, r) => { const [a, b] = mid(o); return Math.hypot(a - x, b - z) < r; };
// map blocks that a landmark replaces: name: [one of its blocks as x, z, height; how far the others can be; which of them].
// The blocks of one building share a number in the data. It changes when the data is rebuilt, so it is looked up here by place.
const REPLACED = {
  polin: [-1491, -1320, 14.2, 5], getto: [-1417.5, -1365, 17.5, 5], krasinski: [-759.6, -1308.4, 15, 60],
  centralna: [-808, 967, 15, 90], palace: [-601, 638, 139, 170], varso: [-1008, 966, 205, 60, o => o.h > 13], lim: [-694, 1091, 140, 90], zlota: [-868, 705, 180, 40], castle: [-22.8, -1140.6, 12, 110], tarasy: [-770, 814, 105, 130], lixa: [-2637, 824, 20.8, 10],
  unit: [-1988, 814, 202, 60], mennica: [-1498, 514, 140, 12],
  anna: [-41.5, -968.5, 10.9, 20], belfry: [-75.8, -998.6, 25, 4], katedra: [-93.8, -1266.2, 24, 32], krzyz: [121.8, -137.6, 10.9, 10], staszic: [230.2, -12.3, 14.2, 10], barbakan: [-328.5, -1460.6, 10, 20],
  teatr: [-280, -636.5, 36, 160], grob: [-252.1, -384, 4.7, 5], prezydencki: [107.5, -628, 9.9, 80], bristol: [76, -545.6, 27.4, 5], ostrogski: [543.4, 113.5, 10.9, 5], mirowska: [-1057.5, -184.5, 10.9, 5],
  narodowy: [2094, -219, 46.2, 260, o => o.h > 14.6], naukowe: [933, -478.9, 6.6, 90], planetarium: [980.8, -501, 6.6, 30], spire: [-2107.2, 592, 180, 20],
  ...campusBlocks,
  ...norblinReplaced,
  ...mpwReplaced,
  ...elektrowniaBlocks,
  sejm: [890.6, 1362.6, 26.5, 90], sejmEast: [983, 1296.5, 9.8, 110], sejmSenate: [1018.9, 1329.8, 14, 5], sejmPass1: [974.6, 1334.8, 9.8, 5], sejmPass2: [999.6, 1332, 9.8, 5], sejmLink: [894, 1391.7, 9.8, 5], sejmHouse: [898, 1418.3, 22.5, 60],
  ujazdow: [1074.7, 2001, 8.8, 45], ujazdowLab: [1066.9, 2067.3, 9, 5],
  zbawiciel: [195.6, 2037.2, 34, 25], mdmW: [153.9, 1994.4, 24.1, 5], mdmE: [244.9, 1995.9, 24.1, 5], politechnika: [-338.8, 1863.5, 20, 6],
  muzeum: [661.1, 628.3, 14.2, 5],
  kazimierz: [-421.8, -1746.7, 17.5, 20], klasztor: [-381, -1718.7, 10.9, 5], klasztorN: [-417.9, -1761.7, 8, 5], klasztorE: [-407.8, -1751.8, 8, 5], klasztorG: [-392.3, -1737.4, 8, 5],
  florian: [1074.6, -1587.9, 35, 45],
  magdalena: [1243.75, -1925.7, 4.3, 5], ...koneserBlocks,
  museum: [-408.8, 490.1, 26, 10], cinema: [-449.5, 441.9, 26, 10], // the museum's model has its cinema tower too
  nozyk: [-949.3, 160.5, 18, 5], nozykEast: [-931.1, 157.6, 17.8, 5],
  koszykiE: [-219.3, 1691.8, 24.1, 5], koszykiW: [-320.8, 1686.2, 24.1, 5], koszykiS: [-280.1, 1749.5, 24.1, 5], koszykiDom: [-239.5, 1740.5, 7.6, 5], // the offices round Hala Koszyki, and the old house behind it
  ...Object.fromEntries(Object.entries(DIAL).map(([n, d]) => [n, [...d.at, 5]])), // the houses with clocks on them
  zacheta: [-241.1, -199.1, 10.9, 5], filharmonia: [-255, 344, 16.5, 10],
};

// where the landmarks stand that replace no blocks: x, z, half their size. A new one needs a line here
const AT = { column: [-112, -1085, 4], mermaid: [-196, -1364, 4], parasols: [-196, -1364, 35], kopernik: [208, -62, 4], walls: [-300, -1300, 200], brama: [150, -256, 12], palma: [400, 628, 25], syrena: [1164, -307, 25], studnia: [-461.5, -1691.5, 6] };
// blocks whose name does not begin with the name of their landmark; names that end with - are beginnings
const PART = { market: 'houses', nowemiasto: 'rynek', cinema: 'museum', planetarium: 'naukowe', 'uw-': 'campus', 'ep-': 'elektrownia' };
const OTHERS = ['john', 'metro', 'zoo', 'poniatowski']; // these are drawn elsewhere
const NOW = ['lixa']; // the game needs to know where its office is from the start

// small things are not drawn from further away than this
const SMALL = { parasols: 420, mermaid: 420, column: 1200 };
const COLUMN = [-112, -1085], MARKET = [-196, -1364], COPERNICUS = [208.3, -61.8];
// a block that is only there to be walked round
const solid = (world, [x, z], r, h) => ({ r: [[-r, -r], [r, -r], [r, r], [-r, r]].flatMap(([a, b]) => [Math.round((x + a) * 10), Math.round((z + b) * 10)]), h, y: world.land(x, z), g: -1, hide: -1 });

// before the city is built: marks the blocks that a landmark replaces
export function prepareLandmarks(world) {
  levelPark(world);
  prepareLibrary(world); prepareKoszyki(world);
  for (const [name, [x, z, h, r, ok]] of Object.entries(REPLACED)) {
    let one = null, bd = 6; for (const o of world.buildings) if (Math.abs(o.h - h) < .6) { const m = mid(o), d = Math.hypot(m[0] - x, m[1] - z); if (d < bd) { bd = d; one = o; } } if (!one) { console.warn('landmark not in the map data:', name); continue; }
    for (const o of world.buildings) if (o.g === one.g && near(o, x, z, r) && (!ok || ok(o))) o.hide = name;
  }
  polinBlocks(world); world.buildings.push(...PILLARS.map(p => solid(world, p, .42, 5)));
  // four café gardens and a kiosk stand in the market square as if they were houses
  const cafe = o => near(o, ...MARKET, 34) && !o.hide; world.cafes = world.buildings.filter(cafe); world.buildings = world.buildings.filter(o => !cafe(o));
  // the houses whose front is on the square
  const sees = faces(world.buildings); world.fronts = world.buildings.filter(o => near(o, ...MARKET, 76) && !o.m && o.h > 8.5 && o.h < 21 && !o.hide && sees(o)); for (const o of world.fronts) o.hide = 'market';
  world.buildings.push(...florianBlocks(world));
  world.buildings.push(...ujazdowBlocks(world));
  world.buildings.push(...koneserSolids(world));
  world.buildings.push(...campusSolids(world));
  world.buildings.push(...pwBlocks(world)); openArcades(world);
  world.buildings.push(...nowemiastoBlocks(world), ...fountainBlocks(world));
  world.buildings.push(...museumBlocks(world));
  world.buildings.push(...muzeumBlocks(world));
  world.buildings.push(...syrenaBlocks(world));
  world.buildings.push(...sejmBlocks(world), ...nozykBlocks(world));
  world.buildings.push(...norblinBlocks(world));
  world.buildings.push(...artsBlocks(world)); elektrowniaSolids(world);
  world.buildings.push(...mpwBlocks(world));
  world.buildings.push(solid(world, COLUMN, 2.8, 20), solid(world, MARKET, .95, 5), solid(world, COPERNICUS, 1.7, 4), ...wallBlocks(world), ...squareBlocks(world));
}
// true if nothing stands between the middle of the house and the middle of the square
function faces(all) { const round = all.filter(p => near(p, ...MARKET, 110)); return o => {
  const [x, z] = mid(o), D = Math.hypot(x - MARKET[0], z - MARKET[1]);
  // corner houses do not see the middle, so each house tries five points of the square
  const close = round.filter(p => p !== o), clear = (X, Z) => { for (let t = 0; t < 1; t += .04) { const q = [x + (X - x) * t, z + (Z - z) * t]; if (close.some(p => inRing(p.r, q[0], q[1]))) return false; } return true; };
  return D > 30 && [[0, 0], [22, 4], [-22, -4], [4, -22], [-4, 22]].some(([a, b]) => clear(MARKET[0] + a, MARKET[1] + b));
}; }
const hidden = (world, name) => world.buildings.filter(o => o.hide === name);
export function buildLandmarks(world) {
  const find = (name, x, z, h) => { let b = null, bd = 12; for (const o of world.buildings) if (o.hide === name && Math.abs(o.h - h) < .6) { const m = mid(o), d = Math.hypot(m[0] - x, m[1] - z); if (d < bd) { bd = d; b = o; } } if (!b) throw new Error(`${name} has no block at ${x}, ${z}`); return b; };
  world.props = [];
  const makers = {
    ...(world.library ? { buw: function* (w) { const k = yield* library(w); yield; plantLibrary(w); return k; } } : {}),
    ...(world.koszyki ? { koszyki } : {}),
    florian,
    ujazdow,
    magdalena, koneser, kordegarda,
    sejm,
    nozyk,
    zbawiciel, mdmW: tenement('mdmW'), mdmE: tenement('mdmE'), politechnika,
    museum,
    syrena,
    polin, getto, krasinski,
    muzeum, palma,
    kazimierz, studnia, rynek,
    campus, elektrownia,
    mpw,
    zacheta, filharmonia,
    norblin,
    lew, simonetti, piekarska, mariensztat, instytut,
    centralna, palace, varso, lim, zlota, lixa: (w, find) => lixa(w, find, OFFICE_LOGO && OFFICE_LOGO()), unit: w => unit(w, hidden(w, 'unit'), WARTA_LOGO && WARTA_LOGO()), mennica: w => mennica(w, hidden(w, 'mennica'), MBANK_LOGO && MBANK_LOGO()), tarasy: w => { const all = w.buildings.filter(o => o.hide === 'tarasy'), dome = o => !o.m && (o.h === 35 || o.h === 22) && o.r.length === 28; return tarasy(w, all.filter(dome), all.filter(o => !dome(o) && o.h > 3.5)); }, castle, anna, belfry, katedra, krzyz, staszic, kopernik: w => kopernik(w, COPERNICUS), barbakan: w => barbakan(w, hidden(w, 'barbakan')), walls, teatr: w => teatr(w, hidden(w, 'teatr')), grob, prezydencki, bristol, brama, ostrogski, mirowska, narodowy: w => narodowy(w, hidden(w, 'narodowy')), naukowe: w => kopernikC(w, hidden(w, 'naukowe')), spire, column: w => column(w, COLUMN), houses: w => houses(w, w.fronts, MARKET), mermaid: w => mermaid(w, MARKET), parasols: w => parasols(w, tables(w)) };
  // whose blocks are these? Blocks with other names belong to the landmark their name begins with, or to the nearest one
  const all = Object.entries(makers).filter(([name]) => !REPLACED[name] || world.buildings.some(o => o.hide === name)), names = all.map(e => e[0]), blocks = {}, spare = [];
  for (const o of world.buildings) if (typeof o.hide === 'string' && !OTHERS.includes(o.hide)) { const n = PART[o.hide] || names.filter(q => o.hide.startsWith(q)).sort((p, q) => q.length - p.length)[0] || Object.keys(PART).filter(q => q.endsWith('-') && o.hide.startsWith(q)).map(q => PART[q])[0]; n && names.includes(n) ? (blocks[n] ??= []).push(o) : spare.push(o); }
  for (const o of spare) { const [x, z] = mid(o); let b = null, bd = 90; for (const n in blocks) for (const q of blocks[n]) { const [u, v] = mid(q), d = Math.hypot(u - x, v - z); if (d < bd) { bd = d; b = n; } } if (b) blocks[b].push(o); else console.warn('no landmark takes the blocks of', o.hide); }
  for (const [name, make] of all) {
    const at = AT[name], list = blocks[name], tall = list ? Math.max(...list.map(o => o.h)) : 0;
    const item = world.stream.add({ name, box: at ? [at[0] - at[2], at[1] - at[2], at[0] + at[2], at[1] + at[2]] : list ? around(list) : [0, 0, 0, 0], far: 700 + tall * 8, tall: tall > 60 ? tall : 0, plain: list ? world.mass(list, true) : null,
      *make() { const r = make(world, find), k = typeof r?.next === 'function' ? yield* r : r; if (SMALL[name]) world.props.push([k.group, SMALL[name], ...MARKET]); } });
    if (NOW.includes(name) || (!at && !list)) while (!world.stream.step(item)); // without a place to measure from, it is built at the start
    if (!at && !list) { item.far = 1e9; console.warn('landmark without a place, built at the start:', name); }
  }
}
function tables(world) { // rows of parasols where the café gardens are, clear of the walking lanes
  const out = []; for (const o of world.cafes) { const [x, z] = mid(o); if (o.h < 5) continue; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const u = x + (i - j) * 2.9, v = z + (i + j) * 2.9; if (Math.hypot(u - MARKET[0], v - MARKET[1]) > 7 && inRing(o.r, u, v)) out.push([u, v]); } } return out;
}
function inRing(r, x, z) { x *= 10; z *= 10; let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; }
export function tickLandmarks(world, x, z) { for (const [g, far, a, b] of world.props) g.visible = Math.hypot(a - x, b - z) < far; }
