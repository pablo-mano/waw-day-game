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
  hFast: ['Push the stick all the way to ride faster.', 'Wychyl gałkę do końca, żeby jechać szybciej.'],
  hScoot: ['Blue scooters stand all over the city and on your map. Walk up to one and tap the button. Get off wherever you like.', 'Niebieskie hulajnogi stoją w całym mieście i widać je na mapie. Podejdź do jednej i dotknij przycisku. Zsiąść możesz, gdzie chcesz.'],
  hPhone: ['Tap your objective, top left: your phone has the map, Böber and your messages. You can also look for a red M and take the metro.', 'Dotknij celu w lewym górnym rogu: w telefonie masz mapę, Böbera i wiadomości. Możesz też znaleźć czerwone M i jechać metrem.'],
  hOff: ['You cannot catch a page from a scooter. Get off first.', 'Z hulajnogi nie złapiesz kartki. Najpierw zsiądź.'],
  hChase: ['The page flies off when you come close. Push the stick all the way and run after it.', 'Kartka odlatuje, gdy podejdziesz. Wychyl gałkę do końca i biegnij za nią.'],
  hBoat: ['Left thumb: push forwards for the motor, pull back to go backwards, sideways to steer. The boat turns slowly and the current carries it, so steer early. Hard knocks break the glass domes.', 'Lewy kciuk: do przodu to silnik, do tyłu wstecz, na boki ster. Łódź skręca powoli i niesie ją prąd, więc skręcaj wcześniej. Mocne uderzenie tłucze klosz.'],
  sens: ['Look speed', 'Szybkość rozglądania'],
  pc: ['Playing on a phone is new. If something does not work, tell us under Reports.', 'Gra na telefonie to nowość. Jeśli coś nie działa, napisz w Zgłoszeniach.'],
};
// the same for parts of longer texts, most of them in the challenges: what a computer says, what a phone says, first in English, then in Polish
const SAY = [[
  ['Take a scooter with F.', 'Take a scooter.'], ['Stop next to one and press E.', 'Stop next to one and tap the button.'],
  ['Press C for the camera, zoom with the mouse wheel and press E to take the picture. H gives you the place, but costs a star.', 'Buttons take out the camera, zoom and take the picture. “Show the place” helps, but costs a star.'],
  ['C: camera. H: show the place, for one star', 'Showing the place costs one star'], ['Get off the scooter first, with F.', 'Get off the scooter first.'], ['Perfect, press E', 'Perfect, take it'],
  ['hold Q to raise the mirror', 'hold the Mirror button to raise it'], ['let go of Q to polish it', 'let go to polish it'], ['Q: mirror', ''],
  ['Press L to read this again.', 'The “Price list” button shows this again.'], ['L: price list', ''], ['H rings Grandma again, but costs a star.', 'You can ring Grandma again, but it costs a star.'], ['H: ring Grandma again', 'Ringing again costs a star'],
  ['Press E when it says', 'Tap the button when it says'], ['Jump on a scooter with F and', 'Jump on a scooter and'], ['Hold Shift to ride faster', 'Push the stick all the way to ride faster'],
  ['play the same on the keys 1 to 6. R plays the phrase again', 'tap the same on the coloured keys. “Once more” plays the phrase again'], ['Your turn: keys 1 to 6. R: once more', 'Your turn: tap the coloured keys'], ['Repeating with R costs', 'Repeating costs'],
  ['H names the station, but counts', '“Name it” gives you the station, but counts'], ['H: name it', ''],
  ['L opens your notebook. Then go to the thief and press E.', 'A button opens your notebook. Then go to the thief and tap the blue button.'], ['L: notebook', ''], ['Open the notebook with L:', 'Open the notebook:'],
  ['Q pushes to the left, E to the right.', 'two buttons push it to the left and to the right.'], ['Q: tilt left, E: tilt right', ''],
  ['E casts. Wait until the float goes right under, then press E at once;', 'Cast with the blue button. Wait until the float goes right under, then tap “Strike” at once;'], ['After that hold E to reel in', 'After that hold the button to reel in'], ['go under, then press E', 'go under, then tap “Strike”'], ['Hold E: reel in.', 'Hold the button: reel in.'],
  ['press E at an open door', 'tap the button at an open door'], ['Press Esc and choose', 'Tap Pause and choose'],
], [
  ['Wsiądź na hulajnogę klawiszem F.', 'Wsiądź na hulajnogę.'], ['Zatrzymaj się obok i naciśnij E.', 'Zatrzymaj się obok i dotknij przycisku.'],
  ['C wyjmuje aparat, kółko myszy przybliża, E robi zdjęcie. H pokaże miejsce, ale kosztuje gwiazdkę.', 'Przyciski wyjmują aparat, przybliżają i robią zdjęcie. „Pokaż miejsce” pomaga, ale kosztuje gwiazdkę.'],
  ['C: aparat. H: pokaż miejsce, za jedną gwiazdkę', 'Pokazanie miejsca kosztuje gwiazdkę'], ['zsiądź z hulajnogi, klawiszem F.', 'zsiądź z hulajnogi.'], ['Idealnie, naciśnij E', 'Idealnie, rób zdjęcie'],
  ['przytrzymaj Q, żeby unieść lustro', 'przytrzymaj przycisk Lustro, żeby je unieść'], ['puść Q, żeby', 'puść, żeby'], ['Q: lustro', ''],
  ['Klawisz L pokaże cennik jeszcze raz.', 'Przycisk „Cennik” pokaże go jeszcze raz.'], ['L: cennik', ''], ['H dzwoni do babci jeszcze raz, ale kosztuje gwiazdkę.', 'Możesz zadzwonić do babci jeszcze raz, ale to kosztuje gwiazdkę.'], ['H: zadzwoń do babci jeszcze raz', 'Drugi telefon kosztuje gwiazdkę'],
  ['Naciśnij E, gdy pojawi się', 'Dotknij przycisku, gdy pojawi się'], ['Wskocz na hulajnogę klawiszem F i', 'Wskocz na hulajnogę i'], ['Shift przyspiesza', 'Gałka wychylona do końca przyspiesza'],
  ['zagraj to samo klawiszami od 1 do 6. R powtarza melodię', 'zagraj to samo na kolorowych klawiszach. „Powtórz” gra melodię od nowa'], ['Twoja kolej: klawisze od 1 do 6. R: powtórz', 'Twoja kolej: dotykaj kolorowych klawiszy'], ['Powtarzanie klawiszem R nic', 'Powtarzanie nic'],
  ['H poda nazwę stacji, ale', '„Podaj nazwę” zdradzi stację, ale'], ['H: podaj nazwę', ''],
  ['L otwiera notes. Potem podejdź do winnej osoby i naciśnij E.', 'Notes otwiera przycisk. Potem podejdź do winnej osoby i dotknij niebieskiego przycisku.'], ['L: notes', ''], ['Otwórz notes klawiszem L:', 'Otwórz notes:'],
  ['Q pcha w lewo, E w prawo.', 'dwa przyciski pchają ją w lewo i w prawo.'], ['Q: przechyl w lewo, E: przechyl w prawo', ''],
  ['E zarzuca wędkę. Poczekaj, aż spławik zanurzy się cały, i od razu naciśnij E;', 'Niebieski przycisk zarzuca wędkę. Poczekaj, aż spławik zanurzy się cały, i od razu dotknij „Zatnij”;'], ['Potem trzymaj E, żeby zwijać', 'Potem trzymaj przycisk, żeby zwijać'], ['się zanurzy, i naciśnij E', 'się zanurzy, i dotknij „Zatnij”'], ['Trzymaj E: zwijaj.', 'Trzymaj przycisk: zwijaj.'],
  ['naciśnij E przy otwartych drzwiach', 'dotknij przycisku przy otwartych drzwiach'], ['Naciśnij Esc i w', 'Dotknij Pauzy i w'],
]];
export const tapped = (s, lang) => { if (s) for (const [a, b] of SAY[lang]) if (s.includes(a)) s = s.replace(a, b).trimEnd(); return s; };

