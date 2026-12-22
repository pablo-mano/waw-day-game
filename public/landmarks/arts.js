// The Zachęta gallery on Małachowski Square and the National Philharmonic between Moniuszki, Jasna and Sienkiewicza streets.
import { Kit, rect, grow, picture } from './kit.js';
import { DARK, win, arch, pillar, pediment } from './route.js';

const GLASS = '#2b3840';
const letters = (text, col, w, h, font) => picture(w, h, c => { c.fillStyle = col; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + h * .04); });

export function zacheta(world, find) {
  // u runs north along the front, v faces the square
  const o = find('zacheta', -241.1, -199.1, 10.9), k = new Kit(-241, o.y, -199, 250.6), wall = '#d8ccb3', trim = '#e9dfc9', base = '#bfb299', zinc = '#79817e';
  const S = 20.4, P0 = -7.6, P1 = 9.5, F = 22.9; // the eaves, the two ends of the portico, the line of the front
  const ring = [[22, F], [24, 20.5], [27.7, 20.5], [27.8, 6.4], [26.7, 6.2], [24.4, -20.4], [20.9, -22.4], [-26.4, -23.9], [-22.4, 13.7], [-21.8, 20.6], [-19.8, F]];
  // rusticated ground floor, tall arched windows on the main floor, square ones above
  const low = win(1.7, 2.5, 1.5, { trim, tw: .14 }), hall = win(7.4, 5, 2, { arch: true, trim, sill: trim }), top = win(14.3, 2.5, 1.7, { trim, sill: trim });
  const plain = { mat: 'plaster', col: wall, bay: 4.05, pad: .3, min: 3.4, pier: [.85, .28, 6.1, 17.4], pierCol: trim }, side = (w, rows) => { // one stretch of the walls, from the pavement to the parapet
    k.wall(w, -3, 5.6, [low], { mat: 'stone', col: base, bay: 4.05, pad: .3, min: 3.4 }); k.wall(w, 5.6, S, rows, plain); const n = Math.round((w.L - .6) / 4.05), B = (w.L - .6) / n; if (w.L < 3.4) return;
    for (let i = 0; i <= n; i++) { const s = Math.max(.5, Math.min(w.L - .5, .3 + i * B)); k.block('stone', trim, w, s - .6, s + .6, 16.5, 17.4, .42); k.block('stone', trim, w, s - .55, s + .55, 6.1, 6.7, .4); }
    if (rows.length < 2) for (let i = 0; i < n; i++) { const s = .3 + (i + .5) * B; k.block('stone', trim, w, s - 1.15, s + 1.15, 14, 16.2, .1); k.panel('plaster', wall, w, s - .95, s + .95, 14.2, 16, .11); } // blank panels where the halls have light from the roof
    else for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const p = w.p(.3 + (i + .5) * B + e * 1.18, 0, .14); k.lathe('stone', trim, p[0], p[2], [[.2, 14], [.15, 14.2], [.13, 16.2], [.2, 16.35], [.22, 16.5]], 8); }
  };
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (i === ring.length - 1) return; const w = k.side(b, a), n = w.n; side(w, n[0] > .8 || n[1] > .8 || w.L < 3.4 ? [hall, top] : [hall]); });
  for (const [a, b] of [[22, P1], [P0, -19.8]]) side(k.side([a, F], [b, F]), [hall, top]);
  k.cornice('stone', trim, ring, [[.2, 5.6, 6.1], [.36, 17.4, 18], [.7, 18, 18.3], [1.05, 18.3, 18.7]]); k.cornice('stone', trim, grow(ring, -.1), [[.2, S - .25, S]]); k.cap('metal', zinc, ring, S - .3);
  // glass roofs over the exhibition halls
  for (const [u0, v0, u1, v1, h] of [[-18.5, -19.5, 21, -8, 3], [-17.5, 4.5, 22, 15, 3], [-7, -6, 10, 3, 4.6]]) { const r = rect(u0, v0, u1, v1); k.walls('plaster', wall, r, S - .3, S + .9); k.hip('glass', '#5c7078', r, S + .9, S + h, .55); for (let u = u0 + 1.6; u < u1; u += 1.6) for (const [v, e] of [[v0, 1], [v1, -1]]) { const c = (u0 + u1) / 2, q = c + (u - c) * .55, m = (v0 + v1) / 2 - e * (v1 - v0) * .275; k.bar('metal', '#8e9694', [u, S + .95, v], [q, S + h + .03, m], .05, .05, 4); } }

  // the portico: a deep porch with two columns between two pillars, stairs that run up into it, and three arched doors
  const G = k.side([P1, 24.1], [P0, 24.1]), L = G.L, C = L / 2, Y = 5.6, back = -8.6, bay = L / 3, floor = -3.6;
  for (const s of [0, L - 2.3]) { k.block('stone', base, G, s, s + 2.3, -3, Y + .5, 0, -9); k.block('stone', wall, G, s, s + 2.3, Y + .5, 17.4, 0, -9); k.block('stone', trim, G, s + .35, s + 1.95, Y + .5, 16.3, .3); k.block('stone', trim, G, s + .15, s + 2.15, 16.3, 17.4, .5); k.block('stone', trim, G, s + .2, s + 2.1, Y + .5, Y + 1.1, .45); }
  k.block('stone', wall, G, 2.3, L - 2.3, -3, 17.4, back, -9.4);
  const steps = 22; for (let i = 0; i < steps; i++) k.block('stone', '#b9b1a1', G, 2.3, L - 2.3, i ? i * 3.6 / steps : -2, (i + 1) * 3.6 / steps, .2 - i * .33, back); // up to the doors
  for (const s of [L / 2 - 2.25, L / 2 + 2.25]) { k.block('stone', base, G, s - .95, s + .95, -2, Y + .5, -.1, -2); pillar(k, trim, G, s, Y + .5, 17.4, .72, -1.05); }
  for (const e of [-1, 0, 1]) { const s = C + e * 4; arch(k, 'stone', trim, G, s, 3.6, 9.2, 2.9, back + .05); arch(k, 'glass', DARK, G, s, 3.6, 8.9, 2.3, back + .1); k.block('bronze', '#5b4632', G, s - 1.1, s + 1.1, 3.6, 6.6, back + .16, back + .1); k.block('stone', trim, G, s - .9, s + .9, 11, 14.6, back + .08, back); k.panel('glass', GLASS, G, s - .7, s + .7, 11.2, 14.4, back + .1); }
  k.block('stone', trim, G, 0, L, 17.4, 18, .3, -9); k.block('stone', wall, G, 0, L, 18, 19.4, .15, -9); k.block('stone', trim, G, -.5, L + .5, 19.4, 19.9, .9, -9);
  k.sign(letters('ARTIBUS', '#6b5a3c', 1024, 128, '600 104px Georgia, serif'), ...G.p(C, 18.7, .18), 9.6, 1.2, G.n);
  pediment(k, wall, trim, G, 0, L, 19.9, 4.3, .9, -9); k.gable('metal', zinc, [(P0 + P1) / 2, 23.6], [(P0 + P1) / 2, 14], L / 2, 19.9, 24.2, 'plaster', wall, .1);
  k.face('stone', wall, [G.p(-.5, 19.95, .56), G.p(-.5, 20.3, .56), G.p(C, 24.65, .56), G.p(L + .5, 20.3, .56), G.p(L + .5, 19.95, .56)], G.N); // closes the slit under the slopes of the gable
  const fig = (s, h, x = 0, lean = 0) => { const p = G.p(s, 20.45, .62), q = G.p(s + lean, 20.45 + h * .78, .7); k.bar('stone', trim, p, q, h * .17, h * .13, 8); k.ball('stone', trim, q[0], q[1] + h * .13, q[2], h * .09, h * .11, h * .09, 8); if (x) k.bar('stone', trim, q, G.p(s + lean + x, 20.45 + h * .55, .75), .11, .08); }; // the allegory of art in the gable
  fig(C, 3); for (const e of [-1, 1]) { fig(C + e * 1.35, 2.4, e * .7); fig(C + e * 2.7, 1.9, -e * .7, -e * .2); fig(C + e * 4.1, 1.3, e * .6, -e * .5); k.bar('stone', trim, G.p(C + e * 4.4, 20.6, .65), G.p(C + e * 6, 20.55, .65), .2, .1); }
  for (const [u, v] of [[21.4, 22.2], [-19.3, 22.2]]) { k.box('stone', trim, u, S, v, 1.7, .8, 1.5); k.lathe('stone', trim, u, v, [[.35, S + .8], [.7, S + 1.5], [.55, S + 2], [.2, S + 2.3], [.3, S + 2.6], [0, S + 3.1]], 10); }
  { const p = G.p(C, 0, .2); for (const e of [-.55, 0, .55]) k.lathe('stone', trim, p[0] + e, p[2], [[.3, 24.6], [.45 - Math.abs(e) * .3, 25.2], [.05, 26.2 - Math.abs(e)]], 8); }
  return k.build(world.group), k;
}

