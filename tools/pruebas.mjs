// The journey's tests, without a window: headless Chrome (with the GPU) against the dev server.
//   node tools/pruebas.mjs barrido:1/3     (1: console, black, burnt and still; one part of three)
//   node tools/pruebas.mjs saltos:1/3      (2: a jump draws the same frame as getting there)
//   node tools/pruebas.mjs scroll          (3: the scroll, ?p, the forks)
//   node tools/pruebas.mjs mano            (5: the hand: your light, the double, the way you choose)
//   node tools/pruebas.mjs ritmo           (4: alone, or the times mean nothing)
// The parts of 1 and 2 can run at once. Exit code 1 if any fails.
import { abrir } from './cromo.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

const [parte, trozo] = (process.argv[2] ?? 'todo').split(':');
const [n, de] = (trozo ?? '1/1').split('/').map(Number);
const hace = (x) => parte === 'todo' || parte === x;
const fallos = [];
const falla = (s) => { fallos.push(s); console.log('  FALLA ·', s); };
const dif = (a, b) => { let d = 0, s = 0; for (let i = 0; i < a.length; i++) { d += Math.abs(a[i] - b[i]); s += Math.max(a[i], b[i]); } return d / (s + 50); };
const c = await abrir({ port: 11400 + { todo: 0, barrido: 10 + n, saltos: 20 + n, scroll: 30, ritmo: 31, mano: 32 }[parte] });
await c.ir('index.html?debug&cap=1600x900', 200);
await c.evaluar('viaje.listo()');
await c.evaluar('viaje.grabar()');
const total = await c.evaluar('viaje.total');
const tramos = await c.evaluar('viaje.tramos()');

if (hace('barrido')) {
  const a = (total / de) * (n - 1), b = (total / de) * n, PASO = 0.25;
  const S = await c.evaluar(`(() => { const o = []; for (let b = ${a}; b <= ${b}; b += ${PASO}) o.push([b, viaje.sonda(b)]); return o; })()`);
  // (Nothing is nothing: from 344.5 to 363 the screen has to be black.)
  const nada = (b) => b > 344.5 && b < 363;
  // The one flash of the journey (once, and not for whoever asked for less motion); and in the corridor the frames go past you.
  const rebote = (b) => b >= 213.25 && b <= 217, pasillo = (b) => b > 256 && b < 269;
  const negros = S.filter(([b, s]) => !nada(b) && s.max < 260).map(([b]) => b);
  const quema = S.filter(([b, s]) => s.quema > (rebote(b) ? 0.25 : 0.05)).map(([b, s]) => `${b.toFixed(1)} (${(s.quema * 100).toFixed(0)} %)`);
  if (S.some(([, s]) => s.pos.some((v) => !Number.isFinite(v)))) falla('la cámara tiene un valor que no es un número');
  const quietos = []; let desde = 0;
  for (let i = 1; i <= S.length; i++) { if (i < S.length && dif(S[i][1].firma, S[i - 1][1].firma) < 0.004) continue; if ((i - 1 - desde) * PASO >= 1.5) if (!nada(S[desde][0] + 1)) quietos.push(`${S[desde][0].toFixed(1)}–${S[i - 1][0].toFixed(1)}`); desde = i; }
  // Nothing changes at once: the light of the whole frame moves by little from one step to the next.
  const saltos = S.slice(1).map(([b, s], i) => [b, dif(s.firma, S[i][1].firma)]).filter(([b, d]) => !nada(b) && !rebote(b) && d > (pasillo(b) ? 0.86 : 0.72)).map(([b, d]) => `${b.toFixed(2)} (${(d * 100).toFixed(0)} %)`);
  console.log(`1 · beats ${a.toFixed(0)}–${b.toFixed(0)}: ${S.length} cuadros, ${c.errores} errores · negros: ${negros.join(', ') || 'no'} · quemados: ${quema.join(', ') || 'no'} · quietos: ${quietos.join(', ') || 'no'} · cambios bruscos: ${saltos.join(', ') || 'no'}`);
  if (negros.length) falla('la luz se corta'); if (quema.length) falla('cuadros quemados'); if (quietos.length) falla('tramos quietos'); if (saltos.length) falla('cambios bruscos');
  const luz = S.filter(([b]) => b > 356.5 && b < 360).map(([, s]) => s.max); if (luz.some((m) => m > 6)) falla(`en «Nada» queda luz (${Math.max(...luz)})`);
  const sn = await c.evaluar('viaje.sinEscena()'); if (sn.length) falla(`momentos sin su sonido: ${sn}`);
}

if (hace('saltos')) {
  const bs = tramos.slice(1).flatMap(([, d]) => [d + 1.6, d + 7]).filter((_, i) => i % de === n - 1);
  const antes = await c.evaluar(`${JSON.stringify(bs)}.map((b) => viaje.sonda(b).firma)`);
  let peor = 0;
  for (const [i, b] of bs.entries()) { await c.ir(`index.html?debug&cap=1600x900&p=${b}`, 200); await c.evaluar('viaje.listo()'); const d = dif(antes[i], await c.evaluar(`viaje.sonda(${b}).firma`)); peor = Math.max(peor, d); if (d > 0.02) falla(`saltar a ${b} no da el mismo cuadro (${(d * 100).toFixed(1)} %)`); }
  console.log(`2 · saltar = llegar: ${bs.length} saltos, diferencia máxima ${(peor * 100).toFixed(2)} %`);
}

