import type { Forma } from '../motor/enjambre';

/**
 * Infinito's forms: one light that multiplies. (How a form is written: src/motor/enjambre.ts.)
 *
 * `PROPIO` is what several of them share: their uniforms, the web every universe is made of, and the
 * tree of lives, which the page computes too (src/ramas.ts) so the camera can ride on it.
 */
export const GENS = 15;
export const PROPIO = /* glsl */ `
  uniform sampler2D tTierra, tNubes, tCerP, tCerN;
  /** You, the other one, and how much each is there (w). */
  uniform vec4 uYo, uEl;
  /** The life chosen: its forks as bits (the first one highest), and how many are chosen. */
  uniform int uCamino, uElegidas;

  /** A web of light in a ball of radius 1: nodes on a loose grid, threads between them. */
  vec3 nudo(vec3 g) { uint n = uint(int(g.x) + 64) * 7919u ^ uint(int(g.y) + 64) * 104729u ^ uint(int(g.z) + 64) * 1299709u; return (g + (h3(n) - 0.5) * 0.95) * 0.27; }
  void trama(vec4 h, int id, out vec3 p, out float br) {
    uint n = uint(id);
    vec3 u = bola(h3(n * 3u + 1u)); vec3 g = floor(u / 0.27 + 0.5);
    float w = fract(h.w * 17.0); int e = int(fract(h.w * 101.0) * 6.0);
    vec3 v = e == 0 ? vec3(1, 0, 0) : e == 1 ? vec3(0, 1, 0) : e == 2 ? vec3(0, 0, 1) : e == 3 ? vec3(1, 1, 0) : e == 4 ? vec3(0, 1, 1) : vec3(1, 0, 1);
    vec3 A = nudo(g), B = nudo(g + v); float k = h.x;
    // Points gather towards the nodes, as matter does.
    k = k < 0.5 ? 2.0 * k * k : 1.0 - 2.0 * (1.0 - k) * (1.0 - k);
    vec3 el = (h3(n * 7u + 3u) - 0.5);
    float ancho = 0.012 + 0.030 * pow(abs(k - 0.5) * 2.0, 3.0);
    p = mix(A, B, k) + flujo(mix(A, B, k) * 5.0) * 0.030 * (1.0 - pow(abs(2.0 * k - 1.0), 2.0)) + el * ancho * (0.3 + h.y);
    br = 0.22 + 1.6 * pow(abs(k - 0.5) * 2.0, 6.0) * (0.4 + h.z);
    if (w < 0.22) { p = A + bola(h3(n * 5u + 2u)) * 0.040 * h.y; br = 1.1; }
    br *= 1.0 - ss(0.94, 1.04, length(p));
  }

  /** The tree of lives: at each fork, left or right. Kept in step with src/ramas.ts. */
  float largoRama(int n) { return 2.3 * pow(0.865, float(n)); }
  void rama(int bits, int hasta, float k, out vec3 p, out vec3 tan) {
    vec3 o = vec3(0.0), d = vec3(0.0, 0.0, -1.0), r = vec3(1.0, 0.0, 0.0), u = vec3(0.0, 1.0, 0.0), d0 = d;
    int code = 1;
    p = o; tan = d;
    for (int n = 0; n < ${GENS}; n++) {
      if (n > 0) {
        int b = (bits >> (${GENS - 1} - n)) & 1; code = code * 2 + b;
        float s = b == 1 ? 1.0 : -1.0, th = s * (0.40 + 0.16 * h1(uint(code) * 13u + 5u)), ro = (n < 7 ? 0.35 : 1.35) * (h1(uint(code) * 29u + 11u) - 0.5) * 2.0, le = 0.30 * (h1(uint(code) * 41u + 3u) - 0.5) * 2.0;
        d0 = d;
        vec3 dn = d * cos(th) + r * sin(th), rn = r * cos(th) - d * sin(th);
        vec3 dm = dn * cos(le) + u * sin(le), um = u * cos(le) - dn * sin(le);
        d = dm; r = rn * cos(ro) + um * sin(ro); u = um * cos(ro) - rn * sin(ro);
      }
      float L = largoRama(n);
      if (n == hasta) {
        // From the old way to the new one, along a curve.
        vec3 a = o + d0 * L * 0.42, z = o + d0 * L * 0.42 + d * L * 0.58;
        float j = 1.0 - k; p = o * j * j + 2.0 * a * j * k + z * k * k; tan = nrm(mix(a - o, z - a, k)); return;
      }
      o += d0 * L * 0.42 + d * L * 0.58;
    }
  }
`;

