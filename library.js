// Biblioteca: glosario, fichas de piezas, calculadoras, lista para armarlo de verdad y fuentes. No dibuja nada.
import { bandsOf } from './circuit.js';

// El número y su unidad no se separan al cambiar de línea
export const nb = t => t.replace(/(\d) (?=(?:[kM]?Ω|[mµ]?[VA]|[µn]F|Hz|XP)(?![\p{L}]))/gu, '$1\u00a0').replace(/ ([+−])(?=[\s.,:;)]|$)/g, '\u00a0$1').replace(/(columnas?|patas?|clase) (?=\d)/g, '$1\u00a0');
// ---------- glosario ---------- [término, definición, palabras que lo activan en las lecciones]
export const GLOSSARY = [
  ['Ánodo', 'La pata por donde entra la corriente a un LED o a un diodo. En un LED es la larga y va hacia el +.', 'ánodo'],
  ['Base', 'La pata del transistor que da la orden. Una corriente pequeña en la base permite una grande en el colector.', ''],
  ['Capacidad', 'Cuánta carga guarda un condensador por cada voltio. Se mide en faradios (F).', 'capacidad'],
  ['Cátodo', 'La pata por donde sale la corriente de un LED o de un diodo. En un LED es la corta y va hacia el −.', 'cátodo'],
  ['Chip', 'Circuito integrado: muchas piezas diminutas fabricadas juntas dentro de una cápsula.', 'chip'],
  ['Circuito abierto', 'Un camino cortado en algún punto. Por él no pasa corriente.', ''],
  ['Colector', 'La pata del transistor que recibe la corriente grande, la que se quiere controlar.', 'colector'],
  ['Condensador', 'Pieza que guarda carga y la devuelve. También se le dice capacitor.', 'condensador'],
  ['Corriente', 'La cantidad de carga que pasa por un punto cada segundo. Se mide en amperios (A).', 'corriente'],
  ['Cortocircuito', 'El + unido al − sin nada que frene. La corriente se dispara y todo se calienta.', 'cortocircuito'],
  ['Diodo', 'Pieza que deja pasar la corriente en un solo sentido. El LED es un diodo que da luz.', 'diodo'],
  ['Divisor de voltaje', 'Dos resistencias en fila que se reparten el voltaje. En el punto medio queda una parte, según cuánto frena cada una.', 'divisor de voltaje|divisor'],
  ['Emisor', 'La pata del transistor por donde sale toda la corriente. En un NPN va hacia el −.', 'emisor'],
  ['Faradio', 'Unidad de capacidad. Es enorme, así que se usan microfaradios (µF), nanofaradios (nF) y picofaradios (pF).', 'faradios'],
  ['Frecuencia', 'Cuántos ciclos ocurren en un segundo. Se mide en hercios (Hz). Frecuencia = 1 ÷ duración de un ciclo.', 'frecuencia'],
  ['Ganancia', 'Cuántas veces es mayor la salida que la entrada. En un transistor se llama hFE o beta.', 'ganancia'],
  ['Hercio', 'Unidad de frecuencia. 1 Hz es un ciclo por segundo.', 'hercios'],
  ['LDR', 'Resistencia que cambia con la luz: con luz baja, a oscuras sube. También se llama fotorresistencia.', 'LDR'],
  ['LED', 'Diodo emisor de luz. Tiene lado, necesita unos 2 V si es rojo y siempre va con una resistencia.', ''],
  ['Ley de Ohm', 'La corriente es el voltaje dividido entre la resistencia: I = V ÷ R.', 'ley de Ohm'],
  ['Multímetro', 'Aparato que mide voltaje, corriente, resistencia y continuidad.', 'multímetro'],
  ['Ohmio', 'Unidad de resistencia (Ω). 1 kΩ son 1000 Ω.', 'ohmios'],
  ['Oscilador', 'Circuito que cambia solo, una y otra vez, entre dos estados.', 'oscilador'],
  ['Paralelo', 'Conexión en la que cada pieza tiene su propio camino. Todas reciben el mismo voltaje.', 'en paralelo'],
  ['Polaridad', 'Tener un lado + y un lado −. Los LEDs, los condensadores electrolíticos y los chips tienen polaridad; las resistencias no.', 'polaridad'],
  ['Potencia', 'La energía que se gasta cada segundo: P = V × I. Se mide en vatios (W). En una resistencia se vuelve calor.', 'potencia'],
  ['Potenciómetro', 'Resistencia con perilla: al girarla cambia cuánta resistencia queda a cada lado de la pata del medio.', 'potenciómetro'],
  ['Protoboard', 'Tabla con agujeros para armar circuitos sin soldar. Por dentro tiene láminas que unen grupos de agujeros.', 'protoboard'],
  ['Resistencia', 'Lo que se opone al paso de la corriente, y también la pieza que lo hace. Se mide en ohmios (Ω).', 'resistencia'],
  ['Riel', 'Cada una de las líneas largas de la protoboard. Sirven para repartir el + y el −.', 'rieles'],
  ['Saturado', 'Un transistor abierto del todo: aunque entre más corriente a la base, ya no deja pasar más.', 'saturado|saturarlo'],
  ['Serie', 'Conexión en fila. La misma corriente atraviesa todas las piezas y el voltaje se reparte.', 'en serie'],
  ['Tiempo RC', 'R × C. Es lo que tarda un condensador en llegar al 63 % de su carga.', ''],
  ['Tierra', 'El punto de 0 V desde el que se mide todo. En nuestros circuitos es el − de la batería. En inglés, GND.', ''],
  ['Transistor', 'Pieza que usa una señal pequeña para controlar una corriente grande. Sirve de interruptor y de amplificador.', 'transistor'],
  ['Voltaje', 'El empujón que mueve las cargas, medido entre dos puntos. Se mide en voltios (V).', 'voltaje']
].map(([t, d, k]) => ({ t, d, k: k ? k.split('|') : [] }));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Marca la primera aparición de hasta n términos en un texto de lección
export function mark(text, n = 2, skip = new Set()) {
  const hits = [];
  for (const g of GLOSSARY) for (const k of g.k) { if (skip.has(g.t)) continue; const m = new RegExp(`(?<![\\p{L}\\d])${esc(k)}(?![\\p{L}\\d])`, 'u').exec(text); if (m && !hits.some(h => m.index < h.i + h.w.length && h.i < m.index + m[0].length)) { hits.push({ i: m.index, w: m[0], g: g.t }); skip.add(g.t); break; } }
  const use = hits.sort((a, b) => a.i - b.i).slice(0, n); for (const h of hits) if (!use.includes(h)) skip.delete(h.g);
  let out = text; for (const h of [...use].reverse()) out = out.slice(0, h.i) + `<button class="gl" data-g="${h.g}">${h.w}</button>` + out.slice(h.i + h.w.length); return out;
}

