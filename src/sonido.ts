import type { Plan } from './horizontes/sonido/motor';
import type { Config, Escena, Lluvia, Toque } from './horizontes/sonido/director';
import { crearSonido as crear } from './horizontes/sonido/obra';
import { hz } from './horizontes/sonido/notas';

/**
 * Infinito's score, played on the series' engine (made in the browser, no files). Off until asked for.
 *
 * It has one phrase of four notes, A D F# E, and it is you. It ends in the air: it does not come to
 * rest. What each act does to you, it does to the phrase.
 *
 * - **Your double** plays it back from the other side, note for note.
 * - **Your branches**: it starts the same and goes on in two ways, then in many.
 * - **Other laws** cannot play it: its notes never gather, or fall, or are cut short. Ours can.
 * - **The black hole** pulls it down; from the bounce it comes out new.
 * - **Time that does not pass**: its notes one after another, and then all of them at once, a chord.
 * - **Calculated**: exact, in step, and copied, copied, copied.
 * - **The hologram** is its reflection: the phrase backwards. **Chance** strikes notes for ever and
 *   once, by luck, it is the phrase; then it comes apart.
 * - **The fractal**: the phrase inside the phrase, smaller each time.
 * - **Nothing** is silence. Then one note: something. At the end one plays it alone, and there, for
 *   the only time, it comes to rest.
 *
 * One scene per moment, `<act>:<its name>`; the wordless bridges between acts are «puente». The third
 * number of a layer is its low-pass (Hz). No held bass, and nothing that threatens.
 */

const PLAN: Plan = {
  sostenidos: {
    calido: [hz('D3'), hz('A3')],
    cuerdas: [hz('D3'), hz('A3')],
    vidrio: [hz('D4'), hz('A4'), hz('D5')],
    brillo: [hz('A5')],
  },
  texturas: ['aire', 'enjambre', 'burbujas', 'rafaga', 'rumor', 'mar', 'fuego', 'grillos'],
  golpes: {
    'piano-suave': ['D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'].map(hz),
    vibrafono: ['A4', 'D5', 'E5', 'F#5', 'A5', 'D6'].map(hz),
    gota: ['A4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6'].map(hz),
    cristal: ['A5', 'D6', 'F#6', 'E6'].map(hz),
    destello: [hz('D5')],
    chispa: [hz('A5'), hz('D6')],
    soplo: [hz('G4')],
  },
};

const CFG: Config = {
  plan: PLAN,
  capas: {
    calido: { instr: 'calido', base: 0.45, seco: 0.45, envio: 0.65, deriva: 0.25 },
    cuerdas: { instr: 'cuerdas', base: 0.4, seco: 0.42, envio: 0.72, deriva: 0.25 },
    vidrio: { instr: 'vidrio', base: 0.27, seco: 0.38, envio: 0.72, deriva: 0.2 },
    brillo: { instr: 'brillo', base: 0.17, seco: 0.3, envio: 0.8, deriva: 0.3 },
    enjambre: { instr: 'enjambre', base: 0.27, seco: 0.38, envio: 0.72 },
    burbujas: { instr: 'burbujas', base: 0.28, seco: 0.55, envio: 0.55, deriva: 0.2 },
    viento: { instr: 'rafaga', base: 0.36, seco: 0.7, envio: 0.35, deriva: 0.1 },
    rumor: { instr: 'rumor', base: 0.4, seco: 0.7, envio: 0.35, deriva: 0.3 },
    mar: { instr: 'mar', base: 0.38, seco: 0.7, envio: 0.35, deriva: 0.1 },
    fuego: { instr: 'fuego', base: 0.34, seco: 0.7, envio: 0.35, deriva: 0.1 },
    grillos: { instr: 'grillos', base: 0.22, seco: 0.55, envio: 0.45 },
  },
  campana: { instr: 'piano-suave', nivel: 0.14, envio: 0.8, seco: 0.4 },
  tu: { instr: 'vidrio', notas: 'A4 D5', nivel: 0.14 },
  aire: { nivel: 0.07, desde: 220, hasta: 1400 },
};