/** Your light and almost nothing round it: dust that turns. q.x how much of it. */
export const motas: Forma = {
  nombre: 'motas',
  glsl: /* glsl */ `
  void motas(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float r = 0.20 + 3.4 * h.y;
    p = esf(vec2(h.x, h.z)) * r; p.xz *= rot(uT * 0.05 / (0.3 + r)); p += flujo(p * 0.7 + uT * 0.05) * 0.12; p.xy += q.yz * exp(-r * 0.7);
    vec3 d = p - vec3(q.yz, 0.0); float l = 1.0 / (0.30 + dot(d, d) * 2.2);
    c = mix(TU, vec3(0.72, 0.66, 1.0), ss(0.3, 2.2, length(d))) * (0.05 + 0.16 * l) * (0.6 + 0.4 * sin(uT * (0.5 + h.w) + h.x * 60.0)); s = 0.0042 + 0.006 * h.w * h.w;
    a = h1(uint(id) + 5u) < 0.012 ? 0.8 * q.x : 0.0;
  }`,
};

/** The Earth as it is, from outside. q.w its size. */
export const tierra: Forma = {
  nombre: 'tierra',
  glsl: /* glsl */ `
  void tierra(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float R = max(q.w, 0.001), e = fract(h.w * 19.0 + h.x * 5.0);
    vec3 n = esf(vec2(h.x, h.y));
    // q.x: the world turns into cells: every point goes to the skin of the cube it is in.
    float cub = q.x, cel = mix(0.012, 0.115, q.y);
    vec3 nc = nrm((floor(n / cel) + 0.5) * cel);
    vec3 nn = nrm(mix(n, nc, cub));
    vec3 L = nrm(vec3(0.72, 0.30, 0.62));
    vec3 m = nn; m.xz *= rot(-(uT * 0.012 + 2.75));
    vec2 uv = vec2(0.5 + atan(-m.z, m.x) / TAU, 0.5 + asin(clamp(m.y, -1.0, 1.0)) / PI);
    vec3 alb = textureLod(tTierra, uv, 0.0).rgb; alb *= alb;
    float nub = textureLod(tNubes, uv, 0.0).r;
    float mar = ss(0.0, 0.05, alb.b - alb.r), dia = dot(nn, L), luz = ss(-0.10, 0.55, dia);
    p = n * R; vec3 v = nrm(Cam - p); float cara = dot(n, v);
    vec3 br = nrm(L + v);
    c = (alb * 2.8 + vec3(0.0, 0.016, 0.050) * mar) * (0.014 + luz) + vec3(0.92, 0.96, 1.0) * nub * nub * luz * 0.62 + vec3(1.0, 0.86, 0.66) * mar * pow(sat(dot(n, br)), 26.0) * 0.16;
    // The night has its people.
    float lum = (1.0 - mar) * ss(0.05, -0.18, dia) * pow(n3(m * 46.0), 5.0) * ss(0.42, 0.62, n3(m * 7.0 + 3.0));
    c += vec3(1.0, 0.62, 0.28) * lum * 3.0;
    if (cub > 0.0) {
      vec3 bits = vec3(0.30, 0.22, 1.0) * (0.06 + 0.7 * step(0.5, h1(uint(int(dot(floor(n / cel), vec3(1.0, 57.0, 131.0))) + 9000) + uint(int(uT * 1.5 + h1(uint(int(dot(floor(n / cel), vec3(1.0, 57.0, 131.0))) + 9000)) * 9.0)))));
      vec3 f = abs(fract(n / cel) - 0.5); float bo = ss(0.36, 0.47, max(f.x, max(f.y, f.z)));
      // Each cell a small cube that lifts off the ball.
      vec3 cen = (floor(n / cel) + 0.5) * cel; vec3 cu = h3(uint(id) + 9u) - 0.5; int ca = int(h.z * 3.0);
      if (ca == 0) cu.x = sign(cu.x) * 0.5; else if (ca == 1) cu.y = sign(cu.y) * 0.5; else cu.z = sign(cu.z) * 0.5;
      float alza = q.z * (0.3 + 1.6 * h1(uint(int(dot(floor(n / cel), vec3(3.0, 17.0, 71.0))) + 9000)));
      vec3 pc = (cen * (1.0 + alza) + cu * cel * 0.80) * R;
      p = mix(p, pc, cub); c = mix(c, c * 0.55 + bits * (0.25 + 0.5 * luz) * q.y, cub);
      cara = mix(cara, dot(nrm(cen), v) + 0.2, cub);
    }
    s = 0.0050 * R; a = cara > 0.0 ? 0.62 : 0.0;
    if (e < 0.13 && cub < 0.5) {
      float al = -log(1.0 - h.z * 0.98) * 0.0070;
      p = n * R * (1.004 + al); v = nrm(Cam - p); cara = dot(n, v);
      c = mix(vec3(0.16, 0.42, 1.0), vec3(0.55, 0.80, 1.0), exp(-al * 160.0)) * pow(1.0 - abs(cara), 6.0) * (0.10 + 2.3 * ss(-0.35, 0.5, dia)); s = 0.0046 * R; a = 0.5 * (1.0 - cub * 2.0);
    }
  }`,
};

/** A universe: the web, warm. q.x how far it has grown (1), q.y how hot it still is, q.z the edge of
 * what can be seen, q.w its size. */
