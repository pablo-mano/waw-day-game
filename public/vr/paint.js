// Draws a part of the page onto a canvas, because a headset shows only the 3D scene. The page stays the only place where the menus are made.
const IMG = new Map(); // svg pictures by their source
const KEYS = { E: 'A', F: 'B', T: 'X', Esc: 'Y', Space: 'A', Spacja: 'A', Shift: 'Grip' }; // what the texts call a key, and the button it is on a controller
const rename = w => w.replace(/^([„“"(]*)(E|F|T|Esc|Space|Spacja|Shift)([.,:;)”"]*)$/, (_, a, k, b) => a + KEYS[k] + b);
const none = c => !c || c === 'transparent' || /, 0\)$/.test(c);
const first = g => /rgba?\([^)]*\)/.exec(g)?.[0]; // a gradient becomes its first colour

function svg(e, redraw) {
  const key = e.outerHTML; let i = IMG.get(key); if (i) return i.complete && i.naturalWidth ? i : null;
  const c = e.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 128); c.setAttribute('height', 128);
  i = new Image(); i.onload = redraw; i.src = 'data:image/svg+xml,' + encodeURIComponent(c.outerHTML); IMG.set(key, i); return null;
}
function plate(g, x, y, w, h, s) { // the background and the rim of a box
  const r = Math.min(parseFloat(s.borderTopLeftRadius) * (s.borderTopLeftRadius.endsWith('%') ? w / 100 : 1) || 0, w / 2, h / 2), bg = none(s.backgroundColor) ? first(s.backgroundImage) : s.backgroundColor;
  if (!none(bg)) { g.fillStyle = bg; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  const t = parseFloat(s.borderTopWidth), b = parseFloat(s.borderBottomWidth);
  if (t && s.borderTopStyle !== 'none' && !none(s.borderTopColor)) { g.strokeStyle = s.borderTopColor; g.lineWidth = t; g.beginPath(); g.roundRect(x + t / 2, y + t / 2, w - t, h - t, Math.max(0, r - t / 2)); g.stroke(); }
  else if (b && s.borderBottomStyle !== 'none') { g.fillStyle = s.borderBottomColor; g.fillRect(x, y + h - b, w, b); }
}
function words(g, node, s) {
  const range = document.createRange(), text = node.nodeValue; g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; g.textBaseline = 'alphabetic';
  for (const m of text.matchAll(/\S+/g)) {
    range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
    const w = rename(m[0]), q = g.measureText(w), a = q.fontBoundingBoxAscent, d = q.fontBoundingBoxDescent; g.fillText(w, w.length < 5 && w !== m[0] ? r.left + (r.width - q.width) / 2 : r.left, r.top + (r.height - a - d) / 2 + a);
  }
}
function walk(g, e, redraw) {
  const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return; const r = e.getBoundingClientRect(); if (!r.width && !r.height) return;
  g.save(); g.globalAlpha *= +s.opacity; plate(g, r.left, r.top, r.width, r.height, s);
  if (e instanceof HTMLCanvasElement) g.drawImage(e, r.left, r.top, r.width, r.height);
  else if (e instanceof SVGElement) { const i = svg(e, redraw); if (i) g.drawImage(i, r.left, r.top, r.width, r.height); }
  else {
    if (s.overflowY !== 'visible') { g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip(); }
    for (const p of ['::before', '::after']) { const q = getComputedStyle(e, p); if (q.content === 'none' || q.position !== 'absolute') continue; const w = parseFloat(q.width), h = parseFloat(q.height); if (w && h) plate(g, r.left + (parseFloat(q.left) || 0), r.top + (parseFloat(q.top) || 0), w, h, q); }
    for (const c of e.childNodes) if (c.nodeType === 3) words(g, c, s); else if (c.nodeType === 1) walk(g, c, redraw);
    if (e.scrollHeight > e.clientHeight + 4 && s.overflowY !== 'visible' && s.overflowY !== 'hidden') { const k = e.clientHeight / e.scrollHeight; g.fillStyle = '#8fa3bd'; g.beginPath(); g.roundRect(r.right - 7, r.top + e.scrollTop * k, 5, e.clientHeight * k, 2.5); g.fill(); }
  }
  g.restore();
}
// draws an element so that its top left corner lands on x, y
export function paint(g, e, x, y, redraw) { const r = e.getBoundingClientRect(); g.save(); g.translate(x - r.left, y - r.top); walk(g, e, redraw); g.restore(); }
