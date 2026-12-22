// The inside of the taxi, for the passenger in a headset. Forward is +z, left is +x; the passenger sits in the back, on the right.
import * as THREE from '../lib/three.module.min.js';
import { merge } from '../world.js';
import { Person } from '../actors.js';

export const SEAT = [-.36, 1.25, -.66]; // where the eyes are

export class Cab {
  constructor(people, name, canvasTex) {
    this.people = people; this.crew = {}; const list = [], cols = [], add = (g, c) => { list.push(g); cols.push(c); };
    const box = (w, h, d, x, y, z, c, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); add(g, c); };
    const bar = (a, b, w, c) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), g = new THREE.BoxGeometry(w, w, p.distanceTo(q) + w * .6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.clone().sub(p).normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); add(g, c); };
    const dark = '#3a3f45', trim = '#23272b', seat = '#8d7d68', head = '#d9d5ca', teal = '#12a08a';
    box(1.7, .05, 2.75, 0, .3, -.05, trim); box(1.7, .62, .06, 0, .6, -1.42, dark); box(1.6, .04, .42, 0, .92, -1.4, trim); // floor, back wall, parcel shelf
    for (const s of [-1, 1]) {
      box(.07, .56, 2.7, s * .87, .6, -.05, dark); box(.1, .035, 2.7, s * .86, .895, -.05, trim); box(.09, .05, .55, s * .8, .68, -.62, seat); box(.09, .05, .55, s * .8, .68, .4, seat); box(.03, .03, .13, s * .815, .8, -.3, '#c4c8cc'); box(.03, .03, .13, s * .815, .8, .72, '#c4c8cc'); // doors with rests and handles
      bar([s * .86, .92, 1.3], [s * .7, 1.5, .62], .055, trim); bar([s * .87, .9, -.08], [s * .71, 1.5, -.1], .075, trim); bar([s * .86, .9, -1.35], [s * .7, 1.49, -1.02], .1, trim); bar([s * .7, 1.5, .62], [s * .7, 1.5, -1.02], .05, trim); // pillars and the edge of the roof
      box(.5, .13, .5, s * .41, .47, .44, seat); // front seats: a soft back, a headrest on two rods
      { const q = new THREE.CapsuleGeometry(.07, .3, 4, 10); q.rotateZ(Math.PI / 2); q.scale(1.02, 3.6, 1); q.rotateX(-.12); q.translate(s * .41, .7, .17); add(q, seat); const h = new THREE.CapsuleGeometry(.055, .12, 4, 10); h.rotateZ(Math.PI / 2); h.scale(1, 1.05, .8); h.translate(s * .41, 1.07, .12); add(h, seat); for (const e of [-.05, .05]) box(.012, .12, .012, s * .41 + e, .98, .13, '#c4c8cc'); }
      box(.17, .11, .12, s * 1.0, 1.0, 1.08, teal); box(.14, .085, .01, s * 1.0, 1.0, 1.014, '#9fb2bd'); // mirrors
    }
    for (const s of [-1, 1]) box(.2, .04, 1.68, s * .61, 1.54, -.2, head); for (const [z, d] of [[.53, .22], [-.93, .22]]) box(1.44, .04, d, 0, 1.54, z, head); // the roof has a big window
    bar([-.7, 1.5, .62], [.7, 1.5, .62], .05, trim); bar([-.7, 1.49, -1.02], [.7, 1.49, -1.02], .05, trim); // roof
    box(1.5, .14, .5, 0, .5, -.95, seat); box(1.5, .55, .12, 0, .78, -1.27, seat, -.15); // back seat
    box(1.66, .3, .42, 0, .74, 1.12, dark); box(1.7, .03, .55, 0, .9, 1.16, trim); box(.24, .4, .9, 0, .5, .5, trim); box(.42, .1, .05, .4, .99, .93, trim); box(.23, .07, .03, 0, 1.4, .62, trim); // dashboard, console, dials, mirror
    box(1.62, .05, .95, 0, .84, 1.82, teal, .06); // the bonnet, seen through the windscreen
    const wheel = new THREE.TorusGeometry(.18, .016, 8, 28); wheel.rotateX(-.35); wheel.translate(.4, .95, .74); add(wheel, trim); bar([.4, .94, .75], [.4, .85, .95], .05, trim); box(.33, .035, .02, .4, .95, .74, trim, -.35);
    const g = this.g = new THREE.Group(), inside = new THREE.Mesh(merge(list, cols), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, envMapIntensity: 2.2 })); g.add(inside);
    // the glass is only a hint, so that the view stays clear
    const pane = [], quad = (a, b, c, d) => pane.push(...a, ...b, ...c, ...a, ...c, ...d); quad([-.86, .92, 1.3], [.86, .92, 1.3], [.7, 1.5, .62], [-.7, 1.5, .62]); quad([-.86, .9, -1.35], [.86, .9, -1.35], [.7, 1.49, -1.02], [-.7, 1.49, -1.02]); quad([-.52, 1.54, .43], [.52, 1.54, .43], [.52, 1.54, -.83], [-.52, 1.54, -.83]); for (const s of [-1, 1]) quad([s * .87, .9, 1.3], [s * .87, .9, -1.35], [s * .7, 1.5, -1.02], [s * .7, 1.5, .62]);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pane, 3)); const glass = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: '#cfe6ea', transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })); glass.renderOrder = 5; g.add(glass);
    // the screen on the dashboard
    const t = canvasTex(256, 144, (c, w, h) => { c.fillStyle = '#0c6f60'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 italic 76px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 4, w - 24); }), s = new THREE.Mesh(new THREE.PlaneGeometry(.26, .146), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); s.position.set(0, 1, .88); s.rotation.y = Math.PI; g.add(s); g.visible = false;
  }
  // puts the right driver at the wheel
  board(who) {
    const id = /a$/.test(who) ? 'f001' : 'm002', q = this.crew[id] ??= new Person(this.people()[id]); for (const k in this.crew) this.crew[k].root.removeFromParent(); q.root.position.set(.4, -.03, .4); q.root.rotation.y = 0; this.g.add(q.root); this.driver = q;
  }
  tick(dt, ride) { this.g.position.set(ride.x, ride.y, ride.z); this.g.rotation.y = ride.a || 0; this.driver.tick(dt, 0, 'sit type'); }
}
