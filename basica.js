// Clases 9 a 20: el resto de la electrónica básica. En las preguntas, la primera opción es la correcta.
import { net, pinsOf, simulate, wired, freewheel, GATES, diagnose } from './circuit.js';
import { q, num, R, LED, W, C, BTN, NPN, LDR, D, Z, PNP, MOS, NTC, MOT, RLY, REG, OP, G4, CNT, at, link, sit, live, btn, good, lit, probe, dark, osc, period } from './pasos.js';
import { plot, big, bar, lamp, bits, truth, hot, plan, hbridge, K } from './figuras.js';
const n1 = (x, d = 1) => x.toLocaleString('es', { maximumFractionDigits: d, useGrouping: false }), mA = x => n1(x * 1000) + ' mA', volt = x => n1(Math.abs(x) < .05 ? 0 : x) + ' V';
const has = (ps, t) => ps.some(p => p.type === t), get = (ps, t) => ps.find(p => p.type === t), all = (ps, t) => ps.filter(p => p.type === t);
const lab = (h, p, goal, ctl, view, ok, yes, x = {}) => ({ t: 'lab', h, p, goal, ctl, view, ok, yes, ...x });
const sl = (id, l, min, max, step, v, u) => ({ id, l, min, max, step, v, u }), pickOne = (id, l, seg, v) => ({ id, l, seg, v }), sw = (id, l, v = 0) => ({ id, l, sw: 1, v }), tap = (id, l) => ({ id, l, tap: 1, v: 0 });
const pair = (a, b, r1, r2) => r1 * r2 / (r1 + r2);
const AC = { ac: true, v: t => 9 * Math.sin(t * Math.PI) }, src = (ps, S) => [['Fuente', volt(S.V('+'))]];
const released = ps => btn(ps)?.used && !btn(ps).on, pressed = ps => !!btn(ps)?.on;

// ---------- circuitos que se usan en varias paradas ----------
const bridge = () => [at(D, '+5', 'a5'), at(D, '-6', 'b5'), at(D, 'a8', '+8'), at(D, 'b8', '-9')];
const load = () => [at(R(), 'c5', 'c7'), at(LED('rojo'), 'd7', 'd8')];
// Con la fuente para un lado y para el otro, el LED debe encender igual
export const acOk = ps => [9, -9].every(v => { const x = probe(ps, { env: { v } }); return !x.r.short && x.leds.some(good); });
const coil = () => [at(W(), '+4', 'a4'), at(BTN, 'f4'), at(R(4700), 'c6', 'c2'), at(W(), 'a1', '-2'), at(NPN, 'd1'), at(RLY, 'f8'), at(W(), 'j8', '+9'), at(W(), 'j11', 'a3')];
const change = () => [at(W(), '+2', 'a2'), at(BTN, 'f2'), at(W(), 'b4', 'j5'), at(RLY, 'f5'), at(W(), 'j8', '-9'), at(R(), '+5', 'a5'), at(LED('verde'), 'b7', 'b10'), at(W(), 'a10', '-10')];
export const changeOk = ps => { const a = probe(ps), b = probe(ps, { on: true }); return good(a.by('rojo')) && dark(a.by('verde')) && good(b.by('verde')) && dark(b.by('rojo')); };
const pnp = () => [at(PNP, 'd6'), at(W(), '+6', 'a6'), at(R(), 'b8', 'b11'), at(LED('verde'), 'c11', 'c13'), at(W(), 'a13', '-13'), at(BTN, 'f2'), at(W(), 'a4', '-4')];
const mos = () => [at(MOS, 'd6'), at(W(), 'a6', '-6'), at(R(), '+11', 'a11'), at(LED('azul'), 'c11', 'c8'), at(W(), '+2', 'a2'), at(BTN, 'f2'), at(W(), 'b4', 'b7')];
const fan = () => [at(MOS, 'd6'), at(W(), 'a6', '-6'), at(W(), '+2', 'a2'), at(BTN, 'f2'), at(W(), 'b4', 'b7'), at(R(100000), 'a7', '-8'), at(W(), '+11', 'a11'), at(MOT, 'e11', 'e8')];
// Comparador: NTC en la columna 2, referencia en la 12 y LM358 en la 6
const sense = () => [at(R(10000), '+2', 'a2'), at(NTC, 'b2', '-3'), at(R(10000), '+12', 'a12'), at(R(10000), 'b12', '-13')];
const glow = () => [at(R(), 'h6', 'h3'), at(LED('rojo'), 'g3', 'g1'), at(W(), 'j1', '-2')];
const power = () => [at(OP, 'f6'), at(W(), '+6', 'a6'), at(W(), 'j9', '-9')];
export const heatOk = ps => { const c = probe(ps, { k: .25 }), h = probe(ps, { k: .8 }); return dark(Math.max(0, ...c.leds)) && h.leds.some(good); };
// Dos botones y un chip de compuertas: salida de la compuerta 1 en la columna 3 de abajo
const two = () => [at(BTN, 'f8'), at(BTN, 'f11'), at(W(), '+8', 'a8'), at(W(), '+11', 'a11'), at(R(10000), 'a10', '-10'), at(R(10000), 'a13', '-13')];
const gate = g => [at(G4(g), 'f1'), at(W(), '+2', 'a1'), at(W(), 'j7', '-7'), ...two(), at(W(), 'j10', 'j1'), at(W(), 'j13', 'j2')];
const show1 = () => [at(R(1000), 'h3', 'h9'), at(LED('verde'), 'g9', 'g12'), at(W(), 'j12', '-12')];
export const gateOk = (ps, f) => [[0, 0], [0, 1], [1, 0], [1, 1]].every(([a, b]) => { const x = probe(ps, { on: [a, b] }), i = Math.max(0, ...x.leds); return f(!!a, !!b) ? good(i) : dark(i); });
const latch = () => [at(G4('NOR'), 'f1'), at(W(), '+2', 'a1'), at(W(), 'j7', '-7'), ...two(), at(W(), 'j10', 'j1'), at(W(), 'j13', 'j6'), at(R(1000), 'h4', 'h9'), at(LED('rojo'), 'g9', 'g12'), at(W(), 'j12', '-12')];
const count = () => [at(CNT, 'f1'), at(W(), '+2', 'a1'), at(W(), 'j8', '-8'), at(BTN, 'f10'), at(W(), '+10', 'a10'), at(R(10000), 'a12', '-12'), at(W(), 'j3', 'j9'), at(W(), 'j2', 'j11'), at(W(), 'j4', 'j13'), at(R(1000), 'f9', 'e9'), at(R(1000), 'f11', 'e11'), at(R(1000), 'f13', 'e13'), at(LED('rojo'), 'a9', '-9'), at(LED('amarillo'), 'a11', '-11'), at(LED('verde'), 'a13', '-13')];
const clocked = () => [at(W(), 'c12', 'c3'), at(W(), 'a4', '-4'), at(W(), 'j7', 'a2')];
// Oprime el botón varias veces en una copia y mira qué luces se encienden en cada paso
export function countOk(ps) { const c = ps.map(p => ({ ...p, n: 0, ck: undefined })), b = btn(c), S = simulate(c), run = s => { for (let k = 0; k < s * 60; k++) S.run(1 / 60); }, see = [], ck = get(c, 'CNT'); if (!b || !ck || !wired(c)(net(pinsOf(ck)[12]), '-')) return false; b.on = false; run(.1); for (let k = 0; k < 4; k++) { see.push(['rojo', 'amarillo', 'verde'].map(x => +(S.I.get(c.find(p => p.color === x)) > .002)).join('')); b.on = true; run(.05); b.on = false; run(.05); } return see.join() === '100,010,001,100'; }
const auto = () => [...sense(), at(OP, 'f5'), at(W(), '+5', 'a5'), at(W(), 'j8', '-8')];

