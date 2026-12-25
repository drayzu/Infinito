import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import * as THREE from 'three';
import { clamp, damp, smoothstep as ss } from './engine/math';
import { crearAgujero } from './engine/agujero';
import { crearEscenario } from './motor/escenario';
import { crearFluidez } from './motor/fluidez';
import { crearEnjambre, type Par } from './motor/enjambre';
import { crearCielo, crearLuces, type Cielo, type Luz } from './motor/luces';
import { hornear } from './motor/horno';
import { agujeroEn, CRUCE_N, DECIDE, donde, elegidasEn, FIN, INSTANTES, munecas, nada, pasillo, PASILLO, TRAMOS, vista, VIVO, type Tramo } from './guion';
import { camino, comoBits, segmentos, sembrar } from './ramas';
import { SDF_CEREBRO } from './formas/cerebro';
import { crearPagina } from './pagina';
import { dibujar, FONT, ink, lamina, titulo, type Mundo } from './placa';
import { ROTULOS, type Lang } from './textos';
import { LAMINAS } from './laminas';
import { crearMarco, idiomaInicial } from './marco/marco';
import { sonido, escenaEn, sinEscena } from './sonido';
import mapaTierra from './texturas/2k_earth_daymap.jpg';
import mapaNubes from './texturas/2k_earth_clouds.jpg';

/**
 * Infinito: one light that multiplies. One scroll, one swarm, no cuts. (GUION-remake.md.)
 *
 * What is the visitor's: their hand (you, and the one that copies you), the way they take at each
 * fork, and the frames they have already seen, kept in memory for the corridor of instants. Nothing
 * of it is sent anywhere, and only one thing is kept in this browser: at the end, the other branch of
 * your tree, for the last piece of the series (`llevar`). Without a hand (▷, a phone, the keyboard) the light wanders on its own.
 *
 * URL: ?lang=en ?p=beat (start there) &ver=beat (freeze) &cap=1600x900 (render at that size)
 * &n=points &beat (say where we are) &debug (leaves `viaje` in the console).
 */

const params = new URLSearchParams(location.search);
const num = (k: string, d: number) => { const v = Number(params.get(k)); return params.has(k) && Number.isFinite(v) ? v : d; };
const capM = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = capM ? { w: +capM[1], h: +capM[2] } : null;
if (fijo) document.body.classList.add('is-cap');
const lang: Lang = idiomaInicial();
document.documentElement.lang = lang;
const tactil = matchMedia('(pointer: coarse)').matches;
const calma = matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const plate = document.querySelector<HTMLCanvasElement>('#placa')!;
const g = plate.getContext('2d')!;

const escenario = (() => {
  try {
    return crearEscenario(canvas, fijo, tactil ? 1.4 : 1.5);
  } catch {
    const p = document.createElement('p');
    p.className = 'sin-gl';
    p.textContent = lang === 'es' ? 'Esta obra necesita WebGL 2, y este navegador no lo tiene encendido.' : 'This piece needs WebGL 2, and this browser does not have it on.';
    document.body.append(p);
    throw new Error('no webgl2');
  }
})();
const { renderer, scene, camera } = escenario;
renderer.getContext().getExtension('EXT_color_buffer_float');

// ---------------------------------------------------------------- the swarm and what it needs