export const red: Forma = {
  nombre: 'red',
  glsl: /* glsl */ `
  void red(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float br; trama(h, id, p, br); vec3 n = nrm(p); float r = length(p);
    c = mix(vec3(1.0, 0.50, 0.20), vec3(0.52, 0.46, 1.0), ss(0.25, 1.0, r + 0.25 * h.y)) * br * ss(0.05, 1.8, length(p * q.x * q.w - Cam)); a = 0.55;
    // Newborn: smooth fire that has not gathered yet, thrown out from one place.
    vec3 lisa = bola(h.xyz) ; float arr = h.w;
    float rayo = n3(nrm(lisa) * 7.0 + 3.0), fre = step(0.72, fract(h.w * 61.0)); vec3 jo = lisa * (0.70 + 0.35 * arr + 0.55 * pow(rayo, 3.0)) + flujo(lisa * 3.0 + 4.0) * 0.07; jo = mix(jo, nrm(lisa) * (1.28 + 0.030 * arr + 0.10 * rayo), fre);
    float jun = 1.0 - ss(0.0, 1.0, q.y);
    p = mix(jo, p, jun) * mix(1.0, 1.0, jun);
    c = mix(mix(vec3(1.0, 0.52, 0.22), vec3(0.72, 0.78, 1.0), q.y * n3(lisa * 2.6 + 9.0) * 1.5) * (0.10 + 1.9 * pow(n3(lisa * 5.0 + 0.6 * flujo(lisa * 4.0)), 3.0) + 0.8 * pow(rayo, 4.0)) * (1.0 - fre) + iris(rayo * 1.6 + 0.2) * fre * (0.10 + 0.9 * pow(1.0 - abs(dot(nrm(lisa), nrm(Cam - jo * q.x * q.w))), 3.0)), c, jun) * (1.0 - 2.8 * jun * (1.0 - jun));
    c *= mix(1.0, sat(q.x * q.x * 1.2) * 0.62, q.y);
    p *= max(q.x, 0.0001) * q.w;
    s = 0.0055 * q.w;
    if (fract(h.w * 211.0) < 0.10) {
      // The last thing whose light has had time to come.
      vec3 e = esf(vec2(h.x, h.y)); p = e * 1.10 * q.w; float bo = 1.0 - abs(dot(e, nrm(Cam - p)));
      c = vec3(0.62, 0.50, 1.0) * (0.05 + 1.5 * pow(bo, 5.0)) * (0.6 + 0.8 * n3(e * 9.0)); s = 0.0052 * q.w; a = 0.5 * q.z;
    }
  }`,
};

/** The same universe, again and again, on a grid with no end. */
export const regiones: Forma = {
  nombre: 'regiones',
  glsl: /* glsl */ `
  void regiones(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float D = 3.1; vec3 cen = floor(Cam / D + 0.5);
    uint blo = uint(id / 512);
    vec3 u = h3(blo * 3u + 7u) * 2.0 - 1.0; u = sign(u) * pow(abs(u), vec3(1.7)) * vec3(9.0, 5.5, 13.0);
    if (blo % 7u == 0u) u = vec3(0.0);
    vec3 cel = cen + floor(u + 0.5); vec3 o = cel * D; o.xy += D * 0.5 * mod(cel.z, 2.0); o.x += D * 0.25 * mod(cel.y, 2.0); if (dot(cel, cel) > 0.5) o += (hv(cel + 7.0) - 0.5) * vec3(0.5, -0.4, 0.3);
    float br; vec3 t; trama(h, id, t, br); p = o + t * 1.05;
    float d = length(o - Cam), nie = exp(-d * 0.052);
    c = mix(vec3(1.0, 0.74, 0.50), vec3(0.62, 0.56, 1.0), ss(4.0, 26.0, d)) * br * nie;
    a = 0.55 * ss(0.25, 1.1, length(p - Cam)); s = 0.0065 + 0.0011 * d;
    if (fract(h.w * 211.0) < 0.16) { vec3 e = esf(vec2(h.x, h.y)); p = o + e * 1.18; float bo = 1.0 - abs(dot(e, nrm(Cam - p))); c = vec3(0.60, 0.48, 1.0) * (0.03 + 1.1 * pow(bo, 5.0)) * nie; }
    // In every one of them, in the same place, a light.
    if (fract(h.w * 977.0) < 0.012) { p = o + bola(h3(uint(id))) * 0.022; c = TU * 2.4 * nie; s = 0.010 + 0.0016 * d; a = 0.6; }
  }`,
};

/** You and the other one, with something thin between. q.x the skin between you; q.y how much each
 * one's dust copies the other; q.z the touch; q.w both become one. */