if (hace('ritmo')) {
  const ms = await c.evaluar(`(() => { const o = []; for (let b = 0.5; b <= viaje.total; b += 2) o.push([b, viaje.ritmo(b, 8)]); return o; })()`);
  const t = ms.reduce((a, x) => (x[1] > a[1] ? x : a));
  console.log(`4 · ritmo: el cuadro más caro ${t[1].toFixed(1)} ms (beat ${t[0]}); media ${(ms.reduce((a, x) => a + x[1], 0) / ms.length).toFixed(1)} ms`);
  // What the page does when a frame costs too much: a film less sharp, and fewer points (src/motor/fluidez.ts). It fails if not even so.
  const caros = ms.filter(([, m]) => m > 16.6); if (caros.length) {
    const alivio = await c.evaluar(`(async () => { const o = []; for (const b of ${JSON.stringify(caros.map(([b]) => b))}) {  o.push([b, viaje.costo(b, 8, 0.75, 0.43)]); } return o; })()`), l = alivio.filter(([, m]) => m > 16.6);
    console.log(`    a calidad completa pasan de 16,6 ms: ${caros.map(([b, m]) => `${b} (${m.toFixed(0)})`).join(', ')}`);
    if (l.length) falla(`ni aligerado llega a 60 por segundo en: ${l.map(([b, m]) => `${b} (${m.toFixed(0)})`).join(', ')}`);
  }
}

if (hace('scroll')) {
  await c.ir('index.html?debug', 200); await c.evaluar('viaje.listo()');
  for (const b of [120, 330, 40]) { await c.evaluar(`scrollTo(0, viaje.pxDe(${b}))`); let P; for (let i = 0; i < 40; i++) { await sleep(300); P = await c.evaluar('viaje.P'); if (Math.abs(P - b) <= 0.05) break; } if (Math.abs(P - b) > 0.05) falla(`el scroll a ${b} dejó el viaje en ${P.toFixed(2)}`); }
  await c.ir('index.html?debug&p=210', 200); await c.evaluar('viaje.listo()');
  let P = await c.evaluar('viaje.P'); if (Math.abs(P - 210) > 0.05) falla(`?p=210 dejó el viaje en ${P}`);
  await c.ir('index.html?debug&p=basura', 200); await c.evaluar('viaje.listo()');
  P = await c.evaluar('viaje.P'); if (P !== 0) falla(`?p=basura dejó el viaje en ${P}`);
  // The forks: as many choices as forks behind you, both ways; and the corridor always has all its frames.
  for (const [b, n] of [[133, 6], [98, 0], [115, null]]) { await c.evaluar(`scrollTo(0, viaje.pxDe(${b}))`); await sleep(4500); const e = await c.evaluar('viaje.estado'), d = await c.evaluar('viaje.decide()'), hay = d.filter((x) => x <= b).length; if (e.camino.length !== (n ?? hay)) falla(`en ${b} hay ${e.camino.length} elecciones y no ${n ?? hay}`); }
  await c.ir('index.html?debug&p=258', 200); await c.evaluar('viaje.listo()'); await sleep(3000);
  const h = (await c.evaluar('viaje.estado')).hechas; if (h !== 26) falla(`al pasillo le faltan cuadros: ${h} de 26`);
  console.log('3 · scroll, ?p, cruces y pasillo');
}

if (hace('mano')) {
  const mover = (x, y) => c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  const quedarse = async (ms, x, y) => { for (let t = 0; t < ms; t += 200) { await mover(x + (t / 200) % 2, y); await sleep(200); } };
  await c.ir('index.html?debug&p=75', 200); await c.evaluar('viaje.listo()');
  await quedarse(2400, 200, 200); const A = await c.evaluar('viaje.estado'); await quedarse(2400, 1400, 700); const B = await c.evaluar('viaje.estado');
  if (!(B.yo[0] > A.yo[0] + 0.5 && B.yo[1] < A.yo[1] - 0.5)) falla('tu luz no sigue la mano');
  if (Math.abs(A.el[0] + A.yo[0]) > 0.05 || Math.abs(A.el[1] - A.yo[1]) > 0.05) falla('el doble no copia');
  await c.evaluar('scrollTo(0, viaje.pxDe(80.5))'); await quedarse(3000, 1400, 700); const C = await c.evaluar('viaje.estado'); await quedarse(2400, 200, 200); const D = await c.evaluar('viaje.estado');
  if (Math.abs(D.el[0] - C.el[0]) > 0.02 || Math.abs(D.yo[0] - C.yo[0]) < 0.4) falla('el doble no se queda quieto cuando debe');
  // Each fork goes where the hand is: right all the way, then back, then left.
  const D6 = await c.evaluar('viaje.decide()');
  for (const [x, v] of [[1450, 1], [150, 0]]) {
    await c.evaluar('scrollTo(0, viaje.pxDe(96))'); await quedarse(4200, x, 450);
    for (let b = 96; b < D6[5] + 1; b += 0.9) { await c.evaluar(`scrollTo(0, viaje.pxDe(${b}))`); await mover(x + (b * 10) % 3, 450); await sleep(130); }
    await sleep(1200); const m = (await c.evaluar('viaje.estado')).camino; if (m.length !== 6 || m.some((q) => q !== v)) falla(`con la mano a un lado el camino fue ${m}`);
  }
  // The end leaves the other branch in this browser.
  await c.evaluar('scrollTo(0, viaje.pxDe(414))'); await sleep(4000); const l = await c.evaluar("localStorage.getItem('horizontes:luz')"); if (l !== '{"infinito":"111111"}') falla(`lo que se lleva la luz: ${l}`);
  console.log('5 · la mano: tu luz, el doble, los cruces y lo que te llevas');
}

const errores = await c.cerrar();
if (errores) falla(`${errores} errores en la consola`);
console.log(fallos.length ? `${fallos.length} FALLAS` : 'Todo bien.');
process.exit(fallos.length ? 1 : 0);
