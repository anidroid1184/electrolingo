// node --test    Prueba el cálculo del circuito sin navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, simulate, clock, diagnose, ldrOhm, pinsOf, bandsOf } from '../circuit.js';
import { osc, night, nightOk, tone } from '../lessons.js';
import { astable } from '../library.js';

const R = (ohm, a, b) => ({ type: 'R', ohm, a, b }), L = (a, b) => ({ type: 'LED', color: 'rojo', a, b }), W = (a, b) => ({ type: 'W', a, b });
const near = (x, y, tol) => assert.ok(Math.abs(x - y) <= Math.abs(y) * tol, `${x} no está cerca de ${y}`);
const run = (ps, s) => { const S = simulate(ps); for (let k = 0; k < s * 60; k++) S.run(1 / 60); return S; };

test('un LED con 470 Ω a 9 V recibe 15 mA', () => { const p = [R(470, '+4', 'a4'), L('c4', 'c6'), W('a6', '-6')]; near(solve(p).I.get(p[1]), 7 / 470, .01); assert.equal(diagnose(p).k, 'ok'); });
test('sin resistencia, el LED se quema', () => { const p = [W('+4', 'a4'), L('c4', 'c6'), W('a6', '-6')]; solve(p); assert.ok(p[1].burnt); });
test('al revés, el LED no enciende y se explica', () => { const p = [R(470, '+4', 'a4'), L('c6', 'c4'), W('a6', '-6')]; assert.equal(diagnose(p).k, 'rev'); });
test('un cable del + al − es un cortocircuito', () => { const p = [W('+4', '-4')]; assert.ok(solve(p).short); });
test('el 555 sigue la fórmula de la hoja de datos', () => { for (const r2 of [22000, 47000, 100000]) { const p = osc(r2), S = run(p, 6); near(S.period(p.find(x => x.type === 'LED')), astable(1000, r2, 1e-5).T, .07); } });
test('con 100 nF el 555 da un tono cercano a la fórmula', () => { for (const r2 of [10000, 22000, 47000]) { const c = clock(tone(r2)); near(c.f, astable(1000, r2, 1e-7).f, .05); assert.ok(c.amp > .02); } });
test('sin parlante conectado no hay tono', () => { const S = run(tone().slice(0, 8), .2); assert.equal(S.tone, null); });
test('el transistor satura y multiplica', () => {
  const at = rb => [{ type: 'NPN', a: 'd6' }, W('a6', '-6'), R(rb, '+7', 'a7'), R(470, '+11', 'a11'), L('c11', 'c8')];
  const full = at(10000), r = solve(full); near(r.I.get(full[4]), .0146, .03); const weak = at(1e6), q = solve(weak); near(q.I.get(weak[4]), 150 * 8.3e-6, .05);
});
test('la base sin resistencia quema el transistor', () => { const p = [{ type: 'NPN', a: 'd6' }, W('a6', '-6'), W('+7', 'a7')]; solve(p); assert.ok(p[0].burnt); });
test('la LDR baja con la luz', () => { let last = Infinity; for (let k = 0; k <= 1; k += .05) { const o = ldrOhm(k); assert.ok(o < last); last = o; } });
test('la luz nocturna duerme de día y enciende de noche', () => assert.ok(nightOk(night())));
test('franjas de color', () => { assert.deepEqual(bandsOf(470), [4, 7, 1]); assert.deepEqual(bandsOf(100), [1, 0, 1]); assert.deepEqual(bandsOf(100000), [1, 0, 4]); });
test('circuitos al azar: el cálculo siempre termina en números', () => {
  const types = ['R', 'LED', 'W', 'LDR', 'C', 'SPK', 'NPN', 'IC', 'BTN', 'POT']; let s = 7; const rnd = n => (s = (s * 16807) % 2147483647) % n;
  for (let k = 0; k < 400; k++) { const ps = []; for (let i = 0; i < 3 + rnd(8); i++) { const t = types[rnd(10)], c = 1 + rnd(10), h = 'abcdefghij+-'[rnd(12)] + c, solid = ['NPN', 'IC', 'BTN', 'POT'].includes(t); ps.push(solid ? { type: t, a: (t === 'IC' || t === 'BTN' ? 'f' : 'abcdefghij'[rnd(10)]) + c, k: .5, on: !!rnd(2) } : { type: t, ohm: 470, farad: rnd(2) ? 1e-5 : 1e-7, color: 'rojo', a: h, b: 'abcdefghij+-'[rnd(12)] + (1 + rnd(14)), k: .5 }); } const S = simulate(ps); S.run(.05); for (const p of ps) { assert.ok(Number.isFinite(S.I.get(p) ?? 0)); for (const h of pinsOf(p)) assert.ok(h); } assert.ok(typeof diagnose(ps, ps.some(p => p.type === 'IC') ? S : undefined).t === 'string'); }
});