export const espejo: Forma = {
  nombre: 'espejo',
  glsl: /* glsl */ `
  void espejo(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float e = fract(h.w * 37.0);
    if (e < 0.46) {
      // The skin: still water stood on its side. Both of you make rings in it.
      float r = pow(h.x, 0.62) * 4.6, an = h.y * TAU; vec3 x = vec3(0.0, cos(an) * r, sin(an) * r * 1.5);
      float dy = length(x - vec3(0.0, uYo.yz)), de = length(x - vec3(0.0, uEl.yz)), cy = exp(-abs(uYo.x) * 0.9), ce = exp(-abs(uEl.x) * 0.9);
      float on = sin(dy * 9.0 - uT * 3.2) * exp(-dy * 0.9) * cy - sin(de * 9.0 - uT * 3.2) * exp(-de * 0.9) * ce;
      float to = q.z * exp(-pow((dy - q.z * 5.0) * 1.6, 2.0));
      p = x + vec3(on * 0.10 + 0.05 * (n3(x * 0.9 + uT * 0.1) - 0.5), 0.0, 0.0);
      float cresta = pow(sat(0.5 + 0.5 * sin(dy * 9.0 - uT * 3.2)), 5.0) * exp(-dy * 0.8) * cy + pow(sat(0.5 + 0.5 * sin(de * 9.0 - uT * 3.2)), 5.0) * exp(-de * 0.8) * ce;
      c = (vec3(0.52, 0.44, 1.0) * 0.10 + mix(vec3(0.66, 0.60, 1.0), TU, 0.45) * cresta * 1.5 + TU * to * 2.0) * exp(-r * 0.34); s = 0.0065; a = 0.5 * q.x;
    } else {
      // What turns round each of you: grain for grain the same, the other way round.
      bool otro = (id & 1) == 1; uint n = uint(id >> 1); vec3 k = h3(n * 3u + 1u); float w = h1(n * 11u + 7u);
      float an = floor(k.y * 11.0), r = 0.16 + 0.115 * an + 0.030 * (k.z - 0.5) * (1.0 + an * 0.2), th = k.x * TAU + w * 0.02; vec3 d = vec3(cos(th) * r, (h.z - 0.5) * 0.05 * r, sin(th) * r); 
      d.y += 0.05 * r * sin(th * 2.0 + uT * 0.4 + an * 0.5); d.xz *= rot(uT * 0.16 / (0.35 + r)); if (h1(n + 91u) < 0.14) { d = bola(k) * 1.5; d.y *= 0.5; d.xz *= rot(uT * 0.1); r = length(d); th = w * 50.0; }
      d.yz *= rot(0.62); d.xy *= rot(0.30);
      if (otro) d.x = -d.x;
      vec4 O = otro ? uEl : uYo; p = O.xyz + d;
      float ar = pow(0.5 + 0.5 * cos(th - uT * (0.5 - 0.02 * an) + an * 1.9), 10.0);
      c = mix(TU, vec3(0.74, 0.70, 1.0), ss(0.1, 1.3, r)) * (0.10 + 0.20 * exp(-r * 2.0) + 1.1 * ar) * 0.5; s = 0.0044; a = 0.42 * O.w;
      // Neither may cross the skin.
      a *= otro ? ss(-0.10, 0.12, p.x + q.w * 9.0) : ss(-0.10, 0.12, -p.x + q.w * 9.0);
    }
  }`,
};

/** All your lives. q.x how many forks have grown, q.y how much the ones you did not take are seen,
 * q.z your way stands out, q.w the bubble it fits in. */
export const vidas: Forma = {
  nombre: 'vidas',
  glsl: /* glsl */ `
  void vidas(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float e = fract(h.w * 41.0); uint n = uint(id);
    int bits = int(uh(n * 17u + 3u) & ${(1 << (GENS - 1)) - 1}u);
    // A third of the points are always on your way, or near it: it is the one you are riding.
    float niv = min(q.x + 1.0, ${GENS}.0); int k = int(pow(h1(n * 5u + 1u), 0.62) * niv);
    bool cerca = e < 0.40;
    if (cerca) { k = int(h1(n * 5u + 1u) * float(min(uElegidas + 2, ${GENS}))); int m = max(${GENS - 1} - k + (h.z < 0.5 ? 1 : 0), 0); int mas = ${(1 << (GENS - 1)) - 1}; bits = (uCamino & (mas << m)) | (bits & ~(mas << m)); }
    vec3 tan; float t = h.x; rama(bits, k, t, p, tan);
    int des = ${GENS - 1} - k; bool mio = k <= uElegidas && (bits >> max(des, 0)) == (uCamino >> max(des, 0));
    float g = float(k) + t, crece = 1.0 - ss(q.x - 0.05, q.x, g);
    vec3 lado = nrm(cross(tan, vec3(0.31, 0.90, 0.29))), lado2 = cross(tan, lado); float he = mio ? 3.0 : 2.0, an = floor(h.y * he) / he * TAU + g * (mio ? 1.5 : 0.8), ra = 0.75 + 0.5 * h1(uint(floor(h.y * he)) + 5u) + 0.10 * h.z;
    float gr = (mio ? 0.0075 + 0.0175 * q.z : 0.007 + 0.006 * q.z) * pow(0.90, float(k)) + 0.05 * pow(fract(h.w * 7.0), 22.0);
    p += (lado * cos(an) + lado2 * sin(an)) * ra * gr;
    float punta = exp(-pow((q.x - g) * 2.6, 2.0)), corre = pow(0.5 + 0.5 * sin(g * 3.0 - uT * 1.6 + float(bits & 63)), 18.0);
    vec3 otra = mix(vec3(0.46, 0.34, 1.0), vec3(0.98, 0.56, 0.86), h1(uint(bits >> max(des, 0)) + 77u));
    c = mio ? mix(TU, vec3(0.85, 1.0, 0.96), 0.25 * corre) * (0.30 + 1.0 * q.z + 1.6 * corre) : otra * (0.16 + 0.9 * corre + 0.5 * punta) * q.y;
    s = 0.0052 + 0.0035 * ss(9.0, 0.0, float(k)) * 0.4; a = crece * ((cerca ? 0.010 + 0.0040 * float(uElegidas) + 0.085 * q.z : min(0.62, (0.022 + 0.022 * q.z) * pow(1.62, float(k)) * niv / 15.0)) * ss(0.05, 1.3, length(p - Cam)));
    if (e > 0.94) { vec3 u = esf(vec2(h.x, h.y)); vec3 o = vec3(0.0, 0.0, -7.2); p = o + u * 9.6; float bo = 1.0 - abs(dot(u, nrm(Cam - p))); c = iris(bo * 1.4 + n3(u * 2.0) * 0.5) * (0.02 + 1.3 * pow(bo, 4.0)); s = 0.034; a = 0.5 * q.w; }
  }`,
};