export const BASICA = [
// ---------- clase 9 ----------
{ c: 9, id: 'nodos', name: 'La ley de los nodos', sub: 'Lo que entra a un punto es lo que sale.', kind: 'node', steps: [
  { t: 'build', h: 'Un punto, dos caminos', p: 'Un nodo es un punto donde se encuentran varias piezas. El riel rojo es uno: de ahí salen dos corrientes.', look: 1, preset: [at(R(), '+2', 'a2'), at(LED('rojo'), 'c2', 'c4'), at(W(), 'a4', '-4'), at(R(1000), '+7', 'a7'), at(LED('verde'), 'c7', 'c9'), at(W(), 'a9', '-9')], show: (ps, S) => [['Sale de la batería', mA(S.total)]] },
  link('Abre un tercer camino', 'Cada camino que agregas pide su propia corriente.', 'Une el riel rojo + con la columna 11.', R(2200), '+', 'T11', 'Falta que esa corriente llegue al −.'),
  link('El LED del camino nuevo', 'Mira el total de la batería antes de cerrarlo.', 'Pata larga en la columna 11, pata corta en la 13.', LED('amarillo'), 'T11', 'T13', 'Ya casi.'),
  link('Ciérralo', 'Los tres caminos se juntan otra vez en el riel azul.', 'Une la columna 13 con el riel azul −.', W(), 'T13', '-', '15 + 7 + 3 = 25 mA. La batería entrega justo la suma.', { big: 1, show: (ps, S) => [['Sale de la batería', mA(S.total)]] }),
  q('A un nodo entran 30 mA y por un camino salen 12 mA. ¿Cuánto sale por el otro?', ['18 mA', '30 mA', '42 mA'], 'La carga no se pierde ni se acumula en el punto: 30 − 12 = 18.'),
  num('De un nodo salen 5 mA, 8 mA y 10 mA. ¿Cuántos miliamperios entran?', 23, 'mA', '5 + 8 + 10 = 23 mA. Esa es la primera ley de Kirchhoff.')
] },
{ c: 9, id: 'mallas', name: 'La ley de las mallas', sub: 'El voltaje que da la batería se gasta completo en el camino.', kind: 'meter', steps: [
  { t: 'build', h: 'Suma los escalones', p: 'Una malla es una vuelta completa. Cada pieza baja un escalón de voltaje.', goal: 'Mide las columnas 2, 6 y 9.', preset: [at(R(), '+2', 'a2'), at(R(1000), 'c2', 'c6'), at(LED('rojo'), 'd6', 'd9'), at(W(), 'a9', '-9')], meter: 1, live: 1, tools: [], ok: (ps, S, m) => ['T2', 'T6', 'T9'].every(x => m.has(x)), yes: 'De 9 a 6,8 V, luego a 2 V y luego a 0. Los escalones son 2,2 + 4,8 + 2 = 9 V.' },
  q('En una vuelta con 9 V, ¿cuánto suman los voltajes de todas las piezas?', ['9 V', 'Depende de cuántas piezas haya', '0 V, porque se anulan'], 'Siempre se gasta todo lo que da la batería. Es la segunda ley de Kirchhoff.'),
  num('Con 9 V, una resistencia se queda con 4 V y un LED con 2 V. ¿Cuántos voltios le tocan a la otra resistencia?', 3, 'V', '9 − 4 − 2 = 3 V.'),
  num('Por esa resistencia de 3 V pasan 10 mA. ¿Cuántos ohmios tiene?', 300, 'Ω', '3 V ÷ 0,01 A = 300 Ω. Kirchhoff y Ohm trabajan juntos.'),
  q('Mides 9 V entre las dos patas de un interruptor. ¿Cómo está?', ['Abierto: todo el voltaje queda ahí', 'Cerrado', 'Dañado por el voltaje'], 'Cerrado mediría casi 0 V. Es una forma rápida de encontrar dónde se corta un circuito.')
] },
{ c: 9, id: 'equivalente', name: 'Juntar resistencias', sub: 'Varias resistencias se comportan como una sola.', kind: 'resistor', steps: [
  lab('Dos que valen por una', 'En fila se suman. Lado a lado, abren más camino y el resultado es menor que la más pequeña.', 'Consigue 200 Ω con las dos en paralelo.', [pickOne('m', 'Conexión', ['En serie', 'En paralelo'], 0), sl('a', 'Primera', 100, 1000, 50, 400, 'Ω'), sl('b', 'Segunda', 100, 1000, 50, 200, 'Ω')], x => big(`${n1(x.m ? pair(0, 0, x.a, x.b) : x.a + x.b, 0)} Ω`, x.m ? `(${x.a} × ${x.b}) ÷ (${x.a} + ${x.b})` : `${x.a} + ${x.b}`), x => x.m === 1 && Math.abs(pair(0, 0, x.a, x.b) - 200) < .6, 'Por ejemplo, 400 con 400, o 300 con 600. En paralelo, iguales dan la mitad.'),
  num('¿Cuánto valen juntas 300 Ω y 600 Ω en paralelo?', 200, 'Ω', '(300 × 600) ÷ 900 = 200 Ω.', 'Multiplica las dos y divide entre su suma.'),
  q('Necesitas 940 Ω y solo tienes resistencias de 470 Ω. ¿Qué haces?', ['Pongo dos en serie', 'Pongo dos en paralelo', 'No se puede'], '470 + 470 = 940 Ω.'),
  q('Agregas una resistencia en paralelo. ¿Qué le pasa al total?', ['Siempre baja', 'Siempre sube', 'Depende de su valor'], 'Un camino más siempre deja pasar más corriente, aunque sea muy angosto.')
] },
{ c: 9, id: 'divisor', name: 'El divisor de voltaje', sub: 'Saca el voltaje que necesitas con dos resistencias.', kind: 'pot', steps: [
  lab('Parte los 9 V', 'Dos resistencias en fila se reparten el voltaje. La salida se toma en el medio.', 'Consigue 3 V a la salida.', [sl('a', 'R1, arriba', 1, 20, 1, 5, 'kΩ'), sl('b', 'R2, abajo', 1, 20, 1, 15, 'kΩ')], x => big(volt(9 * x.b / (x.a + x.b)), `9 × ${x.b} ÷ (${x.a} + ${x.b})`) + bar(x.b / (x.a + x.b), 'Parte que queda en R2'), x => Math.abs(9 * x.b / (x.a + x.b) - 3) < .01, 'R1 debe ser el doble de R2. No importan los valores, importa la proporción.'),
  { t: 'build', h: 'Ahora con piezas', p: 'Los valores que se venden no siempre dan exacto. Elige los que más se acerquen.', goal: 'Deja entre 2,7 y 3,3 V en la columna 6.', new: 1, free: 1, live: 1, meter: 1, max: 2, tools: [R(1000), R(2200), R(10000)], ok: (ps, S) => all(ps, 'R').length > 1 && Math.abs(S.V('T6') - 3) < .3, yes: '2,2 kΩ arriba y 1 kΩ abajo dan 2,8 V.', show: (ps, S) => [['Columna 6', volt(S.V('T6'))]], hint: 'Una va del riel + a la columna 6 y otra de la columna 6 al riel −. La de arriba debe ser cerca del doble.' },
  q('Conectas un motor a la salida de un divisor hecho con 10 kΩ. ¿Qué pasa?', ['El voltaje se cae: el divisor no sirve para dar corriente', 'El motor gira a la mitad', 'El motor recibe más voltaje'], 'El divisor sirve para señales, no para alimentar cosas.'),
  num('Con 9 V, R1 de 6 kΩ y R2 de 3 kΩ, ¿cuánto hay a la salida?', 3, 'V', '9 × 3 ÷ (6 + 3) = 3 V.')
] },
{ c: 9, id: 'reto9', name: 'Reto: cuentas claras', sub: 'Un circuito con la corriente justa y un divisor dañado.', kind: 'star', steps: [
  { t: 'build', h: 'Entre 18 y 24 mA', p: 'Calcula antes de poner.', goal: 'Enciende dos LEDs para que la batería entregue entre 18 y 24 mA en total.', new: 1, free: 1, live: 1, max: 2, tools: [R(470), R(1000), LED('rojo'), LED('verde'), W()], ok: (ps, S) => live(ps, S, 'LED').filter(good).length > 1 && S.total > .018 && S.total < .024, yes: 'Con 470 Ω pasan 15 mA y con 1 kΩ, 7 mA. En paralelo suman 22.', big: 1, show: (ps, S) => [['Sale de la batería', mA(S.total)]], hint: 'Dos caminos en paralelo con resistencias distintas: 7 ÷ 470 y 7 ÷ 1000.' },
  { t: 'build', h: 'Repara: el divisor miente', p: 'En la columna 6 debería haber la mitad: 4,5 V.', goal: 'Mide la columna 6 y cambia la resistencia equivocada.', preset: [at(R(10000), '+6', 'a6'), at(R(1000), 'b6', '-7')], free: 1, live: 1, meter: 1, del: ['R'], tools: [R(10000)], ok: (ps, S) => Math.abs(S.V('T6') - 4.5) < .2, yes: 'Con dos iguales, el voltaje se parte en dos.', hint: 'Había 0,8 V. La de abajo es diez veces menor que la de arriba.' },
  q('En una vuelta de 9 V hay tres resistencias iguales. ¿Cuánto hay en cada una?', ['3 V', '9 V', '27 V'], 'La misma corriente por la misma resistencia da el mismo escalón.')
] },
// ---------- clase 10 ----------
{ c: 10, id: 'potencia', name: 'Potencia', sub: 'Cuánta energía se gasta cada segundo.', kind: 'bolt', steps: [
  lab('Voltaje por corriente', 'La potencia se mide en vatios (W). Un poco de voltaje con mucha corriente puede gastar lo mismo que al revés.', 'Llega a 6 vatios exactos.', [sl('v', 'Voltaje', 1, 12, 1, 5, 'V'), sl('i', 'Corriente', .1, 2, .1, .2, 'A')], x => big(`${x.v} V × ${n1(x.i)} A = ${n1(x.v * x.i)} W`) + bar(x.v * x.i / 24, 'Potencia'), x => Math.abs(x.v * x.i - 6) < .01, 'Hay muchas formas: 6 V con 1 A, 12 V con 0,5 A, 5 V con 1,2 A.'),
  q('Un LED recibe 2 V y 15 mA. ¿Cuánta potencia usa?', ['30 mW', '7,5 mW', '30 W'], '2 × 0,015 = 0,03 W, que son 30 milivatios.'),
  num('Una resistencia de 9 V deja pasar 20 mA. ¿Cuántos milivatios gasta?', 180, 'mW', '9 V × 20 mA = 180 mW.'),
  q('¿En qué se convierte la potencia que gasta una resistencia?', ['En calor', 'En luz', 'Vuelve a la batería'], 'Toda. Por eso una plancha y una tostadora son, en el fondo, resistencias.')
] },
{ c: 10, id: 'calor', name: 'Huele a quemado', sub: 'Cada resistencia aguanta un límite de calor.', kind: 'hot', steps: [
  lab('Un cuarto de vatio', 'Las resistencias pequeñas aguantan 1/4 W. La potencia crece con el cuadrado del voltaje: P = V² ÷ R.', 'Con 9 V, busca la resistencia más pequeña que no pase de 0,25 W.', [sl('r', 'Resistencia', 50, 600, 10, 100, 'Ω')], x => big(`9² ÷ ${x.r} = ${n1(81 / x.r, 2)} W`) + hot(Math.min(1, 81 / x.r / 1.2)) + bar(81 / x.r, 'Límite a 1/4 de la barra', 81 / x.r > .25), x => x.r >= 330 && x.r <= 340, 'Con 330 Ω estás en el borde. En la práctica se usa el doble de margen.'),
  { t: 'build', h: 'Haz humo', p: 'Aquí hay 100 Ω entre el + y el −, con un pulsador. Gasta 0,8 W: más del triple de lo que aguanta.', goal: 'Mantén oprimido un par de segundos.', live: 1, tools: [], preset: [at(R(100), '+4', 'a4'), at(BTN, 'f4'), at(W(), 'a6', '-6')], ok: ps => ps.some(p => p.type === 'R' && p.burnt), yes: 'Se carbonizó. En la vida real también quema los dedos: no la toques.', show: (ps, S) => [['Potencia', n1(81 / 100 * (pressed(ps) && !get(ps, 'R').burnt), 2) + ' W']] },
  { t: 'build', h: 'Cámbiala por una que aguante', p: 'Quita la quemada y pon otra.', goal: 'Que pasen más de 5 mA sin superar 1/4 W. Oprime para probar.', live: 1, free: 1, max: 2, del: ['R'], preset: [{ ...at(R(100), '+4', 'a4'), burnt: Infinity }, at(BTN, 'f4'), at(W(), 'a6', '-6')], tools: [R(220), R(1000), R(10000)], ok: (ps, S) => { const r = all(ps, 'R').find(p => !p.burnt), i = r ? S.I.get(r) || 0 : 0; return pressed(ps) && i > .005 && i * i * r.ohm < .25; }, yes: 'Con 1 kΩ pasan 9 mA y gasta 81 mW. Fresca.', hint: 'Con 220 Ω gasta 0,37 W y con 10 kΩ casi no pasa corriente.' },
  q('Necesitas 100 Ω que gasten 0,8 W. ¿Qué compras?', ['Una de 100 Ω y 2 W', 'Una de 100 Ω y 1/4 W', 'Una de 800 Ω'], 'El tamaño dice cuánto calor aguanta. Deja siempre margen.')
] },
{ c: 10, id: 'pila', name: '¿Cuánto dura la batería?', sub: 'Miliamperios hora: el tamaño del tanque.', kind: 'batt', steps: [
  { t: 'comp', h: 'Un tanque con número', p: 'La capacidad se da en miliamperios hora (mAh). Una alcalina de 9 V tiene unos 500 mAh: puede dar 500 mA por una hora, o 50 mA por diez.', s: { kind: 'battery' } },
  lab('Horas de uso', 'Divide la capacidad entre el consumo.', 'Haz que una batería de 9 V dure más de dos días.', [pickOne('b', 'Batería', ['9 V, 500 mAh', 'AA, 2500 mAh', 'Celular, 5000 mAh'], 0), sl('i', 'Consumo', 1, 200, 1, 50, 'mA')], x => { const h = [500, 2500, 5000][x.b] / x.i; return big(h < 48 ? `${n1(h)} horas` : `${n1(h / 24)} días`, `${[500, 2500, 5000][x.b]} mAh ÷ ${x.i} mA`); }, x => x.b === 0 && 500 / x.i > 48, 'Con 10 mA o menos. Por eso los controles remotos casi todo el tiempo están dormidos.'),
  num('Un circuito gasta 25 mA con una batería de 500 mAh. ¿Cuántas horas dura?', 20, 'h', '500 ÷ 25 = 20 horas, en el mejor caso.'),
  q('¿Por qué una batería de 9 V es mala para un motor?', ['Guarda poca energía y entrega poca corriente', 'Tiene demasiado voltaje para cualquier motor', 'Los motores no usan baterías'], 'Por dentro tiene seis pilas muy pequeñas. Para motores van mejor cuatro AA.')
] },
{ c: 10, id: 'reto10', name: 'Reto: que dure', sub: 'Dos luces con la mitad de corriente.', kind: 'star', steps: [
  { t: 'build', h: 'Dos luces, poca batería', p: 'En paralelo, dos LEDs gastan unos 30 mA.', goal: 'Enciende dos LEDs gastando menos de 13 mA en total.', new: 1, free: 1, live: 1, max: 2, tools: [R(470), LED('rojo'), LED('verde'), W()], ok: (ps, S) => live(ps, S, 'LED').filter(good).length > 1 && S.total < .013, yes: 'En serie, la misma corriente enciende los dos. La batería dura casi el triple.', big: 1, show: (ps, S) => [['Sale de la batería', mA(S.total)]], hint: 'La misma corriente puede pasar por los dos, uno después del otro.' },
  num('¿Cuántas horas le dura una batería de 500 mAh a un circuito de 10 mA?', 50, 'h', '500 ÷ 10 = 50 horas.'),
  q('Un cable fino se calienta al alimentar un motor. ¿Por qué?', ['Tiene algo de resistencia y pasa mucha corriente', 'El motor le devuelve calor', 'El cable tiene el color equivocado'], 'P = I² × R: con el doble de corriente se calienta cuatro veces más. Por eso hay cables gruesos.')
] },
// ---------- clase 11 ----------
{ c: 11, id: 'diodo', name: 'El diodo', sub: 'Una puerta que solo abre hacia un lado.', kind: 'diode', steps: [
  { t: 'comp', h: 'Una sola dirección', p: 'La corriente entra por el ánodo y sale por el cátodo, marcado con una franja. Al revés, no pasa.', s: { kind: 'diode' } },
  link('Pon el diodo en el camino', 'La franja mira hacia el −, igual que la pata corta de un LED.', 'Pata + en la columna 3 y la de la franja en la 6.', D, 'T3', 'T6', '¡Pasa! La luz encendió, apenas un poco más débil.', { preset: [at(R(), '+3', 'a3'), at(LED('verde'), 'c6', 'c9'), at(W(), 'a9', '-9')] }),
  { t: 'build', h: 'El peaje del diodo', p: 'Un diodo de silicio se queda con unos 0,7 V, pase la corriente que pase.', goal: 'Mide las columnas 3 y 6.', meter: 1, live: 1, tools: [], ok: (ps, S, m) => m.has('T3') && m.has('T6'), yes: '2,8 V antes y 2 V después. La diferencia es el peaje.' },
  { t: 'build', h: 'Ahora al revés', p: 'Toca el diodo y voltéalo.', goal: 'Comprueba que no pasa nada.', free: 1, del: ['D'], tools: [], ok: ps => has(ps, 'D') && !lit(ps), yes: 'Puerta cerrada. Un diodo en la entrada protege todo el circuito si alguien pone la batería al revés.', hint: 'Toca el diodo en la protoboard y oprime Voltear.' },
  num('Con 9 V, un diodo de 0,7 V y un LED de 2 V, ¿cuánto queda para la resistencia?', 6.3, 'V', '9 − 0,7 − 2 = 6,3 V.')
] },
{ c: 11, id: 'zener', name: 'El diodo zener', sub: 'Un diodo que trabaja al revés y mantiene el voltaje quieto.', kind: 'diode', steps: [
  { t: 'comp', h: 'Se abre en un punto exacto', p: 'Al revés bloquea, como cualquier diodo, hasta un voltaje fijo. El nuestro deja pasar a partir de 5,1 V. Con eso se fabrica una referencia.', s: { kind: 'zener' } },
  link('Ponlo al revés, a propósito', 'El ánodo va al − y la franja hacia el +.', 'Primera pata en el riel azul −, la de la franja en la columna 4.', Z, '-', 'T4', 'La columna 4 se quedó en 5,1 V.', { preset: [at(R(), '+4', 'a4')], show: (ps, S) => [['Columna 4', volt(S.V('T4'))]] }),
  link('Ahora pídele corriente', 'En un divisor, esto tumbaba el voltaje.', 'Une la columna 4 con el riel azul −.', R(1000), 'T4', '-', 'Sigue en 5,1 V. El zener soltó la corriente que la carga necesitaba.', { show: (ps, S) => [['Columna 4', volt(S.V('T4'))]] }),
  q('¿Por qué el zener lleva una resistencia antes?', ['Para que se quede con el voltaje que sobra', 'Para que el zener brille', 'Para invertir la corriente'], 'De 9 V sobran 3,9. Sin resistencia, el zener intentaría bajar toda la batería y se quemaría.'),
  num('De 9 V a 5,1 V con una resistencia de 390 Ω. ¿Cuántos miliamperios pasan por ella?', 10, 'mA', '3,9 V ÷ 390 Ω = 10 mA.')
] },
{ c: 11, id: 'colores', name: 'Cada color pide lo suyo', sub: 'Un LED azul necesita más voltaje que uno rojo.', kind: 'led', steps: [
  lab('Del rojo al azul', 'El color depende del material, y cada material abre a un voltaje distinto.', 'Busca un color que no encienda con dos pilas AA casi gastadas: 2,6 V.', [pickOne('c', 'Color', ['Rojo', 'Amarillo', 'Verde', 'Azul', 'Blanco'], 0)], x => { const v = [1.9, 2, 2.1, 3, 3][x.c], c = ['#ff2a2a', '#ffb800', '#25d366', '#2f7bff', '#f4f7ff'][x.c]; return `<div class="pic">${lamp(true, c, 92)}</div>` + big(volt(v), `Con 9 V y 15 mA usa ${Math.round((9 - v) / .015)} Ω`); }, x => x.c > 2, 'Azul y blanco piden unos 3 V. El blanco es, en realidad, un LED azul con una capa de fósforo.'),
  link('Pruébalo', 'El mismo circuito de siempre, con un LED azul.', 'Pata larga en la columna 4, pata corta en la 7.', LED('azul'), 'T4', 'T7', 'Encendió. Mide la columna 4: ahora hay 3 V.', { preset: [at(R(), '+4', 'a4'), at(W(), 'a7', '-7')], show: (ps, S) => [['Columna 4', volt(S.V('T4'))]] }),
  num('Un LED azul de 3 V con 9 V y 12 mA. ¿Qué resistencia usas?', 500, 'Ω', '(9 − 3) ÷ 0,012 = 500 Ω.'),
  q('Pones un LED rojo y uno azul en paralelo con una sola resistencia. ¿Qué ves?', ['Solo enciende el rojo', 'Encienden iguales', 'Solo enciende el azul'], 'El rojo fija el punto en 2 V y el azul nunca llega a sus 3. Cada uno necesita su resistencia.')
] },
{ c: 11, id: 'reto11', name: 'Reto: una sola vía', sub: 'Encuentra el diodo mal puesto y fabrica 5 V.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: la puerta cerrada', p: 'El LED está bien. Otra pieza bloquea el paso.', goal: 'Haz que encienda.', preset: [at(R(), '+2', 'a2'), at(D, 'c5', 'c2'), at(LED('amarillo'), 'd5', 'd8'), at(W(), 'a8', '-8')], free: 1, del: ['D'], tools: [], ok: lit, yes: 'El diodo estaba al revés.', hint: 'Mira hacia dónde apunta la franja.' },
  { t: 'build', h: 'Fabrica 5 V', p: 'Muchos aparatos piden 5 V y tú tienes 9.', goal: 'Deja 5 V en la columna 7, también con la carga de 1 kΩ.', preset: [at(R(1000), 'd7', '-9')], free: 1, live: 1, meter: 1, max: 2, tools: [R(470), R(10000), Z], ok: (ps, S) => has(ps, 'Z') && Math.abs(S.V('T7') - 5.1) < .25, yes: 'Ese es el regulador más sencillo que existe.', show: (ps, S) => [['Columna 7', volt(S.V('T7'))]], hint: '470 Ω del + a la columna 7. El zener va con el ánodo en el − y la franja en la columna 7.' },
  q('¿Qué pasa si pones un zener de 5,1 V en el sentido de un diodo normal?', ['Conduce con unos 0,7 V', 'Bloquea hasta 5,1 V', 'Se quema siempre'], 'Hacia adelante es un diodo común.')
] },
// ---------- clase 12 ----------
{ c: 12, id: 'alterna', name: 'Corriente que va y viene', sub: 'En la pared la corriente cambia de sentido todo el tiempo.', kind: 'wave', steps: [
  lab('Una onda', 'En la corriente alterna, el + y el − se turnan. La frecuencia dice cuántas veces por segundo; la altura, hasta cuántos voltios llega.', 'Haz una onda de 3 Hz que llegue a 9 V.', [sl('f', 'Frecuencia', 1, 6, 1, 1, 'Hz'), sl('a', 'Altura', 1, 10, 1, 4, 'V')], x => plot([{ f: u => x.a * Math.sin(u * Math.PI * 2 * x.f) }], { marks: [-9, 0, 9] }) + '<p class="note">Un segundo, de izquierda a derecha.</p>', x => x.f === 3 && x.a === 9, 'La red eléctrica va a 50 o 60 Hz, según el país.'),
  { t: 'build', h: 'Una batería que se voltea sola', p: 'Cambiamos la batería por un generador muy lento: da una vuelta cada dos segundos.', look: 1, env: AC, show: src, preset: [at(R(), '+4', 'a4'), at(LED('rojo'), 'c4', 'c7'), at(W(), 'a7', '-7')] },
  link('La otra mitad', 'El LED rojo solo aprovecha la mitad de la onda. La otra mitad pasa al revés.', 'Pata larga en la columna 7 y pata corta en la 4.', LED('verde'), 'T7', 'T4', 'Se turnan: cada uno enciende cuando la corriente va en su sentido.', { env: AC, show: src, big: 1 }),
  q('¿Cuántas veces por segundo cambia de sentido una corriente de 60 Hz?', ['120: dos por cada ciclo', '60', 'Ninguna'], 'Cada ciclo va y vuelve.'),
  q('¿Puedes probar esto con el tomacorriente de la pared?', ['No, nunca: puede matar', 'Sí, con una resistencia', 'Sí, si es rápido'], 'En esta app trabajamos hasta 9 V. Para alterna segura existen transformadores cerrados, con salida baja y aislada.')
] },
{ c: 12, id: 'rectificador', name: 'El puente de diodos', sub: 'Cuatro diodos enderezan la corriente alterna.', kind: 'diode', steps: [
  lab('Enderezar la onda', 'Un diodo deja pasar solo la mitad de arriba. Cuatro diodos en puente voltean la de abajo para aprovecharla.', 'Elige el que no desperdicia nada.', [pickOne('m', 'Circuito', ['Sin diodos', 'Un diodo', 'Puente'], 0)], x => { const s = u => 9 * Math.sin(u * Math.PI * 4); return plot([{ f: s, c: K.GREY, n: 'Entrada', w: 2.5 }, { f: u => x.m === 0 ? s(u) : x.m === 1 ? Math.max(0, s(u) - .7) : Math.max(0, Math.abs(s(u)) - 1.4), c: K.RED, n: 'Salida' }], { marks: [-9, 0, 9] }); }, x => x.m === 2, 'Siempre hay dos diodos trabajando y dos esperando.'),
  link('1. Del riel rojo', 'La carga ya está puesta entre las columnas 5 y 8. La 5 va a ser su +.', 'Ánodo en el riel rojo, franja en la columna 5.', D, '+', 'T5', 'Cuando el riel rojo es positivo, entra por aquí.', { env: AC, show: src, preset: load() }),
  link('2. Del riel azul', 'Medio ciclo después, el positivo es el riel azul.', 'Ánodo en el riel azul, franja en la columna 5.', D, '-', 'T5', 'Las dos franjas apuntan a la columna 5: siempre será el +.', { env: AC, show: src }),
  link('3. De regreso al rojo', 'La columna 8 es la salida de la carga.', 'Ánodo en la columna 8, franja en el riel rojo.', D, 'T8', '+', 'Falta uno.', { env: AC, show: src }),
  link('4. De regreso al azul', 'El último.', 'Ánodo en la columna 8, franja en el riel azul.', D, 'T8', '-', 'El LED ahora enciende en las dos mitades. Solo se apaga un instante, en cada cruce por cero.', { env: AC, show: src, big: 1 }),
  q('En un puente, ¿cuántos diodos atraviesa la corriente en cada momento?', ['Dos', 'Uno', 'Cuatro'], 'Uno de ida y otro de regreso: por eso se pierden unos 1,4 V.')
] },
{ c: 12, id: 'filtro', name: 'Alisar con un condensador', sub: 'El tanque llena los huecos entre una cresta y otra.', kind: 'cap', steps: [
  link('Llena los valles', 'El condensador se carga en la cresta y alimenta la carga en el hueco.', 'Pata larga en la columna 5, pata corta en la 8.', C(1000), 'T5', 'T8', 'El LED ya no se apaga. La línea baja un poco entre cresta y cresta: eso es el rizado.', { env: AC, scope: 1, preset: [...load(), ...bridge()] }),
  { t: 'build', h: 'Mira el rizado', p: 'Sube con cada cresta y baja despacio, hasta que llega la siguiente.', look: 1, scope: 1, env: AC },
  lab('Cuánto condensador hace falta', 'Con 60 Hz y 100 mA de consumo. Más capacidad, menos rizado.', 'Baja el rizado a menos de 1 V.', [sl('c', 'Condensador', 100, 2200, 100, 100, 'µF')], x => { const rip = Math.min(7.6, .1 / (120 * x.c * 1e-6)); return plot([{ f: u => Math.max(0, Math.abs(9 * Math.sin(u * Math.PI * 4)) - 1.4), c: K.GREY, n: 'Sin condensador', w: 2 }, { f: u => { const p = ((u * 4 + .5) % 1), d = 7.6 - rip * p; return u < .125 ? Math.max(d * 0, Math.abs(9 * Math.sin(u * Math.PI * 4)) - 1.4) : Math.max(d, Math.abs(9 * Math.sin(u * Math.PI * 4)) - 1.4); }, c: K.RED, n: 'Con condensador' }], { lo: 0, hi: 9, marks: [3, 6] }) + big(`Rizado: ${volt(rip)}`, `0,1 A ÷ (120 × ${x.c} µF)`); }, x => .1 / (120 * x.c * 1e-6) < 1, 'Con 900 µF o más. Las fuentes reales usan 1000 µF por cada 100 mA, más o menos.'),
  num('Un puente endereza 60 Hz. ¿Cuántas crestas por segundo salen?', 120, 'Hz', 'Cada ciclo deja dos crestas: 60 × 2 = 120.'),
  q('¿Por qué un cargador puede dar un toque después de desconectarlo?', ['Su condensador sigue cargado', 'Le queda corriente en el cable', 'El transformador genera solo'], 'Por eso no se abren fuentes de pared, aunque estén desconectadas.')
] },
{ c: 12, id: 'regulador', name: 'El regulador 7805', sub: 'Entra lo que sea entre 7 y 25 V y salen 5 V.', kind: 'reg', steps: [
  { t: 'comp', h: 'Cinco voltios, siempre', p: 'Tres patas: entrada, tierra y salida. Lo que sobra lo convierte en calor, y por eso tiene una lengüeta de metal.', goal: 'Toca la salida.', s: { kind: 'reg', spots: [{ p: [-1.4, .8, .6], n: 'A' }, { p: [0, .1, .6], n: 'B' }, { p: [1.4, .8, .6], n: 'C', ok: 1 }] }, yes: 'De frente: entrada, tierra, salida.', no: 'Esa no. Con las letras hacia ti, la salida es la de la derecha.' },
  sit('1. El regulador', 'Un toque lo pone.', 'Pon la entrada en la columna 3.', REG, ['d3', 'e3', 'c3', 'b3'], 'Entrada 3, tierra 4, salida 5.', { preset: [at(R(220), 'a5', 'a8'), at(LED('rojo'), 'b8', 'b11'), at(W(), 'a11', '-11')] }),
  link('2. La entrada', 'Aquí llegan los 9 V.', 'Une el riel rojo + con la columna 3.', W(), '+', 'T3', 'Falta la tierra.'),
  link('3. La tierra', 'Sin ella no sabe desde dónde medir los 5 V.', 'Une la columna 4 con el riel azul −.', W(), 'T4', '-', 'Salida lista: el LED enciende.', { big: 1, show: (ps, S) => [['Salida', volt(S.V('T5'))]] }),
  { t: 'build', h: 'Compruébalo', p: 'El zener servía para poca corriente. Este da hasta 1 A, bien enfriado.', goal: 'Mide las columnas 3 y 5.', meter: 1, live: 1, tools: [], ok: (ps, S, m) => m.has('T3') && m.has('T5'), yes: '9 V a la entrada y 5 V a la salida.' },
  num('Entran 9 V, salen 5 V y pasan 200 mA. ¿Cuántos milivatios se vuelven calor?', 800, 'mW', '(9 − 5) V × 200 mA = 800 mW.', 'El calor es el voltaje que sobra por la corriente.'),
  q('Le pones una batería de 6 V. ¿Salen 5 V?', ['No, necesita unos 2 V de más', 'Sí, 6 es mayor que 5', 'Sí, pero se calienta'], 'Con 6 V salen unos 4. Hay otros reguladores, los de baja caída, que necesitan menos margen.')
] },
{ c: 12, id: 'reto12', name: 'Reto: tu fuente de poder', sub: 'Repara un puente y ordena una fuente completa.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: parpadea a medias', p: 'Este puente solo aprovecha la mitad de la onda.', goal: 'Encuentra lo que falta.', env: AC, show: src, preset: [...load(), ...bridge().filter((_, i) => i !== 1)], free: 1, max: 9, del: ['D'], tools: [D], ok: acOk, yes: 'Faltaba el diodo que lleva el riel azul a la columna 5.', big: 1, hint: 'De cada riel deben salir dos diodos: uno hacia la columna 5 y otro que llega desde la 8.' },
  { t: 'order', h: 'De la pared a tu circuito', p: 'Toca las etapas en el orden en que trabajan.', items: ['Transformador: baja el voltaje y aísla', 'Puente de diodos: endereza', 'Condensador: alisa', 'Regulador: deja 5 V exactos', 'Tu circuito'], yes: 'Casi todos los aparatos con enchufe llevan algo así por dentro.' },
  q('El rizado de tu fuente es muy grande. ¿Qué cambias primero?', ['Pongo un condensador mayor', 'Quito un diodo', 'Pongo un LED más grande'], 'Más capacidad guarda más para el hueco.')
] },
// ---------- clase 13 ----------
{ c: 13, id: 'bobina', name: 'La bobina', sub: 'Un cable enrollado que se vuelve imán.', kind: 'coil', steps: [
  { t: 'comp', h: 'Corriente que atrae', p: 'Toda corriente crea un campo magnético. Al enrollar el cable, los campos se suman. Con un núcleo de hierro, mucho más.', s: { kind: 'coil' } },
  lab('Arma un electroimán', 'La fuerza depende de las vueltas y de la corriente.', 'Levanta 10 clips o más.', [sl('n', 'Vueltas', 10, 200, 10, 30, ''), sl('i', 'Corriente', .1, 1, .1, .2, 'A'), sw('f', 'Núcleo de hierro')], x => { const k = Math.min(16, Math.floor(x.n * x.i * (x.f ? 1 : .05) / 6)); return big(k === 1 ? '1 clip' : `${k} clips`) + `<div class="clips">${'<i></i>'.repeat(k)}</div>`; }, x => Math.floor(x.n * x.i * (x.f ? 1 : .05) / 6) >= 10, 'El hierro multiplica la fuerza. Al cortar la corriente, los clips se caen.'),
  q('Un condensador se opone a que cambie su voltaje. ¿A qué se opone una bobina?', ['A que cambie su corriente', 'A que cambie su color', 'A la corriente continua'], 'Guarda energía en su campo magnético y trata de mantener la corriente como estaba.'),
  q('¿Cómo haces más fuerte un electroimán sin cambiar la batería?', ['Le doy más vueltas al cable sobre hierro', 'Uso un cable más corto', 'Lo pinto de rojo'], 'Cada vuelta suma. Si el cable es muy largo y fino, su resistencia baja la corriente: hay que buscar el equilibrio.')
] },
{ c: 13, id: 'rele', name: 'El relé', sub: 'Un interruptor que mueve un electroimán.', kind: 'relay', steps: [
  { t: 'comp', h: 'Dos circuitos que no se tocan', p: 'La bobina atrae una lengüeta de metal, y la lengüeta cierra otro circuito. Uno pequeño puede mandar a uno grande sin estar conectados.', s: { kind: 'relay' } },
  sit('1. El relé', 'Abajo, la bobina: columnas 5 y 8. Arriba, los contactos: común en la 5, abierto en la 7 y cerrado en la 8.', 'Pon la primera pata en f5.', RLY, ['f5'], 'Montado sobre el canal.', { preset: [at(W(), '+2', 'a2'), at(BTN, 'f2'), at(LED('verde'), 'b10', 'b12'), at(W(), 'a12', '-12')] }),
  link('2. El botón a la bobina', 'El pulsador manda a la bobina.', 'Une la columna 4 con la columna 5 de abajo.', W(), 'T4', 'B5', 'Falta su regreso.'),
  link('3. La bobina al −', 'Este es el circuito pequeño.', 'Une la columna 8 de abajo con el riel azul −.', W(), 'B8', '-', 'La bobina ya puede trabajar.'),
  link('4. El + al común', 'Ahora el circuito grande.', 'Une el riel rojo + con la columna 5 de arriba.', W(), '+', 'T5', 'El común ya tiene 9 V.'),
  link('5. Del contacto abierto a la luz', 'Abierto quiere decir que en reposo no conduce.', 'Une la columna 7 con la 10.', R(), 'T7', 'T10', 'Todo listo.'),
  { t: 'build', h: 'Escucha el clic', p: 'Mira la lengüeta dentro de la caja.', goal: 'Mantén oprimido el pulsador.', live: 1, tools: [], ok: (ps, S) => get(ps, 'RLY')?.pull && live(ps, S, 'LED').some(i => i > .01), yes: 'Ese clic es el mismo que oyes en una direccional de carro antigua o en una estufa eléctrica.', big: 1, show: (ps, S) => [['Bobina', mA(Math.abs(S.I.get(get(ps, 'RLY')) || 0))]] },
  q('¿Qué gana un relé frente a un transistor?', ['Separa por completo los dos circuitos', 'Es más rápido', 'Gasta menos'], 'A cambio es lento, hace ruido y se desgasta.')
] },
{ c: 13, id: 'pico', name: 'El golpe de la bobina', sub: 'Al apagarla, devuelve un pico que daña transistores.', kind: 'coil', steps: [
  { t: 'build', h: 'Míralo pasar', p: 'Un transistor enciende la bobina del relé. Al soltar, la corriente no tiene por dónde seguir y el voltaje salta a decenas de voltios.', goal: 'Oprime y suelta.', live: 1, tools: [], preset: coil(), ok: (ps, S) => S.spikes > 0, yes: 'Ese pico golpeó al transistor. Uno aguanta; muchos lo matan.', show: (ps, S) => [['Picos', String(S.spikes), S.spikes && S.t - S.spikeT < 1 ? 'alert' : '']] },
  link('Dale una salida', 'Un diodo al revés sobre la bobina. Cuando todo va bien no hace nada; al apagar, la corriente da vueltas por él hasta gastarse.', 'Ánodo en la columna 11 de abajo, franja en la 8 de abajo.', D, 'B11', 'B8', 'La franja mira al +. Se llama diodo de rueda libre.'),
  { t: 'build', h: 'Prueba otra vez', p: 'Mismo circuito, ahora protegido.', goal: 'Oprime, suelta y comprueba que no hay picos.', live: 1, tools: [], enter: ps => { btn(ps).used = false; }, ok: (ps, S) => released(ps) && S.spikes === 0 && S.t > .5, yes: 'Cero picos. Toda bobina que maneje un transistor lleva su diodo: relés, motores y electroválvulas.', show: (ps, S) => [['Picos', String(S.spikes)]] },
  q('¿Hacia dónde mira la franja del diodo de rueda libre?', ['Hacia el +, para que en reposo no conduzca', 'Hacia el −', 'Da igual'], 'Si lo pones al derecho, haces un cortocircuito cuando el transistor abre.')
] },
{ c: 13, id: 'reto13', name: 'Reto: rojo o verde', sub: 'Usa los dos contactos de un relé.', kind: 'star', steps: [
  { t: 'build', h: 'Una luz para cada estado', p: 'Ya funciona la luz verde al oprimir. El contacto cerrado, en la columna 8 de arriba, está libre.', goal: 'Agrega una luz roja que encienda al soltar.', preset: change(), free: 1, max: 9, tools: [LED('rojo'), W()], ok: changeOk, yes: 'Así funciona un timbre de ocupado: siempre hay una luz, y nunca las dos.', big: 1, hint: 'El LED rojo va de la columna 8 a la 11 o 12 de arriba, y de ahí un cable al −. Comparte la resistencia con el verde.' },
  q('El relé hace clic pero la luz no enciende. ¿Dónde buscas?', ['En el lado de los contactos', 'En la bobina', 'En el pulsador'], 'El clic prueba que la bobina trabaja. La falla está en el otro circuito.'),
  q('¿Qué es el contacto normalmente cerrado?', ['El que conduce cuando la bobina está apagada', 'El que siempre conduce', 'El que se daña primero'], 'Sirve, por ejemplo, para que una luz de emergencia encienda cuando se va la energía.')
] },
// ---------- clase 14 ----------
{ c: 14, id: 'pnp', name: 'El transistor PNP', sub: 'El espejo del NPN: se abre al bajar la base.', kind: 'npn', steps: [
  { t: 'comp', h: 'Todo al revés', p: 'El 2N3906 es la pareja del 2N3904. Su emisor va al + y se abre cuando la base baja hacia el −.', s: { kind: 'pnp' } },
  link('La orden es un −', 'El emisor ya está en el + y el LED en el colector. Falta la base.', 'Une la columna 7 con la columna 2.', R(10000), 'T7', 'T2', 'El pulsador llevará la base hacia el −.', { preset: pnp() }),
  { t: 'build', h: 'Pruébalo', p: 'Al oprimir, la corriente sale de la base.', goal: 'Mantén oprimido.', live: 1, tools: [], ok: (ps, S) => pressed(ps) && live(ps, S, 'LED').some(i => i > .01), yes: 'El PNP corta o abre el lado del +. El NPN, el del −.', big: 1 },
  q('¿Cuándo está cerrado un PNP?', ['Cuando la base está al mismo voltaje que el emisor', 'Cuando la base está en el −', 'Cuando no tiene colector'], 'Necesita 0,7 V de diferencia, pero hacia abajo.'),
  q('Quieres que una pieza tenga siempre una pata en el −. ¿Con qué la controlas?', ['Con un PNP, desde el lado del +', 'Con un NPN, desde el lado del −', 'Con una resistencia'], 'Se llama interruptor del lado alto.')
] },
{ c: 14, id: 'darlington', name: 'Un sensor de tacto', sub: 'Dos transistores en cadena sienten tu dedo.', kind: 'npn', steps: [
  lab('Multiplicar dos veces', 'Un transistor multiplica por 150. Si su salida alimenta la base de otro, las ganancias se multiplican.', 'Usa dos y llega a 15 mA.', [pickOne('n', 'Transistores', ['Uno', 'Dos'], 0), sl('i', 'Corriente del dedo', 0, 8, 1, 2, 'µA')], x => { const c = Math.min(15, x.i * (x.n ? 22500 : 150) / 1000); return big(mA(c / 1000), `${x.i} µA × ${x.n ? '150 × 150' : '150'}`) + `<div class="pic">${lamp(c > 1, c > 10 ? '#ff3b3f' : '#f0a5a5', 60)}</div>`; }, x => x.n === 1 && x.i * 22.5 >= 15, 'Con una millonésima de amperio ya enciende. Este arreglo se llama Darlington.'),
  { t: 'build', h: 'Con uno solo', p: 'El pulsador hace de dedo: une el + con la base a través de 1 MΩ, como la piel. El primer transistor apenas enciende el LED.', goal: 'Mantén oprimido y mira qué tan débil es.', live: 1, tools: [], preset: [at(NPN, 'd5'), at(NPN, 'd9'), at(W(), '+2', 'a2'), at(BTN, 'f2'), at(R(1e6), 'b4', 'b6'), at(R(), '+13', 'a13'), at(LED('verde'), 'c13', 'c11'), at(W(), 'a9', '-9'), at(W(), 'b7', 'b11'), at(W(), 'a5', '-5')], ok: (ps, S) => pressed(ps) && live(ps, S, 'LED').some(i => i > .0005), yes: 'Poco más de 1 mA. Casi no se ve.' },
  { t: 'build', h: 'Encadénalos', p: 'El emisor del primero, en la columna 5, debe alimentar la base del segundo, en la 10.', goal: 'Quita el cable de la columna 5 al − y une la 5 con la 10. Luego oprime.', live: 1, free: 1, max: 9, del: ['W'], tools: [W()], ok: (ps, S) => pressed(ps) && live(ps, S, 'LED').some(i => i > .01), yes: 'El mismo dedo, a todo brillo.', big: 1, hint: 'Toca el cable negro o de color que va de la columna 5 al riel azul y quítalo. Después pon uno de la 5 a la 10.' },
  q('¿Qué precio tiene un Darlington?', ['Su base necesita unos 1,4 V en vez de 0,7', 'Necesita dos baterías', 'Solo funciona con luz'], 'Son dos uniones en fila: 0,7 + 0,7.')
] },
{ c: 14, id: 'mosfet', name: 'El MOSFET', sub: 'Un transistor que se abre con voltaje, no con corriente.', kind: 'npn', steps: [
  { t: 'comp', h: 'Una puerta sin consumo', p: 'El 2N7000 tiene fuente, puerta y drenador. La puerta está aislada: basta ponerle voltaje, y casi no gasta corriente.', s: { kind: 'mos' } },
  { t: 'build', h: 'Algo raro pasa', p: 'Al oprimir, la puerta recibe 9 V.', goal: 'Oprime, suelta y mira el LED.', live: 1, tools: [], preset: mos(), ok: (ps, S) => released(ps) && live(ps, S, 'LED').some(i => i > .003), yes: 'Sigue encendido. La puerta es como un condensador diminuto: quedó cargada y nadie la vacía.' },
  link('Una salida para la puerta', 'Una resistencia grande la descarga cuando sueltas. Se llama resistencia de bajada, o pull-down.', 'Une la columna 7 con el riel azul −.', R(100000), 'T7', '-', 'Ahora la puerta siempre sabe dónde está.'),
  { t: 'build', h: 'Ahora sí', p: 'Oprime y suelta otra vez.', goal: 'Comprueba que se apaga al soltar.', live: 1, tools: [], enter: ps => { btn(ps).used = false; }, ok: (ps, S) => released(ps) && live(ps, S, 'LED').every(dark) && S.t > .5, yes: 'Nunca dejes una puerta al aire: se enciende sola con solo acercar la mano.' },
  q('¿Por qué los MOSFET mandan en los equipos de hoy?', ['Su puerta casi no gasta y calientan poco', 'Son los únicos que amplifican', 'No necesitan batería'], 'Un procesador tiene miles de millones de ellos.')
] },
{ c: 14, id: 'reto14', name: 'Reto: elige tu llave', sub: 'Repara un PNP y arma un interruptor con MOSFET.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: no responde', p: 'Es el circuito del PNP. Oprimes y no pasa nada.', goal: 'Apagado al soltar, encendido al oprimir.', preset: [...pnp().slice(0, 6), at(W(), 'a4', '+4'), at(R(10000), 'b7', 'b2')], free: 1, max: 9, meter: 1, del: ['W'], tools: [W()], ok: ps => { const a = probe(ps), b = probe(ps, { on: true }); return a.leds.length > 0 && a.leds.every(dark) && b.leds.every(good); }, yes: 'El pulsador llevaba la base al +, y un PNP pide lo contrario.', hint: 'Al oprimir, la base debe bajar hacia el −. Mira a qué riel va el cable de la columna 4.' },
  { t: 'build', h: 'Con MOSFET', p: 'Arma una luz con pulsador que no se quede pegada.', goal: 'Encendida al oprimir y apagada al soltar.', new: 1, free: 1, live: 1, max: 2, tools: [MOS, BTN, R(470), R(100000), LED('azul'), W()], enter: () => {}, ok: (ps, S) => { const b = btn(ps), i = live(ps, S, 'LED'); if (!b || !has(ps, 'MOS') || !i.length) return false; if (b.on && good(i[0])) b.saw = true; return !!b.saw && !b.on && i.every(dark) && all(ps, 'R').some(r => r.ohm > 1e4 && net(r.a) !== net(r.b)); }, yes: 'Ya puedes mandar casi cualquier cosa de poca potencia.', big: 1, hint: 'Fuente al −, drenador al LED con 470 Ω desde el +. Pulsador del + a la puerta y 100 kΩ de la puerta al −. Después oprime y suelta.' },
  q('Necesitas encender algo con una señal que casi no da corriente. ¿Qué eliges?', ['Un MOSFET', 'Un relé directo', 'Un LED'], 'La puerta solo pide voltaje.')
] },
// ---------- clase 15 ----------
{ c: 15, id: 'motor', name: 'El motor', sub: 'Bobinas e imanes que se empujan hasta girar.', kind: 'motor', steps: [
  { t: 'comp', h: 'Electricidad en movimiento', p: 'Por dentro, una bobina se vuelve imán y otro imán la empuja. Justo antes de detenerse, la corriente cambia de sentido y el empujón sigue.', s: { kind: 'motor' } },
  link('Conéctalo', 'Un motor de corriente continua no tiene lado: si lo volteas, gira al revés.', 'Une las columnas 4 y 7.', MOT, 'T4', 'T7', 'Listo para arrancar.', { preset: [at(W(), '+2', 'a2'), at(BTN, 'f2'), at(W(), 'a7', '-7')] }),
  { t: 'build', h: 'El arranque pide más', p: 'Quieto, el motor deja pasar mucha corriente. Al girar, empuja en contra y la corriente baja.', goal: 'Arráncalo y mantenlo hasta que tome velocidad.', live: 1, tools: [], ok: ps => get(ps, 'MOT')?.w > 5, yes: '150 mA al arrancar y unos 56 cuando ya gira. Si lo frenas con el dedo, vuelve a pedir el máximo.', show: (ps, S) => [['Corriente', mA(Math.abs(S.I.get(get(ps, 'MOT')) || 0))], ['Velocidad', Math.round(Math.abs(get(ps, 'MOT')?.w || 0) / 5.7 * 100) + ' %']] },
  q('¿Por qué no se conecta un motor a la salida de un chip?', ['Pide mucha más corriente de la que el chip puede dar', 'Gira demasiado rápido', 'El chip tiene el voltaje al revés'], 'Siempre va un transistor en el medio.'),
  q('¿Cómo haces que gire para el otro lado?', ['Intercambio sus dos cables', 'Bajo el voltaje', 'Lo pongo de cabeza'], 'La corriente pasa en el otro sentido y el empujón también.')
] },
{ c: 15, id: 'motormos', name: 'Un motor con MOSFET', sub: 'El circuito que llevan carros de juguete y ventiladores.', kind: 'motor', steps: [
  sit('1. El MOSFET', 'El pulsador y la resistencia de la puerta ya están puestos.', 'Pon la fuente en la columna 6.', MOS, ['d6', 'c6', 'e6'], 'Fuente 6, puerta 7, drenador 8.', { preset: fan().slice(2, 7) }),
  link('2. La fuente al −', 'El camino grande termina aquí.', 'Une la columna 6 con el riel azul −.', W(), 'T6', '-', 'Salida lista.'),
  link('3. El motor', 'Del + al drenador. La columna 11 ya está en el +.', 'Une las columnas 11 y 8.', MOT, 'T11', 'T8', 'Funcionaría, pero un motor también es una bobina.'),
  link('4. El diodo de protección', 'Al revés, sobre el motor.', 'Ánodo en la columna 8, franja en la 11.', D, 'T8', 'T11', 'Protegido.'),
  { t: 'build', h: 'A volar', p: 'La puerta casi no gasta: todo lo mueve el MOSFET.', goal: 'Arranca el motor, suelta y comprueba que no hay picos.', live: 1, tools: [], ok: (ps, S) => { const m = get(ps, 'MOT'); if (m.w > 5) m.fast = true; return m.fast && released(ps) && !S.spikes; }, yes: 'Transistor, diodo y pull-down: la receta completa.', big: 1, show: (ps, S) => [['Motor', mA(Math.abs(S.I.get(get(ps, 'MOT')) || 0))], ['Picos', String(S.spikes)]] },
  num('Un motor pide 150 mA al arrancar y tienes tres en paralelo. ¿Cuántos miliamperios debe aguantar el transistor?', 450, 'mA', '150 × 3 = 450 mA. El 2N7000 no alcanza: se busca uno de potencia.')
] },
{ c: 15, id: 'pwm', name: 'Velocidad a pulsos: PWM', sub: 'Encender y apagar muy rápido para regular.', kind: 'wave', steps: [
  lab('Encendido a ratos', 'En lugar de bajar el voltaje, se enciende y apaga cientos de veces por segundo. Lo que importa es qué parte del tiempo pasa encendido.', 'Deja el motor al 25 %.', [sl('d', 'Tiempo encendido', 0, 100, 5, 80, '%')], x => plot([{ f: u => (u * 5) % 1 < x.d / 100 ? 9 : 0, c: K.RED }, { f: () => 9 * x.d / 100, c: K.TEAL, n: 'Promedio' }].map((s, i) => ({ ...s, n: i ? 'Promedio' : 'Señal' })), { lo: -.5, hi: 10, marks: [0, 9] }) + big(volt(9 * x.d / 100), 'en promedio'), x => x.d === 25, 'El motor siente unos 2,3 V, y el transistor casi no se calienta porque está del todo abierto o del todo cerrado.'),
  num('Con 9 V y 40 % de tiempo encendido, ¿cuál es el voltaje promedio?', 3.6, 'V', '9 × 0,4 = 3,6 V.'),
  q('¿Por qué no se usa una resistencia para frenar un motor?', ['La energía que sobra se vuelve calor en ella', 'El motor no gira con resistencias', 'Las resistencias cambian el sentido'], 'Con PWM casi no se desperdicia nada.'),
  q('Atenúas un LED con PWM a 2 Hz. ¿Qué ves?', ['Parpadea: es muy lento para engañar al ojo', 'Brilla a la mitad', 'Se quema'], 'Hacen falta más de 100 Hz para que se vea continuo.')
] },
{ c: 15, id: 'puenteh', name: 'El puente H', sub: 'Cuatro llaves para ir hacia adelante y hacia atrás.', kind: 'motor', steps: [
  lab('Dos en diagonal', 'Con las llaves en diagonal, la corriente atraviesa el motor en un sentido o en el otro.', 'Haz que gire hacia un lado y después hacia el otro.', [sw('a', 'A'), sw('b', 'B'), sw('c', 'C'), sw('d', 'D')], (x, m, t) => { const short = (x.a && x.c) || (x.b && x.d), f = x.a && x.d && !x.b && !x.c, r = x.b && x.c && !x.a && !x.d; return hbridge(x, t) + big(short ? '¡Cortocircuito!' : f ? 'Gira a la derecha' : r ? 'Gira a la izquierda' : (x.a && x.b) || (x.c && x.d) ? 'Frenado' : 'Quieto', short ? 'Dos llaves del mismo lado unen el + con el −' : ''); }, (x, m) => { if (x.a && x.d && !x.b && !x.c) m.f = 1; if (x.b && x.c && !x.a && !x.d) m.r = 1; return m.f && m.r; }, 'A con D hacia un lado, B con C hacia el otro.', { anim: 1 }),
  q('¿Qué combinación nunca debe ocurrir?', ['A y C cerradas al mismo tiempo', 'A y D cerradas al mismo tiempo', 'Todas abiertas'], 'Están en la misma columna: unen el + con el −.'),
  q('En la práctica, ¿qué se usa para hacerlo?', ['Un chip que ya trae las cuatro llaves y los diodos', 'Cuatro pulsadores', 'Dos baterías'], 'Por ejemplo, el L293D o el TB6612. Los carritos robot llevan uno.')
] },
{ c: 15, id: 'reto15', name: 'Reto: taller de motores', sub: 'Un ventilador que quema transistores.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: quema transistores', p: 'Funciona, pero cada semana hay que cambiar el MOSFET.', goal: 'Agrega lo que falta para que no vuelva a pasar.', preset: fan(), free: 1, max: 9, del: ['D'], tools: [D, R(470)], ok: ps => { const m = get(ps, 'MOT'); return freewheel(ps, m) && !probe(ps, { on: true }).r.short && Math.abs(probe(ps, { on: true }).r.I.get(probe(ps, { on: true }).c.find(p => p.type === 'MOT')) ?? 1) >= 0; }, yes: 'Sin el diodo, cada apagado le daba un golpe de voltaje.', big: 1, hint: 'Un diodo sobre el motor, entre las columnas 8 y 11, con la franja hacia el +.' },
  q('Un motor con PWM hace un pitido agudo. ¿Qué lo causa?', ['La frecuencia del PWM está en el rango que oímos', 'El diodo está al revés', 'El motor tiene aire'], 'Subiéndola por encima de 20 000 Hz deja de oírse.'),
  num('Un motor recibe 6 V en promedio de una batería de 9,6 V. ¿Qué porcentaje de PWM tiene?', 62.5, '%', '6 ÷ 9,6 = 0,625, es decir, 62,5 %.')
] },
// ---------- clase 16 ----------
{ c: 16, id: 'temperatura', name: 'Sentir la temperatura', sub: 'El termistor cambia con el calor.', kind: 'ntc', steps: [
  { t: 'comp', h: 'Más calor, menos ohmios', p: 'Un termistor NTC mide 10 kΩ a 25 grados. Al calentarse, su resistencia baja mucho.', s: { kind: 'ntc' } },
  link('Hazlo voltaje', 'Otra vez el divisor: una resistencia fija y una que cambia.', 'Une la columna 4 con el riel azul −.', NTC, 'T4', '-', 'A 25 grados las dos son iguales: 4,5 V.', { preset: [at(R(10000), '+4', 'a4')], show: (ps, S) => [['Columna 4', volt(S.V('T4'))]] }),
  { t: 'build', h: 'Caliéntalo', p: 'Mueve la temperatura y mira el voltaje.', goal: 'Baja la columna 4 a menos de 3 V.', live: 1, tools: [], ok: (ps, S) => S.V('T4') < 3, yes: 'Pasados los 40 grados. Cada voltaje corresponde a una temperatura.', show: (ps, S) => [['Columna 4', volt(S.V('T4'))]] },
  q('Cambias de lugar el termistor y la resistencia fija. ¿Qué pasa al calentar?', ['El voltaje sube en vez de bajar', 'Nada cambia', 'El termistor se daña'], 'El divisor queda al revés. Sirve para elegir hacia dónde se mueve la señal.'),
  q('NTC significa que su resistencia...', ['baja cuando sube la temperatura', 'sube cuando sube la temperatura', 'no cambia'], 'Son las siglas en inglés de coeficiente de temperatura negativo.')
] },
{ c: 16, id: 'comparador', name: 'El comparador', sub: 'Un chip que responde cuál voltaje es mayor.', kind: 'op', steps: [
  lab('¿Quién es mayor?', 'Tiene dos entradas, + y −. Si la + gana, la salida sube. Si pierde, baja. No hay punto medio.', 'Haz que la salida cambie dos veces.', [sl('a', 'Entrada +', 0, 9, .1, 3, 'V'), sl('b', 'Entrada −', 0, 9, .1, 5, 'V')], (x, m) => { const o = x.a > x.b; return `<div class="brain"><div class="pic">${lamp(o, '#ff3b3f', 90)}</div><p><b>${o ? 'Salida alta' : 'Salida baja'}</b><span>${n1(x.a)} V ${o ? '>' : '<'} ${n1(x.b)} V</span></p></div>`; }, (x, m) => { const o = x.a > x.b; if (m.o !== undefined && m.o !== o) m.n = (m.n || 0) + 1; m.o = o; return m.n >= 2; }, 'Una diferencia de milésimas de voltio le alcanza para decidir.'),
  sit('1. El LM358', 'Trae dos amplificadores. Hoy usamos uno como comparador: salida en la pata 1, entrada − en la 2 y entrada + en la 3.', 'Pon la pata 1 en f6.', OP, ['f6'], 'Las columnas 6, 7, 8 y 9 de abajo son las patas 1 a 4.', { preset: [...sense(), ...glow()] }),
  link('2. Energía', 'La pata 8 queda arriba, en la columna 6.', 'Une el riel rojo + con la columna 6 de arriba.', W(), '+', 'T6', 'Falta el −.'),
  link('3. Tierra', 'La pata 4 es la última de abajo.', 'Une la columna 9 de abajo con el riel azul −.', W(), 'B9', '-', 'El chip ya tiene energía.'),
  link('4. El sensor a la entrada −', 'El termistor está en la columna 2.', 'Une la columna 2 con la 7 de abajo.', W(), 'T2', 'B7', 'Al calentar, este voltaje baja.'),
  link('5. La referencia a la entrada +', 'Dos resistencias iguales dejan 4,5 V en la columna 12.', 'Une la columna 12 con la 8 de abajo.', W(), 'T12', 'B8', 'Ya hay algo contra qué comparar.'),
  { t: 'build', h: 'Cruza el límite', p: 'La referencia equivale a 25 grados.', goal: 'Calienta hasta que el LED avise.', live: 1, tools: [], ok: (ps, S) => S.V('T2') < S.V('T12') && live(ps, S, 'LED').some(i => i > .005), yes: 'De un sensor que cambia poco a poco salió una decisión: sí o no.', big: 1, show: (ps, S) => [['Sensor', volt(S.V('T2'))], ['Referencia', volt(S.V('T12'))]] },
  q('¿Cómo cambias la temperatura a la que avisa?', ['Cambio el voltaje de referencia', 'Cambio el color del LED', 'Cambio la batería'], 'Con un potenciómetro en la referencia tienes una perilla de ajuste.')
] },
{ c: 16, id: 'termostato', name: 'Decidir sin temblar', sub: 'Dos límites evitan que todo se prenda y apague sin parar.', kind: 'clock', steps: [
  lab('Un calentador indeciso', 'Con un solo límite, cerca de los 20 grados el calentador se enciende y apaga sin parar. Con dos, espera: enciende por debajo de 18 y apaga por encima de 22.', 'Con dos límites, baja hasta encenderlo y sube hasta apagarlo.', [pickOne('m', 'Límites', ['Uno', 'Dos'], 0), sl('t', 'Temperatura', 14, 26, .5, 21, '°')], (x, m) => `<div class="brain"><div class="pic">${lamp(m.on, '#ff8a1f', 90)}</div><p><b>${m.on ? 'Calentando' : 'Apagado'}</b><span>${m.ch || 0} ${m.ch === 1 ? 'cambio' : 'cambios'}</span></p></div>`, (x, m) => { const was = !!m.on; if (x.m !== m.m) { m.m = x.m; m.hi = m.lo = 0; } m.on = x.m ? (x.t < 18 ? true : x.t > 22 ? false : was) : x.t < 20; if (m.on !== was) { m.ch = (m.ch || 0) + 1; if (x.m) m.on ? m.lo = 1 : m.hi = m.lo; } return x.m === 1 && m.lo && m.hi; }, 'Esa distancia entre los dos límites se llama histéresis.'),
  q('¿Dónde ya habías visto dos límites?', ['En el 555: enciende en 1/3 y apaga en 2/3', 'En la ley de Ohm', 'En el LED'], 'Entre los dos límites recuerda lo que estaba haciendo.'),
  q('Una luz automática parpadea al atardecer. ¿Qué le falta?', ['Histéresis', 'Un LED más grande', 'Otra batería'], 'La luz pasa despacio por el límite y el ruido la hace cruzar muchas veces.')
] },
{ c: 16, id: 'reto16', name: 'Reto: avisos', sub: 'Una alarma que avisa al revés, y una tuya.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: avisa cuando hace frío', p: 'Debería encender con calor y hace lo contrario.', goal: 'Apagada a 15 grados y encendida a 48.', preset: [...sense(), ...glow(), ...power(), at(W(), 'c2', 'j8'), at(W(), 'c12', 'j7')], free: 1, meter: 1, max: 12, del: ['W'], tools: [W()], ok: heatOk, yes: 'Las dos entradas estaban cambiadas. Basta cruzarlas para invertir la respuesta.', big: 1, hint: 'El sensor, en la columna 2, debe ir a la entrada −, en la columna 7 de abajo. La referencia, a la + en la 8.' },
  q('Quieres que una luz encienda de noche con LDR y comparador. ¿Qué cambias?', ['Solo el sensor: la LDR en lugar del termistor', 'Todo el circuito', 'El comparador por un 555'], 'Sensor, referencia y comparador: la misma receta sirve para luz, calor, humedad o peso.'),
  q('Las dos entradas de un comparador tienen casi el mismo voltaje. ¿Qué hace la salida?', ['Puede temblar entre alto y bajo', 'Se queda en la mitad', 'Se apaga el chip'], 'Cualquier ruido inclina la balanza.')
] },
// ---------- clase 17 ----------
{ c: 17, id: 'ganar', name: 'Amplificar', sub: 'Hacer grande una señal pequeña sin deformarla.', kind: 'op', steps: [
  lab('La ganancia', 'Ganancia es cuántas veces crece la señal. Si pides más voltaje del que da la batería, la onda se recorta.', 'Amplifica todo lo posible sin recortar.', [sl('g', 'Ganancia', 1, 20, 1, 2, '×')], x => plot([{ f: u => .5 * Math.sin(u * Math.PI * 4), c: K.GREY, n: 'Entrada', w: 2.5 }, { f: u => Math.max(-4.5, Math.min(4.5, x.g * .5 * Math.sin(u * Math.PI * 4))), c: x.g > 9 ? K.RED : K.TEAL, n: x.g > 9 ? 'Recortada' : 'Salida' }], { lo: -5, hi: 5, marks: [-4.5, 0, 4.5] }), x => x.g === 9, '0,5 V × 9 = 4,5 V: justo el límite. Recortar es lo que hace sonar áspera una guitarra con distorsión.'),
  q('Un micrófono da 10 mV y necesitas 1 V. ¿Qué ganancia usas?', ['100', '10', '1000'], '1 V son 1000 mV, y 1000 ÷ 10 = 100.'),
  num('Una señal de 0,2 V pasa por una ganancia de 15. ¿Cuántos voltios salen?', 3, 'V', '0,2 × 15 = 3 V.'),
  q('¿De dónde sale la energía de la señal grande?', ['De la batería', 'De la señal pequeña', 'Del aire'], 'El amplificador no crea energía: usa la señal como molde para la corriente de la batería.')
] },
{ c: 17, id: 'seguidor', name: 'El seguidor', sub: 'Copia un voltaje y le pone músculo.', kind: 'op', steps: [
  { t: 'build', h: 'Un voltaje débil', p: 'Dos resistencias de 47 kΩ dejan 4,5 V en la columna 2.', look: 1, preset: [at(R(47000), '+2', 'a2'), at(R(47000), 'b2', '-3')], show: (ps, S) => [['Columna 2', volt(S.V('T2'))]] },
  link('Pídele corriente', 'Conecta una carga de 1 kΩ.', 'Une la columna 2 con el riel azul −.', R(1000), 'T2', '-', 'Se desplomó a 0,2 V. Ese divisor no tiene fuerza.', { show: (ps, S) => [['Columna 2', volt(S.V('T2'))]] }),
  link('Pon un seguidor en el medio', 'El LM358 mira la columna 2 sin gastarle nada y mueve su salida hasta igualarla. Para eso, la salida se une con la entrada −.', 'Une las columnas 6 y 7 de abajo.', W(), 'B6', 'B7', '4,5 V también con la carga puesta. La fuerza la pone el chip.', { preset: [at(R(47000), '+2', 'a2'), at(R(47000), 'b2', '-3'), ...power(), at(W(), 'c2', 'j8'), at(R(1000), 'h6', 'h3'), at(W(), 'j3', '-4')], show: (ps, S) => [['Columna 2', volt(S.V('T2'))], ['Salida', volt(S.V('B6'))]] }),
  q('¿Qué hace el cable entre la salida y la entrada −?', ['Le cuenta al chip cómo va, para que se corrija', 'Apaga el chip', 'Duplica el voltaje'], 'Eso es realimentación negativa: la idea más importante de los amplificadores.'),
  q('¿Cuánto amplifica un seguidor?', ['1: sale lo mismo que entra', '0', '100'], 'No agranda el voltaje. Agranda la corriente disponible.')
] },
{ c: 17, id: 'noinversor', name: 'Ganancia a tu medida', sub: 'Dos resistencias deciden cuánto se amplifica.', kind: 'op', steps: [
  lab('La fórmula', 'Si solo una parte de la salida vuelve a la entrada −, el chip tiene que subir más para igualarlas. Ganancia = 1 + R2 ÷ R1.', 'Consigue una ganancia de 5.', [sl('b', 'R2', 10, 100, 10, 10, 'kΩ'), sl('a', 'R1', 10, 50, 10, 10, 'kΩ')], x => big(`1 + ${x.b} ÷ ${x.a} = ${n1(1 + x.b / x.a, 2)}`), x => Math.abs(1 + x.b / x.a - 5) < .01, 'R2 cuatro veces mayor que R1. El 1 siempre está: es el seguidor.'),
  link('1. R1 al −', 'En la columna 2 hay 1 V. Vamos a amplificarlo.', 'Une la columna 7 de abajo con la 4 de abajo, que ya va al −.', R(10000), 'B7', 'B4', 'Esta es la parte que vuelve.', { preset: [at(R(8200), '+2', 'a2'), at(R(1000), 'b2', '-3'), ...power(), at(W(), 'c2', 'j8'), at(W(), 'j4', '-5')] }),
  link('2. R2 desde la salida', 'Con 22 kΩ, la ganancia es 1 + 22 ÷ 10.', 'Une las columnas 6 y 7 de abajo.', R(22000), 'B6', 'B7', 'Entra 1 V y salen 3,1. Ganancia de 3,2.', { show: (ps, S) => [['Entrada', volt(S.V('T2'))], ['Salida', volt(S.V('B6'))]] }),
  { t: 'build', h: 'Mide las tres', p: 'El chip hace lo necesario para que sus dos entradas queden iguales.', goal: 'Mide las columnas 8, 7 y 6 de abajo.', meter: 1, live: 1, tools: [], ok: (ps, S, m) => ['B8', 'B7', 'B6'].every(x => m.has(x)), yes: 'Las dos entradas tienen 1 V. Esa es la regla de oro de los operacionales.' },
  num('R2 es de 90 kΩ y R1 de 10 kΩ. ¿Cuál es la ganancia?', 10, '×', '1 + 90 ÷ 10 = 10.')
] },
{ c: 17, id: 'reto17', name: 'Reto: señal clara', sub: 'Un amplificador que perdió el control.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: siempre al máximo', p: 'Entra 1 V y debería salir cerca de 3. Mide la salida, en la columna 6 de abajo: está pegada arriba.', goal: 'Devuélvele el control.', preset: [at(R(8200), '+2', 'a2'), at(R(1000), 'b2', '-3'), ...power(), at(W(), 'c2', 'j8'), at(R(10000), 'h7', 'h4'), at(W(), 'j4', '-5')], free: 1, live: 1, meter: 1, max: 9, tools: [R(22000), W()], ok: (ps, S) => S.V('B6') > 2.6 && S.V('B6') < 3.6, yes: 'Sin la resistencia de regreso, el chip no sabe cuándo parar.', show: (ps, S) => [['Salida', volt(S.V('B6'))]], hint: 'Falta R2: va de la salida, columna 6, a la entrada −, columna 7.' },
  q('Un amplificador de ganancia 10 alimentado con 9 V recibe 2 V. ¿Qué sale?', ['Lo máximo que puede, unos 7,5 V', '20 V', '2 V'], 'No puede pasar de su alimentación. El LM358 se queda 1,5 V por debajo.'),
  q('¿Cuál es la diferencia entre usar el LM358 como comparador y como amplificador?', ['La realimentación: con ella amplifica, sin ella decide', 'El color del chip', 'El voltaje de la batería'], 'El mismo chip, un cable de diferencia.')
] },
// ---------- clase 18 ----------
{ c: 18, id: 'binario', name: 'Contar con ceros y unos', sub: 'Así guardan los números todas las máquinas.', kind: 'gate', steps: [
  lab('Cuatro interruptores', 'En lo digital solo hay dos valores: 1 es voltaje y 0 es nada. Cada lugar vale el doble que el de su derecha.', 'Escribe el número 11.', [sw('a', '8'), sw('b', '4'), sw('c', '2'), sw('d', '1')], x => bits(x.a * 8 + x.b * 4 + x.c * 2 + x.d) + big(String(x.a * 8 + x.b * 4 + x.c * 2 + x.d)), x => x.a * 8 + x.b * 4 + x.c * 2 + x.d === 11, '8 + 2 + 1 = 11. En binario se escribe 1011.'),
  num('¿Qué número es 1010 en binario?', 10, '', '8 + 2 = 10.', 'Los lugares valen 8, 4, 2 y 1.'),
  q('¿Cuántos números distintos caben en 8 bits?', ['256', '8', '16'], 'Cada bit duplica: 2 × 2 × 2… ocho veces. Ocho bits son un byte.'),
  q('¿Por qué se usan dos valores y no diez?', ['Es fácil distinguir con o sin voltaje, aunque haya ruido', 'Porque las máquinas no conocen el 9', 'Porque gasta menos cable'], 'Una señal de 8,2 V sigue siendo un 1 clarísimo.')
] },
{ c: 18, id: 'compuertas', name: 'Las compuertas', sub: 'Pequeñas reglas de sí y no.', kind: 'gate', steps: [
  lab('Cinco reglas', 'AND pide las dos. OR se conforma con una. XOR quiere que sean distintas. NAND y NOR dicen lo contrario de AND y OR.', 'Enciende la salida con AND, con OR y con XOR.', [pickOne('g', 'Compuerta', ['AND', 'OR', 'XOR', 'NAND', 'NOR'], 0), sw('a', 'A'), sw('b', 'B')], x => { const f = GATES[['AND', 'OR', 'XOR', 'NAND', 'NOR'][x.g]].f, o = f(!!x.a, !!x.b); return `<div class="two">${truth([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [a, b, f(!!a, !!b)]), ['A', 'B', 'Salida'], x.a * 2 + x.b)}<div class="pic">${lamp(o, '#ff3b3f', 90)}</div></div>`; }, (x, m) => { const g = ['AND', 'OR', 'XOR', 'NAND', 'NOR'][x.g]; if (GATES[g].f(!!x.a, !!x.b)) m[g] = 1; return m.AND && m.OR && m.XOR; }, 'La tabla que resume cada regla se llama tabla de verdad.'),
  q('Una lavadora arranca solo si la puerta está cerrada y el botón oprimido. ¿Qué compuerta es?', ['AND', 'OR', 'XOR'], 'Las dos condiciones tienen que cumplirse.'),
  q('Una alarma suena si se abre la puerta o la ventana. ¿Qué compuerta es?', ['OR', 'AND', 'NAND'], 'Con una de las dos basta.'),
  q('¿Qué sale de una NAND con las dos entradas en 1?', ['0', '1', 'Depende'], 'Es una AND negada.')
] },
{ c: 18, id: 'chipand', name: 'Cuatro AND en un chip', sub: 'Dos botones y una sola luz que los exige a ambos.', kind: 'gate', steps: [
  { t: 'comp', h: 'Catorce patas', p: 'El CD4081 trae cuatro compuertas AND. La 7 es el − y la 14, el +. La primera compuerta usa las patas 1 y 2 de entrada y la 3 de salida.', s: { kind: 'dip', n: 7, name: 'CD4081' } },
  link('1. Energía', 'Los botones ya están puestos. Cada uno tiene una resistencia de 10 kΩ al −, para que al soltar haya un 0 claro.', 'Une el riel rojo + con la columna 1 de arriba.', W(), '+', 'T1', 'La pata 14 ya tiene 9 V.', { preset: [at(G4('AND'), 'f1'), ...two(), ...show1()] }),
  link('2. Tierra', 'La pata 7 es la última de abajo.', 'Une la columna 7 de abajo con el riel azul −.', W(), 'B7', '-', 'El chip está despierto.'),
  link('3. El primer botón', 'Va a la pata 1.', 'Une la columna 10 con la 1, las dos de abajo.', W(), 'B10', 'B1', 'Una entrada lista.'),
  link('4. El segundo botón', 'Va a la pata 2.', 'Une la columna 13 con la 2, las dos de abajo.', W(), 'B13', 'B2', 'Las dos listas.'),
  { t: 'build', h: 'Uno, otro, los dos', p: 'Oprime los botones de abajo. Quedan oprimidos hasta que los toques otra vez.', goal: 'Enciende la luz.', live: 1, tools: [], ok: (ps, S) => live(ps, S, 'LED').some(i => i > .003), yes: 'Solo con los dos a la vez. Las máquinas peligrosas usan esto para que tengas ambas manos ocupadas.', big: 1 },
  q('¿Para qué son las resistencias de 10 kΩ de los botones?', ['Para que la entrada sea 0 cuando nadie oprime', 'Para que el botón no se queme', 'Para encender el LED'], 'Una entrada suelta no es 0 ni 1: capta cualquier ruido.')
] },
{ c: 18, id: 'nand', name: 'La compuerta que puede todo', sub: 'Con NAND se construyen todas las demás.', kind: 'gate', steps: [
  link('Una NAND con las entradas juntas', 'Si las dos entradas son siempre iguales, la salida es siempre lo contrario.', 'Une las columnas 1 y 2 de abajo.', W(), 'B1', 'B2', 'Encendió sin oprimir nada: 0 entra, 1 sale.', { preset: [...gate('NAND').slice(0, 10).filter(p => !(p.type === 'BTN' && p.a === 'f11') && p.b !== 'a11' && p.a !== 'a13'), ...show1()] }),
  { t: 'build', h: 'Un inversor', p: 'Acabas de fabricar una compuerta NOT.', goal: 'Oprime y mira cómo se apaga.', live: 1, tools: [], ok: (ps, S) => pressed(ps) && live(ps, S, 'LED').every(dark), yes: 'Hace lo contrario de lo que ordenas.' },
  lab('Arma una AND', 'Una NAND seguida de un inversor da una AND. El primer resultado entra a la segunda compuerta.', 'Haz que la salida final sea 1.', [sw('a', 'A'), sw('b', 'B')], x => { const m = !(x.a && x.b); return `<div class="chain"><span class="${x.a && x.b ? 'on' : ''}">A = ${x.a}<br>B = ${x.b}</span>→<span class="${m ? 'on' : ''}">NAND<b>${+m}</b></span>→<span class="${!m ? 'on' : ''}">NOT<b>${+!m}</b></span></div>`; }, x => x.a && x.b, 'El procesador de tu teléfono es, en el fondo, esto mismo miles de millones de veces.'),
  q('¿Cuántas compuertas NAND hacen falta para un inversor?', ['Una', 'Dos', 'Cuatro'], 'Una con las entradas unidas.')
] },
{ c: 18, id: 'reto18', name: 'Reto: la luz de la escalera', sub: 'Elige el chip correcto y revive otro.', kind: 'star', steps: [
  { t: 'build', h: 'Dos interruptores, una luz', p: 'En una escalera, cualquiera de los dos interruptores cambia la luz. Encendida si están distintos, apagada si están iguales.', goal: 'Pon en f1 el chip que cumple esa regla.', preset: gate('XOR').slice(1).concat(show1()), free: 1, max: 9, del: ['G4'], tools: [G4('AND'), G4('OR'), G4('XOR'), G4('NAND')], ok: ps => has(ps, 'G4') && gateOk(ps, (a, b) => a !== b), yes: 'XOR: una o la otra, pero no las dos.', big: 1, hint: 'Busca la compuerta que da 1 cuando las entradas son distintas. Toca f1 para ponerla y, si no es, tócala y quítala.' },
  { t: 'build', h: 'Repara: no reacciona', p: 'Es una AND con todo conectado, o casi.', goal: 'Que encienda solo con los dos botones.', preset: [...gate('AND').filter(p => p.a !== 'j7'), ...show1()], free: 1, meter: 1, max: 12, tools: [W()], ok: ps => gateOk(ps, (a, b) => a && b), yes: 'Le faltaba la tierra, en la pata 7. Es lo primero que se revisa en cualquier chip.', hint: 'Revisa la energía: la pata 14 está arriba en la columna 1, y la pata 7 abajo en la columna 7.' },
  q('¿Qué conviene hacer con las entradas que no usas en un chip CMOS?', ['Unirlas al + o al −', 'Dejarlas al aire', 'Cortarlas'], 'Sueltas captan ruido, y el chip gasta y se calienta.')
] },
// ---------- clase 19 ----------
{ c: 19, id: 'memoria', name: 'Un circuito que recuerda', sub: 'Dos compuertas cruzadas guardan un bit.', kind: 'gate', steps: [
  link('1. El primer cruce', 'La salida de una NOR entra a la otra. Un botón guarda y el otro borra.', 'Une las columnas 3 y 5 de abajo.', W(), 'B3', 'B5', 'Falta el regreso.', { preset: latch() }),
  link('2. El segundo cruce', 'Y la salida de la segunda vuelve a la primera.', 'Une las columnas 4 y 2 de abajo.', W(), 'B4', 'B2', 'Cada una vigila a la otra.'),
  { t: 'build', h: 'Guarda un 1', p: 'El botón A guarda. Oprímelo y suéltalo.', goal: 'Deja el LED encendido con el botón suelto.', live: 1, tools: [], ok: (ps, S) => all(ps, 'BTN')[0].used && all(ps, 'BTN').every(b => !b.on) && live(ps, S, 'LED').some(i => i > .003), yes: 'Soltaste y sigue encendido. Eso es memoria.', big: 1 },
  { t: 'build', h: 'Bórralo', p: 'El botón B borra.', goal: 'Apaga el LED y suelta.', live: 1, tools: [], keep: 1, ok: (ps, S) => all(ps, 'BTN')[1].used && all(ps, 'BTN').every(b => !b.on) && live(ps, S, 'LED').every(dark), yes: 'Un bit guardado y borrado. Un giga son ocho mil millones de estos.' },
  q('¿Qué pasa con esta memoria si quitas la batería?', ['Olvida', 'Recuerda para siempre', 'Guarda un 1'], 'La memoria RAM es así. Para recordar sin energía hacen falta otras, como la flash.')
] },
{ c: 19, id: 'contador', name: 'El contador 4017', sub: 'Cada pulso pasa la luz a la siguiente.', kind: 'count', steps: [
  { t: 'comp', h: 'Diez salidas en fila', p: 'El CD4017 enciende una sola de sus diez salidas a la vez. Con cada pulso en la pata 14, avanza una.', s: { kind: 'dip', n: 8, name: 'CD4017' } },
  link('1. El pulso', 'Hay tres luces puestas en las primeras tres salidas. El botón va a hacer de reloj.', 'Une la columna 12 con la 3, las dos de arriba.', W(), 'T12', 'T3', 'La pata 14 es la tercera de arriba.', { preset: count() }),
  link('2. Permiso para contar', 'La pata 13 frena el conteo. Para que cuente, va al −.', 'Une la columna 4 con el riel azul −.', W(), 'T4', '-', 'Ya puede avanzar.'),
  link('3. Volver a empezar', 'La cuarta salida, pata 7, reinicia el chip por la pata 15. Así solo usa tres luces.', 'Une la columna 7 de abajo con la 2 de arriba.', W(), 'B7', 'T2', 'Cuando llegue a la cuarta, vuelve a la primera.'),
  { t: 'build', h: 'Haz correr la luz', p: 'Cada toque es un pulso.', goal: 'Oprime cuatro veces y da la vuelta completa.', live: 1, tools: [], ok: (ps, S) => { const c = get(ps, 'CNT'); if (c.n === 2) c.saw = true; return c.saw && c.n === 0; }, yes: 'Rojo, amarillo, verde y otra vez. Con un 555 en lugar de tu dedo, son las luces del auto fantástico.', big: 1, show: ps => [['Salida', String(get(ps, 'CNT')?.n ?? 0)]] },
  q('¿Qué harías para usar cinco luces?', ['Uso cinco salidas y reinicio con la sexta', 'Pongo cinco chips', 'Oprimo más rápido'], 'El reinicio decide hasta dónde cuenta.')
] },
{ c: 19, id: 'dividir', name: 'Contar en binario', sub: 'Cada bit cambia a la mitad de velocidad del anterior.', kind: 'clock', steps: [
  lab('Un pulso a la vez', 'Un biestable cambia de estado con cada pulso. En cadena, cada uno divide la frecuencia entre dos.', 'Da pulsos hasta llegar a 12.', [tap('n', 'Dar un pulso')], x => bits(x.n % 16) + big(String(x.n % 16)), x => x.n % 16 === 12, 'El bit de la derecha cambió 12 veces; el de la izquierda, una. Así un reloj de cuarzo baja de 32 768 pulsos por segundo a uno.'),
  num('Una señal de 32 Hz pasa por tres divisores entre dos. ¿Cuántos hercios salen?', 4, 'Hz', '32 → 16 → 8 → 4.'),
  q('¿Qué número sigue después de 0111?', ['1000', '0112', '1111'], 'Es 7 + 1 = 8. Todos los unos se vuelven cero y se enciende el siguiente.'),
  q('¿Por qué un botón real puede contar dos o tres veces con un solo toque?', ['El metal rebota unos milisegundos', 'El dedo tiembla de frío', 'El chip cuenta por su cuenta'], 'Se arregla con un condensador pequeño o con un programa que espere. Se llama quitar el rebote.')
] },
{ c: 19, id: 'reto19', name: 'Reto: la ruleta', sub: 'El contador se quedó quieto.', kind: 'star', steps: [
  { t: 'build', h: 'Repara: no avanza', p: 'Oprimes y la luz no se mueve de la primera.', goal: 'Que cuente tres luces y vuelva a empezar.', preset: [...count(), clocked()[0], at(W(), 'a4', '+4'), clocked()[2]], free: 1, meter: 1, max: 20, del: ['W'], tools: [W()], ok: countOk, yes: 'El permiso para contar estaba en el +, y ese pin frena con un 1.', big: 1, hint: 'Revisa la pata 13, en la columna 4 de arriba: debe ir al −.' },
  q('Quieres un dado electrónico. ¿Qué dos chips combinas?', ['Un 555 rápido y un contador hasta 6', 'Dos reguladores', 'Un comparador y un relé'], 'El 555 corre tan rápido que nadie puede escoger dónde parar.'),
  num('¿Cuántos bits necesitas para contar hasta 100?', 7, '', 'Con 6 bits llegas a 63; con 7, a 127.', 'Cada bit duplica: 2, 4, 8, 16…')
] },
// ---------- clase 20 ----------
{ c: 20, id: 'planos', name: 'Leer un plano', sub: 'El idioma común de la electrónica.', kind: 'plan', steps: [
  { t: 'match', h: 'Cinco símbolos más', p: 'Los planos dibujan cómo se conectan las piezas, no dónde están.', keys: ['condensador', 'diodo', 'tierra', 'transistor', 'motor'], yes: 'Con los cuatro de la clase 1, ya lees la mayoría de los planos sencillos.' },
  { t: 'q', h: '¿Qué hace este circuito?', svg: plan(['interruptor', 'resistencia', 'LED'], { resistencia: '470 Ω' }), o: ['Una luz con interruptor', 'Una luz que parpadea', 'Un cargador'], why: 'Batería, interruptor, resistencia y LED en serie.' },
  { t: 'build', h: 'Del plano a la protoboard', p: 'Armalo como quieras: lo que importa es que las conexiones sean las mismas.', fig: plan(['interruptor', 'resistencia', 'LED'], { resistencia: '470 Ω' }), goal: 'Que encienda solo al oprimir.', new: 1, free: 1, max: 1, tools: [BTN, R(470), LED('rojo'), W()], ok: ps => { if (!has(ps, 'BTN')) return false; const a = probe(ps), b = probe(ps, { on: true }); return a.leds.length > 0 && a.leds.every(dark) && b.leds.every(good); }, yes: 'Leíste un plano y lo construiste.', big: 1, hint: 'Sigue la línea: del + al pulsador, a la resistencia, al LED y al −.' },
  q('En un plano, dos líneas se cruzan sin un punto. ¿Están unidas?', ['No, solo pasan por encima', 'Sí, siempre', 'Solo si son rojas'], 'El punto marca la unión.'),
  q('Ves el símbolo de tierra en cinco lugares del plano. ¿Qué significa?', ['Todos están unidos al −', 'Hay cinco baterías', 'Van enterrados'], 'Se dibuja así para no llenar el plano de líneas.')
] },
{ c: 20, id: 'soldar', name: 'Soldar sin miedo', sub: 'Cómo pasar de la protoboard a algo que dure.', kind: 'iron', steps: [
  { t: 'order', h: 'Una buena soldadura', p: 'Toca los pasos en orden.', items: ['Limpio la punta del cautín', 'Caliento a la vez la pata y el cobre, unos dos segundos', 'Acerco el estaño a la unión, no a la punta', 'Retiro el estaño', 'Retiro el cautín y espero sin mover'], yes: 'Queda brillante y con forma de volcán, no de bolita.' },
  q('Tu soldadura quedó como una bolita que no moja el cobre. ¿Qué faltó?', ['Calentar el cobre y la pata', 'Más estaño', 'Soplarla'], 'Se llama soldadura fría: parece unida y falla cuando menos lo esperas.'),
  q('¿Qué haces con el humo al soldar?', ['Trabajo en un lugar ventilado y no lo respiro', 'Lo ignoro', 'Lo soplo hacia la cara'], 'Sale de la resina del estaño e irrita. Un ventilador pequeño que lo aleje ayuda mucho.'),
  q('Terminas de soldar. ¿Qué es lo primero?', ['Lavarme las manos', 'Comer algo', 'Tocar la punta para ver si está fría'], 'Muchos estaños tienen plomo. La punta está a más de 300 grados: siempre vuelve a su soporte.'),
  q('¿Cuándo conviene soldar?', ['Cuando el circuito ya funciona en la protoboard', 'Antes de probarlo', 'Nunca'], 'Cambiar algo soldado cuesta mucho más.')
] },
{ c: 20, id: 'fallas', name: 'Encontrar fallas', sub: 'Un método en lugar de adivinar.', kind: 'meter', steps: [
  { t: 'order', h: 'De lo simple a lo difícil', p: 'Toca los pasos en el orden que más tiempo ahorra.', items: ['Miro: algo quemado, suelto o al revés', 'Mido la batería y los rieles', 'Mido la energía en cada chip', 'Sigo la señal, punto por punto', 'Cambio una sola cosa y pruebo otra vez'], yes: 'Cambiar una sola cosa a la vez es lo que convierte la suerte en método.' },
  { t: 'build', h: 'Aplícalo', p: 'Este oscilador con 555 dejó de latir.', goal: 'Mide, encuentra la falla y repárala.', preset: osc(22000).filter((_, i) => i !== 2), free: 1, live: 1, meter: 1, max: 9, tools: [W(), R(470)], ok: (ps, S) => period(ps, S) > 0, yes: 'La pata 1 no tenía tierra. En la columna 5 de abajo no había 0 V.', hint: (b, S) => diagnose(b, S).t },
  q('Un circuito funciona cuando lo tocas y falla cuando lo sueltas. ¿Qué sospechas?', ['Un contacto flojo o una entrada al aire', 'La batería es nueva', 'El LED está al revés'], 'Tu mano mueve un cable o le presta un voltaje a una entrada suelta.'),
  q('Mides 9 V en la batería sola y 5 V al conectar el circuito. ¿Qué pasa?', ['Está gastada o el circuito pide demasiado', 'El multímetro está mal', 'Es lo normal'], 'Una batería cansada se ve bien hasta que le piden corriente.')
] },
{ c: 20, id: 'proyecto', name: 'Proyecto: ventilador automático', sub: 'Un sensor, una decisión y un motor. Todo junto.', kind: 'motor', steps: [
  { t: 'order', h: 'Piensa antes de armar', p: '¿Por dónde viaja la señal?', items: ['Termistor: siente el calor', 'Divisor: lo vuelve voltaje', 'Comparador: decide', 'MOSFET: da la fuerza', 'Motor: mueve el aire'], yes: 'Todo aparato automático tiene estas etapas: sentir, decidir y actuar.' },
  link('1. El sensor al comparador', 'El divisor con el termistor está en la columna 2 y el chip ya tiene energía.', 'Une la columna 2 con la 6 de abajo.', W(), 'T2', 'B6', 'Entrada −: baja con el calor.', { preset: auto().map(p => p.a === '+12' ? { ...p, a: '+4', b: 'a3' } : p.a === 'b12' ? { ...p, a: 'b3', b: '-4' } : p) }),
  link('2. La referencia', 'Está en la columna 3: 4,5 V, que equivalen a 25 grados.', 'Une la columna 3 con la 7 de abajo.', W(), 'T3', 'B7', 'Entrada +: no se mueve.'),
  sit('3. El MOSFET', 'El chip solo no podría con el motor.', 'Pon la fuente en la columna 10.', MOS, ['b10', 'c10'], 'Fuente 10, puerta 11, drenador 12.'),
  link('4. La fuente al −', 'Como siempre.', 'Une la columna 10 con el riel azul −.', W(), 'T10', '-', 'Salida lista.'),
  link('5. La orden', 'La salida del comparador es la pata 1, en la columna 5 de abajo.', 'Une la columna 5 de abajo con la 11 de arriba.', W(), 'B5', 'T11', 'La decisión ya llega a la puerta.'),
  link('6. El + del motor', 'El motor va a quedar entre las columnas 12 y 14.', 'Une el riel rojo + con la columna 14.', W(), '+', 'T14', 'Falta poco.'),
  link('7. El motor', 'Entre el + y el drenador.', 'Une las columnas 14 y 12.', MOT, 'T14', 'T12', 'Y como es una bobina…'),
  link('8. El diodo', 'Ya sabes por qué.', 'Ánodo en la columna 12, franja en la 14.', D, 'T12', 'T14', 'Proyecto completo.'),
  { t: 'build', h: 'Que haga calor', p: 'Son unas quince piezas y entiendes cada una.', goal: 'Sube la temperatura hasta que arranque y bájala hasta que pare.', live: 1, tools: [], ok: ps => { const m = get(ps, 'MOT'); if (m.w > 4) m.hot = true; return m.hot && m.w < 1; }, yes: 'Nadie lo enciende ni lo apaga. Lo diseñaste para que decidiera solo.', big: 1, show: (ps, S) => [['Sensor', volt(S.V('T2'))], ['Velocidad', Math.round(Math.abs(get(ps, 'MOT')?.w || 0) / 5.7 * 100) + ' %']] }
] },
{ c: 20, id: 'examen', name: 'Examen de electrónica básica', sub: 'Doce preguntas de las veinte clases.', kind: 'star', steps: [
  num('Un LED de 2 V con 9 V y 1 kΩ. ¿Cuántos miliamperios pasan?', 7, 'mA', '(9 − 2) ÷ 1000 = 7 mA.'),
  q('Dos resistencias de 1 kΩ en paralelo valen...', ['500 Ω', '2 kΩ', '1 kΩ'], 'Dos caminos iguales: la mitad.'),
  num('Una resistencia de 100 Ω con 5 V. ¿Cuántos milivatios gasta?', 250, 'mW', '5² ÷ 100 = 0,25 W, que son 250 mW.'),
  q('¿Qué pieza mantiene encendida una luz unos segundos después de soltar el botón?', ['Un condensador', 'Un diodo', 'Un relé'], 'Guarda carga y la devuelve.'),
  q('Un transistor maneja la bobina de un relé. ¿Qué no puede faltar?', ['Un diodo al revés sobre la bobina', 'Un LED en serie', 'Un condensador en la base'], 'Le da salida a la corriente al apagar.'),
  q('¿Qué deja 5 V fijos a partir de 9 V?', ['Un 7805', 'Un divisor con un motor', 'Un puente de diodos'], 'Un divisor se cae cuando le piden corriente.'),
  num('Un amplificador no inversor con R2 de 40 kΩ y R1 de 10 kΩ. ¿Qué ganancia tiene?', 5, '×', '1 + 40 ÷ 10 = 5.'),
  q('La puerta de un MOSFET queda al aire. ¿Qué puede pasar?', ['Se enciende o se apaga sola', 'Nada', 'Se descarga la batería al instante'], 'Le falta una resistencia de bajada.'),
  q('Salida 1 solo cuando A y B son distintas. ¿Qué es?', ['XOR', 'AND', 'NOR'], 'La de la luz de la escalera.'),
  num('¿Qué número es 1101 en binario?', 13, '', '8 + 4 + 1 = 13.'),
  q('Un comparador enciende con frío y lo quieres con calor. ¿Qué haces?', ['Cruzo sus dos entradas', 'Cambio la batería', 'Agrego un LED'], 'La respuesta se invierte.'),
  q('¿Qué haces antes de conectar la batería a un circuito nuevo?', ['Reviso que no haya un camino directo del + al −', 'Cierro los ojos', 'Quito las resistencias'], 'El último paso siempre es la energía.')
] }
];