// ---------- fichas de piezas ----------
export const PARTS = [
  { id: 'resistencia', n: 'Resistencia', kind: 'resistor', tool: { type: 'R', ohm: 470 }, use: 'Frena la corriente. Protege LEDs, bases de transistores y salidas de chips.', see: 'Cuatro franjas de color: dos números, los ceros y el margen de error.', err: 'Confundir 470 Ω con 47 kΩ. Ante la duda, mídela con el multímetro.' },
  { id: 'led', n: 'LED', kind: 'led', tool: { type: 'LED', color: 'rojo' }, use: 'Da luz con 5 a 20 mA.', see: 'La pata larga es el +. Del lado del − el borde de la cápsula es plano.', err: 'Conectarlo sin resistencia: se quema en un instante.' },
  { id: 'pulsador', n: 'Pulsador', kind: 'button', tool: { type: 'BTN' }, use: 'Cierra el circuito mientras lo oprimes.', see: 'Cuatro patas, unidas de a dos por dentro.', err: 'Girarlo 90 grados: queda siempre cerrado.' },
  { id: 'potenciometro', n: 'Potenciómetro', kind: 'pot', tool: { type: 'POT' }, use: 'Ajustar brillo, volumen o velocidad con la mano.', see: 'Tres patas. La del medio es la que se desliza.', err: 'Usarlo solo, sin resistencia fija: en un extremo no frena nada.' },
  { id: 'condensador', n: 'Condensador electrolítico', kind: 'cap', tool: { type: 'C', farad: 1e-5 }, use: 'Guarda carga: suaviza, retrasa y marca tiempos.', see: 'Un cilindro con una franja del lado del −. El valor y el voltaje máximo vienen impresos.', err: 'Ponerlo al revés: se hincha y puede reventar.' },
  { id: 'ceramico', n: 'Condensador cerámico', kind: 'ceramic', tool: { type: 'C', farad: 1e-7 }, use: 'Tiempos muy cortos y filtrar ruido.', see: 'Una lenteja pequeña con un código. 104 quiere decir 10 y cuatro ceros, en picofaradios: 100 nF.', err: 'Leer 104 como 104 nF.' },
  { id: '555', n: 'Chip 555', kind: 'chip', tool: { type: 'IC' }, use: 'Medir tiempo: parpadeos, tonos y retardos.', see: 'Ocho patas. La 1 está junto al punto, a la izquierda si la muesca mira a la izquierda.', err: 'Olvidar la pata 4 en el +.' },
  { id: 'transistor', n: 'Transistor 2N3904', kind: 'npn', tool: { type: 'NPN' }, use: 'Encender con poca corriente algo que pide más. Aguanta hasta 200 mA.', see: 'Cápsula negra con una cara plana. Con la cara hacia ti: emisor, base, colector.', err: 'Conectar la base directo al +, o suponer que otro modelo tiene las patas en el mismo orden.' },
  { id: 'ldr', n: 'Sensor de luz (LDR)', kind: 'ldr', tool: { type: 'LDR' }, use: 'Saber si hay luz u oscuridad.', see: 'Un disco con una línea en zigzag. No tiene lado.', err: 'Usarla para medir luz con exactitud: dos del mismo lote pueden diferir un 50 %.' },
  { id: 'parlante', n: 'Parlante pequeño', kind: 'spk', tool: { type: 'SPK' }, use: 'Convertir una corriente que cambia en sonido.', see: 'Dice 8 Ω en la parte de atrás.', err: 'Conectarlo sin resistencia a un 555: 8 Ω piden más de lo que el chip puede dar.' },
  { id: 'bateria', n: 'Batería de 9 V', kind: 'battery', tool: { type: 'BAT' }, use: 'Alimentar circuitos pequeños sin riesgo de descarga.', see: 'El terminal redondo y pequeño es el +.', err: 'Guardarla suelta con llaves o monedas: se hace un cortocircuito.' },
  { id: 'cable', n: 'Cable puente', kind: 'wire', tool: { type: 'W' }, use: 'Unir dos puntos de la protoboard.', see: 'Puntas rígidas que entran en los agujeros.', err: 'Un cable una columna al lado: la falla más común.' }
];