const LLENO = 1 << 20;
let tuLuz = [0.5, 0.5];
const cuantos = Math.round(num('n', tactil ? 360000 : LLENO));
const enjambre = crearEnjambre(cuantos);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const faltan = new Set<string>();
const fijos: Record<string, THREE.IUniform> = {
  tCerP: { value: null }, tCerN: { value: null }, tTierra: { value: null }, tNubes: { value: null },
  uYo: { value: VIVO.yo }, uEl: { value: VIVO.el }, uCamino: { value: 0 }, uElegidas: { value: 0 },
};
{
  const carga = new THREE.TextureLoader();
  const tex = (u: string) => { faltan.add(u); const t = carga.load(u, () => faltan.delete(u), undefined, () => faltan.delete(u)); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
  fijos.tTierra.value = tex(mapaTierra);
  fijos.tNubes.value = tex(mapaNubes);
}
for (const t of TRAMOS) t.forma.uniforms = fijos;
/** pares[i]: from stretch i − 1 to stretch i. */
const pares: (Par | null)[] = TRAMOS.map((t, i) => (i ? enjambre.par(TRAMOS[i - 1].forma, t.forma, t.paso) : null));
const cielo = crearCielo();
const luces = crearLuces();
const hoyo = crearAgujero();
hoyo.mesh.renderOrder = -5;
hoyo.u.uDiskIn.value = 3; hoyo.u.uDiskOut.value = 13; hoyo.u.uDiskT.value = 4300; hoyo.u.uSpin.value = 0.5; hoyo.u.uBand.value = 0.7;
scene.add(cielo.malla, hoyo.mesh, enjambre.grupo, luces.malla);
const pagina = crearPagina(renderer, INSTANTES.length, PASILLO.alto);
/** With fewer points each gives more light. */
let vivos = cuantos;
const ajustarGana = () => { enjambre.grupo.children.forEach((p) => (p as THREE.Points).geometry.setDrawRange(0, vivos)); enjambre.u.uGana.value = (LLENO / vivos) ** 0.9; };
ajustarGana();

/** Every solid baked and every program compiled at the start: the journey never waits for one. */
let compilado = false;
const listo = (async () => {
  const horno = hornear(renderer, SDF_CEREBRO, [V(-0.9, -1.0, -1.1), V(0.9, 0.85, 1.1)], 1024).then((h) => { fijos.tCerP.value = h.pos; fijos.tCerN.value = h.nor; });
  for (const p of pares) if (p) p.pts.visible = true;
  hoyo.mesh.visible = true;
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  renderer.setRenderTarget(rt);
  const lista = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  for (const p of pares) if (p) p.pts.visible = false;
  hoyo.mesh.visible = false;
  pagina.compilar();
  await Promise.all([lista, horno]);
  while (faltan.size) await new Promise((r) => setTimeout(r, 40));
  rt.dispose();
  // (Asked for by name: the plate is a canvas, and a canvas does not wait for a letter it has never used.)
  await Promise.all(['40px "Instrument Serif"', 'italic 40px "Instrument Serif"', '500 16px "Geist Variable"', '500 11px "Geist Mono Variable"'].map((f) => document.fonts.load(f, 'aé¿·')));
  compilado = true;
})();

// ---------------------------------------------------------------- scroll and autoplay

const PX = 420;
/** Beats a second with ▷. */
const RITMO = 0.6;
const spacer = document.querySelector<HTMLElement>('#spacer')!;
const largo = () => (spacer.style.height = `${FIN * PX + innerHeight}px`);
largo();
addEventListener('resize', largo);
let P = clamp(num('p', 0), 0, FIN);
let meta = P;
let auto = false;
const quieta: number | null = params.has('ver') ? num('ver', 0) : null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, P * PX);
addEventListener('scroll', () => { if (!auto || Math.abs(scrollY / PX - meta) > 0.5) meta = clamp(scrollY / PX, 0, FIN); });
addEventListener('wheel', () => (auto = false), { passive: true });
let toque: [number, number] | null = null;
addEventListener('touchstart', (e) => (toque = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
// Only a drag up or down takes the wheel from ▷; a tap, or a finger moved sideways, is a hand.
addEventListener('touchmove', (e) => { if (toque && Math.abs(e.touches[0].clientY - toque[1]) > 12) auto = false; }, { passive: true });
addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) auto = false; });

let laminaAbierta = params.has('lamina');
let laminaK = laminaAbierta ? 1 : 0;
const marco = crearMarco({
  obra: 'infinito',
  lang,
  acciones: {
    play: () => { if (!auto && meta >= FIN - 0.05) { scrollTo(0, 0); meta = 0; } auto = !auto; },
    lamina: () => (laminaAbierta = !laminaAbierta),
    sonido: () => sonido.toggle(),
    idioma: () => { const q = new URLSearchParams(location.search); q.set('lang', lang === 'es' ? 'en' : 'es'); q.set('p', meta.toFixed(1)); location.search = q.toString(); },
  },
});
marco.espera(listo);

// ---------------------------------------------------------------- the visitor

/** The hand: where it is (−1 … 1), when it last moved, and how much of the light's place is its own. */
const mano = { x: 0, y: 0, cuando: -1e9, k: 0 };
const toca = (e: PointerEvent) => { mano.x = (e.clientX / innerWidth) * 2 - 1; mano.y = 1 - (e.clientY / innerHeight) * 2; mano.cuando = performance.now(); };
addEventListener('pointermove', toca);
addEventListener('pointerdown', toca);
// The keys lean it too.
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { mano.x = e.key === 'ArrowLeft' ? -0.7 : 0.7; mano.y = 0; mano.cuando = performance.now(); } });
if (fijo) sembrar([0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]);

