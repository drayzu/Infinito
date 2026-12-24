import * as THREE from 'three';
import { clamp, smoothstep as ss } from './engine/math';
import type { Forma, Paso } from './motor/enjambre';
import type { Cielo, Luz } from './motor/luces';
import { bloque, burbujas, caida, cerebros, espejo, fractal, miradas, motas, red, regiones, tierra, vidas } from './formas/formas';
import { arriba, lugar, segmentos } from './ramas';

/**
 * The journey: which form the swarm is at each beat, and from where it is seen. A stretch begins when
 * the swarm starts to leave the form before it; its own beats (`b`) count from there. Each has its own
 * origin in the world, so the camera never jumps.
 *
 * What depends on the visitor (their hand, the other one, the way they chose) comes in `VIVO`, which
 * the page keeps (src/main.ts); everything else is a function of the beat.
 */

export type V3 = [number, number, number];
/** beat, camera, what it looks at, lens (degrees), how open the lens is (blur out of focus). */
type Clave = [b: number, cam: V3, mira: V3, fov: number, ap: number];
export interface Vista { pos: THREE.Vector3; mira: THREE.Vector3; fov: number; ap: number; up: THREE.Vector3 }

export interface Tramo {
  id: string;
  forma: Forma;
  desde: number;
  paso: Paso;
  origen?: V3;
  via: Clave[];
  /** A camera of its own, instead of `via` (in the stretch's frame). */
  camara?: (b: number) => Vista;
  q?: (b: number) => [number, number, number, number];
  gana?: number;
  cielo: Cielo;
  luces?: (b: number, t: number) => Luz[];
  /** Your light: where (local) and how strong; hidden if absent. */
  tu?: (b: number, t: number) => [number, number, number, number];
  /** Bloom: strength, radius, threshold; exposure. */
  film?: [number, number, number, number];
}

export const FIN = 414;

/** The visitor: their hand (−1 … 1), you and the other one in the mirror (w: how much there is of each). */
export const VIVO = { mx: 0, my: 0, yo: new THREE.Vector4(-1.35, 0, 0, 1), el: new THREE.Vector4(1.35, 0, 0, 1), seg: segmentos(), asp: 16 / 9 };

const NEGRO: Cielo = { arriba: [0.0012, 0.0011, 0.0026], abajo: [0.0012, 0.0010, 0.0018], nube: 0.3, estrellas: 0 };
const ESTRELLAS: Cielo = { arriba: [0.0022, 0.0018, 0.0060], abajo: [0.0020, 0.0014, 0.0034], nube: 0.7, estrellas: 0.5 };
const VIOLETA: Cielo = { arriba: [0.0052, 0.0030, 0.0150], abajo: [0.0022, 0.0020, 0.0080], nube: 1.0, estrellas: 0 };
const NADA: Cielo = { arriba: [0, 0, 0], abajo: [0, 0, 0], nube: 0, estrellas: 0 };

const r = (a: number, b: number, x: number) => clamp((x - a) / (b - a), 0, 1);
const pulso = (t: number, k = 1.35) => 0.92 + 0.16 * Math.sin(t * k);

// ---------------------------------------------------------------- II: the ride

const D_VIDAS = 91.5;
/** The forks you choose at. */
export const CRUCE_N = 6;
/** How far along the way you are (in forks) at beat b: slow before each fork, quick through it. */
const avance = (b: number) => {
  if (b < 13) return 0.92 * ss(-6, 13, b) ** 1.4;
  const x = 0.92 + (Math.min(b, 32.5) - 13) * 0.32;
  return x + 0.095 * Math.sin(2 * Math.PI * x) + 0.095 * 0.48 * (1 - ss(13, 14.5, b));
};
/** At which beat the way is at fork n (minus `antes`). */
export const beatCruce = (n: number, antes = 0) => { let a = 0, z = 33; for (let i = 0; i < 24; i++) { const m = (a + z) / 2; if (avance(m) < n - antes) a = m; else z = m; } return D_VIDAS + a; };
export const DECIDE = Array.from({ length: CRUCE_N }, (_, i) => beatCruce(i + 1, 0.3));
/** How many forks are behind you at journey beat P. */
export const elegidasEn = (P: number) => DECIDE.filter((d) => P >= d).length;