// ---------- calculadoras ----------
// Lee «4,7k», «470», «100 nF», «10u»... Devuelve NaN si no se entiende
const MULT = { G: 1e9, M: 1e6, k: 1e3, K: 1e3, m: 1e-3, u: 1e-6, 'µ': 1e-6, 'μ': 1e-6, n: 1e-9, p: 1e-12 };
export function parse(s) { const m = /^\s*(-?\d+(?:[.,]\d+)?(?:e-?\d+)?)\s*([GMkKmuµμnp])?\s*(?:Ω|ohm|ohmios|F|Hz|V|A|s|W)?\s*$/.exec(String(s)); return m ? parseFloat(m[1].replace(',', '.')) * (MULT[m[2]] || 1) : NaN; }
export function unit(x, u, d = 3) { // 0,0047 con A: «4,7 mA»
  if (!isFinite(x)) return '—'; if (!x) return '0 ' + u; const a = Math.abs(x), [f, p] = a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'k'] : a >= 1 ? [1, ''] : a >= 1e-3 ? [1e-3, 'm'] : a >= 1e-6 ? [1e-6, 'µ'] : a >= 1e-9 ? [1e-9, 'n'] : [1e-12, 'p'];
  return Number((x / f).toPrecision(d)).toLocaleString('es', { maximumFractionDigits: 3, useGrouping: false }) + ' ' + p + u;
}
export const ohmLaw = ({ V, I, R }) => { if (V === undefined) V = I * R; else if (I === undefined) I = V / R; else R = V / I; return { V, I, R, P: V * I }; };
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
export const nextE12 = r => { const e = Math.floor(Math.log10(r) + 1e-9) - 1, k = 10 ** e; for (const v of [...E12, 100]) if (v * k >= r * (1 - 1e-9)) return Math.round(v * k * 100) / 100; };
export function ledR(Vs, Vf, I, n = 1) { const v = Vs - Vf * n; if (!(v > 0) || !(I > 0)) return null; const exact = v / I, R = nextE12(exact), i = v / R; return { exact, R, i, P: v * i, left: v }; }
export const astable = (R1, R2, C) => { const hi = Math.LN2 * (R1 + R2) * C, lo = Math.LN2 * R2 * C; return { hi, lo, T: hi + lo, f: 1 / (hi + lo), duty: hi / (hi + lo) }; };
export const fromBands = (a, b, e) => (a * 10 + b) * 10 ** e;
export const BANDS = ['negro', 'café', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco'];
export const bandWords = ohm => bandsOf(ohm).map(i => BANDS[i]).join(', ');

// ---------- para armarlo de verdad ----------
export const KIT = [
  ['Para empezar: clases 1 y 2', [['proto', 'Protoboard', 'de 400 puntos o más'], ['bat', 'Batería de 9 V con conector', 'el conector trae cable rojo y negro'], ['cab', 'Cables puente', 'un paquete, macho con macho'], ['r470', '5 resistencias de 470 Ω', 'de 1/4 W: amarillo, violeta, café'], ['leds', '5 LEDs de 5 mm', 'rojos, verdes y amarillos']]],
  ['Clases 3 a 6', [['btn', '2 pulsadores de 4 patas', 'de 6 o 12 mm'], ['pot', 'Potenciómetro de 10 kΩ', 'con patas para protoboard'], ['rmix', 'Resistencias de 1, 10, 22, 47 y 100 kΩ', 'dos de cada una; un surtido sale mejor'], ['c', 'Condensadores de 10, 100 y 1000 µF', 'electrolíticos, de 16 V o más'], ['555', '2 chips NE555', 'en cápsula DIP de 8 patas, la que entra en la protoboard']]],
  ['Clases 7 y 8', [['mm', 'Multímetro digital', 'el más sencillo sirve'], ['npn', '3 transistores 2N3904', 'revisa el orden de las patas en la hoja de datos'], ['ldr', '2 LDR de 5 mm', 'por ejemplo, GL5528'], ['c104', 'Condensador cerámico de 100 nF', 'marcado 104'], ['r220', 'Resistencia de 220 Ω', 'rojo, rojo, café'], ['spk', 'Parlante pequeño de 8 Ω', 'de 0,25 W o más']]]
];
export const SAFETY = [
  ['Solo baterías', 'Todo lo de esta app es para baterías de hasta 9 V. Nunca conectes nada a un tomacorriente de la pared: puede matar.'],
  ['Conecta la batería al final', 'Arma primero, revisa después y conecta de último. Para cambiar una pieza, desconecta antes.'],
  ['Cuida los terminales de 9 V', 'Están muy juntos. Si un clip, una llave o una moneda los une, la batería se calienta y puede causar un incendio. Guárdala con los terminales tapados.'],
  ['Si algo se calienta, desconecta', 'Calor, olor raro o un LED muy brillante avisan que pasa demasiada corriente.'],
  ['Mira el lado de los condensadores', 'Un electrolítico al revés se hincha y puede reventar. La franja va al −.'],
  ['Pilas de botón lejos de los niños', 'Tragarse una es una emergencia médica, aunque no haya síntomas.']
];

// ---------- fuentes y recursos ---------- k: simulador, curso, libro, guía, hoja de datos, seguridad
export const SOURCES = {
  phet: { n: 'Kit de construcción de circuitos', by: 'PhET, Universidad de Colorado', u: 'https://phet.colorado.edu/es/simulations/circuit-construction-kit-dc', k: 'Simulador', l: 'es', d: 'Arma circuitos con baterías, bombillos y medidores.' },
  falstad: { n: 'Oscilador con 555', by: 'Falstad', u: 'https://www.falstad.com/circuit/e-555square.html', k: 'Simulador', l: 'en', d: 'El mismo circuito de la clase 6, con la corriente en movimiento.' },
  falstadin: { n: 'El 555 por dentro', by: 'Falstad', u: 'https://www.falstad.com/circuit/e-555int.html', k: 'Simulador', l: 'en', d: 'Los dos comparadores y la memoria del chip, funcionando.' },
  tinker: { n: 'Tinkercad Circuits', by: 'Autodesk', u: 'https://www.tinkercad.com/learn/circuits', k: 'Simulador', l: 'en', d: 'Protoboard y Arduino en el navegador. Pide cuenta gratuita para guardar.' },
  wokwi: { n: 'Wokwi', by: 'Wokwi', u: 'https://docs.wokwi.com/', k: 'Simulador', l: 'en', d: 'Simula Arduino y ESP32 con su programa.' },
  khohm: { n: 'Introducción a los circuitos y la ley de Ohm', by: 'Khan Academy', u: 'https://es.khanacademy.org/science/physics/circuits-topic/circuits-resistance/v/circuits-part-1', k: 'Curso', l: 'es', d: 'Video desde cero.' },
  khcir: { n: 'Circuitos', by: 'Khan Academy', u: 'https://es.khanacademy.org/science/physics/circuits-topic', k: 'Curso', l: 'es', d: 'La unidad completa, con ejercicios.' },
  khser: { n: 'Resistores en serie', by: 'Khan Academy', u: 'https://es.khanacademy.org/science/electrical-engineering/ee-circuit-analysis-topic/ee-resistor-circuits/a/ee-series-resistors', k: 'Curso', l: 'es', d: 'De dónde sale que las resistencias se suman.' },
  khpar: { n: 'Resistores en paralelo', by: 'Khan Academy', u: 'https://es.khanacademy.org/science/electrical-engineering/ee-circuit-analysis-topic/ee-resistor-circuits/a/ee-parallel-resistors', k: 'Curso', l: 'es', d: 'Cómo se calcula cuando hay varios caminos.' },
  mit: { n: '6.002 Circuits and Electronics', by: 'MIT OpenCourseWare', u: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', k: 'Curso', l: 'en', d: 'Curso universitario completo y gratuito. Para cuando quieras las matemáticas.' },
  osserie: { n: 'Resistores en serie y en paralelo', by: 'OpenStax, Física universitaria 2', u: 'https://openstax.org/books/f%C3%ADsica-universitaria-volumen-2/pages/10-2-resistores-en-serie-y-en-paralelo', k: 'Libro', l: 'es', d: 'Con ejemplos resueltos.' },
  osrc: { n: 'Circuitos RC', by: 'OpenStax, Física universitaria 2', u: 'https://openstax.org/books/f%C3%ADsica-universitaria-volumen-2/pages/10-5-circuitos-rc', k: 'Libro', l: 'es', d: 'De dónde salen el 63 % y la curva de carga.' },
  ospot: { n: 'Energía eléctrica y potencia', by: 'OpenStax, Física universitaria 2', u: 'https://openstax.org/books/f%C3%ADsica-universitaria-volumen-2/pages/9-5-energia-electrica-y-potencia', k: 'Libro', l: 'es', d: 'Por qué se calienta una resistencia.' },
  kupcol: { n: 'Códigos de colores de resistencias', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro%3A_Circuitos_Electricos_V_-_Referencias_(Kuphaldt)/02%3A_C%C3%B3digos_de_colores/2.01%3A_C%C3%B3digos_de_colores_de_resistencias', k: 'Libro', l: 'es', d: 'La tabla completa, también para 5 franjas.' },
  kupsw: { n: 'Circuito con un interruptor', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro:_Circuitos_Electricos_VI_-_Experimentos_(Kuphaldt)/02:_Conceptos_b%C3%A1sicos_y_equipos_de_prueba/2.08:_Circuito_con_un_interruptor', k: 'Libro', l: 'es', d: 'Un experimento guiado con piezas reales.' },
  kuppot: { n: 'Potenciómetro como divisor de voltaje', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro%3A_Circuitos_Electricos_VI_-_Experimentos_(Kuphaldt)/03%3A_Circuitos_de_CC/3.06%3A_Potenci%C3%B3metro_como_divisor_de_voltaje', k: 'Libro', l: 'es', d: 'El otro uso de la perilla.' },
  kuprc: { n: 'Respuesta transitoria del capacitor', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro%3A_Circuitos_Electricos_I_-_Corriente_continua_(Kuphaldt)/16%3A_RC_y_L/16%3A_Constantes_de_Tiempo_RC_y_L/R/16.02%3A_Respuesta_Transitoria_del_Capacitor', k: 'Libro', l: 'es', d: 'Cómo se llena y se vacía, paso a paso.' },
  kup555: { n: 'El circuito integrado 555', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro%3A_Circuitos_Electricos_VI_-_Experimentos_(Kuphaldt)/08%3A_555_Circuitos_Temporizadores/8.01%3A_El_555_IC', k: 'Libro', l: 'es', d: 'Su historia y sus usos.' },
  kupaud: { n: 'Oscilador de audio con 555', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro%3A_Circuitos_Electricos_VI_-_Experimentos_(Kuphaldt)/06%3A_Circuitos_Integrados_Anal%C3%B3gicos/6.07%3A_555_Oscilador_de_audio', k: 'Libro', l: 'es', d: 'Un oscilador con 555 y dos LEDs, con piezas reales.' },
  kupnpn: { n: 'Transistor como interruptor', by: 'Tony R. Kuphaldt, LibreTexts', u: 'https://espanol.libretexts.org/Bookshelves/Vocacional/Tecnologia_Electronica/Libro%3A_Circuitos_Electricos_VI_-_Experimentos_(Kuphaldt)/05%3A_Circuitos_semiconductores_discretos/5.08%3A_Transistor_como_interruptor', k: 'Libro', l: 'es', d: 'Un experimento guiado con un LED.' },
  kuphaldt: { n: 'Lessons in Electric Circuits', by: 'Tony R. Kuphaldt', u: 'https://ibiblio.org/kuphaldt/electricCircuits/index.htm', k: 'Libro', l: 'en', d: 'Seis tomos gratuitos y de licencia abierta: la obra completa.' },
  sunpro: { n: 'La protoboard', by: 'SunFounder', u: 'https://docs.sunfounder.com/projects/esp32-starter-kit/es/latest/components/component_breadboard.html', k: 'Guía', l: 'es', d: 'Cómo está conectada por dentro.' },
  sunled: { n: 'Tu primer circuito', by: 'SunFounder', u: 'https://docs.sunfounder.com/projects/beginners-lab-kit/es/latest/2_first_circuit.html', k: 'Guía', l: 'es', d: 'Un LED con piezas reales, con fotos.' },
  sunldr: { n: 'Alarma de luz', by: 'SunFounder', u: 'https://docs.sunfounder.com/projects/beginners-lab-kit/es/latest/lessons/18_photoresistor.html', k: 'Guía', l: 'es', d: 'Mide una fotorresistencia real y úsala con Arduino.' },
  sparkbb: { n: 'How to Use a Breadboard', by: 'SparkFun', u: 'https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard/all', k: 'Guía', l: 'en', d: 'La guía clásica, con fotos del interior.' },
  sparkled: { n: 'Light-Emitting Diodes (LEDs)', by: 'SparkFun', u: 'https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds/all', k: 'Guía', l: 'en', d: 'Voltaje según el color y cómo leer su hoja de datos.' },
  sparkmm: { n: 'How to Use a Multimeter', by: 'SparkFun', u: 'https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter/all', k: 'Guía', l: 'en', d: 'Voltaje, corriente y continuidad sin quemar el fusible.' },
  sparknpn: { n: 'Transistors', by: 'SparkFun', u: 'https://learn.sparkfun.com/tutorials/transistors/all', k: 'Guía', l: 'en', d: 'Interruptor, amplificador y circuitos típicos.' },
  adaldr: { n: 'Photocells', by: 'Adafruit', u: 'https://learn.adafruit.com/photocells?view=all', k: 'Guía', l: 'en', d: 'De aquí salen los valores de la LDR que usa la app.' },
  ada555: { n: 'Getting to Know the 555', by: 'Adafruit', u: 'https://learn.adafruit.com/getting-to-know-the-555?view=all', k: 'Guía', l: 'en', d: 'Historia, modos de uso y proyectos.' },
  blink: { n: 'Blink', by: 'Arduino', u: 'https://docs.arduino.cc/built-in-examples/basics/Blink', k: 'Guía', l: 'en', d: 'El mismo parpadeo, pero con un programa.' },
  ti555: { n: 'Hoja de datos del NE555', by: 'Texas Instruments', u: 'https://www.ti.com/lit/gpn/NE555', k: 'Hoja de datos', l: 'en', d: 'De aquí salen los límites de 1/3 y 2/3, la fórmula del ciclo y los 200 mA de la salida.' },
  on3904: { n: 'Hoja de datos del 2N3904', by: 'onsemi', u: 'https://www.onsemi.com/pdf/datasheet/2n3903-d.pdf', k: 'Hoja de datos', l: 'en', d: 'Orden de las patas, ganancia de 100 a 300 y máximo de 200 mA.' },
  nfpa: { n: 'Seguridad con baterías de 9 V', by: 'NFPA', u: 'https://www.nfpa.org/downloadable-resources/safety-tip-sheets/9-volt-battery-safety-tip-sheet', k: 'Seguridad', l: 'en', d: 'Cómo guardarlas y desecharlas.' },
  aap: { n: 'Peligros de las pilas de botón', by: 'Academia Americana de Pediatría', u: 'https://www.healthychildren.org/Spanish/tips-tools/ask-the-pediatrician/Paginas/how-can-i-protect-my-child-from-the-dangers-of-lithium-coin-and-button-batteries.aspx', k: 'Seguridad', l: 'es', d: 'Qué hacer y cómo prevenir.' }
};
export const BOOKS = ['Make: Electronics, de Charles Platt (en inglés). Aprender haciendo, desde cero.', 'Practical Electronics for Inventors, de Paul Scherz y Simon Monk (en inglés). Consulta general.', 'The Art of Electronics, de Paul Horowitz y Winfield Hill (en inglés). La referencia para seguir hacia la ingeniería.'];
// Qué leer después de cada parada, y cómo se ve eso fuera de la app
export const MORE = {
  electricidad: [['phet', 'khohm'], 'La corriente de un cargador de celular ronda 1 o 2 amperios: unas cien veces la de un LED.'],
  ohm: [['khohm', 'khcir'], 'Con esta fórmula también se calcula el fusible de un carro o el grosor de un cable.'],
  componentes: [['kupcol', 'sparkled'], 'Si no distingues bien los colores de una resistencia, mídela con el multímetro: es más seguro.'],
  protoboard: [['sunpro', 'sparkbb'], 'En muchas protoboards largas los rieles están cortados a la mitad. Si la otra punta no tiene voltaje, es eso.'],
  led: [['sunled', 'phet'], 'Un LED rojo pide unos 2 V. Uno azul o blanco pide unos 3 V, así que su resistencia es menor.'],
  reto: [['sparkmm', 'nfpa'], 'Antes de conectar la batería, sigue el camino con el dedo del + al −. Ese minuto ahorra muchos LEDs.'],
  serie: [['khser', 'osserie'], 'Las luces navideñas antiguas iban en serie: un bombillo quemado apagaba toda la tira.'],
  paralelo: [['khpar', 'osserie'], 'Los tomacorrientes de una casa están en paralelo. Por eso un aparato no apaga a los demás.'],
  reto2: [['phet', 'khcir'], 'Las tiras LED de 12 V repiten grupos de tres LEDs en serie, y los grupos van en paralelo.'],
  pulsador: [['kupsw', 'phet'], 'Las teclas de un control remoto son pulsadores: cierran un circuito solo mientras los tocas.'],
  pote: [['kuppot', 'ospot'], 'La perilla de volumen de un amplificador es un potenciómetro.'],
  reto3: [['kupsw', 'sparkmm'], 'El modo de continuidad del multímetro pita cuando dos puntos están unidos. Sirve para probar pulsadores.'],
  condensador: [['kuprc', 'osrc'], 'El flash de una cámara guarda la energía en un condensador y la suelta de golpe. Nunca abras uno.'],
  tiempo: [['osrc', 'kuprc'], 'Los electrolíticos suelen tener un margen del 20 %, así que tu reloj real no dará exacto.'],
  suave: [['kuprc', 'osrc'], 'Las fuentes de alimentación usan condensadores grandes para que el voltaje no tiemble.'],
  chip555: [['kup555', 'ada555'], 'Lo diseñó Hans Camenzind y salió a la venta en 1972. Todavía se fabrica.'],
  cerebro: [['falstadin', 'ti555'], 'Los límites de 1/3 y 2/3 no dependen de la batería: por eso el ritmo casi no cambia cuando se gasta.'],
  ritmo: [['ti555', 'ada555'], 'La hoja de datos pide entre 4,5 y 16 V para un NE555. Hay versiones CMOS que trabajan con menos.'],
  oscilador: [['falstad', 'kup555'], 'En el circuito real conviene un condensador de 100 nF entre las patas 8 y 1, bien cerca del chip. Calma el ruido.'],
  velocidad: [['falstad', 'ti555'], 'Un potenciómetro en lugar de R2 te deja cambiar el ritmo girando una perilla.'],
  reto6: [['ada555', 'blink'], 'Con Arduino, este mismo parpadeo se hace con un programa de pocas líneas.'],
  medir: [['sparkmm', 'phet'], 'Un multímetro tiene un agujero distinto para medir corriente. Devuelve la punta a su lugar al terminar.'],
  transistor: [['kupnpn', 'on3904'], 'El 2N3904 aguanta 200 mA. Para un motor se usa uno más grande y un diodo de protección.'],
  sensor: [['adaldr', 'sunldr'], 'Dos LDR del mismo lote pueden diferir un 50 %. Sirven para saber si hay luz, no para medirla con exactitud.'],
  nocturna: [['kupnpn', 'adaldr'], 'Si cambias la resistencia de 47 kΩ por un potenciómetro, decides con cuánta oscuridad se enciende.'],
  reto7: [['sparknpn', 'sunldr'], 'Si cambias el LED por un relevador, el mismo circuito puede mandar cosas más grandes, siempre con baterías.'],
  parlante: [['kupaud', 'phet'], 'Una persona joven oye entre 20 y 20 000 Hz. Con la edad se pierden los agudos.'],
  tono: [['kupaud', 'ti555'], 'La salida del 555 da hasta 200 mA, pero con 30 mA un parlante pequeño ya se oye bien.'],
  teremin: [['adaldr', 'ada555'], 'El teremín original se toca sin contacto y no usa luz: siente la cercanía de las manos.'],
  reto8: [['falstad', 'tinker'], 'Ya puedes combinar todo: un 555, un sensor y un transistor alcanzan para alarmas, timbres y juegos.']
};