/** When the other one stops copying you, when it moves on its own, and when there is one again. */
const SE_QUIETA = 78.2, SE_MUEVE = 82.2, SE_JUNTAN = 87.6;
const quietud = new THREE.Vector2();
let copiaba = true;
/** Moves what is alive: you, the other one, the way you chose. */
function vivir(P: number, t: number, dt: number) {
  const con = !fijo && performance.now() - mano.cuando < 5000 ? 1 : 0;
  mano.k = damp(mano.k, con, con ? 5 : 1.2, dt);
  const sx = Math.sin(t * 0.61) * 0.62 + Math.sin(t * 0.23 + 1) * 0.25, sy = Math.sin(t * 0.47 + 0.8) * 0.55;
  const mx = sx + (mano.x - sx) * mano.k, my = sy + (mano.y - sy) * mano.k;
  if (fijo) { VIVO.mx = sx; VIVO.my = sy; } else { VIVO.mx = damp(VIVO.mx, mx, 6, dt); VIVO.my = damp(VIVO.my, my, 6, dt); }
  // You, and the other: a mirror, until it is not.
  const junta = ss(SE_JUNTAN, SE_JUNTAN + 3, P), yo = VIVO.yo, el = VIVO.el;
  const x = -1.42 + VIVO.mx * 0.62, y = VIVO.my * 0.95;
  yo.set(x * (1 - junta), y * (1 - junta), 0, 1);
  const copia = P < SE_QUIETA;
  if (!copia && copiaba) quietud.set(fijo ? 1.25 : -x, fijo ? 0.35 : y);
  copiaba = copia;
  const solo = ss(SE_MUEVE, SE_MUEVE + 1.6, P);
  const ex = copia ? -x : quietud.x + (1.35 + 0.34 * Math.sin(t * 0.9) + 0.12 * Math.sin(t * 2.3) - quietud.x) * solo;
  const ey = copia ? y : quietud.y + (0.62 * Math.sin(t * 0.71 + 2) + 0.2 * Math.cos(t * 1.7) - quietud.y) * solo;
  el.set(ex * (1 - junta), ey * (1 - junta), 0, 1 - ss(SE_JUNTAN + 1.4, SE_JUNTAN + 3, P));
  // The way: at each fork, towards the hand. (Going back up undoes it.)
  const n = Math.min(elegidasEn(P), CRUCE_N);
  if (P < 140) {
    let cambia = false;
    while (camino.length > n) { camino.pop(); cambia = true; }
    while (camino.length < n) { camino.push(fijo ? [0, 1, 0, 1, 1, 0][camino.length] : mano.k > 0.3 && Math.abs(P - DECIDE[camino.length]) < 2 ? (VIVO.mx > 0 ? 1 : 0) : Math.random() < 0.5 ? 0 : 1); cambia = true; }
    if (cambia) VIVO.seg = segmentos();
  } else if (!camino.length) { while (camino.length < CRUCE_N) camino.push(fijo ? [0, 1, 0, 1, 1, 0][camino.length] : Math.random() < 0.5 ? 0 : 1); VIVO.seg = segmentos(); }
}
VIVO.seg = segmentos();

// ---------------------------------------------------------------- one frame

const suave = (x: number) => x * x * (3 - 2 * x);
const mez = (a: number, b: number, k: number) => a + (b - a) * k;
const mezC = (a: Cielo, b: Cielo, k: number): Cielo => ({ arriba: a.arriba.map((x, i) => mez(x, b.arriba[i], k)) as Cielo['arriba'], abajo: a.abajo.map((x, i) => mez(x, b.abajo[i], k)) as Cielo['abajo'], nube: mez(a.nube, b.nube, k), estrellas: mez(a.estrellas, b.estrellas, k) });
const FILM: [number, number, number, number] = [0.6, 0.6, 0.14, 1.1];
const TU: [number, number, number] = [0.42, 1.0, 0.82];
const cieloR = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.1, 0.4, 0.3)));
const NORMAL = V(-0.24, 0.96, 0.10).normalize();
let limpia = false;

