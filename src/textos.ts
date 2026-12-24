/** Everything the piece says, in its two languages. [from beat, to beat, …]. */

export type Lang = 'es' | 'en';
export type T = [es: string, en: string];

export const CAPITULOS: [desde: number, T][] = [
  [0, ['', '']],
  [31, ['I · ¿Eres uno solo?', 'I · Are you only one?']],
  [91.5, ['II · ¿Tu vida es una?', 'II · Is your life one?']],
  [138.6, ['III · ¿Por qué este universo?', 'III · Why this universe?']],
  [189.5, ['IV · ¿De dónde salió?', 'IV · Where did it come from?']],
  [231, ['V · ¿El tiempo pasa?', 'V · Does time pass?']],
  [274, ['VI · ¿Y si nada es real?', 'VI · What if nothing is real?']],
  [326, ['Al fondo', 'At the bottom']],
  [344, ['', '']],
];

/** The captions, bottom left: a name and a sentence. */
export const ROTULOS: [desde: number, hasta: number, nombre: T, texto: T][] = [
  [35.4, 41.6, ['Lejos', 'Far'], ['Esa luz está en un planeta, que gira alrededor de una estrella, en una galaxia entre billones.', 'That light is on a planet, going round a star, in one galaxy among trillions.']],
  [44.4, 51.2, ['El horizonte', 'The horizon'], ['Todo lo que podemos ver termina aquí, porque más allá la luz no ha tenido tiempo de llegar. Pero el espacio no termina donde termina la vista.', 'Everything we can see ends here: from farther out, light has not had time to arrive. But space does not end where sight does.']],
  [53.8, 58.8, ['Otras como esta', 'Others like this one'], ['Si sigue para siempre, hay otras regiones como la nuestra, cada una con su materia ordenada a su manera.', 'If it goes on forever, there are other regions like ours, each with its matter arranged its own way.']],
  [59.2, 64.6, ['Las maneras', 'The ways'], ['Las maneras de ordenar tanta materia son muchísimas. Pero no infinitas. Tarde o temprano, se repiten.', 'There are a great many ways to arrange that much matter. But not infinitely many. Sooner or later, they repeat.']],
  [73.0, 77.8, ['Tu doble', 'Your double'], ['Hace lo mismo que tú, en el mismo instante. Muévete.', 'It does what you do, at the same instant. Move.']],

  [94.4, 99.4, ['Un hilo', 'A thread'], ['Tu vida parece un hilo: una sola historia, la que recuerdas.', 'Your life looks like a thread: a single story, the one you remember.']],
  [99.8, 106.0, ['El universo no elige', 'The universe does not choose'], ['Pero cuando algo diminuto se decide, puede que el universo no elija. Que siga por los dos caminos.', 'But when something tiny is settled, perhaps the universe does not choose. Perhaps it goes both ways.']],
  [125.4, 131.0, ['Mirar atrás', 'Looking back'], ['Cada vida que pudiste vivir estaría ahí, las que elegiste y las que no.', 'Every life you could have lived would be there: the ones you chose, and the ones you did not.']],

  [142.4, 148.4, ['Una burbuja', 'A bubble'], ['Nuestro universo podría ser una burbuja en algo que se infla sin parar. Y no la única.', 'Our universe could be a bubble in something that never stops inflating. And not the only one.']],
  [150.6, 156.6, ['Otra receta', 'Another recipe'], ['En otras, las reglas serían distintas. En esta no se forman átomos: hay una niebla que nunca se junta.', 'In others the rules would be different. In this one no atoms form: there is a mist that never gathers.']],
  [159.0, 164.4, ['Demasiada gravedad', 'Too much gravity'], ['En esta, todo cae en agujeros negros antes de que se encienda una sola estrella.', 'In this one, everything falls into black holes before a single star is lit.']],
  [166.6, 171.4, ['Breve', 'Brief'], ['Esta se cierra sobre sí misma antes de cumplir un segundo.', 'This one closes on itself before it is one second old.']],
  [173.6, 180.0, ['Casi ninguna', 'Almost none'], ['Casi ninguna receta deja que exista alguien que se pregunte esto. Ninguna vida, ninguna mente, de ningún tipo.', 'Almost no recipe lets anyone exist to ask this. No life, no mind, of any kind.']],
  [181.0, 186.6, ['Por eso aquí', 'That is why here'], ['Esta sí. Por eso estás aquí: solo se puede mirar desde un universo que permita mirar.', 'This one does. That is why you are here: you can only look from a universe that allows looking.']],

  [194.4, 200.4, ['Un agujero negro', 'A black hole'], ['En nuestro universo hay unos cuarenta trillones de agujeros negros. Lo que cae en ellos no vuelve.', 'Our universe has some forty quintillion black holes. What falls into them does not come back.']],
  [202.4, 207.2, ['Adentro', 'Inside'], ['Al cruzar el borde, todos los caminos llevan al centro.', 'Past the edge, every path leads to the centre.']],
  [215.4, 220.8, ['Otro comienzo', 'Another beginning'], ['Quizá en el centro no hay un final, sino un rebote. Y de ese rebote, un universo nuevo.', 'Perhaps at the centre there is no end, but a bounce. And out of that bounce, a new universe.']],
  [221.2, 227.0, ['Quizá el nuestro', 'Perhaps ours'], ['Quizá el nuestro empezó así, adentro de un agujero negro de otro universo. Un universo hijo de otro.', 'Perhaps ours began like this, inside a black hole of another universe. A universe born of another.']],

  [234.6, 239.4, ['Ahora', 'Now'], ['La Tierra da vueltas y tú sientes que el tiempo pasa: el pasado ya no está, y el futuro todavía no.', 'The Earth goes round and you feel time passing: the past is gone, and the future is not here yet.']],
  [240.0, 246.6, ['Una dirección', 'A direction'], ['Pero para la física el tiempo es una dirección más, como arriba o adelante. Y en una dirección, todo está ahí a la vez.', 'But for physics time is one more direction, like up or ahead. And along a direction, everything is there at once.']],
  [249.4, 254.8, ['Instantes', 'Instants'], ['Estos son los tuyos: lo que viste desde que llegaste aquí, uno detrás de otro.', 'These are yours: what you have seen since you got here, one behind another.']],
  [255.4, 261.6, ['Pasar', 'Passing'], ['Sentir que el tiempo pasa es ir de uno al siguiente. Pero quizá todos existen, y solo los recorres.', 'To feel time pass is to go from one to the next. But perhaps they all exist, and you only travel through them.']],

  [277.0, 282.8, ['Reglas', 'Rules'], ['Todo lo que existe sigue reglas exactas. Y lo que sigue reglas se puede calcular.', 'Everything that exists follows exact rules. And what follows rules can be computed.']],
  [286.4, 292.4, ['Copiar un mundo', 'Copying a world'], ['Un mundo calculado es información, y la información se copia. También esta página.', 'A computed world is information, and information can be copied. So can this page.']],
  [293.2, 300.6, ['En qué piso', 'Which floor'], ['Y la máquina que lo calcula también podría estar calculada, dentro de otra. No hay forma de saber en qué piso estás.', 'And the machine computing it could be computed too, inside another. There is no way to know which floor you are on.']],

  [306.6, 311.4, ['El final frío', 'The cold end'], ['Y aunque fueras real: si el tiempo no se acaba, el azar termina armando todo lo posible.', 'And even if you were real: if time never ends, chance ends up building everything possible.']],
  [311.8, 317.4, ['Un cerebro de la nada', 'A brain out of nothing'], ['Hasta un cerebro con tus recuerdos, que piensa un instante y se deshace.', 'Even a brain with your memories, that thinks for an instant and falls apart.']],
  [318.0, 323.4, ['¿Cómo sabes?', 'How do you know?'], ['Quizá habría más de esos que personas como tú. ¿Cómo sabes cuál eres?', 'There might be more of those than people like you. How do you know which one you are?']],

  [329.0, 334.4, ['Una regla', 'One rule'], ['Quizá al fondo de todo solo hay matemática. Esta forma sale de una regla de una línea.', 'Perhaps at the bottom of everything there is only mathematics. This shape comes from a rule one line long.']],
  [334.8, 341.6, ['Sin fondo', 'Bottomless'], ['Y por más que te acerques, el detalle no se acaba. Nadie la inventó: estaba ahí.', 'And however close you get, the detail never ends. Nobody invented it: it was there.']],

  [375.6, 382.4, ['Los que miran', 'Those who look'], ['De ese algo salió todo. En algunos rincones, la materia se ordenó hasta poder mirar: tú, y quizá otros. En otro mundo, en una máquina, en algo que todavía no imaginamos.', 'Out of that something came everything. In some corners, matter arranged itself until it could look: you, and perhaps others. On another world, in a machine, in something we have yet to imagine.']],
];