// what else a challenge needs: [key, words]; the button counts as held for as long as the finger is on it
const MORE = {
  photos: c => c.up ? [['Minus', ['−', '−']], ['Equal', ['+', '+']], ['KeyC', ['Put away', 'Schowaj']]] : [...(c.helped ? [] : [['KeyH', ['Show the place', 'Pokaż miejsce']]]), ['KeyC', ['Camera', 'Aparat']]],
  basilisk: () => [['KeyQ', ['Mirror', 'Lustro']]], duck: () => [['KeyL', ['Price list', 'Cennik']]], soup: () => [['KeyH', ['Ring Grandma', 'Zadzwoń do babci']]], lost: c => c.goal && !c.told ? [['KeyH', ['Name it', 'Podaj nazwę']]] : [], donut: () => [['KeyL', ['Notebook', 'Notes']]],
  bench: c => c.mode === 'play' && !c.away ? [['KeyR', ['Once more', 'Powtórz']]] : [], kompot: () => [['KeyQ', ['◀ Tilt', '◀ Przechyl']], ['KeyE', ['Tilt ▶', 'Przechyl ▶']]],
  fish: c => c.mode === 'wait' ? [['KeyE', ['Strike', 'Zatnij']]] : c.mode === 'reel' ? [['KeyE', ['Hold to reel in', 'Trzymaj: zwijaj']]] : [],
};
export const HELP = [
  [['Left half', 'Lewa połowa'], ['Drag to walk, all the way to run or to ride a scooter faster', 'Przesuń, żeby iść, do końca, żeby biec albo szybciej jechać hulajnogą']],
  [['Right half', 'Prawa połowa'], ['Drag to look around', 'Przesuń, żeby się rozejrzeć']],
  [['Blue button', 'Niebieski przycisk'], ['Talk, read, use, take a scooter', 'Rozmawiaj, czytaj, użyj, weź hulajnogę']],
  [['Objective', 'Cel'], ['Tap for the phone: map, Böber, messages', 'Dotknij, żeby wyjąć telefon: mapa, Böber, wiadomości']],
  [['White-rimmed buttons', 'Pozostałe przyciski'], ['Get off, and whatever a challenge needs', 'Zsiadanie i to, czego wymaga wyzwanie']],
  [['Conversation', 'Rozmowa'], ['Tap anywhere for the next line', 'Dotknij gdziekolwiek, żeby słuchać dalej']],
];