/** One frame at journey beat `P`, ambient seconds `t`, step `dt`. `retrato`: only for the corridor. */
function cuadro(P: number, t: number, dt: number, retrato = false) {
  const { W, H } = escenario;
  if (!retrato) vivir(P, t, dt);
  VIVO.asp = camera.aspect;
  fijos.uCamino.value = comoBits();
  fijos.uElegidas.value = elegidasEn(P);
  const { i, w } = donde(P);
  const en = i > 0 && w < 1;
  const A: Tramo = en ? TRAMOS[i - 1] : TRAMOS[i], B: Tramo | null = en ? TRAMOS[i] : (TRAMOS[i + 1] ?? null);
  const bA = P - A.desde, bB = B ? P - B.desde : 0, k = en ? suave(w) : 0;
  const par = (en ? pares[i] : (pares[i + 1] ?? pares[i]))!;
  const ultimo = !en && !pares[i + 1];
  for (const p of pares) if (p) p.pts.visible = p === par;

  // ---- The camera, between the two.
  const vA = vista(A, bA), vB = B && en ? vista(B, bB) : vA;
  camera.position.copy(vA.pos).lerp(vB.pos, k);
  const mira = vA.mira.clone().lerp(vB.mira, k);
  let fov = mez(vA.fov, vB.fov, k);
  // On a screen taller than wide the same things must still fit. (Not the corridor's last frame, or the sheet.)
  const asp = camera.aspect, plano = A.id === 'fractal' || (B?.id === 'fractal' && en);
  if (asp < 1.35 && !plano) fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * mez(Math.min(1.9, (1.35 / asp) ** 0.72), 1, ss(255, 263, P) * (1 - ss(272.6, 276, P)))));
  camera.fov = fov;
  camera.up.copy(vA.up).lerp(vB.up, k).normalize();
  camera.lookAt(mira);
  if (!fijo && !calma.matches && !plano && !retrato && nada(P) < 0.5) {
    // The hand leans the whole view a little, round what it looks at.
    const d = camera.position.distanceTo(mira) * 0.03 * mano.k * (1 - ss(261, 264, P) * (1 - ss(273, 275, P)));
    camera.translateX(VIVO.mx * d); camera.translateY(VIVO.my * d * 0.6);
    camera.lookAt(mira);
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  // ---- The swarm.
  const u = enjambre.u;
  u.uT.value = t;
  u.uCam.value.copy(camera.position);
  u.uFocal.value = H / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  u.uFoco.value = camera.position.distanceTo(mira);
  u.uApertura.value = mez(vA.ap, vB.ap, k);
  u.uMax.value = 0.06 * H;
  u.uPx.value = Math.max(1, H / 1000);
  const pu = par.u;
  if (ultimo) { pu.uW.value = 1; pu.uGanaB.value = A.gana ?? 1; pu.uBB.value = bA; pu.uQB.value.set(...(A.q?.(bA) ?? [0, 0, 0, 0])); pu.uOB.value.set(...(A.origen ?? [0, 0, 0])); }
  else {
    pu.uW.value = en ? w : 0; pu.uGanaA.value = A.gana ?? 1; pu.uGanaB.value = B?.gana ?? 1;
    pu.uBA.value = bA; pu.uQA.value.set(...(A.q?.(bA) ?? [0, 0, 0, 0])); pu.uOA.value.set(...(A.origen ?? [0, 0, 0]));
    if (B) { pu.uBB.value = Math.max(bB, 0); pu.uQB.value.set(...(B.q?.(Math.max(bB, 0)) ?? [0, 0, 0, 0])); pu.uOB.value.set(...(B.origen ?? [0, 0, 0])); }
  }

  // ---- The hole, the lights, the sky, you, the film.
  const ag = agujeroEn(P);
  hoyo.u.uDiskL.value = 0.42 * ag.disco;
  hoyo.update({ camera, center: V(...ag.centro), normal: NORMAL, rs: 1, sky: cieloR, time: t, alpha: ag.alfa });
  const ll: Luz[] = [];
  const poner = (x: Tramo, b: number, f: number) => { const o = x.origen ?? [0, 0, 0]; for (const l of x.luces?.(b, t) ?? []) if (f > 0.001) ll.push({ ...l, p: [l.p[0] + o[0], l.p[1] + o[1], l.p[2] + o[2]], c: [l.c[0] * f, l.c[1] * f, l.c[2] * f] }); };
  // (Whoever asked for less motion does not get the flash.)
  const suaviza = calma.matches && P > 213 && P < 217 ? 0.3 : 1;
  poner(A, bA, (1 - k) * suaviza); if (en && B) poner(B, bB, k * suaviza);
  const tA = A.tu?.(bA, t), tB = en && B ? B.tu?.(bB, t) : tA, oA = A.origen ?? [0, 0, 0], oB = (en && B ? B.origen : A.origen) ?? [0, 0, 0];
  const mundo: Mundo = { luz: [escenario.papelW / 2, escenario.papelH / 2], camino, mano: VIVO.mx, decide: DECIDE, reposo: marco.reposo, k: 1, calma: calma.matches };
  if (tA || tB) {
    const a = tA ? tA.map((x, j) => (j < 3 ? x + oA[j] : x)) : null, b = tB ? tB.map((x, j) => (j < 3 ? x + oB[j] : x)) : null;
    const p = a && b ? a.map((x, j) => mez(x, b[j], k)) : a ? [a[0], a[1], a[2], a[3] * (1 - k)] : [b![0], b![1], b![2], b![3] * k];
    const q = V(p[0], p[1], p[2]), d = q.distanceTo(camera.position);
    if (p[3] > 0.01) ll.push({ p: [p[0], p[1], p[2]], r: 0.0050 * d * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * 2.0, c: [TU[0] * 1.7 * p[3], TU[1] * 1.7 * p[3], TU[2] * 1.7 * p[3]] });
    q.project(camera); mundo.luz = [(q.x * 0.5 + 0.5) * escenario.papelW, (0.5 - q.y * 0.5) * escenario.papelH]; tuLuz = [q.x * 0.5 + 0.5, 0.5 - q.y * 0.5];
  }
  luces.poner(ll, asp, H);
  cielo.poner(en && B ? mezC(A.cielo, B.cielo, k) : A.cielo, camera, H, t);
  const fA = A.film ?? FILM, fB = en && B ? (B.film ?? FILM) : fA;
  escenario.bloom.strength = mez(fA[0], fB[0], k); escenario.bloom.radius = mez(fA[1], fB[1], k); escenario.bloom.threshold = mez(fA[2], fB[2], k); renderer.toneMappingExposure = mez(fA[3], fB[3], k);
  escenario.acabado.uniforms.uGrain.value = 0.02 * (1 - nada(P));
  if (!fijo && compilado) fluidez.antes();
  escenario.render(t);
  if (!fijo) fluidez.despues();

  // ---- The words, on their own sheet: as sharp as the page, whatever the film is.
  { const W = escenario.papelW, H = escenario.papelH;
  const uu = Math.min(H / 860, W / 400);
  if (plate.width !== W || plate.height !== H) { plate.width = W; plate.height = H; limpia = true; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!limpia) g.clearRect(0, 0, W, H);
  limpia = false;
  titulo(g, Math.min(uu, W / 480), W, H, P, lang);
  dibujar(g, uu, W, H, P, lang, mundo);
  if (retrato) return;
  // ---- What is made of the page itself.
  const pas = pasillo(P), mun = munecas(P);
  if (pas.alfa > 0.002) pagina.pasillo(camera, pas.alfa, pas.origen, pas.z0, PASILLO.paso);
  if (mun.hay) { pagina.pisos(plate, mun.piso, mun.celda); g.clearRect(0, 0, W, H); }
  laminaK = damp(laminaK, laminaAbierta ? 1 : 0, 9, dt);
  lamina(g, uu, W, H, LAMINAS.filter(([d]) => P >= d).at(-1)![1][lang], laminaK, lang);
  if (params.has('beat')) { g.font = FONT.mono(12 * uu); g.fillStyle = ink(0.7); g.fillText(`beat ${P.toFixed(1)}`, 44 * uu, 96 * uu); }
  }
}