type Instr = 'piano-suave' | 'vibrafono' | 'gota' | 'cristal' | 'chispa';
/** Notes one after another: `paso` seconds apart, starting `tras` seconds after the moment does. */
const frase = (notas: string, o: { paso?: number; tras?: number; nivel?: number; pan?: number; instr?: Instr } = {}): Toque[] =>
  notas.split(' ').map((nota, i) => ({
    instr: o.instr ?? 'piano-suave',
    nota,
    nivel: 0.85 * (o.nivel ?? 0.16) * (1 - 0.06 * i),
    pan: o.pan ?? 0,
    envio: 0.8,
    seco: 0.45,
    tras: (o.tras ?? 0.8) + i * (o.paso ?? 0.75),
  }));
/** You. */
const YO = 'A4 D5 F#5 E5';
const YO_ALTO = 'A5 D6 F#6 E6';
const gotas = (notas: string, ritmo: number, nivel = 0.04, arpegio = false): Lluvia => ({ instr: 'gota', notas, ritmo, nivel, arpegio });
const vibra = (notas: string, ritmo: number, nivel = 0.035, arpegio = false): Lluvia => ({ instr: 'vibrafono', notas, ritmo, nivel, arpegio });
const chispas = (ritmo: number, nivel = 0.035): Lluvia => ({ instr: 'chispa', notas: 'A5 D6 F#6', ritmo, nivel, envio: 0.65 });
const destello = (nivel: number, tras = 0): Toque => ({ instr: 'destello', nota: 'D5', nivel, envio: 0.85, tras });
const soplo = (nivel: number, tras = 0): Toque => ({ instr: 'soplo', nota: 'G4', nivel, envio: 0.6, tras });