const Y = new THREE.Vector3(0, 1, 0);
function paseo(b: number): Vista {
  const s = avance(b), seg = VIVO.seg, k = 0.865 ** s;
  const atras = s - 0.62, up = arriba(seg, s);
  const pos = lugar(seg, atras);
  if (atras < 0) pos.z -= atras * 2.3;
  pos.addScaledVector(up, 0.36 * k);
  const mira = lugar(seg, s + 0.24);
  // Then up and away, until the whole tree is seen, its root below.
  const w = ss(32.6, 40.5, b), lejos = 20.5 + 10 * r(40, 47, b);
  const p2 = new THREE.Vector3(1.6 * Math.sin((b - 40) * 0.1), lejos, -6.0), m2 = new THREE.Vector3(0, 0, -7.4);
  // (An arc, so the camera does not cross the branches in a straight line.)
  const p = pos.clone().lerp(p2, w); p.z += 5.5 * Math.sin(Math.PI * w) * (1 - w);
  return { pos: p, mira: mira.lerp(m2, ss(32.6, 38.5, b)), fov: 52 - 8 * w, ap: 0.004 * (1 - w), up: up.lerp(new THREE.Vector3(0, 0, -1), w).normalize() };
}

// ---------------------------------------------------------------- the stretches

const O_BUR: V3 = [0, 0, -7.4];
const O_AGU: V3 = [0, 0, -31.4];
/** The camera ends its fall 1.2 from the hole's centre; the new universe opens 6 ahead of there. */
const O_REB: V3 = [0, 0, -36.2];
const O_CEL: V3 = [0, 0, -66.0];
/** The corridor of instants, in V's frame: how many, and how far apart. */
export const PASILLO = { n: 26, paso: 1.02, alto: 1.0 };
const Z0 = -(PASILLO.n - 1) * PASILLO.paso;
/** From where a frame of height 1 fills a lens of 46°. */
const LLENA = 0.5 / Math.tan((23 * Math.PI) / 180);

const flash = (b: number) => Math.exp(-Math.pow((b - 1.6) * 0.75, 2));

/** The Sun: once the web has gone, until the corridor. */
const sol = (b: number) => r(1.8, 4.4, b) * (1 - r(19, 23, b));