/** A sea of universes. Number 0 is ours, at the origin; 1 never gathers, 2 falls, 3 is over at once.
 * q.x how many are born, q.y how dead the others look, q.z the third one's short life. */
export const burbujas: Forma = {
  nombre: 'burbujas',
  glsl: /* glsl */ `
  vec4 burbuja(int i, float vida) {
    if (i == 0) return vec4(0.0, 0.0, 0.0, 1.30);
    if (i == 1) return vec4(4.6, 0.9, -3.4, 1.9);
    if (i == 2) return vec4(-1.4, -1.7, -8.6, 2.1);
    if (i == 3) return vec4(-6.4, 1.8, -5.0, 1.7 * vida);
    vec3 u = h3(uint(i) * 5u + 3u) * 2.0 - 1.0; vec3 o = u * vec3(26.0, 13.0, 24.0) + vec3(0.0, 0.0, -9.0);
    float r = 0.35 + 2.0 * pow(h1(uint(i) + 9u), 3.0);
    // None on top of the ones we visit.
    if (length(o - vec3(-0.8, 0.3, -4.2)) < 8.4) o += nrm(o - vec3(-0.8, 0.3, -4.2)) * 8.4;
    return vec4(o + vec3(sin(uT * 0.05 + float(i)), cos(uT * 0.04 + float(i) * 2.0), 0.0) * 0.3, r);
  }
  void burbujas(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float e = fract(h.w * 13.0), w = fract(h.w * 173.0); uint n = uint(id);
    int i = e < 0.20 ? 0 : e < 0.36 ? 1 : e < 0.52 ? 2 : e < 0.62 ? 3 : 4 + int(h1(n * 3u + 1u) * 220.0);
    vec4 B = burbuja(i, q.z); float R = B.w * (i > 3 ? ss(0.0, 1.0, q.x * 1.6 - h1(uint(i) + 40u) * 0.6) : 1.0);
    float tono = h1(uint(i) + 21u); vec3 u = esf(vec2(h.x, h.y)); bool pocas = i > 3;
    if (w < 0.36 || i > 3 && w < 0.72) {
      // Its skin, thin as soap's.
      vec3 lat = u * (1.0 + 0.018 * sin(uT * 0.9 + u.y * 4.0 + float(i))); p = B.xyz + lat * R;
      float bo = 1.0 - abs(dot(u, nrm(Cam - p)));
      vec3 pi = iris(bo * 1.1 + tono + 0.35 * n3(u * 2.2 + uT * 0.05)); if (i == 0) pi = mix(pi, vec3(1.0, 0.76, 0.5), 0.7);
      c = pi * (0.018 + 1.25 * pow(bo, 4.5)) * (pocas ? 6.0 : 1.0); c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(0.5, 0.5, 0.72), i == 0 ? 0.0 : q.y * 0.6); s = 0.0052 * (0.5 + R); a = 0.55;
    } else if (i == 0) { float br; trama(h, id, p, br); p *= 1.16; c = mix(vec3(1.0, 0.56, 0.26), vec3(1.0, 0.80, 0.60), h.y) * br * 0.42 * ss(0.05, 1.6, length(p - Cam)); s = 0.0062; a = 0.62; }
    else if (i == 1) {
      // A mist that never gathers.
      p = bola(h.xyz) * 0.97; vec3 f = flujo(p * 1.6 + uT * 0.07); float d = n3(p * 2.2 + f * 0.7 + uT * 0.06); p = B.xyz + (p + f * 0.05) * R * 0.95;
      c = mix(vec3(0.16, 0.42, 0.50), vec3(0.62, 0.86, 0.78), d) * ss(0.35, 0.8, d) * 0.9; s = 0.016; a = 0.22;
    } else if (i == 2) {
      // Too much weight: everything goes down some drain, and nothing is lit.
      int j = int(h1(n + 5u) * 9.0); vec3 k = bola(h3(uint(j) + 300u)) * 0.72; float t = fract(h.z + uT * 0.06 * (0.6 + h.y)), ra = 0.36 * pow(1.0 - t, 0.55) + 0.030, th = h.x * TAU + 2.2 / (ra + 0.05) * 0.35 + uT * 0.2;
      vec3 ej = nrm(h3(uint(j) + 500u) - 0.5), a1 = nrm(cross(ej, vec3(0.3, 0.9, 0.1))), a2 = cross(ej, a1);
      p = B.xyz + (k + (a1 * cos(th) + a2 * sin(th)) * ra + ej * (h.y - 0.5) * 0.05 * ra) * R; c = fuego(0.20 + 0.75 * t * t) * (0.10 + 1.0 * t * t * t); s = 0.0085; a = 0.5;
    } else if (i == 3) { p = B.xyz + bola(h.xyz) * R * 0.95; float ca = 1.0 - ss(0.0, 1.0, q.z); c = mix(vec3(1.0, 0.42, 0.55), vec3(1.0, 0.95, 0.9), ca) * (0.10 + 1.2 * ca); s = 0.010; a = 0.4 * ss(0.0, 0.05, q.z); }
    else { p = B.xyz + bola(h.xyz) * R * 0.9; float d = n3(p * (1.5 + 3.0 * tono) + float(i)); c = iris(tono + 0.3) * ss(0.4, 0.85, d) * 0.9 * (1.0 - 0.6 * q.y); s = 0.013; a = 0.3; }
    if (i != 0) { vec3 v = p - Cam; float L = length(v); v /= max(L, 1e-4); float t = dot(-Cam, v); a *= (1.0 - q.w) * (t > 0.0 && t < L ? ss(1.22, 1.32, length(Cam + v * t)) * 0.94 + 0.06 : 1.0); }
  }`,
};

