// The README's cover and cards, made by the piece itself (headless Chrome, dev server on) and ffmpeg. (The same tool as Destino's and Mente's.)
//   node tools/readme.mjs cover --borrador     (a quick look: capturas/<name>.mp4, half the size, without words)
//   node tools/readme.mjs cover double lives laws time page mind     (PUERTO: Chrome's port; two at once at most)
// The cover: one fall with no bottom (a bubble, its galaxies, a black hole, the universe born in it, the Earth, your light, and inside it the bubbles again),
// 11.4 seconds as in the whole series. The cards, in the order of the acts: 6 seconds each on one side and, on the other, the question of its act, a title
// (two lines at most) and a line (three at most; it stops if not).
// Leaves media/<name>-<theme>.avif (1840 px, 30 per second) and .webp (920 px, 15 per second), dark and light.
import { abrir } from './cromo.mjs';
import { execFile } from 'node:child_process';
import { rmSync, statSync } from 'node:fs';
import { promisify } from 'node:util';
const correr = promisify(execFile), FPS = 30, FUNDE = 18, SEG = { cover: 11.4, resto: 6 };
// name: the way through the piece, question, title, line. The way: one or more stretches of [second, beat]. Where two
// stretches overlap the view rushes forward; and the last FUNDE frames fade into the first ones.
const T = {
  cover: [[
    [[0, 178.5], [1.1, 183.2], [2.3, 188.6], [3.0, 193.0], [4.4, 200.5], [5.5, 205.8], [6.0, 207.2]],
    [[5.6, 212.8], [6.4, 215], [7.4, 220.5], [8.6, 226]],
    [[8.1, 41], [9.4, 38.4], [10.6, 36.2], [12, 35.0]],
  ], '', 'Infinito', 'Beyond the last thing we could know.'],
  double: [[[[0, 67.4], [6.6, 83]]], 'Are you only one?', 'Your double', 'If space never ends, someone just like you is reading this very line.'],
  lives: [[[[0, 125.8], [2.6, 130.4], [6.6, 140]]], 'Is your life one?', 'Looking back', 'Every life you could have lived might be there. This one, the bright one, is yours.'],
  laws: [[[[0, 146], [6.6, 165]]], 'Why this universe?', 'Other laws', 'Perhaps there are others, with other rules. In almost none could anyone ask why.'],
  time: [[[[0, 243], [6.6, 262]]], 'Does time pass?', 'Every instant, at once', 'Perhaps they all exist, and to feel time pass is only to travel through them.'],
  page: [[[[0, 278.5], [3, 286], [6.6, 299]]], 'What if nothing is real?', 'A world inside a world', 'A computed world could hold another. You cannot know which floor you are on.'],
  mind: [[[[0, 309.4], [6.6, 319]]], 'How do you know?', 'A brain out of nothing', 'Given endless time, chance builds even a brain with your memories, for an instant.'],
};
const ORDEN = Object.keys(T).slice(1);
const cuales = process.argv.slice(2).filter((x) => x !== '--borrador'), BORRADOR = process.argv.includes('--borrador'), CAP = BORRADOR ? [920, 518] : [1840, 1035];
for (const n of cuales) if (Math.abs(T[n][0].at(-1).at(-1)[0] - (SEG[n] ?? SEG.resto) - FUNDE / FPS) > 1e-6) throw new Error(`${n}: it must last ${SEG[n] ?? SEG.resto} s and the fade`);
const c = await abrir({ port: Number(process.env.PUERTO ?? 10361) });
await c.ir(`index.html?debug&lang=en&cap=${CAP.join('x')}`, 300); await c.evaluar('viaje.listo()');
// The page draws each card whole: clip (each frame, eight instants of it, as a film would), feather, words.
await c.evaluar(`(() => {
  const W = 1840, lz = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pluma = (w, h, p, d) => { const o = lz(w, h), x = o.getContext('2d'), im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.abs(i / w * 2 - 1), v = Math.abs(j / h * 2 - 1), t = Math.min(1, Math.max(0, ((u ** p + v ** p) ** (1 / p) - d) / (1 - d))); im.data[(j * w + i) * 4 + 3] = 255 * (1 - t * t * (3 - 2 * t)); } x.putImageData(im, 0, 0); return o; };
  const partir = (x, s, w) => { const o = []; let l = ''; for (const p of s.split(' ')) { const q = l ? l + ' ' + p : p; if (x.measureText(q).width > w && l) { o.push(l); l = p; } else l = q; } return [...o, l]; };
  // (As even as they can be: no word left alone on the last line.)
  const parejo = (x, s, w) => { let o = partir(x, s, w); for (let a = w * 0.97; a > w * 0.4; a *= 0.97) { const q = partir(x, s, a); if (q.length > o.length) break; o = q; } return o; };
  // From [second, beat] to a beat at any second, with no jerk where two stretches meet.
  const camino = (K) => { const m = K.length, h = [], d = []; for (let i = 0; i < m - 1; i++) { h.push(K[i + 1][0] - K[i][0]); d.push((K[i + 1][1] - K[i][1]) / h[i]); } const t = [d[0]]; for (let i = 1; i < m - 1; i++) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; t.push((a + b) / (a / d[i - 1] + b / d[i])); } t.push(d[m - 2]);
    return (s) => { let i = 0; while (i < m - 2 && s > K[i + 1][0]) i++; const u = (s - K[i][0]) / h[i], a = u * u, b = a * u; return (2 * b - 3 * a + 1) * K[i][1] + (b - 2 * a + u) * h[i] * t[i] + (3 * a - 2 * b) * K[i + 1][1] + (b - a) * h[i] * t[i + 1]; }; };
  // Where your light is on the picture: the end of the cover goes straight into it.
  const luz = () => viaje.tu();
  window.tarjeta = async (n, [K, con, tit, lin], izq) => {
    const N = Math.round(K.at(-1).at(-1)[0] * ${FPS}), F = ${FUNDE}, tapa = n === 'cover', cw = tapa ? W : 1112, ch = tapa ? 1035 : 625, H = tapa ? 330 + ch : 690, cx = tapa || izq ? 0 : W - cw, cy = tapa ? 330 : (H - ch) / 2, m = pluma(cw, ch, 3, tapa ? 0.72 : 0.6), S = ${BORRADOR ? 3 : 8}, an = 620, V = K.map((k) => ({ de: k[0][0], a: k.at(-1)[0], beat: camino(k) }));
    const med = lz(8, 8).getContext('2d'); med.font = '96px "Instrument Serif"'; const tl = parejo(med, tit, an); med.font = 'italic 50px "Instrument Serif"'; const ll = parejo(med, lin, an);
    if (!tapa && (tl.length > 2 || ll.length > 3)) throw new Error(n + ': too many lines (' + tl.length + ' and ' + ll.length + ')');
    // A stretch at second t; near a jump, drawn out from the middle (each pass doubles the copies: no steps in it).
    const rampa = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const trozo = (v, k) => { let o = lz(cw, ch), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; const t = k / ${FPS};
      for (let j = 0; j < S; j++) { const s = t + 0.5 * j / S / ${FPS}; x.globalAlpha = 1 / (j + 1); const f = viaje.foto(v.beat(s), 60 + s, false), q = tapa && v === V.at(-1) ? rampa((s - 10.1) / 1.9) : 0, g = Math.exp(q * Math.log(8.4)), [ex, ey] = q ? luz() : [0.5, 0.5], px = ex + (0.488 - ex) * q, py = ey + (0.548 - ey) * q; x.drawImage(f, 0, 0, ${CAP[0]}, ${CAP[1]}, (px - g * ex) * cw, (py - g * ey) * ch, g * cw, g * ch); }
      const z = tapa ? Math.max(v === V.at(-1) ? 0 : rampa(1 - (v.a - t) / 0.55), v === V[0] ? 0 : rampa(1 - (t - v.de) / 0.55)) : 0; if (z < 0.004) return o;
      for (let e = 0.55 * z; e > 0.002; e /= 2) { const p = lz(cw, ch), y = p.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(o, 0, 0); y.globalAlpha = 0.5; const g = 1 + e / 2; y.drawImage(o, cw / 2 * (1 - g), ch / 2 * (1 - g), cw * g, ch * g); o = p; }
      return o; };
    const uno = (k) => { const t = k / ${FPS}, L = V.filter((v) => t >= v.de - 1e-6 && t <= v.a + 1e-6); if (!L.length) throw new Error(n + ': nothing at second ' + t); const o = trozo(L[0], k); if (L[1]) { const x = o.getContext('2d'); x.globalAlpha = rampa((t - L[1].de) / (L[0].a - L[1].de)); x.drawImage(trozo(L[1], k), 0, 0); } return o; };
    for (let k = 0; k < 6; k++) viaje.foto(K[0][0][1], 60 - (6 - k) / ${FPS}, false);
    const cabeza = [], pinta = async (o, k) => { if (${BORRADOR}) { const d = await new Promise((r) => o.toBlob(r, 'image/jpeg', 0.92)); await fetch('/__guardar?f=capturas/readme/' + n + '-dark/' + String(k).padStart(4, '0') + '.jpg', { method: 'POST', body: d }); return; } for (const tema of ['dark', 'light']) {
      const os = tema === 'dark', q = lz(W, H), x = q.getContext('2d'), tinta = os ? '236,231,219' : '31,29,26'; x.fillStyle = os ? '#0d1117' : '#fff'; x.fillRect(0, 0, W, H);
      if (os) { const f = lz(cw, ch), y = f.getContext('2d'); y.drawImage(o, 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(m, 0, 0); x.globalCompositeOperation = 'screen'; x.drawImage(f, cx, cy); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 42); x.clip(); x.drawImage(o, cx, cy); x.restore(); }
      x.textBaseline = 'alphabetic';
      if (tapa) { x.textAlign = 'center'; x.fillStyle = 'rgb(' + tinta + ')'; x.font = '196px "Instrument Serif"'; x.fillText(tit, W / 2, 205); x.font = 'italic 46px "Instrument Serif"'; x.fillStyle = 'rgba(' + tinta + ',.7)'; x.fillText(lin, W / 2, 285); }
      else { const tx = izq ? 1131 : 58; let y = (H - (84 + 98 * tl.length + 26 + 60 * ll.length)) / 2 + 36, z = tx;
        x.fillStyle = os ? '#c9b4ff' : '#6848c4'; x.font = '40px "Geist Mono Variable"'; x.fillText(con, z, y);
        y += 100; x.fillStyle = 'rgb(' + tinta + ')'; x.font = '96px "Instrument Serif"'; for (const l of tl) { x.fillText(l, tx, y); y += 98; } y -= 12; x.fillStyle = 'rgba(' + tinta + ',.6)'; x.font = 'italic 50px "Instrument Serif"'; for (const l of ll) { x.fillText(l, tx, y); y += 60; } }
      const d = await new Promise((r) => q.toBlob(r, 'image/jpeg', 0.96)); await fetch('/__guardar?f=capturas/readme/' + n + '-' + tema + '/' + String(k).padStart(4, '0') + '.jpg', { method: 'POST', body: d }); } };
    // Forwards, and its last frames fade into its first: no seam.
    for (let k = 0; k < N; k++) { const o = uno(k); if (k < F) { cabeza.push(o); continue; } if (k >= N - F) { const x = o.getContext('2d'), j = k - (N - F); x.globalAlpha = rampa((j + 1) / (F + 1)); x.drawImage(cabeza[j], 0, 0); } await pinta(o, k - F); }
    return N - F;
  };
})()`);
for (const n of cuales) {
  for (const t of ['dark', 'light']) rmSync(`capturas/readme/${n}-${t}`, { recursive: true, force: true });
  const N = await c.evaluar(`tarjeta(${JSON.stringify(n)}, ${JSON.stringify(T[n])}, ${ORDEN.indexOf(n) % 2 === 0})`);
  if (!N) break;
  if (BORRADOR) { await correr('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', '1', '-framerate', String(FPS), '-i', `capturas/readme/${n}-dark/%04d.jpg`, '-vf', 'scale=920:-2', '-pix_fmt', 'yuv420p', '-crf', '18', `capturas/${n}.mp4`]); console.log(`capturas/${n}.mp4`); continue; }
  await Promise.all(['dark', 'light'].map(async (t) => {
    const de = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `capturas/readme/${n}-${t}/%04d.jpg`], a = `media/${n}-${t}`;
    await Promise.all([
      correr('ffmpeg', [...de, '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-colorspace', 'bt709', '-color_range', 'tv', '-c:v', 'libsvtav1', '-preset', '6', '-crf', n === 'cover' ? '42' : '40', '-g', '600', '-loop', '0', `${a}.avif`]),
      correr('ffmpeg', [...de, '-vf', 'fps=15,scale=920:-2:flags=lanczos', '-c:v', 'libwebp_anim', '-quality', n === 'cover' ? '46' : '60', '-loop', '0', `${a}.webp`]),
    ]);
    console.log(`${a}: ${N} frames · avif ${(statSync(`${a}.avif`).size / 1e6).toFixed(2)} MB · webp ${(statSync(`${a}.webp`).size / 1e6).toFixed(2)} MB`);
  }));
}
process.exit((await c.cerrar()) ? 1 : 0);
