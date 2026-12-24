import { clamp, smoothstep as ss } from './engine/math';
import { CAPITULOS, CERTEZAS, CRUCES, FRASES, ROTULOS, UI, type Lang } from './textos';

/** Everything drawn in 2D over the film: the captions, the phrases and what happens to them, what you take for granted, the sheet. */

export const FONT = {
  serif: (px: number) => `${px}px "Instrument Serif"`,
  italic: (px: number) => `italic ${px}px "Instrument Serif"`,
  mono: (px: number) => `500 ${px}px "Geist Mono Variable"`,
  sans: (px: number) => `500 ${px}px "Geist Variable"`,
};
export const ink = (a = 1) => `rgba(236,231,219,${a})`;
export const ac = (a = 1) => `rgba(201,180,255,${a})`;
const tu = (a = 1) => `rgba(130,255,216,${a})`;
type G = CanvasRenderingContext2D;

export function wrap(g: G, text: string, maxW: number) {
  const out: string[] = [];
  let l = '';
  for (const w of text.split(' ')) {
    const t = l ? `${l} ${w}` : w;
    if (g.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t;
  }
  if (l) out.push(l);
  return out;
}
export const angosto = (W: number, u: number) => W / u < 760;
const asoma = (P: number, a: number, b: number) => ss(a, a + 0.9, P) * (1 - ss(b - 0.7, b, P));
/** Repeatable chance. */
const azar = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

interface Palabra { t: string; x: number; y: number; w: number }
/** A phrase laid out word by word, centred at (cx, cy). */
function componer(g: G, texto: string, cx: number, cy: number, ancho: number, alto: number): Palabra[] {
  // (As even as they can be: no word left alone on the last line.)
  let ls = wrap(g, texto, ancho); const n = ls.length;
  if (n > 1) for (let a = ancho * 0.96; a > ancho / n * 0.9; a *= 0.96) { const l2 = wrap(g, texto, a); if (l2.length > n) break; ls = l2; }
  const e = g.measureText(' ').width, out: Palabra[] = [];
  ls.forEach((l, i) => {
    let x = cx - g.measureText(l).width / 2; const y = cy + (i - (ls.length - 1) / 2) * alto;
    for (const t of l.split(' ')) { const w = g.measureText(t).width; out.push({ t, x, y, w }); x += w + e; }
  });
  return out;
}

/** Each word comes into its place on its own, out of the dark; they leave together. */
function decir(g: G, u: number, ps: Palabra[], P: number, d: number, h: number, k: number, calma: boolean) {
  const n = ps.length, reparto = Math.min(1.6, 0.18 * n), sale = 1 - ss(h - 0.9, h, P);
  ps.forEach((w, i) => {
    const e = ss(0, 0.9, P - d - (i / n) * reparto), a = e * sale * k;
    if (a < 0.01) return;
    g.globalAlpha = a;
    g.fillText(w.t, w.x, w.y + (calma ? 0 : (1 - e) * 11 * u - (1 - sale) * 7 * u));
  });
}

/** A soft shade behind words that go over the film. */
function velar(g: G, u: number, cx: number, cy: number, R: number, a: number) {
  if (a < 0.01) return;
  g.save(); g.globalAlpha = a; g.shadowBlur = 0; g.translate(cx, cy); g.scale(1, 0.32);
  const so = g.createRadialGradient(0, 0, 0, 0, 0, R); so.addColorStop(0, 'rgba(0,0,0,0.58)'); so.addColorStop(0.6, 'rgba(0,0,0,0.26)'); so.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = so; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
}

export interface Mundo {
  /** Your light on the screen (px), for what gathers round it. */
  luz: [number, number];
  /** Which side you took at each fork (0 left, 1 right), as many as are behind you; and where your hand is (−1 … 1). */
  camino: number[];
  mano: number;
  /** When each fork is settled (beats). */
  decide: number[];
  reposo: number;
  k: number;
  calma: boolean;
}

export function dibujar(g: G, u: number, W: number, H: number, P: number, lang: Lang, o: Mundo) {
  const L = lang === 'es' ? 0 : 1, chico = angosto(W, u);
  const x = (chico ? 26 : 44) * u, ancho = chico ? W - 2 * x : 440 * u;
  const cap = CAPITULOS.filter(([d]) => P >= d).at(-1)![1][L];
  const hay = ROTULOS.filter(([d, h]) => P > d && P < h);
  const velo = Math.max(...hay.map(([d, h]) => asoma(P, d, h)), 0) * o.k;
  g.save();
  if (velo > 0.01) {
    const gr = g.createRadialGradient(x, H, 0, x, H, 620 * u);
    gr.addColorStop(0, `rgba(0,0,0,${0.66 * velo})`); gr.addColorStop(0.5, `rgba(0,0,0,${0.40 * velo})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, H - 640 * u, x + 660 * u, 640 * u);
  }
  g.textBaseline = 'alphabetic';
  g.shadowColor = 'rgba(0,0,0,0.9)';
  g.shadowBlur = 14 * u;
  for (const [d, h, n, t] of hay) {
    const a = asoma(P, d, h) * o.k;
    g.font = FONT.sans(16 * u);
    const ls = wrap(g, t[L], ancho), y0 = H - (chico ? 84 : 78) * u - (ls.length - 1) * 23 * u;
    g.globalAlpha = a;
    if (cap) { g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ac(0.95); g.fillText(cap.toUpperCase(), x, y0 - 70 * u); g.letterSpacing = '0px'; }
    g.font = FONT.italic(36 * u); g.fillStyle = ink(); g.fillText(n[L], x, y0 - 30 * u);
    g.font = FONT.sans(16 * u); g.fillStyle = ink(0.88);
    ls.forEach((l, i) => { g.globalAlpha = a * ss(0.25 + i * 0.22, 1.1 + i * 0.22, P - d); g.fillText(l, x, y0 + i * 23 * u); });
  }

  // ---- Alone, on the film.
  for (const [d, h, t, yy, tam, modo = 'solo'] of FRASES) {
    if (P < d || P > h || !tam) continue;
    // (On a phone, below the four things that are there.)
    const y = chico && d > 21 && d < 26 ? 0.84 : yy;
    const px = Math.max(tam * (chico ? 0.72 : 1), 19) * u;
    g.font = FONT.italic(px); g.fillStyle = ink(0.97); g.shadowBlur = 26 * u;
    if (modo === 'espejo') {
      // The same sentence on both sides of the skin, the other one as it is written there.
      const lado = chico ? W * 0.86 : W * 0.33, cx = chico ? W / 2 : W * 0.255, cy = H * (chico ? y - 0.06 : y);
      const p1 = componer(g, t[L], cx, cy, lado, px * 1.16);
      decir(g, u, p1, P, d, h, o.k, o.calma);
      g.save(); if (chico) { g.translate(0, H * 1.0); g.scale(1, -1); g.translate(0, -H * (0.0)); } else { g.translate(W, 0); g.scale(-1, 1); }
      g.fillStyle = `rgba(190,240,232,0.62)`; decir(g, u, p1, P, d, h, o.k * 0.85, o.calma);
      g.restore();
    } else if (modo === 'nada') {
      // The letters go one at a time, in no order, until not even the sentence is there.
      const ps = componer(g, t[L], W / 2, H * y, W * (chico ? 0.86 : 0.7), px * 1.16);
      let n = 0;
      for (const w of ps) {
        const e = ss(0, 0.9, P - d - (ps.indexOf(w) / ps.length) * 1.0); let xx = w.x;
        for (const c of w.t) { const a = e * (1 - ss(0, 0.7, P - (h - 2.6) - azar(++n) * 1.9)) * o.k; if (a > 0.01) { g.globalAlpha = a; g.fillText(c, xx, w.y); } xx += g.measureText(c).width; }
      }
    } else { velar(g, u, W / 2, H * y, (chico ? 300 : 460) * u, asoma(P, d, h) * o.k); decir(g, u, componer(g, t[L], W / 2, H * y, W * (chico ? 0.86 : 0.66), px * 1.16), P, d, h, o.k, o.calma); }
  }
  g.restore();
  if (P > 10 && P < 330) certezas(g, u, W, H, P, L, o);
  if (P > 100 && P < 138) cruces(g, u, W, H, P, lang, o);
}

/** The four things you take for granted: lit round your light, then kept at the edge, then taken. */
function certezas(g: G, u: number, W: number, H: number, P: number, L: 0 | 1, o: Mundo) {
  const chico = angosto(W, u);
  g.save(); g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 14 * u;
  const a0 = ss(13.8, 15.2, P) * (1 - ss(20.6, 21.6, P)) * o.k;
  if (a0 > 0.01) { g.globalAlpha = a0; g.textAlign = 'center'; g.font = FONT.italic((chico ? 26 : 34) * u); g.fillStyle = ink(0.95); g.fillText(FRASES[2][2][L], W / 2, H * 0.16); }
  const vuela = ss(26.0, 29.4, P), vuela2 = vuela * vuela * (3 - 2 * vuela);
  CERTEZAS.forEach((c, i) => {
    const e = ss(c.nace, c.nace + 1.4, P); if (e < 0.01) return;
    // Round your light, like stars; then in a column at the right.
    const izq = i % 2 === 0, dx = (chico ? 0.02 * W : 210 * u + (i > 1 ? 40 * u : 0)) * (izq ? -1 : 1), dy = chico ? (i < 2 ? i * 62 - 182 : i * 62 - 4) * u : (i < 2 ? -92 : 98) * u;
    const x0 = W / 2 + (o.luz[0] - W / 2) * 0.35 + dx, y0 = H / 2 + (o.luz[1] - H / 2) * 0.35 + dy;
    const x1 = W - (chico ? 20 : 46) * u, y1 = H / 2 + (i - 1.5) * 30 * u;
    const x = x0 + (x1 - x0) * vuela2, y = y0 + (y1 - y0) * vuela2;
    const m = P - c.muere, viva = 1 - ss(0.2, 1.6, m), latir = 0.8 + 0.2 * Math.sin(P * 2.6 + i * 1.7);
    // The star, or the ring it leaves.
    const fuera = o.k * e * (0.35 + 0.65 * (1 - vuela * (1 - (1 - o.reposo)))) * (P > 324 ? 1 - ss(326, 329, P) : 1);
    g.globalAlpha = fuera; g.fillStyle = ac(viva * latir); g.shadowColor = ac(1); g.shadowBlur = 16 * u * viva;
    if (viva > 0.01) { g.beginPath(); g.arc(x, y, (3.2 - 0.9 * vuela + 3 * ss(-0.6, 0.2, m) * viva) * u, 0, 7); g.fill(); }
    g.shadowBlur = 0; if (viva < 0.99) { g.globalAlpha = fuera * (1 - viva); g.strokeStyle = ink(0.45); g.lineWidth = Math.max(1, u); g.beginPath(); g.arc(x, y, 2.4 * u, 0, 7); g.stroke(); }
    // Its words: beside it in the opening, gone while it waits, and large when it is taken.
    g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 14 * u; g.font = FONT.italic((chico ? 22 : 27) * u); g.textAlign = chico ? 'center' : izq ? 'right' : 'left'; g.fillStyle = ink(0.94);
    g.globalAlpha = o.k * e * (1 - ss(25.6, 27, P)); if (g.globalAlpha > 0.01) g.fillText(c.t[L], chico ? W / 2 : x + (izq ? -15 : 15) * u, chico ? y + 22 * u : y);
    if (m > -0.2 && m < 3.4) {
      const px = (chico ? 32 : 46) * u; g.font = FONT.italic(px); g.textAlign = 'left'; g.fillStyle = ink(0.96); g.shadowBlur = 24 * u;
      const w = g.measureText(c.t[L]).width; let xx = W / 2 - w / 2; const yy = H * (i === 2 ? 0.62 : 0.42), ent = ss(-0.2, 0.6, m);
      // The words let go of each other, letter by letter, and rise.
      [...c.t[L]].forEach((ch, n) => {
        const f = ss(0, 1.5, m - 1.35 - azar(n + i * 40) * 0.6), a = ent * (1 - f) * o.k, z = o.calma ? 0 : f;
        if (a > 0.01) { g.save(); g.globalAlpha = a; g.translate(xx + (azar(n + 7) - 0.5) * 120 * u * z, yy - (20 + 70 * azar(n + 3)) * u * z); g.rotate((azar(n + 11) - 0.5) * 1.4 * z); g.fillText(ch, 0, 0); g.restore(); }
        xx += g.measureText(ch).width;
      });
      // A line through it, as it goes.
      const t = ss(0.7, 1.4, m); if (t > 0 && m < 2.6) { g.globalAlpha = 0.7 * o.k * (1 - ss(1.6, 2.5, m)); g.strokeStyle = ac(0.9); g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(W / 2 - w / 2 - 10 * u, yy + 2 * u); g.lineTo(W / 2 - w / 2 - 10 * u + (w + 20 * u) * t, yy + 2 * u); g.stroke(); }
    }
  });
  g.restore();
}

/** At every fork, what each side is. The one you take stays; the other goes on without you. */
function cruces(g: G, u: number, W: number, H: number, P: number, lang: Lang, o: Mundo) {
  const L = lang === 'es' ? 0 : 1, chico = angosto(W, u);
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 20 * u;
  CRUCES.forEach((c, n) => {
    const D = o.decide[n]; if (P < D - 2.0 || P > D + 2.2) return;
    const e = ss(D - 1.9, D - 1.1, P), ya = P >= D, m = P - D, sigue = Math.max(0, m);
    for (const lado of [0, 1]) {
      const s = lado ? 1 : -1, mio = ya ? (o.camino[n] ?? 0) === lado : false, hacia = ya ? 0 : clamp(o.mano * s * 1.6, -1, 1);
      const a = e * (ya ? (mio ? 1 - ss(1.0, 1.9, m) : 1 - ss(0.0, 1.5, m)) : 0.62 + 0.36 * hacia) * o.k; if (a < 0.01) continue;
      const px = (chico ? 26 : 38) * u * (1 + (ya ? (mio ? 0.10 * ss(0, 0.6, m) : -0.25 * ss(0, 1.5, m)) : 0.07 * hacia));
      const x = W / 2 + s * W * (chico ? 0.24 : 0.20) * (ya ? (mio ? 1 - 0.75 * ss(0, 1.4, m) : 1 + 0.9 * sigue) : 1), y = H * (chico ? 0.32 : 0.36) + (ya && !mio ? sigue * 26 * u : 0);
      velar(g, u, x, y, (chico ? 90 : 150) * u, a * 0.9); g.globalAlpha = a; g.font = FONT.italic(px); g.fillStyle = mio ? tu(0.98) : ink(0.96); g.fillText(c[lado][L], x, y);
    }
    if (n === 0 && !ya) { g.globalAlpha = e * 0.6 * o.k; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ink(0.8); g.fillText(UI[lang].elige.toUpperCase(), W / 2, H * (chico ? 0.42 : 0.46)); g.letterSpacing = '0px'; }
  });
  // All of it: the life you made on the way here.
  const a = ss(131.4, 132.4, P) * (1 - ss(135.4, 136.2, P)) * o.k;
  if (a > 0.01 && o.camino.length) {
    const px = (chico ? 22 : 28) * u, dichos = CRUCES.map((c, n) => c[o.camino[n] ?? 0][L]);
    g.shadowBlur = 24 * u;
    const y0 = H * (chico ? 0.70 : 0.80); g.font = FONT.italic(px); const ls = wrap(g, dichos.map((d, n) => (n ? d : d[0].toUpperCase() + d.slice(1))).join(', ') + '.', W * (chico ? 0.86 : 0.74));
    const so = g.createRadialGradient(W / 2, y0 / 0.4 + 20 * u, 0, W / 2, y0 / 0.4 + 20 * u, 520 * u); so.addColorStop(0, 'rgba(0,0,0,0.72)'); so.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.globalAlpha = a; g.scale(1, 0.4); g.shadowBlur = 0; g.fillStyle = so; g.fillRect(0, y0 / 0.4 - 520 * u, W, 1080 * u); g.restore();
    ls.forEach((l, i) => { g.globalAlpha = a; g.fillStyle = tu(0.95); g.fillText(l, W / 2, y0 + (i - (ls.length - 1)) * px * 1.25); });
    g.globalAlpha = a * ss(132.6, 133.6, P); g.font = FONT.italic((chico ? 28 : 40) * u); g.fillStyle = ink(0.97); g.fillText(UI[lang].esta, W / 2, y0 + (chico ? 46 : 58) * u);
  }
  g.restore();
}

/** The title, over your light. */
export function titulo(g: G, u: number, W: number, H: number, P: number, lang: Lang) {
  const a = ss(27.0, 28.6, P) * (1 - ss(31.6, 33.0, P));
  if (a < 0.01) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 20 * u; g.globalAlpha = a;
  g.font = FONT.mono(11 * u); g.letterSpacing = `${3 * u}px`; g.fillStyle = ac(); g.fillText('HORIZONTES · 04', W / 2, H * 0.27 - 78 * u); g.letterSpacing = '0px';
  g.font = FONT.serif(104 * u); g.fillStyle = ink(); g.fillText('Infinito', W / 2, H * 0.27 + 14 * u);
  g.font = FONT.italic(26 * u); g.fillStyle = ink(0.8); g.fillText(UI[lang].sub, W / 2, H * 0.27 + 56 * u);
  g.restore();
}

/** The sheet (key I). */
export function lamina(g: G, u: number, W: number, H: number, l: { titulo: string; parrafos: string[]; fuentes: string }, a: number, lang: Lang) {
  if (a <= 0.01) return;
  const chico = angosto(W, u), w = chico ? W - 48 * u : 440 * u, x = W - w - (chico ? 24 : 44) * u + (1 - a) * 30 * u;
  g.save(); g.globalAlpha = a; g.fillStyle = chico ? 'rgba(6,6,9,0.97)' : 'rgba(6,6,9,0.92)'; g.fillRect(x - 30 * u, 0, w + 90 * u, H);
  g.fillStyle = ink(0.18); g.fillRect(x - 30 * u, 0, Math.max(1, u), H);
  g.textBaseline = 'alphabetic'; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ac(); g.fillText(UI[lang].lamina.toUpperCase(), x, 96 * u); g.letterSpacing = '0px';
  g.font = FONT.italic(34 * u); g.fillStyle = ink(); g.fillText(l.titulo, x, 140 * u);
  let z = 15; const alto = () => { g.font = FONT.sans(z * u); let y = 184 * u; for (const p of l.parrafos) y += wrap(g, p, w).length * z * 1.5 * u + z * 0.9 * u; g.font = FONT.sans(z * 0.8 * u); return y + wrap(g, l.fuentes, w).length * z * 1.2 * u + 20 * u; };
  while (z > 9 && alto() > H - 30 * u) z -= 0.5;
  let y = 184 * u; g.font = FONT.sans(z * u); g.fillStyle = ink(0.84);
  for (const p of l.parrafos) { for (const s of wrap(g, p, w)) { g.fillText(s, x, y); y += z * 1.5 * u; } y += z * 0.9 * u; }
  g.font = FONT.sans(z * 0.8 * u); g.fillStyle = ink(0.5); for (const s of wrap(g, l.fuentes, w)) { g.fillText(s, x, y); y += z * 1.2 * u; }
  g.restore();
}