const ESCENAS: Record<string, Escena> = {
  // ---- I · your double
  'doble:Aquí': { capas: { calido: ['D3 A3', 0.22, 1200] }, tu: true, fundido: 3 },
  'doble:Lo único seguro': { capas: { calido: ['D3 A3', 0.3, 1500] }, tu: true, llegada: frase(YO, { nivel: 0.17 }) },
  'doble:Lo demás': { capas: { calido: ['B2 F#3 D4', 0.34, 1700], vidrio: ['F#4', 0.2] }, tu: true, fundido: 5 },
  'doble:Lejos': { capas: { calido: ['D3 A3 E4', 0.42, 2600], cuerdas: ['D3 A3', 0.3], brillo: ['A5 E6', 0.3] }, lluvia: vibra('A5 D6', 0.5), fundido: 5 },
  'doble:El horizonte': { capas: { cuerdas: ['G3 D4 B4', 0.42], calido: ['G3 D4', 0.4, 2600], brillo: ['B5', 0.3] }, campana: 'B4', fundido: 5 },
  'doble:Otras como esta': { capas: { cuerdas: ['D3 A3 F#4', 0.45], calido: ['D3 A3 E4', 0.42, 2800], enjambre: ['', 0.35], brillo: ['A5', 0.25] }, campana: 'A4' },
  // many ways to order it: the four notes in any order
  'doble:Las maneras': { capas: { cuerdas: ['D3 A3 F#4', 0.36], enjambre: ['', 0.45], calido: ['D3 A3', 0.34, 2200] }, lluvia: gotas(YO, 4, 0.055) },
  // you on one side, and note for note, on the other
  'doble:Tu doble': { capas: { calido: ['D3 A3', 0.28, 1500], vidrio: ['A4 D5', 0.2] }, llegada: [...frase(YO, { pan: -0.75, nivel: 0.17 }), ...frase(YO, { pan: 0.75, nivel: 0.17, tras: 4.8 })], fundido: 3 },
  // both at once: which one?
  'doble:¿Cuál?': { capas: { calido: ['B2 F#3', 0.24, 1100] }, tu: true, llegada: [...frase(YO, { pan: -0.75, nivel: 0.12 }), ...frase(YO, { pan: 0.75, nivel: 0.12, tras: 0.84 })], fundido: 4 },
  'doble:puente': { capas: { calido: ['D3 A3', 0.24, 1300] }, tu: true },

  // ---- II · your branches
  'ramas:Un hilo': { capas: { calido: ['D3 A3', 0.34, 1700], cuerdas: ['D3', 0.25] }, tu: true, llegada: frase(YO, { nivel: 0.15 }) },
  // it starts the same, and goes on both ways
  'ramas:El universo no elige': {
    capas: { calido: ['G3 D4', 0.38, 2100], cuerdas: ['G3 D4', 0.32], enjambre: ['', 0.2] },
    llegada: [...frase('A4 D5', { nivel: 0.16 }), ...frase('F#5 E5', { tras: 2.5, pan: -0.8, nivel: 0.13 }), ...frase('B4 A4', { tras: 2.5, pan: 0.8, nivel: 0.13 })],
  },
  'ramas:Todas tus vidas': {
    capas: { cuerdas: ['G3 D4 B4', 0.5], calido: ['G3 D4 A4', 0.46, 3000], brillo: ['B5 D6', 0.35], enjambre: ['', 0.3] },
    lluvia: [gotas('A4 D5 F#5 E5', 0.5, 0.05, true), gotas('A4 D5 B4 A4', 0.5, 0.05, true), gotas('A4 D5 A5 B5', 0.5, 0.045, true)],
    fundido: 5,
  },
  'ramas:Mirar atrás': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3 E4', 0.44, 2600], brillo: ['A5', 0.25] }, tu: true, lluvia: gotas('A4 D5 F#5 E5', 0.25, 0.04, true), fundido: 6 },
  'ramas:puente': { capas: { calido: ['D3 A3 E4', 0.36, 1800], vidrio: ['A4', 0.2] }, fundido: 5 },

  // ---- III · other laws
  'leyes:Una burbuja': { capas: { burbujas: ['', 0.5, 2400], cuerdas: ['G3 D4 B4', 0.42], calido: ['G3 D4', 0.4, 2600] }, lluvia: vibra('D5 A5 E5', 0.6), campana: 'D5', fundido: 5 },
  // the notes never gather
  'leyes:Otra receta': { capas: { viento: ['', 0.4, 1500], vidrio: ['E5', 0.2] }, lluvia: gotas(YO, 0.5, 0.03), fundido: 3 },
  // everything falls
  'leyes:Demasiada gravedad': { capas: { rumor: ['', 0.4], calido: ['B2 F#3', 0.3, 900] }, llegada: frase('E5 D5 A4 D4', { paso: 0.42, nivel: 0.15 }), fundido: 3 },
  // cut off before it is said
  'leyes:Breve': { capas: { vidrio: ['A4', 0.12] }, llegada: [destello(0.12, 0.3), ...frase('A4 D5', { tras: 0.7, paso: 0.22, nivel: 0.13 })], fundido: 1.6 },
  'leyes:Casi ninguna': { capas: { viento: ['', 0.2, 700], calido: ['B2 F#3', 0.26, 1000] }, fundido: 5 },
  // this one can
  'leyes:Por eso aquí': { capas: { calido: ['D3 A3 F#4', 0.46, 2600], cuerdas: ['D3 A3 F#4', 0.42], mar: ['', 0.18, 1600] }, tu: true, llegada: frase(YO, { nivel: 0.17 }), fundido: 4 },
  'leyes:puente': { capas: { calido: ['D3 A3', 0.36, 1700], cuerdas: ['D3 A3', 0.25] }, fundido: 5 },

  // ---- IV · born in a black hole
  'agujero:Un agujero negro': { capas: { rumor: ['', 0.2], cuerdas: ['B2 F#3 D4', 0.5, 2200], calido: ['B2 F#3', 0.36, 1500], fuego: ['', 0.24, 1800] }, fundido: 5 },
  // pulled down, and gone
  'agujero:Adentro': { capas: { rumor: ['', 0.55], viento: ['', 0.4, 1000] }, llegada: frase('F#5 E5 D5 A4 F#4 D4', { paso: 0.4, nivel: 0.14 }), fundido: 3 },
  'agujero:Otro comienzo': { capas: { fuego: ['', 0.4, 3000], calido: ['D3 A3 F#4', 0.44, 2800], cuerdas: ['D3 A3', 0.38], brillo: ['A5 D6', 0.35] }, llegada: [destello(0.24), ...frase('D4 A4 D5 F#5', { tras: 1.2, paso: 0.5, nivel: 0.14 })], fundido: 2 },
  'agujero:Quizá el nuestro': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3 E4', 0.44, 3000], brillo: ['A5 E6', 0.3], enjambre: ['', 0.25] }, llegada: frase(YO, { nivel: 0.14 }), fundido: 5 },
  'agujero:puente': { capas: { calido: ['D3 A3 E4', 0.36, 1700], vidrio: ['E5', 0.15] }, fundido: 5 },

  // ---- V · time does not pass
  'bloque:Ahora': { capas: { calido: ['D3 A3 F#4', 0.42, 2300], cuerdas: ['D3 A3', 0.3] }, tu: true, pulso: { instr: 'piano-suave', nota: 'A4', cada: 2, nivel: 0.055, envio: 0.7 } },
  'bloque:Una dirección': { capas: { cuerdas: ['G3 D4 B4', 0.42], calido: ['G3 D4', 0.4, 2600], brillo: ['B5', 0.2] }, lluvia: vibra('D5 E5 F#5 A5', 0.3, 0.035, true), fundido: 5 },
  // one instant, one note
  'bloque:Instantes': { capas: { vidrio: ['D4 A4', 0.35], calido: ['D3 A3', 0.24, 1400] }, llegada: frase('A4', { nivel: 0.17 }), fundido: 3 },
  'bloque:Pasar': { capas: { vidrio: ['D4 A4', 0.35], calido: ['D3 A3', 0.28, 1600] }, llegada: frase(YO, { paso: 1.3, nivel: 0.17 }) },
  // the four at once
  'bloque:El bloque': { capas: { vidrio: ['A4 D5 F#5 E5', 0.6], cuerdas: ['D3 A3 F#4', 0.45], calido: ['D3 A3', 0.36, 2400] }, llegada: frase(YO, { paso: 0.02, nivel: 0.1 }), fundido: 2 },
  // the same chord, cut at another angle
  'bloque:Otro ahora': { capas: { vidrio: ['B4 D5 F#5 A5', 0.5], cuerdas: ['G3 D4 B4', 0.45], calido: ['G3 D4', 0.38, 2400] }, fundido: 5 },
  'bloque:Tu vida': { capas: { cuerdas: ['D3 A3 F#4', 0.5], calido: ['D3 A3 E4', 0.42, 2600], vidrio: ['A4 D5', 0.3] }, tu: true, llegada: frase(YO, { nivel: 0.15, paso: 1 }), fundido: 5 },
  'bloque:Para siempre': { capas: { vidrio: ['A4 D5 F#5 E5', 0.5], cuerdas: ['D3 A3 F#4 E5', 0.55], calido: ['D3 A3 E4', 0.46, 3000], brillo: ['A5 E6', 0.3] }, tu: true, fundido: 6 },
  'bloque:puente': { capas: { vidrio: ['A4 E5', 0.3], calido: ['D3 A3', 0.26, 1300] }, fundido: 5 },

  // ---- VI · are you real?
  'simulacion:Reglas': { capas: { enjambre: ['', 0.45], vidrio: ['D4 A4', 0.32], calido: ['D3 A3', 0.28, 1600] }, pulso: { instr: 'gota', nota: 'A5', cada: 0.5, nivel: 0.03, envio: 0.5 }, llegada: frase(YO, { instr: 'gota', paso: 0.5, nivel: 0.13, tras: 1 }) },
  // one, two, four
  'simulacion:Copiar un mundo': {
    capas: { enjambre: ['', 0.55], vidrio: ['D4 A4 E5', 0.34], calido: ['D3 A3', 0.32, 1900] },
    pulso: { instr: 'gota', nota: 'A5', cada: 0.5, nivel: 0.025, envio: 0.5 },
    llegada: [
      ...frase(YO, { instr: 'gota', paso: 0.25, tras: 0.5, nivel: 0.12 }),
      ...frase(YO, { instr: 'gota', paso: 0.25, tras: 2.5, nivel: 0.1, pan: -0.5 }),
      ...frase(YO, { instr: 'gota', paso: 0.25, tras: 2.75, nivel: 0.1, pan: 0.5 }),
      ...[0, 1, 2, 3].flatMap((k) => frase(YO, { instr: 'gota', paso: 0.25, tras: 5 + k * 0.125, nivel: 0.07, pan: -0.8 + k * 0.53 })),
    ],
  },
  'simulacion:La máquina': { capas: { enjambre: ['', 0.75], cuerdas: ['D3 A3 F#4', 0.42], vidrio: ['A4 E5', 0.3], fuego: ['', 0.18, 1400] }, lluvia: [gotas(YO, 1.6, 0.03, true), chispas(4, 0.03)], fundido: 5 },
  // one inside another: each time smaller
  'simulacion:Muñecas': {
    capas: { vidrio: ['D4 A4 E5', 0.36], enjambre: ['', 0.35], calido: ['B2 F#3', 0.32, 1500] },
    llegada: [...frase(YO, { nivel: 0.15, paso: 0.8 }), ...frase(YO, { instr: 'gota', tras: 4, paso: 0.4, nivel: 0.1 }), ...frase(YO_ALTO, { instr: 'cristal', tras: 5.8, paso: 0.2, nivel: 0.045 })],
    fundido: 4,
  },
  // its reflection
  'real:Escrito en el borde': { capas: { vidrio: ['A4 D5 E5', 0.42], brillo: ['E6', 0.25], calido: ['D3 A3', 0.25, 1300] }, lluvia: chispas(3, 0.03), llegada: frase('E5 F#5 D5 A4', { instr: 'vibrafono', nivel: 0.1, pan: 0.5 }), fundido: 5 },
  'real:La proyección': { capas: { vidrio: ['A4 D5', 0.4], brillo: ['A5', 0.2], calido: ['D3 A3', 0.25, 1300] }, tu: true, llegada: [...frase(YO, { pan: -0.5, nivel: 0.12 }), ...frase('E5 F#5 D5 A4', { instr: 'vibrafono', nivel: 0.08, pan: 0.5 })], fundido: 5 },
  'real:El final frío': { capas: { viento: ['', 0.28, 600], brillo: ['A5', 0.12] }, lluvia: gotas('A4 E5 B5 D6 F#5', 0.35, 0.035), fundido: 6 },
  // once, by chance, it is you
  'real:Un cerebro de la nada': { capas: { viento: ['', 0.18, 600], calido: ['D3 A3 F#4', 0.34, 1800], vidrio: ['A4 D5', 0.2] }, llegada: frase(YO, { nivel: 0.16, tras: 1.6, paso: 0.6 }), lluvia: chispas(3, 0.035), fundido: 3 },
  'real:¿Cómo sabes?': { capas: { viento: ['', 0.22, 600], calido: ['B2 F#3', 0.24, 1000] }, tu: true, lluvia: gotas(YO, 0.4, 0.035), fundido: 5 },
  'real:puente': { capas: { viento: ['', 0.15, 500], calido: ['D3 A3', 0.2, 900] }, fundido: 5 },
  // the phrase inside the phrase
  'fractal:Una regla': { capas: { vidrio: ['D4 A4 E5', 0.4], cuerdas: ['D3 A3', 0.32], brillo: ['A5', 0.2] }, llegada: [...frase(YO, { paso: 1.2, nivel: 0.14 }), ...frase(YO_ALTO, { instr: 'cristal', paso: 0.3, nivel: 0.045, tras: 2 })], fundido: 4 },
  'fractal:Sin fondo': {
    capas: { vidrio: ['D4 A4 E5 A5', 0.46], cuerdas: ['D3 A3 F#4', 0.42], brillo: ['A5 E6', 0.35], enjambre: ['', 0.3] },
    lluvia: [gotas(YO, 0.35, 0.05, true), { instr: 'cristal', notas: YO_ALTO, ritmo: 0.6, nivel: 0.02, arpegio: true, envio: 0.85 }],
    fundido: 5,
  },
  'fractal:puente': { capas: { vidrio: ['A4', 0.25], calido: ['D3 A3', 0.2, 1000] }, fundido: 4 },

  // ---- the end
  'final:Todo lo que hay': {
    capas: { cuerdas: ['D3 A3 F#4 E5', 0.68], calido: ['D3 A3 E4 F#4', 0.58, 3400], brillo: ['A5 E6', 0.4], enjambre: ['', 0.45] },
    lluvia: [gotas(YO, 0.9, 0.065, true), vibra(YO, 0.5, 0.05, true)],
    fundido: 5,
  },
  'final:Nada': { silencio: true, fundido: 2 },
  // one note
  'final:¿Por qué algo?': { capas: { calido: ['D3', 0.12, 700] }, llegada: frase('A4', { nivel: 0.17, tras: 1.8 }), fundido: 6 },
  // each on its own instrument
  'final:Los que miran': {
    capas: { calido: ['D3 A3 F#4', 0.4, 2300], cuerdas: ['D3 A3', 0.32], brillo: ['A5', 0.2] },
    llegada: [
      ...frase(YO, { nivel: 0.13 }),
      ...frase(YO, { instr: 'vibrafono', nivel: 0.08, pan: -0.7, tras: 4.4 }),
      ...frase(YO, { instr: 'gota', nivel: 0.1, pan: 0.7, tras: 7.8, paso: 0.4 }),
    ],
    fundido: 5,
  },
  'final:El universo mirándose': { capas: { cuerdas: ['G3 D4 B4 E5', 0.52], calido: ['G3 D4 A4', 0.46, 3000], brillo: ['B5', 0.3] }, lluvia: vibra(YO, 0.35, 0.035, true), fundido: 5 },
  // alone, and it comes to rest
  'final:Uno mira': { capas: { calido: ['D3 A3', 0.24, 1200] }, tu: true, llegada: frase(`${YO} D5`, { nivel: 0.18, paso: 0.95 }), fundido: 4 },
  'final:Todo, desde aquí': { capas: { cuerdas: ['D3 A3 F#4', 0.5], calido: ['D3 A3 F#4', 0.46, 2900], brillo: ['A5 D6', 0.32] }, tu: true, campana: 'D5', fundido: 5 },
};