/** What falls into the hole. The hole itself is ray traced (src/engine/agujero.ts). q.x how fast, q.y
 * the tunnel it becomes inside, q.z how closed it is. */
export const caida: Forma = {
  nombre: 'caida',
  glsl: /* glsl */ `
  void caida(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float t = fract(h.z + uT * 0.020 + q.x), ra = 3.0 + 13.0 * pow(1.0 - t, 0.8), th = h.x * TAU + 26.0 / (ra + 1.0) + uT * 0.05;
    vec3 f = vec3(cos(th) * ra, (h.y - 0.5) * 0.35 * (ra - 2.5) * 0.25, sin(th) * ra); f.xy *= rot(0.22);
    // Inside: every way leads to the middle.
    float z = fract(h.y + q.x * 1.7 + uT * 0.05), ap = mix(1.0, 0.015, q.z); float an = h.x * TAU + z * 2.2;
    float rr = (0.30 + 1.9 * pow(h.w, 0.7)) * ap * (0.25 + 0.75 * z);
    vec3 d = Cam + vec3(cos(an) * rr, sin(an) * rr, -26.0 * (1.0 - z) - 0.2);
    p = mix(f, d, q.y);
    // What is behind the hole is not seen through it.
    vec3 ra0 = nrm(f - Cam); float ta = dot(-Cam, ra0); float tapa = ta > 0.0 && length(Cam + ra0 * ta) < 2.7 && length(f - Cam) > ta ? 0.0 : 1.0;
    vec3 cf = fuego(0.42 + 0.5 * t) * 0.22 * step(h1(uint(id) + 3u), 0.22), cd = mix(vec3(0.50, 0.40, 1.0), vec3(1.0, 0.82, 0.66), z * z) * (0.05 + 0.5 * pow(1.0 - z, 1.5)) * mix(1.0, 0.030, q.z);
    c = mix(cf, cd, q.y); s = mix(0.012, 0.0062, q.y); a = 0.5 * mix(tapa, 1.0, q.y);
  }`,
};

/** The Sun, the Earth's way round it, and that way drawn in time. q.x how much time is stretched
 * into a direction, q.y how much of it is drawn, q.z the walls of the corridor. */
