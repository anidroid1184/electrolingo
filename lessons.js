// Contenido de las clases. En las preguntas, la primera opción es la correcta: la app las mezcla.
import { net, netHoles, diagnose, solve, pinsOf, hole, fits, dist, SOLID, canSit, polar } from './circuit.js';
const q = (h, o, why) => ({ t: 'q', h, o, why });
const other = p => net(p.a) === '+' ? net(p.b) : net(p.a), isCol = n => n !== '+' && n !== '-';
const R = (ohm = 470) => ({ type: 'R', ohm }), LED = (color = 'rojo') => ({ type: 'LED', color }), W = () => ({ type: 'W' });
const row = r => Array.from({ length: 14 }, (_, i) => r + (i + 1)), col = n => netHoles(n).map(h => h.id);
const okR = p => p.type === 'R' && [net(p.a), net(p.b)].includes('+') && isCol(other(p));
const okL = (p, ps) => { const r = ps.find(okR); return p.type === 'LED' && r && net(p.a) === other(r) && net(p.b) !== net(p.a) && isCol(net(p.b)); };
const lit = ps => !!diagnose(ps).ok;
const nextCol = n => n[0] + (+n.slice(1) <= 12 ? +n.slice(1) + 2 : +n.slice(1) - 2);


// ---------- armado guiado: une dos puntos con una pieza ----------
const C = uF => ({ type: 'C', farad: uF * 1e-6 }), BTN = { type: 'BTN' }, POT = { type: 'POT', k: .5 }, IC = { type: 'IC' }, NPN = { type: 'NPN' }, LDR = { type: 'LDR', k: .85 }, SPK = { type: 'SPK' };
const at = (t, a, b) => ({ ...t, a, ...(b ? { b } : {}) }), pin = n => ps => net(pinsOf(ps.find(p => p.type === 'IC'))[n - 1]);
const val = (x, ps) => typeof x === 'function' ? x(ps) : x, rows = n => n === '+' || n === '-' ? row(n) : col(n);
const kin = (p, t) => p.type === t.type && (!t.ohm || p.ohm === t.ohm);
const link = (h, p, goal, tool, A, B, yes, x = {}) => ({ t: 'build', h, p, goal, tools: [tool], yes, no: 'Esa conexión no es. Mira los agujeros marcados, usa Deshacer e inténtalo otra vez.',
  tg: (ps, a) => { const m = val(A, ps), n = val(B, ps); return !a ? rows(m) : net(a) === n ? rows(m) : rows(n); },
  ok: ps => { const m = val(A, ps), n = val(B, ps), strict = polar(tool); return ps.some(q => kin(q, tool) && ((net(q.a) === m && net(q.b) === n) || (!strict && net(q.a) === n && net(q.b) === m))); }, ...x });