export class Touch {
  // g: G, chal(): the challenges, lang(), turn(dx, dy): looks around by so many pixels, wake(): lets the sound start, pause(), changed(): the words on the screen have to be written again
  constructor(g) {
    this.g = g; this.on = false; this.f = this.r = 0; this.stick = this.eye = null; this.down = new Set();
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { this.use(true); g.wake(); } else if (e.pointerType === 'mouse') this.use(false); }, true);
    for (const n of ['touchend', 'click']) addEventListener(n, () => { if (this.on) g.wake(); }, { capture: true, passive: true }); // a phone lets sound start when the finger goes up, not when it goes down
    addEventListener('keydown', e => { if (e.isTrusted && !e.target.closest?.('input,textarea')) this.use(false); }, true);
    const v = $('view'); v.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // no made-up mouse, no magnifying glass
    v.addEventListener('pointerdown', e => this.start(e)); addEventListener('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => this.end(e, n === 'pointerup'));
    this.key($('key'), () => CODE[$('kK').textContent]); this.key($('skip'), () => 'Space'); this.key($('fast'), () => 'ShiftLeft'); this.key($('tRide'), () => 'KeyF');
    this.quiet($('pads')); $('pads').addEventListener('pointerdown', e => { const d = e.target.closest('#pads>div:last-child>div'); if (this.on && d) { e.preventDefault(); this.tap('Digit' + (1 + [...d.parentElement.children].indexOf(d))); } }); // drawn anew with every note, so the box listens for them
    $('tPause').onclick = () => g.pause(); $('dock').onclick = () => { if (this.on && g.G.mode === 'play' && !g.G.busy) this.tap('KeyT'); }; $('film').onclick = () => { if (g.G.mode === 'film') this.tap('Space'); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.drop(); if (this.on) g.pause(); } }); addEventListener('blur', () => this.drop());
    document.addEventListener('gesturestart', e => { if (this.on) e.preventDefault(); }); // Safari would zoom the page
    if (HANDY) this.use(true);
  }
  use(on) { if (on === this.on || this.g.G.vr) return; this.on = on; this.drop(); document.documentElement.classList.toggle('touch', on); const m = $('mini'); m.width = on ? 264 : 480; m.height = on ? 200 : 330; if (on) document.exitPointerLock?.(); this.g.changed(); }

  // as if a key was pressed, so the game needs only one set of rules
  press(code, on) { if (on === this.down.has(code)) return; if (on) this.down.add(code); else this.down.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code })); }
  tap(code) { this.press(code, true); this.press(code, false); }
  quiet(e) { e.addEventListener('touchstart', t => { if (this.on && t.cancelable) t.preventDefault(); }, { passive: false }); } // no click when the finger goes up: it would land on whatever the button has just opened, such as a station in the metro
  key(e, code) { // a button that can be held
    let was = null; const off = () => { if (was) this.press(was, false); was = null; e.classList.remove('held'); };
    e.addEventListener('pointerdown', p => { if (!this.on) return; p.preventDefault(); off(); was = code(); if (!was) return; e.classList.add('held'); try { e.setPointerCapture(p.pointerId); } catch { } this.press(was, true); });
    this.quiet(e); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, off);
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
    const c = street && this.g.chal()?.on, more = c && MORE[c.id]?.(c) || [];
    set('tPause', play); set('tRide', street && G.ride); this.more(more);
    const up = id => $(id).classList.contains('on') ? 1 : 0, n = up('tRide') ? 2 : up('key'), m = Math.max(2, n + (more.length ? 1 : 0) + (up('pads') ? 3 : 0)); // how many rows of buttons there are: the others and the hints go above them
    if (n !== this.n) $('hud').style.setProperty('--n', this.n = n); if (m !== this.m) $('hud').style.setProperty('--m', this.m = m);
    if (c?.zoom) { const z = (this.down.has('Minus') ? 1 : 0) - (this.down.has('Equal') ? 1 : 0); if (z) c.zoom(z * 14); }
  }
  more(list) { // the buttons of a challenge; the same ones stay, or a held one would be let go when its words change
    const box = $('tMore'), sig = list.map(l => l[0]).join(), l = this.g.lang(); if (sig !== this.sig) { this.sig = sig; for (const c of ['KeyC', 'KeyH', 'KeyL', 'KeyQ', 'KeyE', 'KeyR', 'Minus', 'Equal']) if (this.down.has(c)) this.press(c, false); box.replaceChildren(...list.map(([code]) => { const b = document.createElement('button'); b.className = 'tb on'; this.key(b, () => code); return b; })); }
    list.forEach(([, w], i) => { const b = box.children[i]; if (b.textContent !== w[l]) b.textContent = w[l]; });
  }
}