export const bloque: Forma = {
  nombre: 'bloque',
  glsl: /* glsl */ `
  void bloque(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    float e = fract(h.w * 23.0), largo = 26.0 * q.x;
    if (e < 0.20) {
      // The Sun is a line too, if you draw it in time.
      vec3 n = esf(vec2(h.x, h.y)); float z = (h.z - 0.5) * 2.0; p = n * 0.30 + vec3(0.0, 0.0, z * largo);
      p.xy *= mix(1.0, 0.16, sat(q.x * 3.0) * ss(0.01, 0.1, abs(z))); c = fuego(0.78 + 0.22 * n3(n * 9.0 + uT * 0.3)) * mix(1.1, 0.35, sat(q.x * 3.0) * ss(0.01, 0.1, abs(z))); s = 0.0085; a = 0.4 * (1.0 - q.z) * ss(0.4, 3.0, length(p - Cam)) * ss(1.6, 4.2, b);
    } else if (e < 0.62) {
      float t = (h.x - 0.5) * 2.0, vu = mix(1.0, 7.0, q.x), th = t * PI * vu + uT * 0.35; vec3 n = vec3(cos(th) * 1.75, sin(th) * 1.75, t * largo);
      n.xy += (h2(uint(id) + 3u) - 0.5) * 0.012 * (1.0 + 2.0 * h.y); p = n;
      float ah = exp(-t * t * largo * largo * 0.6);
      c = mix(vec3(0.30, 0.50, 1.0), TU, ah * q.x) * (0.30 + 1.5 * ah * q.x) * mix(ss(1.0, 0.0, fract(0.5 - t * 0.5)), 1.0, sat(q.x * 4.0)); s = 0.0060; a = 0.55 * step(abs(t), q.y);
    } else {
      // The stars, drawn the same way: long straight threads.
      float j = floor(h.x * 900.0); vec2 o = (h2(uint(j) + 60u) - 0.5) * vec2(34.0, 22.0); o += nrm(vec3(o, 0.0)).xy * 3.2;
      p = vec3(o, (h.y - 0.5) * 2.0 * mix(0.02, 34.0, q.x) + (h1(uint(j) + 4u) - 0.5) * 16.0 * (1.0 - q.x));
      c = mix(vec3(1.0, 0.80, 0.62), vec3(0.66, 0.74, 1.0), h1(uint(j) + 8u)) * mix(0.7, 0.16, q.x) * pow(h1(uint(j) + 2u), 2.0) * 1.6; s = mix(0.018, 0.0085, q.x); a = 0.4;
    }
  }`,
};

/** Minds that chance puts together and lets go of. q.x the first one is whole; q.y the others; q.z a thought. */
export const cerebros: Forma = {
  nombre: 'cerebros',
  glsl: /* glsl */ `
  void cerebros(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    uint n = uint(id); bool primero = h1(n + 71u) < mix(1.0, 0.34, sat(q.y * 3.0));
    ivec2 e = ivec2(id % 1024, (id / 1024) % 1024); vec4 P = texelFetch(tCerP, e, 0); vec3 no = texelFetch(tCerN, e, 0).xyz;
    vec3 suelto = (h3(n * 3u + 9u) - 0.5) * vec3(26.0, 15.0, 22.0); suelto += flujo(suelto * 0.2 + uT * 0.03) * 0.8;
    float k = q.x, esc = 1.15; vec3 o = vec3(0.0); float gi = 0.0;
    if (!primero) {
      int j = int(h1(n * 3u + 2u) * 170.0); float per = 5.0 + 6.0 * h1(uint(j) + 7u), f = fract(uT / per + h1(uint(j) + 3u));
      k = ss(0.0, 0.30, f) * (1.0 - ss(0.45, 0.80, f)) * q.y; esc = 0.42 + 0.55 * h1(uint(j) + 5u); gi = h1(uint(j) + 13u) * TAU;
      o = (h3(uint(j) * 7u + 31u) - 0.5) * vec3(24.0, 13.0, 20.0) + vec3(0.0, 0.0, -5.0); o += nrm(o) * 2.4; suelto = o + (suelto * 0.10);
    }
    vec3 m = P.xyz * esc, nn = no; m.xz *= rot(gi); nn.xz *= rot(gi); m += o;
    float w = ss(0.0, 1.0, k * 1.7 - h.x * 0.7); p = mix(suelto, m, w); p += flujo(p * 1.3 + uT * 0.2) * 0.35 * w * (1.0 - w) * 4.0 * esc;
    float cara = dot(nn, nrm(Cam - p)), on = 0.0;
    for (int i = 0; i < 3; i++) { float T = uT * 0.5 + float(i) * 0.33; vec3 oo = (h3(uint(int(floor(T))) * 7u + uint(i)) - 0.5) * vec3(1.5, 1.2, 2.2); float f = fract(T); on += exp(-pow((distance(P.xyz, oo) - f * 1.7) * 7.0, 2.0)) * (1.0 - f); }
    vec3 mente = vec3(1.0, 0.78, 0.52) * (0.06 + 0.32 * (1.0 - P.w) * pow(sat(cara), 0.7) + 0.4 * pow(1.0 - abs(cara), 3.0) + 1.6 * on * (primero ? 0.3 + q.z : 0.8));
    mente *= primero ? 0.16 : 24.0; c = mix(vec3(0.44, 0.48, 0.78) * 2.2, mente, w); s = mix(0.010, 0.0060 * esc, w); a = mix(0.32, (cara > 0.0 ? 0.5 : 0.03) * step(0.0, P.w), w);
    if (!primero) a *= mix(0.15, 1.0, k);
  }`,
};

