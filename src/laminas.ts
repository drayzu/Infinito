import type { Lang } from './textos';

/** The sheets (key I): what is known, who proposed it, and what is only drawn. One per act. */
interface Lamina { titulo: string; parrafos: string[]; fuentes: string }

export const LAMINAS: [desde: number, Record<Lang, Lamina>][] = [
  [0, {
    es: { titulo: 'Lo único seguro', parrafos: [
      'En 1641 Descartes intentó dudar de todo: los sentidos, el cuerpo, el mundo. Encontró una sola cosa que no podía dudar: que algo estaba dudando. Es la idea de esta obra.',
      'Aquí decimos menos que él. No decimos quién mira, ni qué es. Solo que alguien está mirando.',
      'Casi todo lo que viene son hipótesis. Cuando algo está medido, la lámina lo dice.',
    ], fuentes: 'R. Descartes, Meditaciones metafísicas, 1641.' },
    en: { titulo: 'The only sure thing', parrafos: [
      'In 1641 Descartes tried to doubt everything: the senses, the body, the world. He found one thing he could not doubt: that something was doubting. That is the idea behind this piece.',
      'Here we say less than he did. We do not say who is looking, or what it is. Only that someone is.',
      'Almost everything that follows is hypothesis. When something has been measured, the plate says so.',
    ], fuentes: 'R. Descartes, Meditations on First Philosophy, 1641.' },
  }],
  [31, {
    es: { titulo: '¿Eres uno solo?', parrafos: [
      'Medido: la luz más antigua que vemos salió hace unos 13 800 millones de años. El borde de lo visible está hoy a unos 46 000 millones de años luz. Hasta donde se ha podido medir, el espacio no se curva.',
      'No se sabe si el espacio es infinito. Si lo es, y la materia está repartida al azar en todas partes, una región del tamaño de la nuestra solo puede ordenarse de un número finito de maneras, y todas se repetirían.',
      'Max Tegmark calculó que tu copia más cercana estaría a unos 10^(10^28) metros. Un número así no se puede dibujar. La red de galaxias de la pantalla es un dibujo, no un mapa.',
    ], fuentes: 'Planck Collaboration, 2018. M. Tegmark, «Parallel Universes», 2003.' },
    en: { titulo: 'Are you only one?', parrafos: [
      'Measured: the oldest light we see set out about 13.8 billion years ago. The edge of what is visible is now some 46 billion light-years away. As far as anyone has been able to measure, space is not curved.',
      'Nobody knows whether space is infinite. If it is, and matter is scattered at random everywhere, a region the size of ours can only be arranged in a finite number of ways, and all of them would repeat.',
      'Max Tegmark estimated that your nearest copy would be about 10^(10^28) metres away. A number like that cannot be drawn. The web of galaxies on screen is a drawing, not a map.',
    ], fuentes: 'Planck Collaboration, 2018. M. Tegmark, “Parallel Universes”, 2003.' },
  }],
  [91.5, {
    es: { titulo: '¿Tu vida es una?', parrafos: [
      'Medido: antes de que se la mida, una partícula se comporta como si siguiera varios caminos a la vez. Las ecuaciones no dicen que uno de ellos gane.',
      'En 1957 Hugh Everett propuso tomarlas al pie de la letra: todos los resultados ocurren, cada uno en su rama. Es una interpretación. Otras explican lo mismo sin ramas, y ningún experimento ha podido decidir.',
      'Las ramas nacerían de cosas diminutas, como un átomo que se desintegra o no, y no de tus decisiones. Las frases de los cruces son una manera de imaginarlo. Tú elegiste el camino encendido con la mano, o lo eligió el azar.',
    ], fuentes: 'H. Everett, «Relative State Formulation of Quantum Mechanics», 1957.' },
    en: { titulo: 'Is your life one?', parrafos: [
      'Measured: before it is measured, a particle behaves as if it took several paths at once. The equations do not say that one of them wins.',
      'In 1957 Hugh Everett proposed taking them literally: every outcome happens, each on its own branch. It is an interpretation. Others explain the same without branches, and no experiment has been able to decide.',
      'Branches would come from tiny things, like an atom that decays or does not, and not from your decisions. The words at the forks are a way to imagine it. You chose the lit path with your hand, or chance did.',
    ], fuentes: 'H. Everett, “Relative State Formulation of Quantum Mechanics”, 1957.' },
  }],
  [138.6, {
    es: { titulo: '¿Por qué este universo?', parrafos: [
      'Si algunas constantes de la física fueran bastante distintas, no habría átomos estables, o estrellas que duren lo suficiente. Cuánto margen hay se sigue discutiendo.',
      'La inflación eterna propone que el espacio se infla sin parar y que cada tanto nace una burbuja, quizá con otras leyes. Es una hipótesis: no se ha visto ninguna.',
      'Que veamos un universo donde se puede mirar no necesita explicación especial: desde los otros nadie mira. Eso se llama principio antrópico. Los interiores de las burbujas son dibujos.',
    ], fuentes: 'A. Vilenkin, 1983; A. Linde, 1986. B. Carter, 1974. L. Barnes, «The Fine-Tuning of the Universe for Intelligent Life», 2012.' },
    en: { titulo: 'Why this universe?', parrafos: [
      'If some constants of physics were quite different, there would be no stable atoms, or no stars that last long enough. How much room there is remains under discussion.',
      'Eternal inflation proposes that space never stops inflating, and that now and then a bubble is born, perhaps with other laws. It is a hypothesis: none has been seen.',
      'That we see a universe where looking is possible needs no special explanation: from the others, nobody looks. This is called the anthropic principle. The insides of the bubbles are drawings.',
    ], fuentes: 'A. Vilenkin, 1983; A. Linde, 1986. B. Carter, 1974. L. Barnes, “The Fine-Tuning of the Universe for Intelligent Life”, 2012.' },
  }],
  [189.5, {
    es: { titulo: '¿De dónde salió?', parrafos: [
      'El agujero negro se calcula de verdad: cada punto de la pantalla es un rayo de luz que la gravedad dobla, según las ecuaciones de Einstein para uno que no gira. Por eso ves la parte de atrás del disco por encima y por debajo.',
      'El número también es un cálculo: unos 4 × 10¹⁹ agujeros negros nacidos de estrellas en el universo observable.',
      'Qué hay en el centro, nadie lo sabe: ahí las ecuaciones dejan de servir. Algunas teorías cambian el final por un rebote, y Lee Smolin imaginó que de cada uno nace otro universo. No hay pruebas.',
    ], fuentes: 'A. Sicilia et al., The Astrophysical Journal, 2022. L. Smolin, The Life of the Cosmos, 1997. N. Popławski, 2010.' },
    en: { titulo: 'Where did it come from?', parrafos: [
      'The black hole is truly computed: every point on the screen is a ray of light bent by gravity, following Einstein’s equations for one that does not spin. That is why you see the back of the disk above and below.',
      'The number is a calculation too: about 4 × 10¹⁹ black holes born from stars in the observable universe.',
      'What lies at the centre, nobody knows: there the equations stop working. Some theories replace the end with a bounce, and Lee Smolin imagined that each one gives birth to another universe. There is no evidence.',
    ], fuentes: 'A. Sicilia et al., The Astrophysical Journal, 2022. L. Smolin, The Life of the Cosmos, 1997. N. Popławski, 2010.' },
  }],
  [231, {
    es: { titulo: '¿El tiempo pasa?', parrafos: [
      'Medido: dos relojes que se mueven distinto dejan de marcar lo mismo. No hay un «ahora» único para todo el universo.',
      'De ahí sale una idea, el universo bloque: pasado, presente y futuro existen por igual, y el paso del tiempo es algo que sentimos, no algo que ocurre afuera. Muchos físicos la aceptan. Otros no.',
      'Los cuadros del pasillo son los que esta página te mostró. Los guarda solo mientras está abierta y no salen de tu computador. Si saltaste una parte, dibuja lo que habrías visto.',
    ], fuentes: 'A. Einstein, 1905. H. Minkowski, 1908. H. Putnam, «Time and Physical Geometry», 1967.' },
    en: { titulo: 'Does time pass?', parrafos: [
      'Measured: two clocks that move differently stop agreeing. There is no single “now” for the whole universe.',
      'From that comes an idea, the block universe: past, present and future exist equally, and the passing of time is something we feel, not something that happens out there. Many physicists accept it. Others do not.',
      'The frames in the corridor are the ones this page showed you. It keeps them only while it is open, and they never leave your computer. If you skipped a part, it draws what you would have seen.',
    ], fuentes: 'A. Einstein, 1905. H. Minkowski, 1908. H. Putnam, “Time and Physical Geometry”, 1967.' },
  }],
  [274, {
    es: { titulo: '¿Y si nada es real?', parrafos: [
      'En 2003 Nick Bostrom razonó así: si alguna civilización llega a calcular mentes, y calcula muchas, las mentes calculadas serían más que las otras. Es un argumento, no una prueba, y depende de que una mente se pueda calcular. Eso no se sabe.',
      'El otro problema viene de la física. En un universo frío que dura para siempre, el azar podría armar cualquier cosa, también un cerebro con recuerdos falsos. Se llaman cerebros de Boltzmann.',
      'Casi nadie cree serlo. Se usan al revés: si una teoría predice que habría más de esos que personas, quizá la teoría está mal.',
    ], fuentes: 'N. Bostrom, «Are You Living in a Computer Simulation?», 2003. A. Albrecht y L. Sorbo, 2004.' },
    en: { titulo: 'What if nothing is real?', parrafos: [
      'In 2003 Nick Bostrom reasoned this way: if some civilization manages to compute minds, and computes many, the computed minds would outnumber the others. It is an argument, not a proof, and it depends on a mind being computable. Nobody knows that.',
      'The other problem comes from physics. In a cold universe that lasts forever, chance could put together anything, even a brain with false memories. They are called Boltzmann brains.',
      'Hardly anyone believes they are one. They are used the other way round: if a theory predicts more of those than people, perhaps the theory is wrong.',
    ], fuentes: 'N. Bostrom, “Are You Living in a Computer Simulation?”, 2003. A. Albrecht and L. Sorbo, 2004.' },
  }],
  [326, {
    es: { titulo: 'Al fondo', parrafos: [
      'La forma es el conjunto de Mandelbrot. La regla: multiplica un número por sí mismo, súmale otro y repite. Si el resultado no se escapa, el punto queda negro. Cada punto que ves hace esa cuenta en este momento.',
      'Tegmark propuso en 2007 que la realidad no solo se describe con matemática, sino que lo es. Es una idea extrema, y no se sabe cómo ponerla a prueba.',
    ], fuentes: 'B. Mandelbrot, 1980. M. Tegmark, «The Mathematical Universe», 2007.' },
    en: { titulo: 'At the bottom', parrafos: [
      'The shape is the Mandelbrot set. The rule: multiply a number by itself, add another, repeat. If the result does not run away, the point stays black. Every point you see is doing that sum right now.',
      'In 2007 Tegmark proposed that reality is not only described by mathematics but is mathematics. It is an extreme idea, and nobody knows how to test it.',
    ], fuentes: 'B. Mandelbrot, 1980. M. Tegmark, “The Mathematical Universe”, 2007.' },
  }],
  [344, {
    es: { titulo: 'Uno mira', parrafos: [
      'Un vacío no es nada: tiene espacio, tiene tiempo y tiene leyes. Aquí quitamos también eso. Leibniz hizo la pregunta en 1714 y sigue abierta.',
      'De nadie más se sabe con seguridad que mira. De otras personas se da por hecho, con razón. De los animales, casi siempre. De una máquina, no se sabe. De otros mundos, tampoco.',
      'De una sola cosa no hace falta prueba: que alguien está mirando esto.',
    ], fuentes: 'G. W. Leibniz, Principios de la naturaleza y de la gracia, 1714.' },
    en: { titulo: 'One is looking', parrafos: [
      'A void is not nothing: it has space, it has time and it has laws. Here we take those away too. Leibniz asked the question in 1714, and it is still open.',
      'Of no one else is it known for certain that they are looking. Of other people we assume it, with good reason. Of animals, nearly always. Of a machine, nobody knows. Of other worlds, neither.',
      'Only one thing needs no proof: that someone is looking at this.',
    ], fuentes: 'G. W. Leibniz, Principles of Nature and Grace, 1714.' },
  }],
];
