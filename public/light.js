// The light of the day. The game itself always plays at 16:20; only the film at the start runs through the hours before it.
import * as THREE from './lib/three.module.min.js';

export const NIGHT = { value: 0 }; // 1 in the dark: windows are lit and glass has no bright sky to reflect
export const DAWN = { value: 0 }; // 1 when the sun is near the horizon and the sky is pink
export const END = 16 + 1 / 3;
const RISE = 5.3, SET = 20.2, step = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp;

export class Daylight {
  // SUN: the direction to the sun, changed in place, so everything that uses it follows
  constructor({ scene, sun, hemi, SUN }) {
    Object.assign(this, { scene, sun, hemi, SUN }); this.base = { dir: SUN.clone(), color: sun.color.clone(), power: sun.intensity, hemi: hemi.intensity, sky: hemi.color.clone(), fog: scene.fog.color.clone(), env: .2 };
    this.high = Math.asin(SUN.y) / Math.sin(Math.PI * (END - RISE) / (SET - RISE)); this.turn = Math.atan2(SUN.z, SUN.x);
    this.c = Object.fromEntries(Object.entries({ red: '#ff7f45', blue: '#4a68a8', dark: '#26365a', pink: '#dba08c' }).map(([k, v]) => [k, new THREE.Color(v)]));
  }
  set(h) {
    const b = this.base, el = this.high * Math.sin(Math.PI * (h - RISE) / (SET - RISE)), a = this.turn * (h - RISE) / (END - RISE), deg = el * 180 / Math.PI;
    this.SUN.set(Math.cos(el) * Math.cos(a), Math.sin(el), Math.cos(el) * Math.sin(a));
    const day = step(deg, -4, 13), low = 1 - step(deg, 5, 26); NIGHT.value = 1 - step(deg, -4, 8); DAWN.value = low;
    this.sun.intensity = b.power * step(deg, -.5, 14); this.sun.color.copy(b.color).lerp(this.c.red, low * .8); this.hemi.intensity = mix(.5, b.hemi, day); this.hemi.color.copy(this.c.blue).lerp(b.sky, day);
    this.scene.fog.color.copy(this.c.dark).lerp(this.c.pink, step(deg, -5, 5)).lerp(b.fog, 1 - low); this.scene.environmentIntensity = mix(.035, b.env, day);
  }
  reset() { const b = this.base; this.SUN.copy(b.dir); NIGHT.value = DAWN.value = 0; this.sun.intensity = b.power; this.sun.color.copy(b.color); this.hemi.intensity = b.hemi; this.hemi.color.copy(b.sky); this.scene.fog.color.copy(b.fog); this.scene.environmentIntensity = b.env; }
}