export const TRAMOS: Tramo[] = [
  {
    id: 'aqui', gana: 1, forma: motas, desde: 0, paso: { dura: 0 },
    via: [[0, [0, 0, 6.6], [0, -0.25, 0], 38, 0], [6, [0, 0, 5.8], [0, -0.06, 0], 38, 0.004], [20, [0.5, 0.2, 5.2], [0, 0, 0], 38, 0.006], [31, [0, 0, 6.4], [0, 0, 0], 38, 0.004]],
    q: (b) => [ss(-1, 5, b), VIVO.mx * 0.34, VIVO.my * 0.22, 0],
    cielo: NEGRO, tu: (_, t) => [VIVO.mx * 0.34, VIVO.my * 0.22, 0, 1.25 * pulso(t)],
  },
  {
    id: 'tierra', gana: 0.10, forma: tierra, desde: 31, paso: { dura: 5, reparto: 1.1, barre: 1.2, grano: 0.5, brasa: 0.3 },
    via: [[0, [0, 0, 6.4], [0, 0, 0], 38, 0.003], [3, [0.3, 0.3, 4.6], [0.2, 0.1, 0], 38, 0.003], [6, [0.9, 0.7, 4.9], [-0.7, -0.05, 0], 38, 0.001], [11, [2.4, 1.6, 12], [-0.4, 0, 0], 38, 0], [16, [3, 3, 30], [0, 0, 0], 40, 0]],
    q: () => [0, 0, 0, 1.75],
    cielo: ESTRELLAS, tu: (b, t) => [0.42 * r(0, 4, b), 0.36 * r(0, 4, b), 1.72 * r(0, 4, b), pulso(t) * (1.2 - 0.3 * r(6, 12, b))],
    film: [0.5, 0.6, 0.16, 1.12],
  },
  {
    id: 'red', gana: 0.036, forma: red, desde: 41.6, paso: { dura: 5.5, reparto: 1.3, barre: 2.2, grano: 0.25, brasa: 0.25, orden: 'centro' },
    via: [[0, [0.6, 0.5, 2.0], [0, 0, 0], 44, 0.004], [4, [1.2, 1.0, 4.4], [0, 0, 0], 42, 0.008], [9, [-1.6, 1.5, 7.2], [0, 0, 0], 40, 0.004], [14, [-3.0, 2.2, 12], [0, 0, 0], 42, 0]],
    q: (b) => [1, 0, r(4, 7, b), 2.35],
    cielo: VIOLETA, tu: (_, t) => [0, 0, 0, 0.9 * pulso(t)],
    film: [0.6, 0.66, 0.14, 1.1],
  },
  {
    id: 'regiones', gana: 0.20, forma: regiones, desde: 51.4, paso: { dura: 5.5, reparto: 1.1, barre: 1.8, grano: 0.25, brasa: 0.2, orden: 'centro' },
    via: [[0, [-0.9, 0.7, 3.4], [0, 0, 0], 44, 0.003], [5, [-1.2, 1.4, 6.0], [0.2, 0, -4], 54, 0.003], [10, [1.4, 1.5, 2.2], [1.7, 0.6, -9], 58, 0.003], [14.5, [1.55, 1.5, -4.0], [1.55, 1.2, -16], 56, 0.003], [18, [1.55, 1.5, -8], [1.55, 1.5, -20], 50, 0.003]],
    q: () => [0, 0, 0, 0],
    cielo: { ...VIOLETA, nube: 0.5 }, tu: (b, t) => [0, 0, 0, 0.9 * pulso(t) * (1 - r(8, 11, b))],
    film: [0.62, 0.66, 0.13, 1.1],
  },
  {
    id: 'espejo', gana: 0.085, forma: espejo, desde: 64.4, origen: [1.55, 1.5, -14], paso: { dura: 4, reparto: 1.0, barre: 1.0, grano: 0.5, brasa: 0.25 },
    via: [[0, [0, 0, 8.0], [0, 0, 0], 40, 0.002], [3.5, [0, 0.05, 7.2], [0, 0.05, 0], 40, 0.003], [8, [-0.5, 0.2, 7.0], [0, 0.05, 0], 40, 0.004], [11, [-3.6, 1.0, 5.4], [0.1, 0, 0], 40, 0.008], [14.4, [-3.2, 0.8, 5.6], [0.3, 0, 0], 40, 0.008], [17.5, [-0.6, 0.3, 6.4], [0.1, 0.05, 0], 40, 0.006], [22, [0, 0.15, 6.0], [0, 0.05, 0], 40, 0.004], [27, [0, 0, 5.0], [0, 0, 0], 40, 0.002], [31, [0, 0, 5.4], [0, 0, 0], 40, 0.002]],
    q: (b) => [1 - r(22.5, 26, b), 1, r(17.6, 22, b) * (1 - r(21, 22.5, b)), ss(23.5, 26.5, b)],
    cielo: { arriba: [0.0032, 0.0026, 0.0120], abajo: [0.0018, 0.0034, 0.0064], nube: 0.8, estrellas: 0 },
    luces: (b, t) => { const e = VIVO.el, k = 1.15 * r(3, 5, b) * e.w * pulso(t); return [{ p: [e.x, e.y, e.z], r: 0.022, c: [0.72 * k, 1.75 * k, 1.42 * k] }]; },
    tu: (b, t) => { const w = r(0, 4, b), y = VIVO.yo; return [y.x * w, y.y * w, y.z * w, 1.15 * pulso(t)]; },
    film: [0.6, 0.62, 0.14, 1.1],
  },
  {
    id: 'vidas', gana: 0.30, forma: vidas, desde: D_VIDAS, paso: { dura: 4, reparto: 0.9, barre: 0.8, grano: 0.7, brasa: 0.3, orden: 'centro' },
    via: [], camara: paseo,
    q: (b) => [Math.max(avance(b) + 0.25 + 3.4 * r(9, 17, b), 0) + (15 - 10.9) * ss(31, 40, b), 0.42 + 0.85 * r(33, 40, b), r(35, 40, b), r(40.5, 45, b)],
    tu: (b, t) => { const p = lugar(VIVO.seg, avance(b)); return [p.x, p.y, p.z, (1.1 + 0.4 * r(34, 40, b)) * pulso(t)]; },
    cielo: { arriba: [0.0034, 0.0022, 0.0100], abajo: [0.0028, 0.0018, 0.0060], nube: 0.8, estrellas: 0.06 },
    film: [0.62, 0.62, 0.13, 1.1],
  },
  {
    id: 'burbujas', gana: 0.20, forma: burbujas, desde: 138.8, origen: O_BUR, paso: { dura: 5, reparto: 1.2, barre: 2.0, grano: 0.25, brasa: 0.2, orden: 'borde' },
    via: [[0, [0, 6.4, 3.5], [0, 0, 0], 44, 0.003], [5, [1.4, 1.5, 6.4], [0.7, 0.1, -1], 44, 0.004], [9, [2.2, 1.4, 4.6], [2.6, 0.5, -2], 46, 0.005], [13, [2.7, 1.3, 1.6], [4.6, 0.9, -3.4], 48, 0.008], [17.5, [3.7, 1.1, -0.9], [4.8, 0.8, -4.4], 50, 0.010], [21.5, [1.6, -0.6, -4.0], [-1.2, -1.7, -8.4], 48, 0.010], [25.5, [0.6, -1.0, -5.8], [-1.6, -1.8, -9.0], 48, 0.010], [28.6, [-2.2, 1.0, -1.2], [-6.4, 1.8, -5.0], 46, 0.006], [32.5, [-2.8, 1.4, -1.0], [-6.4, 1.8, -5.0], 46, 0.006], [37, [2.0, 3.6, 13.5], [0, 0, -8], 50, 0.002], [41.5, [1.2, 2.2, 11], [0, 0, -4], 48, 0.002], [45, [0.6, 0.6, 4.2], [0, 0, 0], 42, 0.008], [49, [0.15, 0.1, 1.5], [0, 0, -1], 44, 0.010], [53, [0, 0, 0.4], [0, 0, -4], 46, 0.008]],
    q: (b) => [r(1, 7, b), r(33, 38, b) * (1 - r(46, 50, b)), ss(26.4, 28.6, b) * (1 - ss(30.2, 32.6, b)), r(43, 46.5, b)],
    luces: (b) => { const k = Math.exp(-Math.pow((b - 27.2) * 1.0, 2)); return [{ p: [-6.4, 1.8, -5.0], r: 0.30, c: [2.6 * k, 1.8 * k, 1.9 * k], rayos: 0.7 }]; },
    tu: (b, t) => [0, 0, 0, pulso(t) * (1.0 - 0.4 * r(8, 12, b) + 0.5 * r(40, 44, b))],
    cielo: VIOLETA, film: [0.62, 0.66, 0.13, 1.1],
  },
  {
    id: 'agujero', gana: 0.30, forma: caida, desde: 189.6, origen: O_AGU, paso: { dura: 5, reparto: 1.2, barre: 3.0, grano: 0.2, brasa: 0.15 },
    via: [[0, [0, 0.8, 24.4], [0, 0, 0], 46, 0], [5, [3.6, 3.0, 21], [-1.0, 0, 0], 44, 0], [11, [-3.6, 2.6, 15.5], [0.9, 0.0, 0], 44, 0], [14, [-2.0, 1.5, 10.5], [0.1, 0, 0], 48, 0], [16.6, [0, 0.7, 5.4], [0, 0, 0], 58, 0], [18.6, [0, 0.12, 2.4], [0, 0, -2], 66, 0], [20.6, [0, 0, 1.3], [0, 0, -8], 60, 0], [23.5, [0, 0, 1.2], [0, 0, -4.8], 46, 0], [27, [0, 0, 1.2], [0, 0, -4.8], 46, 0]],
    q: (b) => [0.02 * b + 0.16 * r(14, 22, b) ** 2, ss(15.8, 18.4, b), r(17.6, 22.4, b) ** 0.7, 0],
    tu: (b, t) => [0.0, 0.0, 14 - 20 * r(4, 20, b), 0.9 * pulso(t) * r(2, 5, b) * (1 - r(12, 15, b))],
    luces: (b) => { const k = r(19, 22.4, b) ** 2; return [{ p: [0, 0, -4.8], r: 0.006 + 0.008 * k, c: [1.5 * k, 1.2 * k, 1.1 * k], rayos: 0.5 * k }]; },
    cielo: { arriba: [0, 0, 0], abajo: [0, 0, 0], nube: 0, estrellas: 0 }, film: [0.36, 0.6, 0.24, 1.1],
  },
  {
    id: 'rebote', gana: 0.045, forma: red, desde: 212.6, origen: O_REB, paso: { dura: 2.2, reparto: 0.5, barre: 0.3, grano: 0.8, brasa: 0.4, orden: 'centro' },
    via: [[0, [0, 0, 6], [0, 0, 0], 46, 0], [3, [0, 0, 6.2], [0, 0, 0], 52, 0.004], [8, [0.8, 0.5, 5.6], [0, 0, 0], 50, 0.005], [14, [2.4, 1.0, 4.0], [-0.2, 0, -0.6], 50, 0.006], [19, [0.9, 0.7, 5.6], [0, 0, 0], 44, 0.004]],
    q: (b) => [0.02 + 1.55 * (1 - Math.exp(-Math.max(b - 0.7, 0) * 0.40)), 1 - ss(4.2, 9.5, b), 0, 2.4],
    luces: (b) => { const k = flash(b); return [{ p: [0, 0, 0], r: 0.03 + 1.2 * r(0.6, 2.4, b), c: [2.6 * k, 2.0 * k, 1.8 * k], rayos: 1.2 * k }]; },
    cielo: { arriba: [0.008, 0.0046, 0.013], abajo: [0.012, 0.0055, 0.007], nube: 0.8, estrellas: 0 }, film: [0.72, 0.72, 0.13, 1.14],
    tu: (b, t) => [0, 0, 0, pulso(t) * r(5, 8, b)],
  },
  {
    id: 'bloque', gana: 0.20, forma: bloque, desde: 231, origen: O_REB, paso: { dura: 4.4, reparto: 1.1, barre: 1.3, grano: 0.4, brasa: 0.2 },
    via: [[0, [0.9, 0.8, 5.8], [0, 0, 0], 44, 0.003], [4, [0.6, 1.2, 6.2], [-0.4, -0.1, 0], 42, 0.004], [8, [0.9, 0.9, 6.0], [-0.4, -0.1, 0], 42, 0.004], [13, [8.2, 3.2, 8.6], [-0.4, -0.2, -3], 46, 0], [16, [7.2, 2.8, 8.0], [-0.4, -0.2, -6], 48, 0], [19.5, [3.2, 1.5, 5.6], [0.1, 0, -7], 50, 0], [23, [0.9, 0.42, 3.2], [0, 0, -14], 50, 0], [26, [0.1, 0.05, 0.2], [0, 0, -16], 50, 0], [30, [0, 0, -10], [0, 0, -30], 50, 0], [33, [0, 0, Z0 + LLENA + 3.4], [0, 0, Z0 - 6], 47, 0], [35, [0, 0, Z0 + LLENA + 0.7], [0, 0, Z0 - 6], 46, 0], [36.6, [0, 0, Z0 + LLENA + 0.10], [0, 0, Z0 - 6], 46, 0], [38, [0, 0, Z0 + LLENA], [0, 0, Z0 - 6], 46, 0], [40, [0, 0, Z0 + LLENA], [0, 0, Z0 - 6], 46, 0], [46, [0, 0, Z0 + LLENA], [0, 0, Z0 - 6], 46, 0]],
    q: (b) => [ss(8.4, 14, b), 1, r(21, 25, b), 0],
    luces: (b) => [{ p: [0, 0, 0], r: 0.25, c: [1.1 * sol(b), 0.7 * sol(b), 0.34 * sol(b)], rayos: 0.5 }],
    tu: (b, t) => { const th = 0.35 * t; return [Math.cos(th) * 1.75, Math.sin(th) * 1.75, 0, pulso(t) * r(2, 5, b) * (1 - r(23, 25, b))]; },
    cielo: { arriba: [0.0026, 0.0026, 0.0090], abajo: [0.0040, 0.0022, 0.0050], nube: 0.7, estrellas: 0 }, film: [0.58, 0.64, 0.14, 1.1],
  },
  {
    id: 'celdas', gana: 0.075, forma: tierra, desde: 272.4, origen: O_CEL, paso: { dura: 4.2, reparto: 1.0, barre: 0.9, grano: 0.5, brasa: 0.3 },
    via: [[0, [0, 0, 6.6], [0, 0, 0], 44, 0.002], [4.5, [-0.6, 0.6, 4.9], [-0.7, -0.1, 0], 40, 0.001], [9, [0.6, 0.8, 4.4], [-0.6, -0.1, 0], 40, 0.001], [14, [1.6, 1.1, 4.8], [-0.3, 0, 0], 42, 0.002], [22, [2.6, 1.4, 5.2], [-0.2, 0, 0], 42, 0.002], [30, [3.2, 0.9, 5.4], [-0.1, 0, 0], 42, 0.002], [35, [2.6, 0.5, 5.2], [0, 0, 0], 42, 0.002]],
    q: (b) => [ss(6.5, 9.5, b), r(6.5, 12, b), 0.10 * ss(9, 14, b) + 0.18 * ss(15, 27, b), 1.85],
    tu: (b, t) => [0.42, 0.36, 1.95 + 0.2 * r(10, 26, b), pulso(t) * r(2, 5, b)],
    cielo: { arriba: [0.0022, 0.0022, 0.0100], abajo: [0.0030, 0.0018, 0.0070], nube: 0.4, estrellas: 0.2 }, film: [0.55, 0.62, 0.15, 1.12],
  },
  {
    id: 'cerebros', gana: 0.10, forma: cerebros, desde: 302.8, origen: O_CEL, paso: { dura: 5, reparto: 1.2, barre: 2.0, grano: 0.25, brasa: 0.1 },
    via: [[0, [2.8, 0.6, 5.2], [0, 0, 0], 42, 0.002], [4, [2.8, 0.6, 5.6], [-0.5, 0, 0], 44, 0.003], [9, [2.7, 0.6, 3.0], [-0.55, -0.1, 0], 42, 0.012], [13.6, [2.4, 0.3, 2.2], [-0.45, -0.05, 0], 42, 0.014], [17, [0.4, 0.8, 9.0], [0, 0, -2], 48, 0.004], [22, [-0.6, 0.4, 7.4], [0, 0, -4], 50, 0.004], [27, [0, 0, 5], [0, 0, 0], 46, 0]],
    q: (b) => [ss(7.2, 10.4, b) * (1 - ss(13.2, 15.6, b)), r(14.4, 18, b), r(9.5, 11, b), 0],
    tu: (b, t) => [0.1, 0.1, 0.1, pulso(t) * (0.15 + 0.85 * r(9, 11, b)) * (1 - 0.6 * r(14, 17, b))],
    cielo: { arriba: [0.0020, 0.0022, 0.0066], abajo: [0.0020, 0.0016, 0.0034], nube: 0.6, estrellas: 0.05 }, film: [0.6, 0.64, 0.14, 1.1],
  },
  {
    id: 'fractal', gana: 0.36, forma: fractal, desde: 325.2, origen: O_CEL, paso: { dura: 4, reparto: 0.8, barre: 0.6, grano: 0.5, brasa: 0.1 },
    via: [[0, [0, 0, 2.6], [0, 0, 0], 46, 0], [5, [0, 0, 2.42], [0, 0, 0], 46, 0], [22, [0, 0, 2.42], [0, 0, 0], 46, 0]],
    q: (b) => [10.9 * ss(4, 19, b) ** 1.1, 1 - ss(17, 20, b), 1.3 * r(4, 19, b), Math.max(VIVO.asp, 0.9)],
    cielo: NEGRO, film: [0.34, 0.5, 0.3, 1.1],
  },
  {
    id: 'nada', gana: 1, forma: motas, desde: 344, origen: O_CEL, paso: { dura: 3.4, reparto: 1.2, barre: 1.2, grano: 0.3, brasa: 0.0, orden: 'borde' },
    via: [[0, [0, 0, 2.6], [0, 0, 0], 46, 0], [4, [0, 0, 6], [0, 0, 0], 40, 0], [17, [0, 0, 6.6], [0, 0, 0], 38, 0], [30, [0, 0, 6.0], [0, 0, 0], 38, 0.002]],
    q: (b) => [0.8 * r(20, 27, b), VIVO.mx * 0.34, VIVO.my * 0.22, 0],
    // One point. (At 361 something is; before, there is not even black sky.)
    tu: (b, t) => [VIVO.mx * 0.34 * r(18, 24, b), VIVO.my * 0.22 * r(18, 24, b), 0, b < 17 ? 0.0 : (0.35 + 0.9 * r(17, 22, b)) * pulso(t)],
    cielo: NADA, film: [0.6, 0.6, 0.14, 1.1],
  },
  {
    id: 'miradas', gana: 0.30, forma: miradas, desde: 371.6, origen: O_CEL, paso: { dura: 5.5, reparto: 1.3, barre: 1.6, grano: 0.25, brasa: 0.2, orden: 'centro' },
    via: [[0, [0, 0, 6], [0, 0, 0], 38, 0.002], [5, [0, 2.6, 10], [0, 0, -1], 46, 0.003], [10, [2.5, 10.5, 12.5], [0, -0.4, 0.5], 48, 0.002], [15, [0.5, 6.4, 9.6], [0, 0, 0], 46, 0.003], [21, [0, 0.4, 6.4], [0, 0, 0], 40, 0.003], [26, [0, 0, 6.4], [0, 0, 0], 38, 0.002]],
    q: (b) => [ss(0, 6, b), ss(16.4, 22.2, b), r(1, 9, b), 0],
    tu: (_, t) => [VIVO.mx * 0.34, VIVO.my * 0.22, 0, 1.3 * pulso(t)],
    cielo: { arriba: [0.0016, 0.0024, 0.0060], abajo: [0.0014, 0.0022, 0.0040], nube: 0.6, estrellas: 0 }, film: [0.62, 0.66, 0.13, 1.1],
  },
  {
    id: 'uno', gana: 1, forma: motas, desde: 392.6, origen: O_CEL, paso: { dura: 3, reparto: 0.6, barre: 0.3, grano: 0.5, brasa: 0.1 },
    via: [[0, [0, 0, 6.4], [0, 0, 0], 38, 0.002], [6, [0, 0, 5.8], [0, -0.06, 0], 38, 0.003], [21.4, [0, 0, 6.6], [0, -0.25, 0], 38, 0.001]],
    q: () => [1, VIVO.mx * 0.34, VIVO.my * 0.22, 0],
    tu: (_, t) => [VIVO.mx * 0.34, VIVO.my * 0.22, 0, 1.3 * pulso(t)],
    cielo: NEGRO,
  },
];

