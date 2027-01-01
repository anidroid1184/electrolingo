// Recorre todas las lecciones: los pasos guiados se pueden completar y los retos tienen solución.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, CLASSES, autoPlace } from '../lessons.js';
import { simulate, pinsOf, hole, net } from '../circuit.js';
import { envFor, fill, split, makeUno, compile } from '../sketch.js';
import { heatOk, gateOk, countOk, changeOk, acOk } from '../basica.js';
import { GLOSSARY, MORE, SOURCES, PARTS, KIT, mark, parse, unit, ohmLaw, ledR, nextE12, astable, bandWords } from '../library.js';
import { question, QKINDS, COURSE_Q, fault, works, BASES, pack, unpack, seeded, mixed } from '../practice.js';

const run = (ps, s = 3, st = {}) => { const S = simulate(ps, .004, envFor(st)); for (let k = 0; k < s * 60; k++) S.run(1 / 60); return S; };
const all = { has: () => true }, builds = LESSONS.flatMap(l => l.steps.filter(s => s.t === 'build').map(s => ({ l, s })));

test('ids únicos y clases con nombre', () => { assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length); for (const l of LESSONS) if (!l.free) assert.ok(CLASSES[l.c], l.id); });
test('ninguna pieza de los circuitos iniciales comparte agujero', () => { for (const { l, s } of builds) if (s.preset) { const h = ['+1', '-1', ...s.preset.flatMap(pinsOf)]; assert.ok(h.every(x => hole(x)), l.id); assert.equal(new Set(h).size, h.length, l.id + ': ' + s.h); } });
test('los pasos guiados no vienen resueltos y se pueden completar', () => {
  for (const l of LESSONS) { let B = []; for (const s of l.steps) { if (s.t !== 'build' || l.free) continue; if (s.new) B = []; if (s.preset) B = s.preset.map(p => ({ ...p })); if (!s.tg) continue; assert.ok(!s.ok(B, run(B, .2, s), new Set()), 'ya resuelto: ' + l.id + ' ' + s.h); autoPlace(s, B); assert.ok(s.ok(B, run(B, 1.5, s), new Set()), l.id + ' ' + s.h); assert.ok(!B.some(p => p.burnt), l.id + ' ' + s.h); } }
});
test('los retos no vienen resueltos', () => { for (const { l, s } of builds) if (s.preset && s.ok && !s.uno && !s.tg) { const B = s.preset.map(p => ({ ...p })); assert.ok(!s.ok(B, run(B, 1.5, s), new Set()), l.id + ' ' + s.h); } });
const fix = (id, h, f) => { const s = LESSONS.find(l => l.id === id).steps.find(s => s.h === h), B = (s.preset || []).map(p => ({ ...p })); f(B, s); return [B, s]; };
test('soluciones de las clases 7 y 8', () => {
  let [B, s] = fix('medir', 'Busca la falla midiendo', B => { B[2].a = 'b8'; }); assert.ok(s.ok(B, run(B), all));
  let S = run(LESSONS.find(l => l.id === 'medir').steps[2].preset.map(p => ({ ...p })), .2); for (const [c, v] of [['T2', 4], ['T5', 2], ['T8', 0]]) assert.ok(Math.abs(S.V(c) - v) < .1, c);
  [B, s] = fix('medir', 'Busca la falla midiendo', () => {}); S = run(B, .2); assert.ok(Math.abs(S.V('T8') - 7) < .2);
  [B, s] = fix('reto7', 'Repara: no se apaga nunca', B => { const l = B.find(p => p.type === 'LDR'); l.a = 'b7'; l.b = '-8'; }); assert.ok(s.ok(B));
  [B, s] = fix('tono', 'Más grave', B => { B.find(p => p.ohm === 10000).ohm = 22000; }); assert.ok(s.ok(B, run(B, .3)));
  [B, s] = fix('reto8', 'Repara: está mudo', B => { B.push({ type: 'W', a: 'c7', b: 'g6' }); }); assert.ok(s.ok(B, run(B, .3)));
  [B, s] = fix('reto8', 'Un timbre de verdad', B => { B.pop(); B.push({ type: 'BTN', a: 'f12' }, { type: 'W', a: 'j14', b: '-14' }); }); assert.ok(!s.ok(B, run(B, .3))); B.at(-2).on = true; assert.ok(s.ok(B, run(B, .3)));
  B = LESSONS.find(l => l.id === 'teremin').steps[0].preset.map(p => ({ ...p })); autoPlace(LESSONS.find(l => l.id === 'teremin').steps[1], B); const l = B.at(-1); s = LESSONS.find(l => l.id === 'teremin').steps[2]; l.k = .3; assert.ok(!s.ok(B, run(B, .3))); l.k = .7; assert.ok(s.ok(B, run(B, .3)));
});
test('las preguntas tienen tres opciones distintas', () => { for (const { key, s } of COURSE_Q) { assert.ok(s.why, key); if (s.t === 'q') assert.equal(new Set(s.o).size, 3, key); } assert.equal(new Set(COURSE_Q.map(x => x.key)).size, COURSE_Q.length); });
test('las preguntas al azar son válidas', () => { const r = seeded('prueba'); for (const k of QKINDS) for (let i = 0; i < 80; i++) { const q = question(r, [k]); assert.equal(new Set(q.o).size, 3); assert.ok(!/NaN|undefined|Infinity|—/.test(q.h + q.o + q.why), q.h + q.o); } });
test('el reto del día no cambia al recargar', () => assert.deepEqual(mixed(seeded('2027-01-01'), { ohm: 1 }, 5).map(q => q.h), mixed(seeded('2027-01-01'), { ohm: 1 }, 5).map(q => q.h)));
test('las averías están dañadas y tienen arreglo', () => { const r = seeded('averías'), seen = new Set(); for (let k = 0; k < 120; k++) { const f = fault(r), b = BASES.find(x => x.id === f.base), h = f.preset.flatMap(pinsOf); seen.add(f.base); assert.equal(new Set(h).size, h.length); assert.ok(h.every(x => hole(x))); assert.ok(!works(b, f.preset), 'funciona: ' + f.yes); assert.ok(works(b, f.good)); assert.ok(f.hint(f.preset, run(f.preset.map(p => ({ ...p })), .1)).length > 5); } assert.equal(seen.size, BASES.length); });
test('un circuito compartido vuelve igual', () => { for (const { s } of builds) if (s.preset) { const a = s.preset.filter(p => !p.burnt), b = unpack(pack(a), true); assert.ok(b, pack(a)); assert.deepEqual(b.map(p => [p.type, p.a, p.b, p.ohm, p.color, p.g]), a.map(p => [p.type, p.a, p.b, p.ohm, p.color, p.g])); } for (const bad of ['', 'zz', 'w0', 'r0102', '<script>', 'w0000', 'l010299', 'w'.repeat(5000)]) assert.equal(unpack(bad), null, bad); });
test('biblioteca completa y sin enlaces sueltos', () => {
  for (const l of LESSONS) if (!l.free) { assert.ok(MORE[l.id], l.id); for (const k of MORE[l.id][0]) assert.ok(SOURCES[k], k); } for (const s of Object.values(SOURCES)) { assert.ok(new URL(s.u).protocol === 'https:'); assert.ok(s.n && s.by && s.d && s.k && s.l); }
  assert.equal(new Set(PARTS.map(p => p.id)).size, PARTS.length); const ids = KIT.flatMap(k => k[1].map(x => x[0])); assert.equal(new Set(ids).size, ids.length); assert.ok(GLOSSARY.length > 30);
  assert.match(mark('La corriente pasa por el LED.'), /data-g="Corriente"/); assert.equal((mark('voltaje, corriente, resistencia y voltaje').match(/<button/g) || []).length, 2);
});
test('calculadoras', () => {
  assert.equal(parse('4,7k'), 4700); assert.ok(Math.abs(parse('100 nF') - 1e-7) < 1e-15); assert.equal(parse('9 V'), 9); assert.ok(Number.isNaN(parse('hola'))); assert.ok(Number.isNaN(parse('')));
  assert.equal(unit(.0149, 'A'), '14,9 mA'); assert.equal(unit(4700, 'Ω'), '4,7 kΩ'); assert.equal(unit(1e-7, 'F'), '100 nF');
  assert.deepEqual(ohmLaw({ V: 9, R: 450 }), { V: 9, R: 450, I: .02, P: .18 }); assert.equal(nextE12(350), 390); assert.equal(nextE12(470), 470); assert.equal(nextE12(1000), 1000); assert.equal(nextE12(830), 1000);
  const x = ledR(9, 2, .015); assert.equal(x.R, 470); assert.equal(ledR(3, 2, .02, 2), null); assert.ok(Math.abs(astable(1000, 10000, 1e-7).f - 687) < 2); assert.equal(bandWords(470), 'amarillo, violeta, café');
});