/** Keeps the frame just drawn if it is one of the instants. */
function guardarInstante(antes: number, P: number) {
  if (laminaK > 0.02) return;
  const i = INSTANTES.findIndex((b) => Math.abs(P - b) < 0.35 || (antes < b && P >= b && P - antes < 1.5));
  if (i >= 0 && !pagina.hechas.has(i)) pagina.retratar(i, plate);
}
/** Whoever jumped over some of them sees what they would have been: one a frame, before they are needed. */
function completar(t: number, todas = false) {
  do {
    const i = INSTANTES.findIndex((_, n) => !pagina.hechas.has(n));
    if (i < 0) return;
    // (With the two of you where you would have been in the mirror.)
    const y = VIVO.yo.clone(), e = VIVO.el.clone(), { mx, my } = VIVO;
    if (fijo) { t = 60; VIVO.mx = 0.2; VIVO.my = 0.1; } // (A capture: the same picture whenever it is taken.)
    VIVO.yo.set(-1.3, 0.28, 0, 1); VIVO.el.set(1.3, INSTANTES[i] > SE_MUEVE ? -0.3 : 0.28, 0, 1);
    cuadro(INSTANTES[i], t, 0, true); pagina.retratar(i, plate);
    VIVO.yo.copy(y); VIVO.el.copy(e); VIVO.mx = mx; VIVO.my = my;
  } while (todas);
}