/** Alone on the film. `modo`: what happens to it (src/placa.ts). y: share of the height; tam: size. */
export type Modo = 'solo' | 'espejo' | 'nada';
export const FRASES: [desde: number, hasta: number, T, y: number, tam: number, modo?: Modo][] = [
  [1.3, 6.8, ['Estás aquí, mirando esto.', 'You are here, looking at this.'], 0.30, 46],
  [7.4, 13.2, ['De todo lo que sabes, esto es lo único seguro: que alguien está mirando.', 'Of everything you know, this is the only sure thing: that someone is looking.'], 0.28, 40],
  [13.8, 21.6, ['Lo demás lo das por hecho.', 'The rest you take for granted.'], 0.50, 0],
  [22.6, 26.4, ['Vamos a ver qué queda.', 'Let us see what is left.'], 0.72, 40],
  [66.6, 72.6, ['En algún lugar hay alguien igual a ti, leyendo esta misma frase.', 'Somewhere there is someone just like you, reading this very sentence.'], 0.27, 36, 'espejo'],
  [79.4, 83.4, ['También cree ser el único.', 'It too believes it is the only one.'], 0.24, 36, 'espejo'],
  [84.0, 88.6, ['¿Cuál de los dos eres tú?', 'Which of the two are you?'], 0.24, 46],
  [187.2, 191.2, ['¿Y de dónde salió esta?', 'And where did this one come from?'], 0.30, 42],
  [227.4, 231.4, ['Y si todo empieza en algún momento… ¿qué es un momento?', 'And if everything begins at some moment… what is a moment?'], 0.30, 38],
  [265.4, 271.2, ['Sigue ahí. Quizá todos siguen ahí.', 'It is still there. Perhaps they all are.'], 0.80, 40],
  [346.4, 350.8, ['Ahora quítalo todo: el espacio, el tiempo, las leyes.', 'Now take everything away: space, time, the laws.'], 0.46, 40],
  [351.4, 356.0, ['Lo que queda no es un vacío. Es nada.', 'What is left is not a void. It is nothing.'], 0.46, 40, 'nada'],
  [363.4, 368.4, ['¿Por qué hay algo en vez de nada?', 'Why is there something rather than nothing?'], 0.30, 44],
  [368.8, 373.0, ['Nadie lo sabe. Pero hay algo.', 'Nobody knows. But there is something.'], 0.30, 40],
  [383.0, 388.0, ['Cada uno es una manera en que el universo se mira a sí mismo.', 'Each one is a way for the universe to look at itself.'], 0.24, 40],
  [394.4, 399.4, ['Lo único seguro sigue ahí.', 'The only sure thing is still there.'], 0.30, 40],
  [400.0, 404.0, ['Uno mira.', 'One is looking.'], 0.30, 58],
  [404.6, 409.4, ['Todo, desde aquí.', 'Everything, from here.'], 0.30, 46],
];

