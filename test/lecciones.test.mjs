// Recorre todas las lecciones: los pasos guiados se pueden completar y los retos tienen solución.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, CLASSES, autoPlace } from '../lessons.js';
import { simulate, pinsOf, hole, net } from '../circuit.js';
import { GLOSSARY, MORE, SOURCES, PARTS, KIT, mark, parse, unit, ohmLaw, ledR, nextE12, astable, bandWords } from '../library.js';
import { question, QKINDS, COURSE_Q, fault, works, BASES, pack, unpack, seeded, mixed } from '../practice.js';

const run = (ps, s = 3) => { const S = simulate(ps); for (let k = 0; k < s * 60; k++) S.run(1 / 60); return S; };
const all = { has: () => true }, builds = LESSONS.flatMap(l => l.steps.filter(s => s.t === 'build').map(s => ({ l, s })));

test('ids únicos y clases con nombre', () => { assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length); for (const l of LESSONS) if (!l.free) assert.ok(CLASSES[l.c], l.id); });
test('ninguna pieza de los circuitos iniciales comparte agujero', () => { for (const { l, s } of builds) if (s.preset) { const h = ['+1', '-1', ...s.preset.flatMap(pinsOf)]; assert.ok(h.every(x => hole(x)), l.id); assert.equal(new Set(h).size, h.length, l.id + ': ' + s.h); } });
test('los pasos guiados no vienen resueltos y se pueden completar', () => {
  for (const l of LESSONS) { let B = []; for (const s of l.steps) { if (s.t !== 'build' || l.free) continue; if (s.new) B = []; if (s.preset) B = s.preset.map(p => ({ ...p })); if (!s.tg) continue; assert.ok(!s.ok(B, run(B, .2), new Set()), 'ya resuelto: ' + l.id + ' ' + s.h); autoPlace(s, B); assert.ok(s.ok(B, run(B), new Set()), l.id + ' ' + s.h); assert.ok(!B.some(p => p.burnt), l.id + ' ' + s.h); } }
});
test('los retos no vienen resueltos', () => { for (const { l, s } of builds) if (s.preset && s.ok) { const B = s.preset.map(p => ({ ...p })); assert.ok(!s.ok(B, run(B), new Set()), l.id + ' ' + s.h); } });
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
test('un circuito compartido vuelve igual', () => { for (const { s } of builds) if (s.preset) { const a = s.preset, b = unpack(pack(a)); assert.ok(b, pack(a)); assert.deepEqual(b.map(p => [p.type, p.a, p.b, p.ohm, p.color]), a.map(p => [p.type, p.a, p.b, p.ohm, p.color])); } for (const bad of ['', 'zz', 'w0', 'r0102', '<script>', 'w0000', 'l010299', 'w'.repeat(5000)]) assert.equal(unpack(bad), null, bad); });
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