// ---------------------------------------------------------------- keeping up

/** If the machine cannot keep up, first the film gets less sharp, then the swarm smaller. */
const fluidez = crearFluidez(escenario, (parte) => { vivos = Math.round(cuantos * parte); ajustarGana(); });

/** What this piece leaves in the light you carry through the series: the ways you did not take. */
let llevada = false;
function llevar() {
  if (llevada || fijo) return;
  llevada = true;
  try { localStorage.setItem('horizontes:luz', JSON.stringify({ ...JSON.parse(localStorage.getItem('horizontes:luz') ?? '{}'), infinito: camino.map((x) => 1 - x).join('') })); } catch {}
}

let antes = performance.now();
let grabando = false;
function bucle(now: number) {
  if (grabando) return;
  const dt = clamp((now - antes) / 1000, 0, 0.1);
  antes = now;
  // (Nothing is drawn before its programs are ready: a single picture asked for too soon stops the page until all of them are.)
  if (!compilado) { P = quieta ?? meta; requestAnimationFrame(bucle); return; }
  if (auto && compilado) {
    meta = Math.min(FIN, meta + dt * RITMO);
    scrollTo(0, meta * PX);
    if (meta >= FIN) auto = false;
  }
  const Pa = P;
  P = quieta ?? damp(P, meta, 4.2, dt);
  if (Math.abs(P - meta) < 0.0005) P = quieta ?? meta;
  if (sonido.on) sonido.update({ escena: escenaEn(P), ritmo: dt > 0 ? (P - Pa) / dt : 0, salto: Math.abs(P - Pa) > 2, tiempo: now / 1000 });
  if (compilado && P > 233 && P < 276) completar(60);
  cuadro(P, now / 1000, dt);
  if (compilado) guardarInstante(Pa, P);
  if (!fijo) fluidez.sigue(dt);
  if (P > 404) llevar();
  const n = nada(P);
  document.body.classList.toggle('es-nada', n > 0.5);
  marco.update({ p: P / FIN, playing: auto, cromo: Math.min(P < 200 ? ss(26, 28, P) : 1, 1 - n), inicio: compilado ? 1 - ss(0.1, 0.9, P) : 0, fin: ss(409.4, 411, P) });
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// ---------------------------------------------------------------- captures and tests (?debug)

async function guardar(ruta: string, c: HTMLCanvasElement, q = 0.88) {
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', q));
  await fetch(`/__guardar?f=${encodeURIComponent(ruta)}`, { method: 'POST', body: blob });
}
/** A still at beat b. */
function foto(b: number, t = 40 + b, marcas = true) {
  if (pasillo(b).alfa > 0) completar(60, true);
  copiaba = true; if (b >= SE_QUIETA) vivir(SE_QUIETA + 0.01, 40 + SE_QUIETA, 0);
  cuadro(b, t, 1 / 60);
  const o = document.createElement('canvas');
  o.width = escenario.W; o.height = escenario.H;
  const x = o.getContext('2d')!;
  x.drawImage(canvas, 0, 0);
  if (marcas) x.drawImage(plate, 0, 0);
  return o;
}
const espera = () => new Promise((r) => setTimeout(r, 0));
let lienzo: HTMLCanvasElement | undefined;
const api = {
  listo: async () => { await listo; },
  get total() { return FIN; },
  get P() { return P; },
  get estado() { return { dpr: escenario.dpr, vivos, ...fluidez.estado, auto, camino: [...camino], hechas: pagina.hechas.size, yo: VIVO.yo.toArray(), el: VIVO.el.toArray() }; },
  pxDe: (b: number) => b * PX,
  tramos: () => TRAMOS.map((t) => [t.id, t.desde]),
  decide: () => DECIDE,
  grabar() { grabando = true; }, foto,
  /** Where your light is on the last still, in shares of its width and height. */
  tu: () => tuLuz,
  sinEscena,
  /** Tests: one frame (needs ?cap): the camera, the brightest pixel, the share of lit pixels, a 32×18 signature. */
  sonda(b: number, t = 50) {
    if (pasillo(b).alfa > 0) completar(60, true);
    cuadro(b, t, 1 / 60);
    const c = (lienzo ??= document.createElement('canvas'));
    c.width = 320; c.height = 180;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(canvas, 0, 0, 320, 180);
    const d = x.getImageData(0, 0, 320, 180).data;
    const firma = new Array<number>(32 * 18).fill(0);
    let max = 0, con = 0, quema = 0;
    for (let j = 0; j < 180; j++) for (let n = 0; n < 320; n++) {
      const o = (j * 320 + n) * 4, v = d[o] + d[o + 1] + d[o + 2];
      if (v > max) max = v; if (v > 45) con++; if (v > 690) quema++;
      firma[Math.floor(j / 10) * 32 + Math.floor(n / 10)] += v;
    }
    return { pos: camera.position.toArray(), fov: camera.fov, max, luz: con / 57600, quema: quema / 57600, firma: firma.map((v) => Math.round(v / 100)) };
  },
  /** Tests: the mean cost of a frame at beat b (ms, waiting for the card). */
  ritmo(b: number, n = 20) {
    const gl = renderer.getContext(), px = new Uint8Array(4);
    const fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (pasillo(b).alfa > 0) completar(60, true);
    cuadro(b, 50, 1 / 60); fin();
    const t0 = performance.now();
    for (let j = 0; j < n; j++) cuadro(b, 50 + j / 60, 1 / 60);
    fin();
    return (performance.now() - t0) / n;
  },
  /** The same with a film less sharp, and with fewer points. */
  costo(b: number, n = 4, nitidez = 1, parte = 1) {
    const antes = [escenario.nitidez, vivos]; escenario.nitidez = nitidez; vivos = Math.round(cuantos * parte); ajustarGana();
    const ms = api.ritmo(b, n); [escenario.nitidez, vivos] = antes; ajustarGana(); return ms;
  },
  momentos: () => ROTULOS.map(([d, , n]) => [d, n[0]]),
  async sonar(desde = 0, hasta = FIN, nombre = 'viaje') {
    const fps = 15, cuadros = [];
    for (let b = desde, k = 0; b < hasta; b += RITMO / fps, k++) cuadros.push({ escena: escenaEn(b), ritmo: RITMO, salto: false, tiempo: k / fps });
    const datos = await sonido.renderizar(cuadros, fps);
    await fetch(`/__guardar?f=capturas/sonido/${nombre}.wav`, { method: 'POST', body: datos });
    return { segundos: cuadros.length / fps };
  },
  /** Finds the gain of the stretch on at beats `bs` that leaves `meta` of the frame at its brightest. */
  calibra(bs: number[], meta = 0.004) {
    const i = donde(bs[0]).i, t = TRAMOS[i];
    let a = Math.log(0.003), b = Math.log(6);
    for (let n = 0; n < 9; n++) { const m = (a + b) / 2; t.gana = Math.exp(m); let q = 0; for (const x of bs) q = Math.max(q, api.sonda(x).quema); if (q > meta) b = m; else a = m; }
    const x = Math.exp((a + b) / 2); t.gana = x; return [t.id, +x.toFixed(4)];
  },
  async hoja(ruta: string, beats: number[], cols = 4, tw = 480, marcas = true) {
    grabando = true;
    await listo;
    const th = Math.round((tw * escenario.H) / escenario.W), out = document.createElement('canvas');
    out.width = cols * tw; out.height = Math.ceil(beats.length / cols) * th;
    const o = out.getContext('2d')!;
    o.imageSmoothingQuality = 'high';
    for (const [n, b] of beats.entries()) {
      const x = (n % cols) * tw, y = Math.floor(n / cols) * th;
      o.drawImage(foto(b, 40 + b, marcas), x, y, tw, th);
      o.font = `500 ${Math.round(tw / 32)}px "Geist Mono Variable"`; o.fillStyle = '#c9b4ff'; o.fillText(b.toFixed(1), x + 8, y + tw / 26);
      await espera();
    }
    await guardar(ruta, out);
    return [out.width, out.height];
  },
};
if (params.has('debug')) Object.assign(window, { viaje: api });