// ---------------------------------------------------------------- the camera between its keys

/** Through every key, with the speed at each one taken from its neighbours (no stops, no corners). */
export function vista(t: Tramo, b: number): Vista {
  const o = new THREE.Vector3(...(t.origen ?? [0, 0, 0]));
  if (t.camara) { const v = t.camara(b); v.pos.add(o); v.mira.add(o); return v; }
  const K = t.via, x = clamp(b, K[0][0], K[K.length - 1][0]);
  let i = 0;
  while (i < K.length - 2 && x > K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], d = B[0] - A[0], k = (x - A[0]) / d;
  const h00 = 2 * k ** 3 - 3 * k * k + 1, h10 = k ** 3 - 2 * k * k + k, h01 = -2 * k ** 3 + 3 * k * k, h11 = k ** 3 - k * k;
  const val = (f: (c: Clave) => number) => {
    const tan = (j: number) => { const P = K[Math.max(0, j - 1)], N = K[Math.min(K.length - 1, j + 1)]; return (f(N) - f(P)) / Math.max(N[0] - P[0], 1e-6); };
    return h00 * f(A) + h10 * d * tan(i) + h01 * f(B) + h11 * d * tan(i + 1);
  };
  const v = (w: 1 | 2) => new THREE.Vector3(val((c) => c[w][0]), val((c) => c[w][1]), val((c) => c[w][2])).add(o);
  return { pos: v(1), mira: v(2), fov: val((c) => c[3]), ap: Math.max(0, val((c) => c[4])), up: Y.clone() };
}