// ---- The remake's own scenes.
Object.assign(ESCENAS, {
  // Each thing you take for granted gives its note; the four of them are the phrase.
  'certezas': { capas: { calido: ['D3 A3', 0.3, 1500] }, tu: true, llegada: YO.split(' ').map((nota, i): Toque => ({ instr: 'piano-suave', nota, nivel: 0.15, envio: 0.85, seco: 0.45, pan: i % 2 ? 0.5 : -0.5, tras: 1.4 + i * 2.66 })), fundido: 4 },
  'título': { capas: { calido: ['D3 A3 E4', 0.42, 2400], cuerdas: ['D3 A3', 0.36], brillo: ['A5', 0.25] }, tu: true, campana: 'A4', fundido: 4 },
  // It stops copying: only your half of the phrase is left, and then nothing answers.
  'no te sigue': { capas: { calido: ['B2 F#3', 0.18, 900] }, tu: true, llegada: frase(YO, { pan: -0.75, nivel: 0.13, tras: 1.6, paso: 0.9 }), fundido: 2 },
  'se mueve solo': { capas: { calido: ['B2 F#3', 0.22, 1000], vidrio: ['E5', 0.14] }, llegada: frase('E5 F#5 D5 A4', { pan: 0.75, nivel: 0.14, tras: 0.8 }), fundido: 3 },
  // Something you were sure of goes out: its note, falling away.
  'se apaga': { capas: { calido: ['D3 A3', 0.2, 1000] }, tu: true, llegada: [soplo(0.12), ...frase('A4 F#4 D4', { nivel: 0.1, tras: 0.6, paso: 0.5 })], fundido: 3 },
  // At each fork the phrase goes on two ways.
  'cruces': { capas: { calido: ['G3 D4', 0.38, 2100], cuerdas: ['G3 D4', 0.34], enjambre: ['', 0.25] }, tu: true, lluvia: [gotas('A4 D5 F#5 E5', 0.36, 0.05, true), gotas('A4 D5 B4 A4', 0.36, 0.045, true)], fundido: 4 },
  'casi nada': { capas: { calido: ['D3', 0.1, 500] }, tu: true, fundido: 3 },
  // The instants, backwards, to the first one.
  'hacia atrás': { capas: { vidrio: ['A4 D5 F#5 E5', 0.45], cuerdas: ['D3 A3 F#4', 0.4], brillo: ['A5', 0.2] }, lluvia: vibra('E5 F#5 D5 A4', 1.1, 0.04, true), fundido: 5 },
  'el primero': { capas: { calido: ['D3 A3', 0.24, 1200] }, tu: true, llegada: frase(YO, { nivel: 0.16, paso: 0.95 }), fundido: 5 },
  // The series' one note, alone: every piece ends on it and the next one starts with it.
  'la': { capas: { vidrio: ['A4', 0.42], calido: ['A3', 0.16, 1100] }, fundido: 4 },
  'al final': { capas: { calido: ['D3 A3', 0.2, 1000] }, tu: true, fundido: 6 },
} satisfies Record<string, Escena>);