export function filharmonia(world, find) {
  // u runs along Sienkiewicza Street, v faces it
  const o = find('filharmonia', -255, 344, 16.5), k = new Kit(-254, o.y, 336, -21.9), wall = '#d5c9b0', trim = '#e4dac3', base = '#a99d88', H = 18.5;
  const ring = [[-25.5, 35.4], [18, 35.5], [16, -20.4], [15.6, -22.5], [-26.2, -22.4], [-26.2, -8]], S = k.side(ring[1], ring[0]), E = k.side([15.8, -22.4], ring[1]), N = k.side([-26.2, -22.4], [15.6, -22.5]), W = k.side(ring[0], ring[4]);
  const long = win(5.4, 6.6, 2, { trim, sill: trim, tw: .25 }), attic = win(13.6, 1.7, 1.6, { trim }), ground = win(.9, 2.4, 1.6), opt = { mat: 'stone', col: wall, bay: 4, pad: 1.4, min: 6, pier: [1.15, .4, 4.8, 16], pierCol: trim };
  for (const w of [E, N, W]) { k.wall(w, -3, 4.3, [ground], { ...opt, col: base, pier: null }); k.wall(w, 4.3, H, [long, attic], opt); }
  k.wall(S, 4.3, H, [long, attic], opt); k.block('stone', base, S, 0, 8.6, -3, 4.3, 0, -3); k.block('stone', base, S, 34.3, S.L, -3, 4.3, 0, -3); k.panel('stone', trim, S, 8.6, 34.3, -3, 4.3, -2.9); k.face('stone', trim, [S.p(8.6, 4.3, 0), S.p(34.3, 4.3, 0), S.p(34.3, 4.3, -3), S.p(8.6, 4.3, -3)], [0, -1, 0]); // the porch under the front
  for (let i = 0; i < 7; i++) { const s = 8.6 + 25.7 * (i + .5) / 7; k.block('bronze', '#4c3b2a', S, s - 1.1, s + 1.1, -1, 3.1, -2.8, -2.9); for (const e of [-.5, .5]) k.panel('glass', DARK, S, s + e - .4, s + e + .4, .4, 2.9, -2.77); if (i) { const q = 8.6 + 25.7 * i / 7; k.block('stone', trim, S, q - .45, q + .45, -3, 4.3, 0, -.9); } }
  const all = [ring[0], ring[1], [15.6, -22.5], [-26.2, -22.4]]; k.cornice('stone', trim, all, [[.3, 4.3, 4.8], [.5, 16, 16.5], [.95, 16.5, 17]]); k.cornice('stone', trim, grow(all, -.1), [[.25, H - .3, H]]); k.cap('metal', '#767c79', all, H - .2);
  k.prism('plaster', wall, rect(-17, -14, 8, 22), H - .2, 22.5); k.hip('metal', '#6d7571', rect(-17.5, -14.5, 8.5, 22.5), 22.5, 25, .4); // the roof of the concert hall
  return k.build(world.group), k;
}