/** One rule of one line. A sheet of points before the camera; each works out its own place in it.
 * q.x how deep (powers of e), q.y gathered (1) or loose, q.z which way it is turned, q.w how wide the sheet is. */
export const fractal: Forma = {
  nombre: 'fractal',
  glsl: /* glsl */ `
  void fractal(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    vec2 x = (h.xy - 0.5) * vec2(2.0 * q.w, 2.0) * 1.06, y = rot(q.z) * x;
    float esc = 1.30 * exp(-q.x); vec2 cen = mix(vec2(-0.62, 0.0), vec2(-0.743643887, 0.131825904), 1.0 - exp(-q.x * 1.5));
    vec2 k = cen + y * esc, z = vec2(0.0); float it = 0.0, fuera = 0.0, tr = 1e3;
    for (int i = 0; i < 420; i++) { z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + k; float m = dot(z, z); tr = min(tr, abs(z.x * z.y)); if (m > 256.0) { fuera = 1.0; break; } it += 1.0; }
    float mu = it + 1.0 - log(log(max(dot(z, z), 1.0001)) * 0.5) / log(2.0), base = 3.0 + q.x * 13.0;
    float l = log(max(mu, 1.0)) * 1.55 - q.x * 0.10, ban = 0.5 + 0.5 * cos(TAU * l * 1.5), fino = 0.5 + 0.5 * cos(TAU * mu * 0.125);
    vec3 col = mix(vec3(0.07, 0.03, 0.42), vec3(0.42, 0.20, 0.95), ban); col = mix(col, vec3(1.0, 0.46, 0.14), ss(0.55, 0.95, fract(l * 0.5 + 0.2))); col = mix(col, TU, 0.5 * ss(0.8, 1.0, fino) * ban);
    float orilla = ss(base * 0.35, base * 1.5, mu);
    c = col * fuera * (0.04 + 0.96 * orilla) * (0.10 + 0.9 * ban * ban + 0.55 * pow(fino, 6.0));
    if (fuera < 0.5) c = vec3(0.0);
    p = vec3(x, 0.10 * fuera * (ban - 0.5) * (1.0 - exp(-q.x)));
    vec3 lo = (h3(uint(id) * 3u + 9u) - 0.5) * vec3(26.0, 15.0, 22.0); float w = ss(0.0, 1.0, q.y * 1.6 - h.z * 0.6);
    p = mix(lo, p, w); c = mix(vec3(0.60, 0.56, 0.9) * 0.5, c, w); s = mix(0.010, 0.00200, w); a = mix(0.32, 0.9, w);
  }`,
};

/** Everyone who looks. q.x how many, q.y only you are left, q.z how gathered they are (a galaxy of them). */
export const miradas: Forma = {
  nombre: 'miradas',
  glsl: /* glsl */ `
  void miradas(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {
    uint n = uint(id); float r = 0.35 + 15.0 * pow(h.x, 0.62), an = h.y * TAU;
    float br = floor(h1(n + 3u) * 3.0) * TAU / 3.0 + 2.6 * log(r + 1.0); float bz = mix(an, br + (h1(n * 3u + 5u) - 0.5) * 1.5 * (1.0 + 0.4 * h.z), 0.72);
    vec3 g = vec3(cos(bz - uT * 0.02) * r, (h.z - 0.5) * (0.5 + 1.7 * exp(-r * 0.30)), sin(bz - uT * 0.02) * r); g += flujo(g * 0.5) * 0.25;
    vec3 l = (h3(n * 3u + 9u) - 0.5) * vec3(30.0, 18.0, 30.0); p = mix(l, g, q.z) ; if (h1(n + 77u) < 0.25) p = mix(p, l, 0.85);
    float clase = h1(n + 17u), res = 0.5 + 0.5 * sin(uT * (0.7 + 0.8 * h.w) + h.x * 90.0), hay = step(h1(n + 29u), 0.13 * q.x);
    vec3 col = clase < 0.62 ? TU : clase < 0.76 ? vec3(1.0, 0.62, 0.26) : clase < 0.90 ? vec3(0.72, 0.52, 1.0) : vec3(1.0, 0.46, 0.60);
    float vivo = pow(h1(n + 41u), 26.0);
    c = col * (0.05 + 0.13 * res + 6.0 * vivo * (0.3 + 0.7 * res)) * ss(0.2, 3.0, length(p - Cam)); s = 0.0085 + 0.022 * vivo;
    // They go out from far away, towards you.
    float d = length(p - uYo.xyz); a = 0.55 * hay * (1.0 - ss(-1.5, 1.5, d - 24.0 * (1.0 - q.y))) ;
    if (q.y > 0.995) a = 0.0;
  }`,
};