// Arma una parada hasta el paso con ese título y devuelve las piezas ya puestas
const until = (id, h) => { let B = []; const l = LESSONS.find(l => l.id === id); for (const s of l.steps) { if (s.t !== 'build') continue; if (s.new) B = []; if (s.preset) B = s.preset.map(p => ({ ...p })); s.enter?.(B); if (s.h === h) return [B, s]; autoPlace(s, B); } throw new Error(id + ' ' + h); };
// Corre el circuito siguiendo un guion: [segundos, cambio antes de correr]. Devuelve si el paso se completa en algún momento
const play = (B, s, script, m = new Set(), src) => { let S = simulate(B, .004, envFor(s, src)), won = false; for (const [t, f] of script) { if (f?.(B) === 'redo') S = simulate(B, .004, S.env); for (let k = 0; k < t * 60 && !won; k++) { S.run(1 / 60); won = !!s.ok(B, S, m); } } return won; };
const press = (k = 0) => B => { const b = B.filter(p => p.type === 'BTN')[k]; b.on = true; b.used = true; }, free = (k = 0) => B => { B.filter(p => p.type === 'BTN')[k].on = false; }, set = (t, k) => B => { B.find(p => p.type === t).k = k; };
const R = (ohm, a, b) => ({ type: 'R', ohm, a, b }), W = (a, b) => ({ type: 'W', a, b }), L = (color, a, b) => ({ type: 'LED', color, a, b }), P = (type, a, b, x) => ({ type, a, ...(b ? { b } : {}), ...x });
const solved = (id, h, script, m) => { const [B, s] = until(id, h); assert.ok(play(B, s, script, m), id + ': ' + h); };
const fixed = (id, h, f, script = [[1]]) => { const [B, s] = until(id, h); f(B); assert.ok(play(B, s, script, all), id + ': ' + h); };
test('soluciones de las clases 9 a 20', () => {
  solved('mallas', 'Suma los escalones', [[.5]], new Set(['T2', 'T6', 'T9'])); fixed('divisor', 'Ahora con piezas', B => B.push(R(2200, '+6', 'a6'), R(1000, 'b6', '-7')));
  fixed('reto9', 'Entre 18 y 24 mA', B => B.push(R(470, '+3', 'a3'), L('rojo', 'c3', 'c5'), W('a5', '-5'), R(1000, '+8', 'a8'), L('verde', 'c8', 'c10'), W('a10', '-10'))); fixed('reto9', 'Repara: el divisor miente', B => { B[1].ohm = 10000; });
  solved('calor', 'Haz humo', [[3, press()]]); fixed('calor', 'Cámbiala por una que aguante', B => { B[0] = R(1000, '+4', 'a4'); }, [[.5, press()]]);
  fixed('reto10', 'Dos luces, poca batería', B => B.push(R(470, '+2', 'a2'), L('rojo', 'c2', 'c5'), L('verde', 'd5', 'd8'), W('a8', '-8')));
  solved('diodo', 'El peaje del diodo', [[.3]], new Set(['T3', 'T6'])); fixed('diodo', 'Ahora al revés', B => { const d = B.find(p => p.type === 'D'); [d.a, d.b] = [d.b, d.a]; }); fixed('reto11', 'Repara: la puerta cerrada', B => { [B[1].a, B[1].b] = [B[1].b, B[1].a]; }); fixed('reto11', 'Fabrica 5 V', B => B.push(R(470, '+7', 'a7'), P('Z', '-7', 'b7')));
  solved('regulador', 'Compruébalo', [[.3]], new Set(['T3', 'T5'])); fixed('reto12', 'Repara: parpadea a medias', B => B.push(P('D', '-6', 'b5')));
  solved('rele', 'Escucha el clic', [[.5, press()]]); solved('pico', 'Míralo pasar', [[.5, press()], [.5, free()]]); solved('pico', 'Prueba otra vez', [[.5, press()], [1, free()]]); fixed('reto13', 'Una luz para cada estado', B => B.push(L('rojo', 'c8', 'c11'), W('a11', '-11')));
  solved('pnp', 'Pruébalo', [[.5, press()]]); solved('darlington', 'Con uno solo', [[.5, press()]]); fixed('darlington', 'Encadénalos', B => { B.find(p => p.a === 'a5').b = 'a10'; }, [[.5, press()]]); solved('mosfet', 'Algo raro pasa', [[.5, press()], [.3, free()]]); solved('mosfet', 'Ahora sí', [[.5, press()], [3, free()]]);
  fixed('reto14', 'Repara: no responde', B => { B.find(p => p.a === 'a4').b = '-4'; }); fixed('reto14', 'Con MOSFET', B => B.push(P('MOS', 'd6'), W('a6', '-6'), R(470, '+11', 'a11'), L('azul', 'c11', 'c8'), W('+2', 'a2'), P('BTN', 'f2'), W('b4', 'b7'), R(100000, 'a7', '-8')), [[.5, press()], [3, free()]]);
  solved('motor', 'El arranque pide más', [[2, press()]]); solved('motormos', 'A volar', [[2, press()], [1, free()]]); fixed('reto15', 'Repara: quema transistores', B => B.push(P('D', 'b8', 'b11')));
  solved('temperatura', 'Caliéntalo', [[.3, set('NTC', .8)]]); solved('comparador', 'Cruza el límite', [[.3, set('NTC', .6)]]); fixed('reto16', 'Repara: avisa cuando hace frío', B => { for (const w of B) if (w.b === 'j8') w.b = 'j7'; else if (w.b === 'j7') w.b = 'j8'; });
  solved('noinversor', 'Mide las tres', [[.3]], new Set(['B8', 'B7', 'B6'])); fixed('reto17', 'Repara: siempre al máximo', B => B.push(R(22000, 'i6', 'i7')));
  solved('chipand', 'Uno, otro, los dos', [[.2, press(0)], [.3, press(1)]]); solved('nand', 'Un inversor', [[.3, press()]]); fixed('reto18', 'Dos interruptores, una luz', B => B.push(P('G4', 'f1', null, { g: 'XOR' }))); fixed('reto18', 'Repara: no reacciona', B => B.push(W('j7', '-7')));
  solved('memoria', 'Guarda un 1', [[.2, press(0)], [.3, free(0)]]); solved('memoria', 'Bórralo', [[.2, press(0)], [.2, free(0)], [.2, press(1)], [.3, free(1)]]); solved('contador', 'Haz correr la luz', Array.from({ length: 8 }, (_, i) => [.1, i % 2 ? free() : press()])); fixed('reto19', 'Repara: no avanza', B => { B.find(p => p.b === '+4').b = '-4'; });
  fixed('planos', 'Del plano a la protoboard', B => B.push(W('+2', 'a2'), P('BTN', 'f2'), R(470, 'a4', 'a8'), L('rojo', 'c8', 'c10'), W('a10', '-10'))); fixed('fallas', 'Aplícalo', B => B.push(W('j5', '-3')), [[4]]); solved('proyecto', 'Que haga calor', [[2, set('NTC', .7)], [3, set('NTC', .3)]]);
});
test('los chips lógicos cumplen su tabla y el relé cambia', () => { const g = LESSONS.find(l => l.id === 'reto18').steps[0].preset; for (const [n, f] of [['AND', (a, b) => a && b], ['OR', (a, b) => a || b], ['NAND', (a, b) => !(a && b)], ['NOR', (a, b) => !(a || b)], ['XOR', (a, b) => a !== b]]) assert.ok(gateOk([...g.map(p => ({ ...p })), P('G4', 'f1', null, { g: n })], f), n); });
test('programas de Arduino: cada paso se completa con su solución y no antes', () => {
  const S = { boton: [[.3], [.3, press()]], alternar: [[.2, press()], [.3, free()], [.2, press()], [.3, free()]], 'reto22': Array.from({ length: 7 }, (_, i) => [.2, i % 2 ? press() : free()]), leer: [[1, set('POT', 1)]], 'brillo|La perilla manda': [[.6], [.6, set('POT', 1)]], sensorluz: [[.6, set('LDR', .1)], [.6, set('LDR', .9)]], reto23: [[.8, set('LDR', .1)], [.8, set('LDR', .9)]], 'musica|El teremín, otra vez': [[.5, set('LDR', .05)], [.5, set('LDR', .95)]], 'termometro|De número a grados': [[1, set('NTC', .6)]], 'termometro|Con dos límites': [[.5, set('NTC', .7)], [.5, set('NTC', .54)], [.5, set('NTC', .3)]], reto24: [[.8, set('LDR', .1)], [.2, press()], [.5, free()], [.5, set('LDR', .9)]] };
  for (const l of LESSONS) for (const s of l.steps) { if (!s.uno || s.tg || !s.ok) continue; const sc = S[l.id + '|' + s.h] || S[l.id] || [[4]], [B] = until(l.id, s.h); assert.ok(compile(s.uno.sol ?? fill(s.uno.code)).ok, l.id + ' ' + s.h); assert.ok(play(B, s, sc), l.id + ': ' + s.h); if (s.uno.sol) { const [C] = until(l.id, s.h); assert.ok(!play(C, s, sc, new Set(), s.uno.code), 'ya resuelto: ' + l.id + ' ' + s.h); } const n = split(s.uno.code).filter(Array.isArray); for (let i = 0; i < n.length; i++) for (let k = 1; k < n[i].length; k++) { const [C] = until(l.id, s.h), pick = n.map((_, j) => j === i ? k : 0); assert.ok(!play(C, s, sc, new Set(), fill(s.uno.code, pick)), `${l.id} ${s.h}: también sirve ${n[i][k]}`); } }
});
test('los pasos interactivos empiezan sin resolver', () => { for (const l of LESSONS) for (const s of l.steps) if (s.t === 'lab') { const x = Object.fromEntries(s.ctl.map(c => [c.id, c.v])), m = {}; assert.ok(!s.ok(x, m), l.id + ' ' + s.h); const t = s.view(x, m, 0); assert.ok(!/NaN|undefined/.test(t), l.id + ' ' + s.h); } });
