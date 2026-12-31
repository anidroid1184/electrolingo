// Contenido de la clase 1. En las preguntas, la primera opción es la correcta: la app las mezcla.
import { net, netHoles, diagnose } from './circuit.js';
const q = (h, o, why) => ({ t: 'q', h, o, why });
const other = p => net(p.a) === '+' ? net(p.b) : net(p.a), isCol = n => n !== '+' && n !== '-';
const R = (ohm = 470) => ({ type: 'R', ohm }), LED = (color = 'rojo') => ({ type: 'LED', color }), W = () => ({ type: 'W' });
const row = r => Array.from({ length: 14 }, (_, i) => r + (i + 1)), col = n => netHoles(n).map(h => h.id);
const okR = p => p.type === 'R' && [net(p.a), net(p.b)].includes('+') && isCol(other(p));
const okL = (p, ps) => { const r = ps.find(okR); return p.type === 'LED' && r && net(p.a) === other(r) && net(p.b) !== net(p.a) && isCol(net(p.b)); };
const lit = ps => !!diagnose(ps).ok;
const nextCol = n => n[0] + (+n.slice(1) <= 12 ? +n.slice(1) + 2 : +n.slice(1) - 2);

export const LESSONS = [
{ id: 'electricidad', name: '¿Qué es la electricidad?', sub: 'Voltaje, corriente y resistencia, con un circuito que puedes tocar.', kind: 'bolt', steps: [
  { t: 'flow', h: 'Algo se está moviendo', p: 'Dentro de un cable hay cargas diminutas: las bolitas amarillas. Cuando avanzan todas juntas, eso es la electricidad.', s: { v: 6, r: 300 }, note: 'Arrastra la escena para girarla.' },
  { t: 'flow', h: 'El voltaje empuja', p: 'La batería empuja las cargas. Ese empujón es el voltaje y se mide en voltios (V).', goal: 'Sube el voltaje hasta 12 V y mira las bolitas.', s: { v: 3, r: 300 }, ctl: ['v'], ok: s => s.v >= 12, yes: 'Más voltaje, más empujón: las cargas van más rápido.' },
  { t: 'flow', h: 'La resistencia frena', p: 'Una resistencia es como un tramo angosto del tubo: deja pasar menos cargas. Se mide en ohmios (Ω).', goal: 'Sube la resistencia hasta 1000 Ω.', s: { v: 9, r: 150 }, ctl: ['r'], ok: s => s.r >= 1000, yes: 'Más resistencia, menos cargas pasando cada segundo.' },
  { t: 'flow', h: 'La corriente es cuánto pasa', p: 'La cantidad de carga que pasa cada segundo es la corriente. Se mide en amperios (A). En electrónica se usan miliamperios: 1000 mA son 1 A.', goal: 'Mueve los dos controles hasta pasar de 40 mA.', s: { v: 6, r: 600 }, ctl: ['v', 'r'], hud: ['i'], ok: s => s.i > .04, yes: 'Lo lograste empujando más, frenando menos, o las dos cosas.' },
  { t: 'flow', h: 'El camino debe estar cerrado', p: 'Las cargas necesitan un camino completo: salen del + y vuelven al −. Un interruptor corta o cierra ese camino.', goal: 'Abre el interruptor y vuelve a cerrarlo.', s: { v: 9, r: 300 }, ctl: ['sw'], hud: ['i'], ok: s => s.cycles >= 1, yes: 'Con el camino abierto no pasa nada, ni un poquito.' },
  q('¿Qué hace el voltaje?', ['Empuja las cargas', 'Frena las cargas', 'Guarda las cargas en el cable'], 'El voltaje es el empujón que da la batería.'),
  q('Se suelta un cable del circuito. ¿Qué pasa con la corriente?', ['Se detiene en todo el circuito', 'Se detiene solo en ese cable', 'Sigue igual, pero más lenta'], 'Sin un camino cerrado, las cargas no circulan por ninguna parte.'),
  q('Un LED usa 0,02 A. ¿Cuántos miliamperios son?', ['20 mA', '2 mA', '200 mA'], '1 A son 1000 mA, así que 0,02 × 1000 = 20 mA.')
] },
{ id: 'ohm', name: 'La ley de Ohm', sub: 'La fórmula que une voltaje, corriente y resistencia.', kind: 'omega', steps: [
  { t: 'flow', h: 'Tres datos, una fórmula', p: 'La corriente es el voltaje dividido entre la resistencia. Se escribe I = V ÷ R. Mueve los controles y mira cómo cambia la cuenta.', s: { v: 9, r: 300 }, ctl: ['v', 'r'], form: 1 },
  { t: 'flow', h: 'Usa el voltaje', p: 'La resistencia está fija en 300 Ω.', goal: 'Consigue 20 mA cambiando solo el voltaje.', s: { v: 2, r: 300 }, ctl: ['v'], form: 1, ok: s => Math.abs(s.i - .02) < .0005, yes: '6 V ÷ 300 Ω = 0,02 A, o sea 20 mA.' },
  { t: 'flow', h: 'Usa la resistencia', p: 'Ahora el voltaje está fijo en 9 V, como el de una batería cuadrada.', goal: 'Baja la corriente a 10 mA cambiando solo la resistencia.', s: { v: 9, r: 300 }, ctl: ['r'], form: 1, ok: s => Math.abs(s.i - .01) < .0003, yes: '9 V ÷ 900 Ω = 0,01 A, o sea 10 mA.' },
  { t: 'tri', h: 'El triángulo de Ohm', p: 'Toca lo que quieres encontrar. Lo que queda te dice la cuenta.', goal: 'Toca las tres letras.' },
  q('Duplicas la resistencia y dejas el mismo voltaje. ¿Qué le pasa a la corriente?', ['Baja a la mitad', 'Se duplica', 'No cambia'], 'I = V ÷ R: si divides entre el doble, obtienes la mitad.'),
  q('Tienes 5 V y una resistencia de 1000 Ω. ¿Cuánta corriente pasa?', ['5 mA', '50 mA', '200 mA'], '5 ÷ 1000 = 0,005 A, que son 5 mA.'),
  q('Con 5 V quieres 20 mA (0,02 A). ¿Qué resistencia necesitas?', ['250 Ω', '100 Ω', '1000 Ω'], 'R = V ÷ I, entonces 5 ÷ 0,02 = 250 Ω.')
] },
{ id: 'componentes', name: 'Las cuatro piezas', sub: 'Batería, resistencia, LED y cable, vistos de cerca.', kind: 'resistor', steps: [
  { t: 'comp', h: 'Con esto se arma un circuito', p: 'Una batería que empuja, una resistencia que frena, un LED que ilumina y un cable que une. Gíralos con el dedo.', s: { kind: 'all', names: [{ p: [-3.4, 3, -3], n: 'batería' }, { p: [-3.4, 1.9, 3], n: 'resistencia' }, { p: [5.2, 4.8, 2.6], n: 'LED' }, { p: [3.4, 4.2, -3], n: 'cable' }] } },
  { t: 'comp', h: 'La batería tiene dos lados', p: 'El terminal redondo y pequeño es el positivo (+). El más ancho, con forma de corona, es el negativo (−). Entre los dos hay 9 V.', goal: 'Toca el terminal positivo.', s: { kind: 'battery', spots: [{ p: [-5.6, -.5, 1.5], n: 'A', ok: 1 }, { p: [-5.6, -.5, -1.7], n: 'B' }] }, yes: 'Ese es el +: de ahí sale la corriente.', no: 'Ese es el ancho, el negativo. Busca el redondo y pequeño.' },
  { t: 'comp', h: 'La resistencia frena', p: 'Su trabajo es limitar la corriente. No tiene lado correcto: funciona igual al derecho y al revés.', s: { kind: 'resistor', ohm: 470 } },
  { t: 'bands', h: 'Los colores dicen el valor', p: 'Las dos primeras franjas son números. La tercera dice cuántos ceros se agregan. La dorada indica un margen de error del 5 %.', goal: 'Arma una resistencia de 470 Ω: 4, 7 y un cero.', want: 470 },
  { t: 'comp', h: 'El LED tiene dirección', p: 'La corriente entra por la pata larga, el ánodo (+), y sale por la corta, el cátodo (−). Al revés no enciende.', goal: 'Toca la pata larga.', s: { kind: 'led', spots: [{ p: [-.62, 1.2, 0], n: 'A', ok: 1 }, { p: [.42, 3.3, 0], n: 'B' }] }, yes: 'Esa es la larga: siempre mira hacia el +.', no: 'Esa termina antes, es la corta. Busca la que llega más abajo.', litOk: 1 },
  { t: 'comp', h: 'El cable une dos puntos', p: 'El cable casi no tiene resistencia: es un puente. El color no cambia nada, solo ayuda a ordenarse.', s: { kind: 'wire' } },
  { t: 'match', h: 'Une cada pieza con su símbolo', p: 'Así se dibujan en los planos.' },
  q('¿Por qué un LED necesita una resistencia?', ['Para que no le pase demasiada corriente', 'Para que brille de otro color', 'Para que la batería empuje más'], 'Un LED casi no frena la corriente. Sin resistencia se quema en un instante.'),
  q('Conectas el LED al revés en este circuito. ¿Qué pasa?', ['No enciende', 'Enciende más fuerte', 'Enciende en verde'], 'El LED deja pasar la corriente en un solo sentido. Lo volteas y listo.')
] },
{ id: 'protoboard', name: 'La protoboard', sub: 'Una tabla con agujeros que conecta piezas sin soldar.', kind: 'board', steps: [
  { t: 'probe', h: 'Mira lo que hay adentro', p: 'Debajo de los agujeros hay láminas de metal. Todos los agujeros sobre una misma lámina están conectados.', goal: 'Toca tres agujeros distintos.', xray: 1, need: 3, yes: 'Cada toque mostró qué agujeros van unidos.' },
  { t: 'probe', h: 'Los rieles', p: 'Las dos líneas largas de arriba se llaman rieles. El rojo es para el + y el azul para el −. Cada uno está unido de punta a punta.', goal: 'Toca cualquier agujero del riel rojo.', xray: 1, ok: id => net(id) === '+', yes: 'Un solo toque de batería y todo el riel tiene 9 V.', no: 'Ese no es el riel rojo. Es la fila marcada con +.' },
  { t: 'probe', h: 'Las columnas', p: 'En el centro la unión es vertical: cinco agujeros por columna, de la a a la e. Al otro lado del canal, de la f a la j, es otra columna.', goal: 'Toca un agujero conectado con c5.', from: 'c5', ok: id => net(id) === 'T5', yes: 'a5, b5, c5, d5 y e5 son el mismo punto eléctrico.', no: id => net(id) === 'B5' ? 'Casi: es la columna 5, pero al otro lado del canal. El canal separa.' : 'Ese está en otra columna. Busca el número 5, entre la a y la e.' },
  q('¿Los agujeros b3 y b4 están conectados?', ['No, son columnas distintas', 'Sí, porque están en la fila b', 'Sí, porque están al lado'], 'En el centro la unión va por columnas (el número), no por filas (la letra).'),
  q('¿Qué hace el canal del medio?', ['Separa la mitad de arriba de la de abajo', 'Conecta e5 con f5', 'Sirve para meter los cables'], 'Por eso un chip se coloca sobre el canal: sus dos lados no se tocan.'),
  q('Pones las dos patas de un LED en la misma columna. ¿Enciende?', ['No, las patas quedan unidas entre sí', 'Sí, es la forma correcta', 'Sí, pero más débil'], 'La corriente toma el metal de la columna y no pasa por el LED.')
] },
{ id: 'led', name: 'Enciende tu primer LED', sub: 'Pon la resistencia, el LED y el cable en la protoboard 3D.', kind: 'led', steps: [
  { t: 'build', h: '1. Pon la resistencia', p: 'La batería ya alimenta los dos rieles.', goal: 'Toca un agujero del riel rojo + y luego uno de la columna 5.', new: 1, tools: [R()], tg: (ps, a) => !a ? row('+') : net(a) === '+' ? col('T5') : row('+'), ok: ps => ps.some(okR), yes: 'La corriente sale del + y entra a tu columna, ya frenada.', no: 'Una pata va en el riel rojo + y la otra en una columna. Usa Deshacer e inténtalo otra vez.' },
  { t: 'build', h: '2. Pon el LED', p: 'Primero la pata larga (+) y después la corta (−).', goal: 'Pata larga en la misma columna de la resistencia. Pata corta dos columnas al lado.', tools: [LED()], tg: (ps, a) => { const r = ps.find(okR), n = r && other(r); return !r ? [] : !a ? col(n) : col(nextCol(n)); }, ok: ps => lit(ps) || ps.some(p => okL(p, ps)), yes: 'Todavía no enciende: a la corriente le falta el camino de regreso.', no: 'La pata larga va en la columna de la resistencia y la corta en otra columna. Usa Deshacer e inténtalo otra vez.' },
  { t: 'build', h: '3. Cierra el circuito', p: 'Falta volver al − de la batería.', goal: 'Une con el cable la columna de la pata corta y el riel azul −.', tools: [W()], tg: (ps, a) => { const l = ps.find(p => p.type === 'LED'); return !l ? [] : a ? (net(a) === '-' ? col(net(l.b)) : row('-')) : col(net(l.b)); }, ok: lit, yes: '¡Encendiste tu primer LED! Mira las bolitas: salen del + y vuelven al −.', big: 1 },
  { t: 'build', h: 'La ley de Ohm, en vivo', p: 'El LED se queda con unos 2 V. De los 9 V, quedan 7 V para la resistencia: 7 V ÷ 470 Ω = 0,015 A, unos 15 mA. Es justo lo que mide el circuito.', look: 1 },
  q('¿Cuál es el camino de la corriente en tu circuito?', ['Riel +, resistencia, LED, cable, riel −', 'Riel −, LED, riel +', 'LED, batería, y se queda en la resistencia'], 'Sale del +, pasa por cada pieza y vuelve al −.'),
  q('Cambias la resistencia de 470 Ω por una de 1000 Ω. ¿Qué ves?', ['El LED brilla menos', 'El LED brilla más', 'El LED se quema'], '7 V ÷ 1000 Ω = 7 mA. Menos corriente, menos luz.')
] },
{ id: 'reto', name: 'Reto: tú solo', sub: 'Elige la resistencia correcta y repara circuitos dañados.', kind: 'star', steps: [
  { t: 'build', h: 'Ahora sin ayuda', p: 'Hay tres resistencias y solo una sirve bien. Si algo se quema, tócalo, quítalo y prueba otra vez.', goal: 'Enciende el LED con una corriente de entre 5 y 20 mA.', new: 1, tools: [R(100), R(470), R(10000), LED(), W()], ok: lit, yes: '7 V ÷ 470 Ω = 15 mA. Con 100 Ω pasarían 70 mA y con 10 kΩ ni 1 mA.', free: 1, big: 1 },
  { t: 'build', h: 'Repara: no enciende', p: 'Todo parece conectado, pero el LED está apagado.', goal: 'Encuentra el error. Toca la pieza culpable y corrígela.', preset: [{ ...R(), a: '+4', b: 'a4' }, { ...LED('verde'), a: 'c6', b: 'c4' }, { ...W(), a: 'a6', b: '-6' }], tools: [], ok: lit, yes: 'El LED estaba al revés. Es el error más común de todos.', free: 1, hint: 'Mira los signos junto a las patas del LED. ¿Cuál está del lado del riel rojo?' },
  { t: 'build', h: 'Repara: otro apagado', p: 'El LED está bien puesto. El problema es otro.', goal: 'Encuentra dónde se corta el camino.', preset: [{ ...R(), a: '+3', b: 'a5' }, { ...LED('amarillo'), a: 'd5', b: 'd8' }, { ...W(), a: 'b9', b: '-10' }], tools: [W()], ok: lit, yes: 'El cable estaba una columna al lado. En la protoboard, un agujero cambia todo.', free: 1, hint: 'La pata corta está en la columna 8. ¿En qué columna está el cable?' },
  q('Un LED de 2 V se conecta a una fuente de 5 V. ¿Qué resistencia deja pasar 10 mA?', ['300 Ω', '500 Ω', '30 Ω'], 'Quedan 5 − 2 = 3 V para la resistencia, y 3 ÷ 0,01 = 300 Ω.'),
  q('Con las piezas reales, ¿qué revisas antes de conectar la batería?', ['Que ningún cable una directo el + con el −', 'Que el cable sea rojo', 'Que la resistencia no esté al revés'], 'Unir + y − directamente es un cortocircuito: la batería se calienta y puede dañarse.')
] },
{ id: 'libre', name: 'Taller libre', sub: 'Una protoboard vacía y todas las piezas. Inventa lo que quieras.', kind: 'free', free: 1, steps: [
  { t: 'build', h: 'Taller libre', p: 'Pon lo que quieras. Toca una pieza puesta para quitarla o voltearla.', new: 1, sandbox: 1, free: 1, tools: [R(100), R(330), R(470), R(1000), R(10000), LED('rojo'), LED('verde'), LED('amarillo'), W()] }
] }
];