/** What you take for granted: when it lights up, when it goes out. */
export const CERTEZAS: { t: T; nace: number; muere: number }[] = [
  { t: ['que eres uno solo', 'that you are only one'], nace: 15.0, muere: 88.8 },
  { t: ['que tu vida es una', 'that your life is one'], nace: 16.6, muere: 136.4 },
  { t: ['que el tiempo pasa', 'that time passes'], nace: 18.2, muere: 271.6 },
  { t: ['que esto es real', 'that this is real'], nace: 19.8, muere: 323.8 },
];

/** The forks: what each side would have been. The one you go towards stays with you. */
export const CRUCES: [izq: T, der: T][] = [
  [['te quedaste', 'you stayed'], ['te fuiste', 'you left']],
  [['dijiste que sí', 'you said yes'], ['dijiste que no', 'you said no']],
  [['llamaste', 'you called'], ['no llamaste', 'you did not call']],
  [['lo contaste', 'you told them'], ['te lo guardaste', 'you kept it to yourself']],
  [['volviste', 'you went back'], ['no volviste', 'you never went back']],
  [['esperaste', 'you waited'], ['seguiste', 'you moved on']],
];

export const UI: Record<Lang, Record<string, string>> = {
  es: { lamina: 'Lámina', sub: '¿Qué hay más allá?', dabas: 'Lo que das por hecho', esta: 'Esta es la que estás viviendo.', elige: 'Ve hacia un lado' },
  en: { lamina: 'Plate', sub: 'What lies beyond?', dabas: 'What you take for granted', esta: 'This is the one you are living.', elige: 'Lean to one side' },
};