/** The score: from which beat, and what sounds. */
const PARTITURA: [desde: number, escena: string][] = [
  [0, 'doble:Aquí'], [7.4, 'doble:Lo único seguro'], [14.2, 'certezas'], [26.4, 'título'],
  [31.4, 'doble:Lejos'], [42, 'doble:El horizonte'], [52, 'doble:Otras como esta'], [59, 'doble:Las maneras'],
  [65.4, 'doble:Tu doble'], [73, 'doble:puente'], [78.2, 'no te sigue'], [82.2, 'se mueve solo'], [88.8, 'se apaga'],
  [92.6, 'ramas:Un hilo'], [99.8, 'ramas:El universo no elige'], [106.4, 'cruces'], [124.4, 'ramas:Todas tus vidas'], [131.2, 'ramas:Mirar atrás'], [136.4, 'se apaga'],
  [140, 'leyes:Una burbuja'], [149.6, 'leyes:Otra receta'], [158, 'leyes:Demasiada gravedad'], [165.4, 'leyes:Breve'], [172, 'leyes:Casi ninguna'], [180.4, 'leyes:Por eso aquí'], [187, 'leyes:puente'],
  [190.6, 'agujero:Un agujero negro'], [201.6, 'agujero:Adentro'], [208.6, 'casi nada'], [213, 'agujero:Otro comienzo'], [221, 'agujero:Quizá el nuestro'], [227.4, 'agujero:puente'],
  [232, 'bloque:Ahora'], [239.6, 'bloque:Una dirección'], [248.4, 'bloque:El bloque'], [255, 'hacia atrás'], [264.6, 'el primero'], [271.6, 'se apaga'],
  [275, 'simulacion:Reglas'], [285.4, 'simulacion:Copiar un mundo'], [293, 'simulacion:Muñecas'], [303.4, 'real:El final frío'], [311, 'real:Un cerebro de la nada'], [317.4, 'real:¿Cómo sabes?'], [323.8, 'se apaga'],
  [327, 'fractal:Una regla'], [334.4, 'fractal:Sin fondo'], [342.6, 'al final'], [345.4, 'final:Nada'],
  [361, 'final:¿Por qué algo?'], [372.4, 'final:Los que miran'], [383, 'final:El universo mirándose'], [389.4, 'al final'], [394, 'final:Uno mira'], [404.6, 'final:Todo, desde aquí'], [411, 'la'],
];
/** The scene at beat P. */
export function escenaEn(P: number) {
  let n = PARTITURA[0][1];
  for (const [d, m] of PARTITURA) { if (d > P) break; n = m; }
  return n;
}
/** Names in the score with no scene: there must be none (tools/pruebas.mjs). */
export const sinEscena = () => PARTITURA.filter(([, n]) => !(n in ESCENAS)).map(([, n]) => n);
export const sonido = crear(CFG, ESCENAS, { nivel: 1.1 });