const sit = (h, p, goal, tool, ids, yes, x = {}) => ({ t: 'build', h, p, goal, tools: [tool], tg: () => ids, ok: ps => ps.some(q => q.type === tool.type && ids.includes(q.a)), yes, no: 'Va en otro lugar. Mira los agujeros marcados, usa Deshacer e inténtalo otra vez.', ...x });
// Pone la pieza de un paso guiado en un lugar válido: sirve para saltar pasos y para retomar una lección
export function autoPlace(s, ps, busy = []) {
  const t = s.tools?.[0]; if (!t || !s.tg || s.ok?.(ps)) return; const used = ['+1', '-1', ...busy, ...ps.flatMap(pinsOf)], free = h => !used.includes(h);
  if (SOLID[t.type]) { const a = s.tg(ps).find(h => canSit(t.type, h, used)); if (a) ps.push({ ...t, a }); return; }
  let best = null, bd = 99; const mid = h => 'abj'.includes(hole(h).r) ? .4 : 0;
  for (const a of s.tg(ps, null).filter(free)) for (const b of s.tg(ps, a).filter(free)) { const d = dist(a, b) + mid(a) + mid(b) + (t.type === 'R' && dist(a, b) < 3 ? 1 : 0); if (a !== b && fits(t.type, a, b) && d < bd) { bd = d; best = [a, b]; } }
  if (best) ps.push({ ...t, a: best[0], b: best[1] });
}
const amps = (ps, on) => { const c = ps.map(p => ({ ...p, ...(p.type === 'BTN' ? { on } : {}) })), r = solve(c); return c.filter(p => p.type === 'LED').map(p => p.burnt ? 0 : r.I.get(p)); };
const live = (ps, S, t) => ps.filter(p => p.type === t).map(p => S.I.get(p) || 0), btn = ps => ps.find(p => p.type === 'BTN'), good = i => i >= .003 && i <= .0205;
const period = (ps, S) => Math.max(0, ...ps.filter(p => p.type === 'LED').map(S.period));
// Pregunta con número escrito: ans es el valor en la unidad u; se acepta un 3 % de diferencia
const num = (h, ans, u, why, p) => ({ t: 'num', h, ans, u, why, p });
// Corriente del LED con la luz del cuarto en k
const inLight = (ps, k) => { const c = ps.map(p => ({ ...p, ...(p.type === 'LDR' ? { k } : {}) })), r = solve(c); return Math.max(0, ...c.filter(p => p.type === 'LED').map(p => p.burnt ? 1 : r.I.get(p))); };
export const nightOk = ps => ps.some(p => p.type === 'LDR') && inLight(ps, .9) < .0005 && good(inLight(ps, .1));
export const night = () => [at(NPN, 'd6'), at(W(), 'a6', '-6'), at(R(47000), '+7', 'a7'), at(LDR, 'b7', '-8'), at(R(), '+11', 'a11'), at(LED('amarillo'), 'c11', 'c8')];
// El 555 a velocidad de sonido, con parlante
export const tone = (r2 = 10000) => [...osc(r2).slice(0, 7), at(C(.1), 'i6', 'i5'), at(R(220), 'h7', 'h10'), at(SPK, 'g10', 'g13'), at(W(), 'j13', '-13')];
// El oscilador completo, para los retos
export const osc = (r2 = 47000) => [at(IC, 'f5'), at(W(), 'a5', '+5'), at(W(), 'j5', '-3'), at(W(), 'g8', '+9'), at(R(1000), '+6', 'a6'), at(R(r2), 'b6', 'b7'), at(W(), 'c7', 'g6'), at(C(10), 'i6', 'i5'), at(R(), 'h7', 'h10'), at(LED(), 'g10', 'g12'), at(W(), 'j12', '-12')];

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
  num('Una batería de 9 V alimenta una resistencia de 450 Ω. ¿Cuánta corriente pasa?', 20, 'mA', '9 ÷ 450 = 0,02 A, que son 20 mA.', 'Escribe el resultado. Puedes usar la fórmula I = V ÷ R.'),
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
  { t: 'build', h: 'Ahora sin ayuda', p: 'Hay tres resistencias y solo una sirve bien. Si algo se quema, tócalo, quítalo y prueba otra vez.', goal: 'Enciende el LED con una corriente de entre 5 y 20 mA.', new: 1, tools: [R(100), R(470), R(10000), LED(), W()], ok: lit, max: 1, yes: '7 V ÷ 470 Ω = 15 mA. Con 100 Ω pasarían 70 mA y con 10 kΩ ni 1 mA.', free: 1, big: 1 },
  { t: 'build', h: 'Repara: no enciende', p: 'Todo parece conectado, pero el LED está apagado.', goal: 'Encuentra el error. Toca la pieza culpable y corrígela.', preset: [{ ...R(), a: '+4', b: 'a4' }, { ...LED('verde'), a: 'c6', b: 'c4' }, { ...W(), a: 'a6', b: '-6' }], tools: [], ok: lit, yes: 'El LED estaba al revés. Es el error más común de todos.', free: 1, hint: 'Mira los signos junto a las patas del LED. ¿Cuál está del lado del riel rojo?' },
  { t: 'build', h: 'Repara: otro apagado', p: 'El LED está bien puesto. El problema es otro.', goal: 'Encuentra dónde se corta el camino.', preset: [{ ...R(), a: '+3', b: 'a5' }, { ...LED('amarillo'), a: 'd5', b: 'd8' }, { ...W(), a: 'b9', b: '-10' }], tools: [W()], ok: lit, yes: 'El cable estaba una columna al lado. En la protoboard, un agujero cambia todo.', free: 1, hint: 'La pata corta está en la columna 8. ¿En qué columna está el cable?' },
  q('Un LED de 2 V se conecta a una fuente de 5 V. ¿Qué resistencia deja pasar 10 mA?', ['300 Ω', '500 Ω', '30 Ω'], 'Quedan 5 − 2 = 3 V para la resistencia, y 3 ÷ 0,01 = 300 Ω.'),
  q('Con las piezas reales, ¿qué revisas antes de conectar la batería?', ['Que ningún cable una directo el + con el −', 'Que el cable sea rojo', 'Que la resistencia no esté al revés'], 'Unir + y − directamente es un cortocircuito: la batería se calienta y puede dañarse.')
] },
// ---------- clase 2 ----------
{ c: 2, id: 'serie', name: 'LEDs en serie', sub: 'Dos LEDs en fila, con la misma corriente.', kind: 'series', steps: [
  link('1. La resistencia', 'En serie, las piezas van en fila: la corriente pasa por una, luego por la otra.', 'Une el riel rojo + con la columna 2.', R(), '+', 'T2', 'Primera pieza de la fila.', { new: 1 }),
  link('2. El primer LED', 'La pata larga recibe la corriente que viene de la resistencia.', 'Pata larga en la columna 2, pata corta en la 5.', LED('rojo'), 'T2', 'T5', 'Ahora la corriente espera en la columna 5.'),
  link('3. El segundo LED', 'Empieza justo donde terminó el primero.', 'Pata larga en la columna 5, pata corta en la 8.', LED('verde'), 'T5', 'T8', 'Los dos LEDs quedaron en fila.'),
  link('4. El regreso', 'Falta llegar al −.', 'Une la columna 8 con el riel azul −.', W(), 'T8', '-', 'Una sola corriente atraviesa los dos LEDs.', { big: 1 }),
  { t: 'build', h: 'El voltaje se reparte', p: 'Cada LED se queda con unos 2 V. De los 9 V quedan 5 V para la resistencia: 5 V ÷ 470 Ω = 11 mA. Los dos LEDs miden lo mismo.', look: 1 },
  { t: 'build', h: 'Quita un LED', p: '¿Qué crees que le pasa al otro?', goal: 'Toca un LED y quítalo.', del: ['LED'], free: 1, tools: [], ok: ps => ps.filter(p => p.type === 'LED').length === 1, yes: 'Se apagó el otro. En serie, si se corta un punto, se corta todo.' },
  q('Tres LEDs de 2 V en serie con 9 V. ¿Cuánto voltaje queda para la resistencia?', ['3 V', '7 V', '9 V'], '9 − 2 − 2 − 2 = 3 V.'),
  num('Dos LEDs de 2 V en serie con 9 V y una resistencia de 500 Ω. ¿Cuántos miliamperios pasan?', 10, 'mA', 'Quedan 9 − 4 = 5 V, y 5 ÷ 500 = 0,01 A: son 10 mA.', 'Primero resta los voltios de los LEDs.'),
  q('En serie, ¿cómo es la corriente en cada LED?', ['La misma en todos', 'Mayor en el primero', 'Mayor en el último'], 'Es un solo camino: lo que pasa por uno pasa por todos.')
] },
{ c: 2, id: 'paralelo', name: 'LEDs en paralelo', sub: 'Dos caminos independientes desde la misma batería.', kind: 'parallel', steps: [
  { t: 'build', h: 'Un camino ya está listo', p: 'Este LED tiene su resistencia y su regreso. Vamos a darle un vecino con un camino propio.', look: 1, preset: [at(R(), '+3', 'a3'), at(LED('rojo'), 'c3', 'c5'), at(W(), 'a5', '-5')] },
  link('1. Otra resistencia', 'Cada LED necesita la suya, para que cada uno tenga su freno.', 'Une el riel rojo + con la columna 9.', R(), '+', 'T9', 'Del riel + ahora salen dos caminos.'),
  link('2. Otro LED', 'Igual que el primero.', 'Pata larga en la columna 9, pata corta en la 11.', LED('amarillo'), 'T9', 'T11', 'Falta su regreso al −.'),
  link('3. Otro regreso', 'Los dos caminos vuelven al mismo riel.', 'Une la columna 11 con el riel azul −.', W(), 'T11', '-', 'Cada LED tiene su propia corriente. La batería entrega la suma: unos 30 mA.', { big: 1 }),
  { t: 'build', h: 'Quita un LED', p: 'En serie se apagaban los dos. ¿Y ahora?', goal: 'Toca un LED y quítalo.', del: ['LED'], free: 1, tools: [], ok: ps => ps.filter(p => p.type === 'LED').length === 1, yes: 'El otro sigue encendido: su camino no se cortó. Así están conectadas las luces de una casa.' },
  q('Se quema un bombillo de tu casa y los demás siguen encendidos. ¿Cómo están conectados?', ['En paralelo', 'En serie', 'Sin conexión entre ellos'], 'Cada bombillo tiene su propio camino.'),
  q('Tres LEDs en paralelo usan 15 mA cada uno. ¿Cuánto entrega la batería?', ['45 mA', '15 mA', '5 mA'], 'En paralelo las corrientes se suman: 15 + 15 + 15.')
] },
{ c: 2, id: 'reto2', name: 'Reto: tres luces', sub: 'Enciende tres LEDs a la vez, como tú quieras.', kind: 'star', steps: [
  { t: 'build', h: 'Tres luces a la vez', p: 'En serie, en paralelo o mezclado: tú decides.', goal: 'Enciende tres LEDs, cada uno con entre 3 y 20 mA.', new: 1, free: 1, max: 3, tools: [R(), LED('rojo'), LED('amarillo'), LED('verde'), W()], ok: ps => { const a = amps(ps); return a.length > 2 && a.every(good); }, yes: 'Las tres encendidas. En serie gastas menos corriente; en paralelo cada una brilla por su cuenta.', big: 1 },
  { t: 'build', h: 'Repara: ninguno enciende', p: 'Son dos LEDs en serie y los dos están apagados.', goal: 'Haz que enciendan los dos.', preset: [at(R(), '+2', 'a2'), at(LED('rojo'), 'c2', 'c5'), at(LED('verde'), 'd8', 'd5'), at(W(), 'a8', '-8')], free: 1, tools: [], ok: ps => { const a = amps(ps); return a.length > 1 && a.every(good); }, yes: 'En serie basta con un LED al revés para apagarlos todos.', hint: 'En la columna 5 deben encontrarse la pata corta de uno y la larga del otro.' },
  q('¿Qué pasa si pones cinco LEDs de 2 V en serie con 9 V?', ['No encienden: harían falta 10 V', 'Brillan más', 'Se queman todos'], 'Cada LED pide unos 2 V. Cinco piden 10 V y la batería solo tiene 9.')
] },
// ---------- clase 3 ----------
{ c: 3, id: 'pulsador', name: 'El pulsador', sub: 'Un interruptor que funciona mientras lo oprimes.', kind: 'button', steps: [
  { t: 'comp', h: 'Un puente que tú controlas', p: 'Tiene cuatro patas, unidas de a dos por dentro. Al oprimirlo, junta los dos pares y deja pasar la corriente.', s: { kind: 'button' } },
  link('1. La resistencia', 'Armemos una luz con botón.', 'Une el riel rojo + con la columna 4.', R(), '+', 'T4', 'Ya hay corriente esperando en la columna 4.', { new: 1 }),
  sit('2. El pulsador', 'Va montado sobre el canal. Un solo toque lo pone.', 'Ponlo con sus patas en las columnas 4 y 6.', BTN, ['f4'], 'Sin oprimirlo, las columnas 4 y 6 están separadas.'),
  link('3. El LED', 'Sale del otro lado del pulsador.', 'Pata larga en la columna 6, pata corta en la 9.', LED('verde'), 'T6', 'T9', 'Falta el regreso.'),
  link('4. El regreso', 'Como siempre, hay que volver al −.', 'Une la columna 9 con el riel azul −.', W(), 'T9', '-', 'Está apagado porque nadie oprime el pulsador.'),
  { t: 'build', h: 'Oprímelo', p: 'Mantén el dedo sobre el botón rojo de la protoboard, o usa el de abajo.', goal: 'Enciende el LED con el pulsador.', live: 1, tools: [], ok: (ps, S) => btn(ps)?.on && live(ps, S, 'LED').some(i => i > .003), yes: 'Tu dedo cierra el circuito. Al soltar, se abre.', big: 1 },
  q('¿Por qué el pulsador se monta sobre el canal?', ['Para que sus pares de patas queden en columnas separadas', 'Para que se vea mejor', 'Porque ahí hay más corriente'], 'Con las patas en columnas distintas, solo se unen cuando lo oprimes.')
] },
{ c: 3, id: 'pote', name: 'El potenciómetro', sub: 'Una resistencia que cambias con una perilla.', kind: 'pot', steps: [
  { t: 'comp', h: 'Resistencia con perilla', p: 'Entre las patas de los extremos hay 10 kΩ fijos. La del medio se desliza: al girar, cambia cuánta resistencia queda de cada lado.', s: { kind: 'pot' } },
  link('1. El freno fijo', 'Esta resistencia protege al LED cuando la perilla llega a cero.', 'Une el riel rojo + con la columna 3.', R(), '+', 'T3', 'Pase lo que pase con la perilla, nunca habrá más de 15 mA.', { new: 1 }),
  sit('2. El potenciómetro', 'Sus tres patas ocupan tres columnas seguidas. Un toque lo pone.', 'Ponlo en las columnas 3, 4 y 5.', POT, ['d3', 'c3', 'b3', 'a3', 'e3'], 'La pata del medio quedó en la columna 4.'),
  link('3. El LED', 'Lo conectamos a la pata del medio.', 'Pata larga en la columna 4, pata corta en la 7.', LED('amarillo'), 'T4', 'T7', 'La corriente saldrá por la pata del medio.'),
  link('4. El regreso', 'Cerremos el circuito.', 'Une la columna 7 con el riel azul −.', W(), 'T7', '-', 'Enciende, pero todavía muy débil.'),
  { t: 'build', h: 'Gira la perilla', p: 'Mira la corriente mientras giras.', goal: 'Lleva el LED a su brillo máximo.', live: 1, tools: [], ok: (ps, S) => live(ps, S, 'LED').some(i => i > .013), yes: 'Menos resistencia, más corriente, más luz. Es la ley de Ohm en tu mano.' },
  q('Giras la perilla y el LED brilla menos. ¿Qué cambió?', ['Aumentó la resistencia', 'Bajó el voltaje de la batería', 'El LED se gastó'], 'Más resistencia deja pasar menos corriente.')
] },
{ c: 3, id: 'reto3', name: 'Reto: linterna', sub: 'Arma una luz que solo encienda al oprimir.', kind: 'star', steps: [
  { t: 'build', h: 'Tu linterna', p: 'Usa lo que ya sabes. El orden de las piezas lo eliges tú.', goal: 'Apagada al soltar, encendida con entre 3 y 20 mA al oprimir.', new: 1, free: 1, max: 1, tools: [R(), BTN, LED('amarillo'), W()], ok: ps => { if (!btn(ps)) return false; const a = amps(ps, false), b = amps(ps, true); return a.length > 0 && a.every(i => i < .0005) && b.every(good); }, yes: 'Funciona. Oprime el pulsador y compruébalo.' },
  { t: 'build', h: 'Repara: siempre encendida', p: 'Esta linterna no se apaga nunca.', goal: 'Encuentra qué se salta el pulsador y quítalo.', preset: [at(R(), '+4', 'a4'), at(BTN, 'f4'), at(LED('verde'), 'c6', 'c9'), at(W(), 'a9', '-9'), at(W(), 'j4', 'j6')], free: 1, del: ['W'], tools: [], ok: ps => btn(ps) && amps(ps, false).every(i => i < .0005) && amps(ps, true).every(good), yes: 'Ese cable era un atajo: unía los dos lados del pulsador.', hint: 'Mira la fila j: hay un cable entre las columnas 4 y 6.' },
  q('¿En qué punto del circuito puede ir el pulsador para apagar el LED?', ['En cualquiera, mientras esté en serie', 'Solo antes del LED', 'Solo después del LED'], 'En serie, cortar en cualquier punto detiene toda la corriente.')
] },
// ---------- clase 4 ----------
{ c: 4, id: 'condensador', name: 'El condensador', sub: 'Un tanque pequeño que guarda carga.', kind: 'cap', steps: [
  { t: 'comp', h: 'Un tanque de carga', p: 'Se llena, guarda y se vacía. Cuánto le cabe es su capacidad, y se mide en faradios. Los de verdad usan microfaradios (µF): millonésimas de faradio.', s: { kind: 'cap' } },
  { t: 'comp', h: 'Este tiene lado', p: 'La franja clara marca la pata negativa, que además es la corta. Al revés se daña, y puede reventar.', goal: 'Toca la pata negativa.', s: { kind: 'cap', spots: [{ p: [-1.3, .4, 0], n: 'A' }, { p: [1.3, 1.9, 0], n: 'B', ok: 1 }] }, yes: 'La de la franja: siempre hacia el −.', no: 'Esa es la larga, la positiva. Busca la que está del lado de la franja.' },
  { t: 'build', h: 'Llénalo', p: 'Al oprimir, la corriente entra por una resistencia de 10 kΩ. La línea muestra el voltaje del condensador.', goal: 'Mantén oprimido hasta pasar de 6 V.', scope: 1, live: 1, tools: [], preset: [at(W(), '+2', 'a2'), at(BTN, 'f2'), at(R(10000), 'c4', 'c8'), at(C(100), 'a8', '-8')], ok: ps => ps.some(p => p.vc > 6), yes: 'Ahora suelta y mira la línea: el voltaje se queda ahí. El condensador lo guarda.' },
  q('El condensador se llena rápido al principio y lento al final. ¿Por qué?', ['Al llenarse, queda menos empujón para seguir', 'La batería se cansa', 'La resistencia se calienta'], 'Lo que empuja es la diferencia entre la batería y el condensador, y esa diferencia se va acabando.'),
  q('¿Qué hace un condensador cargado al quitar la batería?', ['Guarda su voltaje un tiempo', 'Se vacía al instante', 'Produce energía sin parar'], 'Por eso en equipos grandes hay que descargarlos antes de tocarlos.')
] },
{ c: 4, id: 'tiempo', name: 'El tiempo RC', sub: 'Una resistencia y un condensador hacen un reloj.', kind: 'clock', steps: [
  { t: 'rc', h: 'Cuánto tarda en llenarse', p: 'Multiplica R por C y obtienes segundos. En ese tiempo el condensador llega al 63 % del voltaje.', goal: 'Consigue un tiempo de 2 segundos.' },
  q('Quieres que tarde el doble. ¿Qué haces?', ['Duplicas R o duplicas C', 'Duplicas el voltaje', 'Pones un LED'], 'El tiempo es R × C: si uno crece, el tiempo crece igual.'),
  num('Una resistencia de 47 kΩ carga un condensador de 100 µF. ¿Cuántos segundos vale R × C?', 4.7, 's', '47 000 × 0,0001 = 4,7 segundos para llegar al 63 %.', 'Con kΩ y µF, multiplica y divide entre 1000.'),
  q('¿Cuánto es 100 kΩ × 10 µF?', ['1 segundo', '10 segundos', '0,1 segundos'], '100 000 × 0,000 01 = 1 segundo.')
] },
{ c: 4, id: 'suave', name: 'Un LED que se apaga suave', sub: 'El condensador sigue alimentando el LED al soltar.', kind: 'cap2', steps: [
  { t: 'build', h: 'Primero sin condensador', p: 'Es una luz con pulsador, como la que ya hiciste.', goal: 'Oprime y suelta. Mira cómo se apaga.', live: 1, tools: [], preset: [at(W(), '+2', 'a2'), at(BTN, 'f2'), at(R(1000), 'd4', 'd8'), at(LED('rojo'), 'b8', 'b11'), at(W(), 'a11', '-11')], ok: ps => btn(ps)?.used && !btn(ps).on, yes: 'Se apaga de golpe, en cuanto sueltas.' },
  link('Agrega el condensador', 'Va entre el lado de salida del pulsador y el −, junto al LED.', 'Pata larga en la columna 4, pata corta en el riel azul −.', C(1000), 'T4', '-', 'Mientras oprimes, el condensador se llena.'),
  { t: 'build', h: 'Ahora con condensador', p: 'Sigue el voltaje en la línea.', goal: 'Oprime, suelta y mira el LED.', live: 1, scope: 1, tools: [], enter: ps => { const b = btn(ps); if (b) b.used = false; }, ok: (ps, S) => btn(ps)?.used && !btn(ps).on && ps.some(p => p.vc > 2 && p.vc < 7), yes: 'El condensador se vacía a través del LED: por eso se apaga de a poco.' },
  q('¿De dónde sale la corriente cuando sueltas el pulsador?', ['Del condensador', 'De la batería', 'De la resistencia'], 'La batería quedó desconectada. El LED vive de la carga guardada.'),
  q('¿Cómo haces que se apague más lento?', ['Con un condensador más grande', 'Con uno más pequeño', 'Quitando la resistencia'], 'Más capacidad guarda más carga y dura más.')
] },
// ---------- clase 5 ----------
{ c: 5, id: 'chip555', name: 'Conoce el 555', sub: 'El chip que cuenta el tiempo desde 1972.', kind: 'chip', steps: [
  { t: 'comp', h: 'Un circuito dentro de otro', p: 'Un chip guarda muchas piezas diminutas en una cápsula. El 555 lleva por dentro unos 25 transistores y sirve para medir tiempo.', s: { kind: 'chip' } },
  { t: 'comp', h: 'Encuentra la pata 1', p: 'Pon la muesca a la izquierda. La pata 1 queda abajo a la izquierda, junto al punto. Las demás se cuentan en sentido contrario al reloj.', goal: 'Toca la pata 1.', s: { kind: 'chip', spots: [{ p: [-2.55, .4, 3.6], n: 'A', ok: 1 }, { p: [2.55, .4, 3.6], n: 'B' }, { p: [-2.55, .4, -5], n: 'C' }, { p: [2.55, .4, -5], n: 'D' }] }, yes: 'Muesca a la izquierda, abajo a la izquierda: pata 1.', no: 'Esa no es. Busca el punto blanco sobre el chip.' },
  { t: 'pins', h: 'Ocho patas, ocho trabajos', goal: 'Toca las patas 1, 2, 3, 6 y 8.', need: [1, 2, 3, 6, 8] },
  q('¿Por cuál pata sale la señal que enciende el LED?', ['La 3', 'La 1', 'La 8'], 'La 3 es la salida. La 8 y la 1 son la energía.'),
  q('¿Dónde van las patas 8 y 1?', ['La 8 al + y la 1 al −', 'La 8 al − y la 1 al +', 'Las dos al +'], 'Al revés, un 555 real se quema.')
] },
{ c: 5, id: 'cerebro', name: 'Cómo piensa el 555', sub: 'Dos límites y una memoria.', kind: 'omega', steps: [
  { t: 'brain', h: 'Dos límites: 3 V y 6 V', p: 'El 555 mira un voltaje. Si baja de un tercio de la batería, enciende la salida. Si pasa de dos tercios, la apaga. En el medio, recuerda.', goal: 'Enciéndelo, apágalo y vuelve a encenderlo.' },
  q('El voltaje sube de 2 V a 5 V y la salida estaba encendida. ¿Qué hace el 555?', ['La deja encendida', 'La apaga', 'La enciende a medias'], 'Entre 3 y 6 V no cambia nada: recuerda lo último.'),
  q('¿Qué pieza sube y baja sola de voltaje, para que el 555 cambie una y otra vez?', ['Un condensador que se llena y se vacía', 'Un cable', 'Un LED'], 'El 555 lo deja llenar hasta 6 V, lo vacía hasta 3 V y repite. Eso es un oscilador.')
] },
{ c: 5, id: 'ritmo', name: 'El ritmo del parpadeo', sub: 'Calcula cuánto dura cada ciclo.', kind: 'clock', steps: [
  { t: 'osc', h: 'La fórmula del reloj', p: 'R1 y R2 llenan el condensador; solo R2 lo vacía. Un ciclo completo dura 0,69 × (R1 + 2 × R2) × C.', goal: 'Consigue un ciclo de 1 segundo.' },
  q('Quieres que parpadee más lento. ¿Qué haces?', ['Subes R2 o subes C', 'Bajas R2', 'Cambias el color del LED'], 'Más resistencia o más capacidad: tarda más en llenarse y vaciarse.'),
  q('¿Qué hace la pata 7?', ['Vacía el condensador', 'Enciende el LED', 'Mide la batería'], 'Se llama descarga: cuando la salida se apaga, abre un camino hacia el −.')
] },
// ---------- clase 6 ----------
{ c: 6, id: 'oscilador', name: 'Arma tu oscilador', sub: 'El 555 enciende y apaga un LED, sin que nadie lo toque.', kind: 'chip', steps: [
  sit('1. El chip', 'Va montado sobre el canal, para que sus patas no se junten. Un toque lo pone.', 'Pon la pata 1 en la columna 5, abajo.', IC, ['f5'], 'Abajo: patas 1, 2, 3 y 4. Arriba, de derecha a izquierda: 5, 6, 7 y 8.', { new: 1 }),
  link('2. Energía: el +', 'La pata 8 está arriba, en la columna 5.', 'Une el riel rojo + con la columna 5 de arriba.', W(), '+', pin(8), 'La pata 8 ya tiene 9 V.'),
  link('3. Energía: el −', 'La pata 1 está abajo, en la misma columna.', 'Une la columna 5 de abajo con el riel azul −.', W(), pin(1), '-', 'El chip está vivo.'),
  link('4. Que no se reinicie', 'La pata 4 reinicia el chip si está en 0 V. La dejamos en el +.', 'Une la columna 8 de abajo con el riel rojo +.', W(), pin(4), '+', 'Listo: el 555 puede trabajar tranquilo.'),
  link('5. R1: para llenar', 'Por aquí entra la corriente que llena el condensador.', 'Une el riel rojo + con la pata 7, columna 6 de arriba.', R(1000), '+', pin(7), 'R1 es de 1 kΩ.'),
  link('6. R2: marca el ritmo', 'Va entre las patas 7 y 6. Como están juntas, la resistencia queda de pie.', 'Une las columnas 6 y 7 de arriba.', R(47000), pin(7), pin(6), 'R2 es de 47 kΩ: es la que más decide la velocidad.'),
  link('7. Une las patas 6 y 2', 'Las dos vigilan el mismo voltaje: una el límite de 6 V y la otra el de 3 V.', 'Une la columna 7 de arriba con la 6 de abajo.', W(), pin(6), pin(2), 'Ahora ven lo mismo.'),
  link('8. El condensador', 'Es el tanque que se llena y se vacía. Cuida el lado.', 'Pata larga en la columna 6 de abajo, pata corta en la 5 de abajo.', C(10), pin(2), pin(1), 'El reloj ya está andando. Falta verlo.'),
  { t: 'build', h: 'El reloj ya late', p: 'Esta línea es el voltaje del condensador. Sube hasta 6 V, baja hasta 3 V y repite, sin que nadie lo toque.', look: 1, scope: 1 },
  link('9. Resistencia del LED', 'La salida es la pata 3, abajo en la columna 7.', 'Une la columna 7 de abajo con la 10 de abajo.', R(), pin(3), 'B10', 'La salida sube a unos 7,5 V: también necesita freno.'),
  link('10. El LED', 'Último LED de la clase.', 'Pata larga en la columna 10 de abajo, pata corta en la 12 de abajo.', LED(), 'B10', 'B12', 'Un cable más.'),
  link('11. El regreso', 'Cierra el camino.', 'Une la columna 12 de abajo con el riel azul −.', W(), 'B12', '-', '¡Tu primer oscilador! Enciende y apaga solo.', { big: 1 }),
  { t: 'build', h: 'Míralo trabajar', p: 'Mientras el voltaje sube, el LED está encendido. Al llegar a 6 V se apaga y el voltaje baja. En 3 V vuelve a empezar.', look: 1, scope: 1 },
  q('¿Qué hace que el LED se apague?', ['El condensador llega a 6 V', 'La batería se corta', 'R1 se calienta'], 'La pata 6 ve dos tercios de la batería, y el 555 apaga la salida.')
] },
{ c: 6, id: 'velocidad', name: 'Cambia el ritmo', sub: 'Una pieza distinta, otra velocidad.', kind: 'clock', steps: [
  { t: 'build', h: 'Más lento', p: 'Ahora un ciclo dura unos 0,7 segundos. La resistencia de 47 kΩ es la que está de pie, arriba del chip.', goal: 'Quítala y pon otra para que un ciclo dure más de 1 segundo.', preset: osc(), free: 1, live: 1, max: 9, del: ['R'], tools: [R(22000), R(100000)], ok: (ps, S) => period(ps, S) > 1.1, yes: 'Con 100 kΩ el ciclo dura el doble: tarda más en llenar y vaciar.', hint: 'Toca la resistencia que está de pie y quítala. La de 100 kΩ va en las mismas columnas: 6 y 7 de arriba.' },
  { t: 'build', h: 'Más rápido', p: 'Ahora al revés.', goal: 'Haz que un ciclo dure menos de medio segundo.', preset: osc(), free: 1, live: 1, max: 9, del: ['R'], tools: [R(22000), R(100000)], ok: (ps, S) => { const t = period(ps, S); return t > 0 && t < .5; }, yes: 'Con 22 kΩ se llena y se vacía en la mitad del tiempo.', hint: 'Cambia la de 47 kΩ, que está de pie, por la de 22 kΩ.' },
  q('Cambias el condensador de 10 µF por uno de 100 µF. ¿Qué pasa?', ['Parpadea 10 veces más lento', 'Parpadea 10 veces más rápido', 'Brilla 10 veces más'], 'El tiempo es proporcional a C.')
] },
{ c: 6, id: 'reto6', name: 'Reto final: dos luces', sub: 'Repara un oscilador y haz que dos LEDs se turnen.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: no parpadea', p: 'Falta un cable. Revisa las patas una por una.', goal: 'Encuentra la pata suelta y conéctala.', preset: osc().filter((_, i) => i !== 3), free: 1, live: 1, max: 9, tools: [W()], ok: (ps, S) => period(ps, S) > 0, yes: 'Era la pata 4. Sin ella en el +, el 555 no arranca.', hint: 'La pata 4 es la última de abajo, en la columna 8. Debe ir al riel rojo +.' },
  { t: 'build', h: 'Dos luces que se turnan', p: 'La salida también puede recibir corriente. Un LED que venga del + y termine en la pata 3 enciende cuando el otro se apaga.', goal: 'Agrega un LED verde que se turne con el rojo.', preset: osc(), free: 1, live: 1, max: 9, tools: [R(), LED('verde'), W()], ok: (ps, S) => { const l = ps.filter(p => p.type === 'LED' && S.period(p) > 0), a = l.map(p => S.lit.get(p)); return l.length > 1 && a[0].on !== a[1].on && Math.abs(a[0].ups.at(-1) - a[1].ups.at(-1)) > S.period(l[0]) * .2; }, yes: 'Como las luces de un cruce de tren. Con esto ya diseñas tus propios osciladores.', big: 1, hint: 'Del + a la columna 13 con una resistencia. LED verde: larga en la 13, corta en la 11. Y un cable de la 11 a la columna 7 de abajo.' },
  q('Lo armas con piezas reales y no parpadea. ¿Qué revisas primero?', ['Que la pata 8 tenga + y la 1 tenga −', 'El color de los cables', 'La marca del LED'], 'Primero la energía, después la pata 4, luego 2 con 6, y al final el condensador.')
] },
// ---------- clase 7 ----------
{ c: 7, id: 'medir', name: 'El voltímetro', sub: 'Mide voltios y encuentra fallas sin adivinar.', kind: 'meter', steps: [
  { t: 'comp', h: 'Ojos para el voltaje', p: 'El multímetro mide lo que no se ve. Para medir voltaje, la punta negra va al − y la roja toca el punto que quieres conocer.', s: { kind: 'meter' } },
  { t: 'build', h: 'Mide antes y después', p: 'La punta negra ya está en el riel azul −. Con el dedo mueves la roja.', goal: 'Mide el riel rojo + y después la columna 3.', preset: [at(R(), '+3', 'a3'), at(LED('rojo'), 'c3', 'c5'), at(W(), 'a5', '-5')], meter: 1, live: 1, tools: [], ok: (ps, S, m) => m.has('+') && m.has('T3'), yes: 'En el riel hay 9 V y en la columna 3 quedan 2 V. Los 7 que faltan se quedaron en la resistencia.' },
  { t: 'build', h: 'El voltaje baja por escalones', p: 'Ahora hay dos LEDs en serie.', goal: 'Mide las columnas 2, 5 y 8.', preset: [at(R(), '+2', 'a2'), at(LED('rojo'), 'c2', 'c5'), at(LED('verde'), 'd5', 'd8'), at(W(), 'a8', '-8')], meter: 1, live: 1, tools: [], ok: (ps, S, m) => ['T2', 'T5', 'T8'].every(x => m.has(x)), yes: '4 V, 2 V y 0 V: cada LED baja un escalón de 2 V. Al llegar al − ya no queda nada.' },
  { t: 'build', h: 'Busca la falla midiendo', p: 'El LED está bien puesto y no enciende. En la pata corta debería haber 0 V.', goal: 'Mide la columna 8 y luego repara el circuito.', preset: [at(R(), '+3', 'a5'), at(LED('verde'), 'd5', 'd8'), at(W(), 'b7', '-7')], meter: 1, live: 1, free: 1, del: ['W'], tools: [W()], ok: (ps, S, m) => m.has('T8') && lit(ps), yes: 'Ahí había unos 7 V en lugar de 0: el camino al − estaba cortado justo después del LED.', hint: 'Mide la columna 8. Si no da 0 V, el − no llega hasta ahí: mira en qué columna está el cable.' },
  q('Para medir el voltaje de una pieza, ¿dónde van las puntas?', ['Una a cada lado, sin desconectar nada', 'Las dos en la misma pata', 'En lugar de la pieza'], 'El voltímetro se conecta en paralelo: compara dos puntos.'),
  q('¿Y para medir la corriente?', ['Se abre el circuito y el medidor queda en serie', 'Se ponen las puntas en el + y el −', 'Igual que el voltaje'], 'La corriente tiene que pasar por el medidor. En modo de corriente, unir el + con el − es un cortocircuito.')
] },
{ c: 7, id: 'transistor', name: 'El transistor', sub: 'Una corriente pequeña controla una grande.', kind: 'npn', steps: [
  { t: 'comp', h: 'Una llave que se abre con corriente', p: 'Tiene tres patas. Una corriente pequeña que entra por la base deja pasar otra mucho más grande, del colector al emisor.', s: { kind: 'npn' } },
  { t: 'comp', h: 'Conoce sus patas', p: 'En el 2N3904, con la cara plana hacia ti, de izquierda a derecha son emisor, base y colector. En otros modelos el orden cambia: mira siempre su hoja de datos.', goal: 'Toca la base.', s: { kind: 'npn', spots: [{ p: [-1.7, .9, .6], n: 'A' }, { p: [0, .1, .6], n: 'B', ok: 1 }, { p: [1.7, .9, .6], n: 'C' }] }, yes: 'La del medio es la base: la que da la orden.', no: 'Esa es de las orillas. La base está en el medio.' },
  { t: 'gain', h: 'De poco a mucho', p: 'Nuestro transistor multiplica por 150 lo que entra a la base. Cuando el LED ya no puede recibir más, se dice que está saturado: es una llave del todo abierta.', goal: 'Sube la corriente de la base hasta saturarlo.' },
  sit('1. El transistor', 'Vamos a encender un LED con una corriente muy pequeña. Un toque lo pone.', 'Pon el emisor en la columna 6.', NPN, ['d6', 'e6', 'c6', 'b6'], 'Emisor en la 6, base en la 7 y colector en la 8.', { new: 1 }),
  link('2. El emisor', 'Por ahí sale toda la corriente, hacia el −.', 'Une la columna 6 con el riel azul −.', W(), 'T6', '-', 'Salida lista.'),
  link('3. La resistencia del LED', 'El camino grande también necesita su freno.', 'Une el riel rojo + con la columna 11.', R(), '+', 'T11', 'Hay corriente esperando en la columna 11.'),
  link('4. El LED', 'Entre la resistencia y el colector.', 'Pata larga en la columna 11, pata corta en la 8.', LED('verde'), 'T11', 'T8', 'Está apagado: el transistor sigue cerrado.'),
  link('5. El + para el pulsador', 'Ahora el camino pequeño, el de la base.', 'Une el riel rojo + con la columna 2.', W(), '+', 'T2', 'Falta el pulsador.'),
  sit('6. El pulsador', 'Va sobre el canal, como siempre.', 'Ponlo con sus patas en las columnas 2 y 4.', BTN, ['f2'], 'Al oprimir, el + llegará a la columna 4.'),
  link('7. La resistencia de la base', 'Es de 10 kΩ: la base se quema si recibe demasiado.', 'Une la columna 4 con la columna 7.', R(10000), 'T4', 'T7', 'La orden ya puede llegar a la base.'),
  { t: 'build', h: 'Da la orden', p: 'Por la base pasan 0,8 mA. Por el LED, casi 15 mA.', goal: 'Mantén oprimido el pulsador.', live: 1, tools: [], ok: (ps, S) => btn(ps)?.on && live(ps, S, 'LED').some(i => i > .01), yes: 'Tu dedo solo mueve una corriente pequeña, y el transistor hace el trabajo pesado.', big: 1 },
  q('¿Qué pasa si la base no recibe corriente?', ['El transistor queda cerrado', 'El transistor queda abierto', 'El LED brilla a la mitad'], 'Sin corriente en la base, del colector al emisor no pasa nada.'),
  num('Entran 0,1 mA a la base y el transistor multiplica por 150. ¿Cuántos miliamperios puede dejar pasar el colector?', 15, 'mA', '0,1 × 150 = 15 mA.', 'Multiplica la corriente de la base por la ganancia.')
] },
{ c: 7, id: 'sensor', name: 'Un sensor de luz', sub: 'La LDR: una resistencia que siente la luz.', kind: 'ldr', steps: [
  { t: 'comp', h: 'Una resistencia que ve', p: 'Con mucha luz baja a unos cientos de ohmios. A oscuras sube a cientos de miles. No tiene lado correcto, y dos iguales pueden medir bastante distinto.', s: { kind: 'ldr' } },
  link('1. La resistencia fija', 'Vamos a convertir la luz en voltaje con dos resistencias en fila.', 'Une el riel rojo + con la columna 4.', R(47000), '+', 'T4', 'Es de 47 kΩ.', { new: 1 }),
  link('2. La LDR', 'Va desde ese mismo punto hasta el −.', 'Une la columna 4 con el riel azul −.', LDR, 'T4', '-', 'Entre las dos se reparten los 9 V. Eso es un divisor de voltaje.'),
  { t: 'build', h: 'Mira cómo cambia', p: 'Toca la columna 4 con el voltímetro y cambia la luz del cuarto.', goal: 'Oscurece hasta pasar de 5 V en la columna 4.', meter: 1, live: 1, tools: [], ok: (ps, S, m) => m.has('T4') && S.V('T4') > 5, yes: 'A oscuras la LDR frena más y se queda con más voltaje. Ya tienes una señal que avisa cuándo se hace de noche.' },
  q('Se hace de noche. ¿Qué le pasa a la LDR?', ['Su resistencia sube', 'Su resistencia baja', 'Se apaga'], 'Menos luz, más resistencia.'),
  q('En un divisor, ¿qué resistencia se queda con más voltaje?', ['La más grande', 'La más pequeña', 'La que está más cerca del +'], 'Por las dos pasa la misma corriente, y V = I × R.')
] },
{ c: 7, id: 'nocturna', name: 'Luz nocturna', sub: 'Un LED que se enciende solo cuando oscurece.', kind: 'moon', steps: [
  sit('1. El transistor', 'El sensor da el aviso y el transistor obedece.', 'Pon el emisor en la columna 6.', NPN, ['d6', 'e6', 'c6'], 'Emisor 6, base 7, colector 8.', { new: 1 }),
  link('2. El emisor al −', 'Igual que en el circuito del pulsador.', 'Une la columna 6 con el riel azul −.', W(), 'T6', '-', 'Salida lista.'),
  link('3. La resistencia fija', 'Lleva corriente hacia la base.', 'Une el riel rojo + con la columna 7.', R(47000), '+', 'T7', 'Ahora la base recibe corriente todo el tiempo. Hay que quitársela de día.'),
  link('4. El sensor', 'Con luz, la LDR se lleva la corriente al − y la base se queda sin nada.', 'Une la columna 7 con el riel azul −.', LDR, 'T7', '-', 'Ese es el truco: de día, la corriente prefiere la LDR.'),
  link('5. La resistencia del LED', 'El camino grande.', 'Une el riel rojo + con la columna 11.', R(), '+', 'T11', 'Falta el LED.'),
  link('6. El LED', 'De la resistencia al colector.', 'Pata larga en la columna 11, pata corta en la 8.', LED('amarillo'), 'T11', 'T8', 'Está apagado, porque en el cuarto hay luz.'),
  { t: 'build', h: 'Que se haga de noche', p: 'Baja la luz poco a poco y busca el punto exacto en que despierta.', goal: 'Oscurece el cuarto hasta que el LED brille del todo.', live: 1, tools: [], ok: (ps, S) => ps.some(p => p.type === 'LDR' && p.k < .5) && live(ps, S, 'LED').some(i => i > .013), yes: 'Así funcionan muchas luces de la calle: nadie las enciende, lo hace la oscuridad.', big: 1 },
  q('¿Por qué el LED se apaga de día?', ['La LDR desvía la corriente de la base al −', 'La batería se desconecta', 'El LED no funciona con luz'], 'Con luz la LDR casi no frena, y el voltaje de la base no llega a los 0,7 V que necesita.'),
  q('En el circuito real, el LED ilumina la LDR y empieza a parpadear. ¿Qué haces?', ['Separo el LED de la LDR o pongo una pared entre ellos', 'Quito el transistor', 'Cambio el color del cable'], 'La LDR no distingue entre el sol y tu propio LED.')
] },
{ c: 7, id: 'reto7', name: 'Reto: noche y día', sub: 'Repara una luz que no duerme y arma la tuya.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: no se apaga nunca', p: 'Hay luz en el cuarto y el LED sigue encendido.', goal: 'Haz que se apague con luz y encienda a oscuras.', preset: night().map(p => p.type === 'LDR' ? { ...p, a: 'b9', b: '-9' } : p), meter: 1, free: 1, live: 1, max: 9, del: ['LDR'], tools: [LDR], ok: ps => nightOk(ps), yes: 'La LDR estaba en una columna vacía: no le quitaba nada a la base.', hint: 'La base está en la columna 7. ¿En qué columna está la LDR?' },
  { t: 'build', h: 'Tu propia luz nocturna', p: 'Ahora la armas completa, a tu manera. Mueve la luz del cuarto para probarla.', goal: 'Apagada con luz. A oscuras, encendida con entre 3 y 20 mA.', new: 1, free: 1, meter: 1, max: 2, tools: [NPN, LDR, R(), R(47000), LED('amarillo'), W()], ok: nightOk, yes: 'Un sensor, una decisión y una salida: así empieza la automatización.', big: 1, hint: 'Base: 47 kΩ desde el + y la LDR hacia el −. Colector: LED con su resistencia de 470 Ω desde el +. Emisor: al −.' },
  q('¿Para qué sirve la resistencia de la base?', ['Para que no le entre demasiada corriente', 'Para que el LED cambie de color', 'Para guardar carga'], 'Entre la base y el emisor casi no hay freno, igual que en un LED.')
] },
// ---------- clase 8 ----------
{ c: 8, id: 'parlante', name: 'El sonido es vibración', sub: 'Qué es un hercio y cómo suena.', kind: 'spk', steps: [
  { t: 'comp', h: 'Un parlante por dentro', p: 'Tiene un imán y una bobina pegada a un cono. Cada vez que cambia la corriente, el cono se mueve y empuja el aire.', s: { kind: 'spk' } },
  { t: 'tone', h: 'Rápido es agudo', p: 'Los hercios (Hz) son vibraciones por segundo. Pocas suenan graves; muchas, agudas.', goal: 'Busca la nota la: 440 Hz. Oprime Escuchar para oírla.' },
  q('Un LED parpadea una vez por segundo. ¿Cuál es su frecuencia?', ['1 Hz', '60 Hz', '0 Hz'], 'Un ciclo por segundo es un hercio.'),
  q('Conectas un parlante a una corriente que no cambia. ¿Qué oyes?', ['Un clic al conectar y nada más', 'Un tono continuo', 'Música'], 'Sin cambios, el cono se queda quieto. El sonido necesita vaivén.'),
  num('Un ciclo dura 2 milisegundos. ¿Cuántos hercios son?', 500, 'Hz', '1 ÷ 0,002 = 500 ciclos por segundo.', 'Frecuencia = 1 ÷ duración del ciclo.')
] },
{ c: 8, id: 'tono', name: 'El 555 que canta', sub: 'El mismo oscilador, cientos de veces más rápido.', kind: 'chip', steps: [
  { t: 'build', h: 'Ya conoces este circuito', p: 'Es tu oscilador de la clase 6, pero sin condensador ni LED, y con R2 de 10 kΩ. Falta decidir la velocidad.', look: 1, preset: tone().slice(0, 7) },
  link('1. Un condensador diminuto', 'Es de 100 nF, cien veces menor que el de 10 µF. Es cerámico y no tiene lado.', 'Une las columnas 6 y 5 de abajo.', C(.1), pin(2), pin(1), 'El 555 ya late cientos de veces por segundo.'),
  link('2. El freno del parlante', 'El parlante tiene apenas 8 Ω: solo, pediría demasiada corriente.', 'Une la columna 7 de abajo con la 10 de abajo.', R(220), pin(3), 'B10', 'Con 220 Ω pasan unos 30 mA.'),
  link('3. El parlante', 'No importa el lado.', 'Une las columnas 10 y 13 de abajo.', SPK, 'B10', 'B13', 'Falta el regreso.'),
  link('4. El regreso', 'Sube el volumen del teléfono, con cuidado.', 'Une la columna 13 de abajo con el riel azul −.', W(), 'B13', '-', '¡Suena! Son casi 700 vibraciones por segundo.', { big: 1 }),
  { t: 'build', h: 'Más grave', p: 'R2 es la resistencia que está de pie, arriba del chip.', goal: 'Cámbiala para que suene por debajo de 400 Hz.', free: 1, live: 1, max: 9, del: ['R'], preset: tone(), tools: [R(22000), R(47000)], ok: (ps, S) => S.tone && S.tone.f < 400, yes: 'Más resistencia, ciclos más largos, sonido más grave.', hint: 'Toca la resistencia que está de pie y quítala. La nueva va en las mismas columnas: 6 y 7 de arriba.' },
  q('Cambias los 100 nF por 10 µF. ¿Qué oyes?', ['Clics lentos, uno tras otro', 'Un tono más agudo', 'Lo mismo'], 'Es cien veces más lento: vuelves al ritmo del LED.')
] },
{ c: 8, id: 'teremin', name: 'Teremín de luz', sub: 'Un instrumento que se toca con sombras.', kind: 'ldr', steps: [
  { t: 'build', h: 'Le falta una pieza', p: 'Es el circuito del tono, pero sin R2. Ahí va a ir el sensor de luz.', look: 1, preset: tone().filter((_, i) => i !== 5) },
  link('La LDR marca el ritmo', 'Si la resistencia cambia con la luz, el tono también.', 'Une las columnas 6 y 7 de arriba.', LDR, pin(7), pin(6), 'Mucha luz, poca resistencia: por eso chilla.', { big: 1 }),
  { t: 'build', h: 'Tócalo', p: 'Mueve la luz como si pasaras la mano por encima del sensor.', goal: 'Haz una nota grave, de menos de 200 Hz, y una aguda, de más de 1000 Hz.', live: 1, tools: [], enter: ps => { for (const p of ps) if (p.type === 'LDR') { p.k = .5; p.lo = p.hi = false; } }, ok: (ps, S) => { const l = ps.find(p => p.type === 'LDR'), f = S.tone?.f; if (!l || !f) return false; if (f < 200) l.lo = true; if (f > 1000) l.hi = true; return l.lo && l.hi; }, yes: 'Acabas de tocar un instrumento que tú armaste.' },
  q('Pasas la mano sobre la LDR y le haces sombra. ¿Qué pasa con el sonido?', ['Se vuelve más grave', 'Se vuelve más agudo', 'Se vuelve más fuerte'], 'Menos luz, más resistencia, ciclos más largos.')
] },
{ c: 8, id: 'reto8', name: 'Reto: timbre', sub: 'Repara el sonido y ponle un botón.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: está mudo', p: 'El chip tiene energía, pero no suena.', goal: 'Encuentra lo que falta y hazlo sonar.', preset: tone().filter((_, i) => i !== 6), meter: 1, free: 1, live: 1, max: 9, tools: [W()], ok: (ps, S) => !!S.tone, yes: 'Las patas 2 y 6 deben estar unidas para vigilar el mismo condensador.', hint: 'Revisa las patas 2 y 6: deben estar unidas con un cable. La 6 está arriba, en la columna 7; la 2, abajo, en la 6.' },
  { t: 'build', h: 'Un timbre de verdad', p: 'Este circuito suena todo el tiempo. Quita el cable que va del parlante al − y pon un pulsador en ese camino.', goal: 'Que solo suene mientras oprimes.', preset: [...tone().slice(0, 9), at(SPK, 'g10', 'g12'), at(W(), 'j12', '-12')], free: 1, live: 1, max: 9, del: ['W'], tools: [BTN, W()], ok: (ps, S) => { const b = btn(ps); if (!b) return false; if (!b.on && !S.tone && S.t > 0) b.mute = true; return !!(b.on && b.mute && S.tone); }, yes: 'Ese es un timbre completo: un reloj, una salida y un botón.', big: 1, hint: 'Quita el cable de la columna 12 al −. El pulsador va en la fila f, con la pata 1 en la columna 12, y un cable une la columna 14 de abajo con el riel −.' },
  q('¿Qué cambia si aumentas R2 en el timbre?', ['Suena más grave', 'Suena más agudo', 'Deja de necesitar batería'], 'La frecuencia es 1,44 ÷ ((R1 + 2 × R2) × C): si R2 sube, la frecuencia baja.')
] },
{ id: 'libre', name: 'Taller libre', sub: 'Una protoboard vacía y todas las piezas. Inventa lo que quieras.', kind: 'free', free: 1, steps: [
  { t: 'build', h: 'Taller libre', p: 'Pon lo que quieras. Toca una pieza puesta para quitarla o voltearla.', new: 1, sandbox: 1, free: 1, meter: 1, tools: [W(), R(470), LED('rojo'), LED('verde'), LED('amarillo'), BTN, POT, NPN, LDR, IC, SPK, C(.1), C(10), C(100), C(1000), R(100), R(220), R(1000), R(10000), R(22000), R(47000), R(100000)] }
] }
];

export const CLASSES = ['', 'Primer LED', 'Serie y paralelo', 'Controlar la luz', 'Guardar carga', 'El chip 555', 'El oscilador', 'Medir y sentir', 'Sonido'];
for (const l of LESSONS) if (!l.free) l.c ??= 1;
