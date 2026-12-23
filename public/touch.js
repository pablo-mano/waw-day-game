// Playing by touch: the left half of the screen walks, the right half looks around, and buttons do what the keys do.
// It takes over at the first touch and steps back at the first key or mouse button, so a tablet with a keyboard can use both.
import { HEADSET } from './vr/index.js';

const $ = id => document.getElementById(id);
export const HANDY = !HEADSET && matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches; // a phone or a tablet, with nothing else to play with
const REACH = 52, DEAD = 9, RUN = .92; // pixels: how far the stick goes, and what is too small to count; how far out it runs
const CODE = { E: 'KeyE', F: 'KeyF' };

// words that name a key on a computer; the same names as in story.js
export const WORDS = {
  hWalk: ['Drag on the left half of the screen to walk, on the right half to look around.', 'Przesuwaj palcem po lewej połowie ekranu, żeby iść, a po prawej, żeby się rozejrzeć.'],
  hRun: ['Push the stick all the way to run.', 'Wychyl gałkę do końca, żeby biec.'],
  hScoot: ['Blue scooters stand all over the city and on your map. Walk up to one and tap the button. Get off wherever you like.', 'Niebieskie hulajnogi stoją w całym mieście i widać je na mapie. Podejdź do jednej i dotknij przycisku. Zsiąść możesz, gdzie chcesz.'],
  hPhone: ['Tap your objective, top left: your phone has the map, Böber and your messages. You can also look for a red M and take the metro.', 'Dotknij celu w lewym górnym rogu: w telefonie masz mapę, Böbera i wiadomości. Możesz też znaleźć czerwone M i jechać metrem.'],
  hOff: ['You cannot catch a page from a scooter. Get off first.', 'Z hulajnogi nie złapiesz kartki. Najpierw zsiądź.'],
  hChase: ['The page flies off when you come close. Push the stick all the way and run after it.', 'Kartka odlatuje, gdy podejdziesz. Wychyl gałkę do końca i biegnij za nią.'],
  sens: ['Look speed', 'Szybkość rozglądania'],
  pc: ['Test version for phones: the story works by touch. Some challenges still need a keyboard.', 'Wersja próbna na telefon: fabuła działa na dotyk. Niektóre wyzwania nadal wymagają klawiatury.'],
};
export const HELP = [
  [['Left half', 'Lewa połowa'], ['Drag to walk, all the way to run', 'Przesuń, żeby iść, do końca, żeby biec']],
  [['Right half', 'Prawa połowa'], ['Drag to look around', 'Przesuń, żeby się rozejrzeć']],
  [['Blue button', 'Niebieski przycisk'], ['Talk, read, use, take a scooter', 'Rozmawiaj, czytaj, użyj, weź hulajnogę']],
  [['Objective', 'Cel'], ['Tap for the phone: map, Böber, messages', 'Dotknij, żeby wyjąć telefon: mapa, Böber, wiadomości']],
  [['Conversation', 'Rozmowa'], ['Tap anywhere for the next line', 'Dotknij gdziekolwiek, żeby słuchać dalej']],
];

export class Touch {
  // g: G, turn(dx, dy): looks around by so many pixels, wake(): lets the sound start, pause(), changed(): the words on the screen have to be written again
  constructor(g) {
    this.g = g; this.on = false; this.f = this.r = 0; this.stick = this.eye = null; this.down = new Set();
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { this.use(true); g.wake(); } else if (e.pointerType === 'mouse') this.use(false); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && !e.target.closest?.('input,textarea')) this.use(false); }, true);
    const v = $('view'); v.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // no made-up mouse, no magnifying glass
    v.addEventListener('pointerdown', e => this.start(e)); addEventListener('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => this.end(e, n === 'pointerup'));
    this.key($('key'), () => CODE[$('kK').textContent]); this.key($('skip'), () => 'Space'); this.key($('fast'), () => 'ShiftLeft'); this.key($('tJump'), () => 'Space'); this.key($('tRide'), () => 'KeyF');
    $('tPause').onclick = () => g.pause(); $('dock').onclick = () => { if (this.on && g.G.mode === 'play' && !g.G.busy) this.tap('KeyT'); }; $('film').onclick = () => { if (g.G.mode === 'film') this.tap('Space'); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.drop(); if (this.on) g.pause(); } }); addEventListener('blur', () => this.drop());
    document.addEventListener('gesturestart', e => { if (this.on) e.preventDefault(); }); // Safari would zoom the page
    if (HANDY) this.use(true);
  }
  use(on) { if (on === this.on || this.g.G.vr) return; this.on = on; this.drop(); document.documentElement.classList.toggle('touch', on); const m = $('mini'); m.width = on ? 264 : 480; m.height = on ? 200 : 330; if (on) document.exitPointerLock?.(); this.g.changed(); }

  // as if a key was pressed, so the game needs only one set of rules
  press(code, on) { if (on === this.down.has(code)) return; if (on) this.down.add(code); else this.down.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code })); }
  tap(code) { this.press(code, true); this.press(code, false); }
  key(e, code) { // a button that can be held
    let was = null; const off = () => { if (was) this.press(was, false); was = null; e.classList.remove('held'); };
    e.addEventListener('pointerdown', p => { if (!this.on) return; p.preventDefault(); off(); was = code(); if (!was) return; e.classList.add('held'); try { e.setPointerCapture(p.pointerId); } catch { } this.press(was, true); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, off);
  }

  walks() { const { G } = this.g; return G.mode === 'play' && !G.busy && !G.car && !G.lens; }
  start(e) {
    if (e.pointerType !== 'touch') return; const { G } = this.g; if (G.mode === 'talk') return this.tap('KeyE'); if (G.mode !== 'play') return;
    const p = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (this.walks() && e.clientX < innerWidth / 2) { if (this.stick) return; this.stick = p; const s = $('stick'); s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; s.classList.add('on'); this.push(0, 0); } else if (!this.eye) this.eye = p;
  }
  move(e) {
    const s = this.stick, o = this.eye;
    if (s?.id === e.pointerId) this.push(e.clientX - s.x, e.clientY - s.y);
    else if (o?.id === e.pointerId) { this.g.turn(e.clientX - o.x, e.clientY - o.y); o.x = e.clientX; o.y = e.clientY; }
  }
  push(x, y) { // where the thumb is, from the middle of the stick
    const l = Math.hypot(x, y), k = Math.min(1, REACH / (l || 1)), far = l > DEAD; this.f = far ? -y / l : 0; this.r = far ? x / l : 0; $('stick').firstElementChild.style.transform = `translate(${x * k}px,${y * k}px)`;
    const run = l > REACH * RUN; $('stick').classList.toggle('run', run); this.press('ShiftLeft', run);
  }
  end(e) { if (this.stick?.id === e.pointerId) this.let(); if (this.eye?.id === e.pointerId) this.eye = null; }
  let() { this.stick = null; this.f = this.r = 0; $('stick').classList.remove('on', 'run'); this.press('ShiftLeft', false); }
  drop() { if (this.stick) this.let(); this.eye = null; for (const c of [...this.down]) this.press(c, false); }

  tick() { // every frame: which buttons there are
    if (!this.on) return; const { G } = this.g, play = G.mode === 'play' && !G.busy, street = play && !G.car && !G.in && !G.up; if (this.stick && !this.walks()) this.let(); if (this.eye && !play) this.eye = null;
    const set = (id, on) => { if ($(id).classList.contains('on') !== on) $(id).classList.toggle('on', on); };
    set('tPause', play); set('tJump', play && !G.car && !G.ride); set('tRide', street && G.ride);
  }
}