/** Which stretch is on at beat P, and how far the change into it is (0 … 1). */
export function donde(P: number) {
  let i = 0;
  while (i < TRAMOS.length - 1 && P >= TRAMOS[i + 1].desde) i++;
  const T = TRAMOS[i], w = T.paso.dura ? clamp((P - T.desde) / T.paso.dura, 0, 1) : 1;
  return { i, w: i ? w : 1 };
}

// ---------------------------------------------------------------- what is not the swarm

/** The black hole at beat P: how much of it there is. */
export const agujeroEn = (P: number) => ({ centro: O_AGU, alfa: ss(190.6, 195, P) * (1 - ss(206.8, 208.6, P)), disco: ss(191.4, 196, P) });
/** The frames you have already seen: at which beats they are kept, and when the corridor is on. */
export const INSTANTES = [4.2, 20.8, 38.5, 48.5, 57, 62.5, 70, 76.5, 86, 97, 104.5, 111, 117, 122.5, 128, 133.5, 145.5, 154, 162, 168.5, 177, 184.5, 197.5, 204.5, 217, 224.5];
export const pasillo = (P: number) => ({ alfa: ss(246.4, 249.6, P) * (1 - ss(272.6, 275.4, P)), origen: O_REB, z0: Z0 });
/** The page inside the page: how many floors up, and how coarse the cells of the page are. */
export const munecas = (P: number) => ({ piso: 6 * ss(286.2, 303.0, P), celda: ss(279.6, 283.4, P) * (1 - ss(284.4, 286.6, P)), hay: P > 279.4 && P < 303.2 });
/** Nothing: the page itself goes (buttons, bar, grain). */
export const nada = (P: number) => ss(344.5, 347, P) * (1 - ss(361, 364, P));
