import * as THREE from 'three';

/**
 * The page as material: what has just been shown, words included, can be shown again inside itself.
 *
 * Everything here happens after the film (on the finished image, with no tone mapping), so a copy of
 * the page is exactly the page.
 *
 * - `retratar`: keeps the frame just drawn in a small cell of an atlas (the corridor of instants).
 * - `pasillo`: those frames, hung in the world one behind another.
 * - `pisos`: the page inside the page. Every floor is the same image at s^j of its size round one
 *   fixed point, so climbing is a continuous zoom and each whole floor is, again, exactly the page.
 */

/** (A phone's page is tall, and so are its frames.) */
export const CELDA = innerWidth / innerHeight < 1 && !/[?&]cap=\d{4}/.test(location.search) || /[?&]cap=[1-9]\d\dx/.test(location.search) ? { w: 360, h: 720, cols: 9 } : { w: 640, h: 360, cols: 6 };
const S = 0.44, GIRO = -0.10;
const QUAD = () => new THREE.PlaneGeometry(2, 2);

export function crearPagina(renderer: THREE.WebGLRenderer, cuantas: number, alto: number) {
  const filas = Math.ceil(cuantas / CELDA.cols);
  const atlas = new THREE.WebGLRenderTarget(CELDA.w * CELDA.cols, CELDA.h * filas, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  atlas.texture.anisotropy = 4;
  let film: THREE.FramebufferTexture | null = null;
  let letras: THREE.CanvasTexture | null = null;
  const vacia = new THREE.DataTexture(new Uint8Array(4), 1, 1); vacia.needsUpdate = true;
  const hechas = new Set<number>();
  const u = { tFilm: { value: null as THREE.Texture | null }, tLetras: { value: vacia as THREE.Texture } };
  const PAGINA = /* glsl */ `
    uniform sampler2D tFilm, tLetras;
    /** The page at uv: the film and, over it, its words. */
    vec3 pagina(vec2 uv) { vec3 c = texture2D(tFilm, uv).rgb; vec4 l = texture2D(tLetras, uv); return c * (1.0 - l.a) + l.rgb; }`;
  const base = { depthTest: false, depthWrite: false, toneMapped: false } as const;
  const plana = new THREE.Camera();

  // ---- a frame into its cell
  const copia = new THREE.Mesh(QUAD(), new THREE.ShaderMaterial({ ...base, uniforms: u, vertexShader: `varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`, fragmentShader: `varying vec2 v; ${PAGINA} void main() { gl_FragColor = vec4(pagina(v), 1.0); }` }));
  copia.frustumCulled = false;
  const eCopia = new THREE.Scene().add(copia);

  // ---- the corridor
  const gP = new THREE.InstancedBufferGeometry();
  gP.index = QUAD().index; gP.setAttribute('position', QUAD().attributes.position); gP.setAttribute('uv', QUAD().attributes.uv);
  const lugares = new THREE.InstancedBufferAttribute(new Float32Array(cuantas * 4), 4);
  gP.setAttribute('aL', lugares); gP.instanceCount = cuantas;
  const uP = { tAtlas: { value: atlas.texture }, uAlfa: { value: 0 }, uAlto: { value: alto }, uFilas: { value: filas }, uCam: { value: new THREE.Vector3() }, uUltimo: { value: 0 }, uAsp: { value: 1.7 } };
  const cuadros = new THREE.Mesh(gP, new THREE.ShaderMaterial({
    ...base, uniforms: uP, transparent: true, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `attribute vec4 aL; uniform float uAlto, uFilas, uAlfa, uAsp; uniform vec3 uCam; varying vec2 v, vc; varying float vA, vLejos;
      void main() { float i = aL.w; v = uv; vec2 c = vec2(mod(i, ${CELDA.cols}.0), floor(i / ${CELDA.cols}.0)); vc = (c + uv) / vec2(${CELDA.cols}.0, uFilas);
        vec3 p = aL.xyz + vec3(position.x * uAlto * uAsp * 0.5, position.y * uAlto * 0.5, 0.0);
        float d = uCam.z - aL.z; vLejos = d;
        // Each one opens to let you through; the first of all stays.
        vA = uAlfa * (i < 0.5 ? smoothstep(-0.4, 0.2, d) : smoothstep(0.22, 1.7, d)) * exp(-max(d - 2.0, 0.0) * 0.045);
        gl_Position = vA <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `uniform sampler2D tAtlas; uniform float uUltimo, uAsp; varying vec2 v, vc; varying float vA, vLejos;
      void main() { vec3 c = texture2D(tAtlas, vc).rgb; vec2 e = min(v, 1.0 - v) * vec2(uAsp, 1.0); float b = min(e.x, e.y), w = fwidth(b);
        float filo = 1.0 - smoothstep(0.0, max(w * 1.6, 0.006), b);
        c = c * 1.05 + vec3(0.62, 0.56, 0.95) * filo * 0.65 * (1.0 - uUltimo);
        gl_FragColor = vec4(c * vA, vA * 0.94); }`,
  }));
  cuadros.frustumCulled = false;
  const ePasillo = new THREE.Scene().add(cuadros);

  // ---- the floors
  const N = 11;
  const gF = new THREE.InstancedBufferGeometry();
  gF.index = QUAD().index; gF.setAttribute('position', QUAD().attributes.position); gF.setAttribute('uv', QUAD().attributes.uv);
  gF.setAttribute('aJ', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => i)), 1)); gF.instanceCount = N;
  const uF = { ...u, uFrac: { value: 0 }, uAsp: { value: 1.7 }, uCelda: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uHay: { value: 0 } };
  const pisos = new THREE.Mesh(gF, new THREE.ShaderMaterial({
    ...base, uniforms: uF, transparent: true,
    vertexShader: /* glsl */ `attribute float aJ; uniform float uFrac, uAsp; varying vec2 v; varying float vJ, vE;
      void main() { v = uv; float j = aJ - 1.0 + uFrac; vJ = aJ; float s = pow(${S}, j), an = ${GIRO.toFixed(3)} * j; vE = s;
        // Round the point every floor shares.
        vec2 c = vec2(0.16 * uAsp, 0.10), p = vec2(position.x * uAsp, position.y) - c; p = mat2(cos(an), sin(an), -sin(an), cos(an)) * p * s + c;
        gl_Position = vec4(p / vec2(uAsp, 1.0), 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uCelda, uAsp, uHay; uniform vec2 uRes; varying vec2 v; varying float vJ, vE; ${PAGINA}
      void main() {
        vec2 q = v; vec3 c;
        if (uCelda > 0.001) {
          // The page in cells, words and all: each one a single colour, with its edge.
          float n = mix(uRes.y / 2.0, 46.0, sqrt(uCelda)); vec2 g = vec2(n * uAsp, n), i = floor(v * g), f = fract(v * g);
          vec3 s = vec3(0.0); for (int a = 0; a < 3; a++) for (int b = 0; b < 3; b++) s += pagina((i + (vec2(float(a), float(b)) + 0.5) / 3.0) / g);
          vec2 e = min(f, 1.0 - f); float bo = smoothstep(0.03, 0.10, min(e.x, e.y));
          vec3 cel = floor(s / 9.0 * 7.0 + 0.5) / 7.0 * mix(1.0, 0.45 + 0.55 * bo, uCelda * smoothstep(6.0, 14.0, uRes.y / n)); c = mix(pagina(v), cel * 1.15, smoothstep(0.0, 0.25, uCelda));
        } else c = pagina(q);
        vec2 e = min(v, 1.0 - v) * vec2(uAsp, 1.0); float b = min(e.x, e.y), w = max(fwidth(b), 1e-5);
        // The edge of the screen: a line, and a shade just outside of what it holds.
        float filo = (1.0 - smoothstep(w * 0.8, w * 2.2, b)) * uHay; c = mix(c, vec3(0.70, 0.64, 1.0), filo * 0.75);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  pisos.frustumCulled = false;
  const ePisos = new THREE.Scene().add(pisos);

  const tam = new THREE.Vector2();
  /** Takes the canvas as it is, and the words over it. */
  function tomar(placa: HTMLCanvasElement) {
    renderer.getDrawingBufferSize(tam);
    if (!film || film.image.width !== tam.x || film.image.height !== tam.y) {
      film?.dispose(); letras?.dispose();
      film = new THREE.FramebufferTexture(tam.x, tam.y); film.generateMipmaps = true; film.minFilter = THREE.LinearMipmapLinearFilter; film.magFilter = THREE.LinearFilter;
      letras = new THREE.CanvasTexture(placa); letras.premultiplyAlpha = true; letras.colorSpace = THREE.NoColorSpace; letras.minFilter = THREE.LinearMipmapLinearFilter;
    }
    renderer.setRenderTarget(null);
    renderer.copyFramebufferToTexture(film);
    // (The copy only fills the full size; the small ones, for the copies inside copies, are made here.)
    const gl = renderer.getContext(), tx = (renderer.properties.get(film) as { __webglTexture: WebGLTexture }).__webglTexture;
    renderer.state.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D);
    letras!.needsUpdate = true;
    u.tFilm.value = film; u.tLetras.value = letras!;
  }
  function encima(e: THREE.Scene, c: THREE.Camera) { const a = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(e, c); renderer.autoClear = a; }

  return {
    hechas,
    atlas,
    /** Keeps the frame just drawn as instant i. */
    retratar(i: number, placa: HTMLCanvasElement) {
      tomar(placa);
      const a = renderer.autoClear; renderer.autoClear = false;
      atlas.viewport.set((i % CELDA.cols) * CELDA.w, Math.floor(i / CELDA.cols) * CELDA.h, CELDA.w, CELDA.h);
      renderer.setRenderTarget(atlas); renderer.render(eCopia, plana); renderer.setRenderTarget(null); renderer.autoClear = a;
      // A frame is as wide as the page was; if the page has changed shape, the ones kept no longer are.
      const asp = tam.x / tam.y; if (Math.abs(asp / uP.uAsp.value - 1) > 0.04) { hechas.clear(); uP.uAsp.value = asp; }
      hechas.add(i);
    },
    /** The instants, over the film. `z0`: where the first one hangs; `paso`: how far apart they are. */
    pasillo(camera: THREE.PerspectiveCamera, alfa: number, o: [number, number, number], z0: number, paso: number) {
      for (let k = 0; k < cuantas; k++) {
        // Drawn from the farthest (the first) to the nearest; each a little to one side, but the first.
        const w = Math.min(1, k / 3), an = k * 2.4;
        lugares.setXYZW(k, o[0] + Math.cos(an) * 0.42 * w, o[1] + Math.sin(an) * 0.26 * w, o[2] + z0 + k * paso, k);
      }
      lugares.needsUpdate = true;
      uP.uAlfa.value = alfa; uP.uCam.value.copy(camera.position); uP.uUltimo.value = THREE.MathUtils.smoothstep(4 - (camera.position.z - o[2] - z0), 0.4, 2.4);
      encima(ePasillo, camera);
    },
    /** Draws the page again on its floors. */
    pisos(placa: HTMLCanvasElement, piso: number, celda: number) {
      tomar(placa);
      uF.uFrac.value = piso - Math.floor(piso); uF.uAsp.value = tam.x / tam.y; uF.uRes.value.copy(tam); uF.uCelda.value = celda;
      // On a whole floor there is only the page: no edge to give it away.
      const f = uF.uFrac.value; uF.uHay.value = piso > 0 && piso < 6 ? 1 : Math.min(1, Math.min(f, 1 - f) * 8);
      gF.instanceCount = celda > 0.001 || f === 0 && piso === 0 ? 2 : N;
      encima(ePisos, plana);
    },
    compilar() { for (const [e, c] of [[eCopia, plana], [ePasillo, new THREE.PerspectiveCamera()], [ePisos, plana]] as [THREE.Scene, THREE.Camera][]) renderer.compile(e, c); },
  };
}
