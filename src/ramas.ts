import * as THREE from 'three';
import { GENS } from './formas/formas';

/**
 * The tree of lives on the page's side: the same sums as `rama` in src/formas/formas.ts, so the camera
 * can ride the way you choose. At each of the first forks you go towards your hand; the other life
 * goes on without you. Going back up undoes the choice, and it can be made again.
 */

const uh = (x: number) => {
  x = Math.imul((x ^ (x >>> 16)) >>> 0, 0x7feb352d) >>> 0;
  x = Math.imul((x ^ (x >>> 15)) >>> 0, 0x846ca68b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};
const h1 = (n: number) => (uh(n >>> 0) >>> 8) / 16777216;
const largo = (n: number) => 2.3 * 0.865 ** n;

export const ELECCIONES = 7;
/** What was chosen: 0 left, 1 right; the rest of the way (after the last choice) is set by chance. */
export const camino: number[] = [];
let resto: number[] = Array.from({ length: GENS }, () => (Math.random() < 0.5 ? 0 : 1));
export const sembrar = (bits: number[]) => { resto = Array.from({ length: GENS }, (_, i) => bits[i % bits.length]); camino.length = 0; };
const bit = (n: number) => camino[n - 1] ?? resto[n];
/** The way as the shader takes it. */
export const comoBits = () => { let b = 0; for (let n = 1; n < GENS; n++) b |= bit(n) << (GENS - 1 - n); return b; };

interface Tramo { o: THREE.Vector3; d0: THREE.Vector3; d: THREE.Vector3; r: THREE.Vector3; u: THREE.Vector3; L: number }
/** The segments of a way (yours, or another that leaves it at fork `otra`). */
export function segmentos(otra = -1): Tramo[] {
  const out: Tramo[] = [];
  const o = new THREE.Vector3();
  let d = new THREE.Vector3(0, 0, -1), r = new THREE.Vector3(1, 0, 0), u = new THREE.Vector3(0, 1, 0), code = 1;
  for (let n = 0; n < GENS; n++) {
    let d0 = d.clone();
    if (n > 0) {
      const b = n === otra ? 1 - bit(n) : bit(n);
      code = code * 2 + b;
      const th = (b ? 1 : -1) * (0.4 + 0.16 * h1(code * 13 + 5)), ro = (n < 7 ? 0.35 : 1.35) * (h1(code * 29 + 11) - 0.5) * 2, le = 0.3 * (h1(code * 41 + 3) - 0.5) * 2;
      d0 = d.clone();
      const mez = (a: THREE.Vector3, ka: number, b2: THREE.Vector3, kb: number) => a.clone().multiplyScalar(ka).addScaledVector(b2, kb);
      const dn = mez(d, Math.cos(th), r, Math.sin(th)), rn = mez(r, Math.cos(th), d, -Math.sin(th));
      const dm = mez(dn, Math.cos(le), u, Math.sin(le)), um = mez(u, Math.cos(le), dn, -Math.sin(le));
      d = dm; r = mez(rn, Math.cos(ro), um, Math.sin(ro)); u = mez(um, Math.cos(ro), rn, -Math.sin(ro));
    }
    const L = largo(n);
    out.push({ o: o.clone(), d0, d: d.clone(), r: r.clone(), u: u.clone(), L });
    o.addScaledVector(d0, L * 0.42).addScaledVector(d, L * 0.58);
  }
  return out;
}
/** The place on a way at `s` forks from the root (3.5: half way along the segment after the third fork). */
export function lugar(seg: Tramo[], s: number) {
  const n = Math.min(seg.length - 1, Math.max(0, Math.floor(s))), k = Math.min(1, Math.max(0, s - n)), { o, d0, d, L } = seg[n], j = 1 - k;
  const a = o.clone().addScaledVector(d0, L * 0.42), z = a.clone().addScaledVector(d, L * 0.58);
  return o.clone().multiplyScalar(j * j).addScaledVector(a, 2 * j * k).addScaledVector(z, k * k);
}
/** Which way is up there, smoothly. */
export function arriba(seg: Tramo[], s: number) {
  const n = Math.min(seg.length - 1, Math.max(0, Math.floor(s))), k = Math.min(1, Math.max(0, s - n));
  return (seg[Math.max(0, n - 1)].u).clone().lerp(seg[n].u, k * k * (3 - 2 * k)).normalize();
}
