// Práctica sin fin: preguntas calculadas al azar y circuitos averiados. No dibuja nada: se puede probar con node.
import { PINS, GATES, SOLID, net, hole, pinsOf, simulate, check555, diagnose, solve, bandsOf, fits, HOLES } from './circuit.js';
import { LESSONS, osc, night, nightOk } from './lessons.js';
import { unit, astable, bandWords, nextE12 } from './library.js';

// Azar con semilla, para que el reto del día no cambie en todo el día
export function seeded(s) { let a = 0; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)], shuf = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Tres opciones distintas al leerlas; la primera es la correcta
const three = (h, right, wrong, why, x = {}) => { const o = [right]; for (const w of wrong) if (!o.includes(w) && o.length < 3) o.push(w); return o.length === 3 ? { t: 'q', h, o, why, ...x } : null; };
const A = i => unit(i, 'A'), O = r => unit(r, 'Ω'), Vv = v => unit(v, 'V');
const KINDS = {
  corriente(r) { const R = pick(r, [100, 200, 300, 500, 1000, 2000, 3000]), i = pick(r, [1, 2, 3, 5, 10, 20, 30]) / 1000, V = +(R * i).toFixed(3); if (V > 24 || V < .5) return null; return three(`Hay ${Vv(V)} en una resistencia de ${O(R)}. ¿Cuánta corriente pasa?`, A(i), shuf(r, [A(i * 10), A(i / 10), A(i * 2)]), `I = V ÷ R: ${Vv(V)} ÷ ${O(R)} = ${A(i)}.`); },
  resistencia(r) { const V = pick(r, [3, 5, 6, 9, 12]), i = pick(r, [1, 2, 3, 5, 10, 20, 30]) / 1000, R = V / i; if (R % 10) return null; return three(`Con ${Vv(V)} quieres que pasen ${A(i)}. ¿Qué resistencia usas?`, O(R), shuf(r, [O(R * 10), O(R / 10), O(R / 2), O(R * 2)]), `R = V ÷ I: ${V} ÷ ${String(i).replace('.', ',')} = ${O(R)}.`); },
  voltaje(r) { const R = pick(r, [100, 200, 470, 1000, 2200]), i = pick(r, [2, 5, 10, 20]) / 1000, V = +(R * i).toFixed(3); return three(`Por una resistencia de ${O(R)} pasan ${A(i)}. ¿Cuánto voltaje hay en ella?`, Vv(V), shuf(r, [Vv(V * 10), Vv(V / 10), Vv(V * 2)]), `V = I × R: ${A(i)} × ${O(R)} = ${Vv(V)}.`); },
  colores(r) { const R = pick(r, [100, 220, 330, 470, 1000, 2200, 4700, 10000, 22000, 47000, 100000]), w = [R * 10, R / 10, +(bandsOf(R).slice(0, 2).reverse().join('')) * 10 ** bandsOf(R)[2]].filter(x => x >= 10 && x !== R); return three('¿Cuánto vale esta resistencia?', O(R), shuf(r, [...new Set(w)]).map(O).concat(O(R * 100)), `${bandWords(R)}: ${bandsOf(R)[0]}, ${bandsOf(R)[1]} y ${bandsOf(R)[2]} ${bandsOf(R)[2] === 1 ? 'cero' : 'ceros'}.`, { ohm: R }); },
  unidades(r) { const [a, b, w] = pick(r, [['0,015 A', '15 mA', ['150 mA', '1,5 mA']], ['250 mA', '0,25 A', ['2,5 A', '0,025 A']], ['4,7 kΩ', '4700 Ω', ['470 Ω', '47 000 Ω']], ['100 nF', '0,1 µF', ['1 µF', '0,01 µF']], ['2200 Ω', '2,2 kΩ', ['22 kΩ', '0,22 kΩ']], ['0,5 mA', '500 µA', ['50 µA', '5000 µA']], ['1000 µF', '1 mF', ['10 mF', '0,1 mF']]]); return three(`¿Cuánto es ${a}?`, b, w, `${a} = ${b}. De una unidad a la siguiente hay un paso de 1000.`); },
  led(r) { const V = pick(r, [5, 6, 9, 12]), n = pick(r, V > 8 ? [1, 2, 3] : [1]), i = pick(r, [10, 20]) / 1000, R = (V - 2 * n) / i; return three(`${n > 1 ? `${n} LEDs de 2 V en serie` : 'Un LED de 2 V'} con una batería de ${V} V. ¿Qué resistencia deja pasar ${A(i)}?`, O(R), shuf(r, [O(V / i), O(R * 10), O(R / 10)]), `Quedan ${V} − ${2 * n} = ${V - 2 * n} V para la resistencia, y ${V - 2 * n} ÷ ${String(i).replace('.', ',')} = ${O(R)}.`); },
  serie(r) { const a = pick(r, [100, 220, 470, 1000]), b = pick(r, [330, 680, 1500, 2200]); return three(`Dos resistencias en serie, de ${O(a)} y ${O(b)}. ¿Cuánto suman?`, O(a + b), [O(Math.round(a * b / (a + b))), O(Math.abs(a - b))], `En serie se suman: ${a} + ${b} = ${a + b} Ω.`); },
  paralelo(r) { const a = pick(r, [100, 200, 440, 1000, 2000, 10000]); return three(`Dos resistencias iguales de ${O(a)} en paralelo. ¿Cuánto valen juntas?`, O(a / 2), [O(a * 2), O(a)], 'Dos caminos iguales dejan pasar el doble de corriente: es la mitad de resistencia.'); },
  rc(r) { const R = pick(r, [1, 10, 22, 47, 100]) * 1000, C = pick(r, [10, 100]) * 1e-6, t = +(R * C).toPrecision(3); return three(`¿Cuánto vale R × C con ${O(R)} y ${unit(C, 'F')}?`, unit(t, 's'), shuf(r, [unit(t * 10, 's'), unit(t / 10, 's'), unit(t * 2, 's')]), `${R / 1000} kΩ × ${Math.round(C * 1e6)} µF, entre 1000: ${unit(t, 's')}.`); },
  ritmo(r) { const k = pick(r, [[22000, 1e-5], [47000, 1e-5], [100000, 1e-5], [10000, 1e-7], [22000, 1e-7]]), x = astable(1000, ...k), fast = x.f > 30, f = v => fast ? unit(v, 'Hz', 2) : unit(v, 's', 2), v = fast ? x.f : x.T; return three(`Un 555 con R1 de 1 kΩ, R2 de ${O(k[0])} y ${unit(k[1], 'F')}. ¿${fast ? 'A qué frecuencia oscila' : 'Cuánto dura un ciclo'}, más o menos?`, f(v), shuf(r, [f(v * 10), f(v / 10), f(v * 3)]), fast ? 'Frecuencia = 1,44 ÷ ((R1 + 2 × R2) × C).' : 'Un ciclo = 0,69 × (R1 + 2 × R2) × C.'); },
  potencia(r) { const V = pick(r, [5, 9, 12]), i = pick(r, [10, 20, 50, 100]) / 1000, P = +(V * i).toPrecision(4); return three(`Una pieza recibe ${V} V y por ella pasan ${A(i)}. ¿Cuánta potencia gasta?`, unit(P, 'W'), shuf(r, [unit(P * 10, 'W'), unit(P / 10, 'W'), unit(V / i, 'W')]), `P = V × I: ${V} × ${String(i).replace('.', ',')} = ${unit(P, 'W')}.`); }
};
export const QKINDS = Object.keys(KINDS);
// Qué hay que haber estudiado para cada tipo de cuenta
const NEED = { corriente: 'ohm', resistencia: 'ohm', voltaje: 'ohm', colores: 'componentes', unidades: 'electricidad', led: 'led', serie: 'serie', paralelo: 'paralelo', rc: 'tiempo', ritmo: 'ritmo', potencia: 'ohm' };
export function question(r = Math.random, kinds = QKINDS) { for (let k = 0; k < 60; k++) { const q = KINDS[pick(r, kinds)](r); if (q) return q; } return KINDS.paralelo(r); }
export const kindsFor = done => { const k = QKINDS.filter(x => done[NEED[x]]); return k.length > 1 ? k : ['unidades', 'corriente', 'voltaje', 'resistencia']; };

// Cada pregunta del curso tiene una clave estable: la parada y el texto
export const COURSE_Q = LESSONS.flatMap(l => l.steps.filter(s => s.t === 'q' || s.t === 'num').map(s => ({ key: l.id + '|' + s.h, id: l.id, s })));
export const questionByKey = k => COURSE_Q.find(x => x.key === k);
export function mixed(r, done, n) { // cuentas y preguntas de las paradas ya hechas
  const pool = shuf(r, COURSE_Q.filter(x => done[x.id] && x.s.t === 'q')), out = [], ks = kindsFor(done), seen = new Set();
  while (out.length < n) { const c = out.length % 2 && pool.length ? pool.pop() : null, s = c ? { ...c.s, key: c.key } : question(r, ks); if (seen.has(s.h + s.o[0])) continue; seen.add(s.h + s.o[0]); out.push(s); } return out;
}

// ---------- averías ----------
const P = (type, a, b, x = {}) => ({ type, a, ...(b ? { b } : {}), ...x }), R = (a, b, ohm = 470) => P('R', a, b, { ohm }), L = (a, b, color = 'rojo') => P('LED', a, b, { color }), W = (a, b) => P('W', a, b);
const amps = (ps, on) => { const c = ps.map(p => ({ ...p, ...(p.type === 'BTN' ? { on } : {}) })), r = solve(c); return c.filter(p => p.type === 'LED').map(p => p.burnt ? 1 : r.I.get(p)); };
const fine = i => i >= .003 && i <= .0205;
const ticks = (ps, S) => check555(ps) === null && ps.some(p => p.type === 'LED' && !p.burnt && S.period(p) > 0);
export const BASES = [
  { id: 'led', need: 'led', n: 'Un LED', goal: 'Haz que encienda con entre 3 y 20 mA.', make: r => { const c = 2 + Math.floor(r() * 7), d = c + 2; return [R('+' + c, 'a' + c), L('c' + c, 'c' + d, pick(r, ['rojo', 'verde', 'amarillo'])), W('a' + d, '-' + d)]; }, ok: ps => { const a = amps(ps); return a.length > 0 && a.every(fine); } },
  { id: 'serie', need: 'serie', n: 'Dos LEDs en serie', goal: 'Haz que enciendan los dos.', make: r => { const c = 2 + Math.floor(r() * 4); return [R('+' + c, 'a' + c), L('c' + c, 'c' + (c + 3)), L('d' + (c + 3), 'd' + (c + 6), 'verde'), W('a' + (c + 6), '-' + (c + 6))]; }, ok: ps => { const a = amps(ps); return a.length > 1 && a.every(fine); } },
  { id: 'boton', need: 'pulsador', n: 'Una luz con pulsador', goal: 'Apagada al soltar y encendida al oprimir.', make: r => { const c = 2 + Math.floor(r() * 4); return [R('+' + c, 'a' + c), P('BTN', 'f' + c), L('c' + (c + 2), 'c' + (c + 5), 'verde'), W('a' + (c + 5), '-' + (c + 5))]; }, ok: ps => { if (!ps.some(p => p.type === 'BTN')) return false; const a = amps(ps, false), b = amps(ps, true); return a.length > 0 && a.every(i => i < .0005) && b.every(fine); } },
  { id: 'osc', need: 'oscilador', n: 'Un oscilador con 555', goal: 'Haz que el LED parpadee.', live: 1, make: () => osc(22000), ok: ticks },
  { id: 'noche', need: 'nocturna', n: 'Una luz nocturna', goal: 'Apagada con luz y encendida a oscuras.', make: () => night(), ok: nightOk }
];
const clone = ps => ps.map(p => ({ ...p })), strip = ({ type, ohm, color, farad }) => ({ type, ...(ohm ? { ohm } : {}), ...(color ? { color } : {}), ...(farad ? { farad } : {}) });
const free = ps => { const u = new Set(['+1', '-1', ...ps.flatMap(pinsOf)]); return h => !!hole(h) && !u.has(h); };
// Cada avería cambia una sola cosa y dice qué era
const BREAK = {
  voltear: (ps, r) => { const l = ps.filter(p => p.type === 'LED'); if (!l.length) return; const p = pick(r, l); [p.a, p.b] = [p.b, p.a]; return 'Un LED estaba al revés.'; },
  quitar: (ps, r) => { const w = ps.filter(p => p.type === 'W'), p = pick(r, w); ps.splice(ps.indexOf(p), 1); return 'Faltaba un cable.'; },
  correr: (ps, r) => { const p = pick(r, ps.filter(p => ['W', 'R', 'LDR'].includes(p.type) && p.b)), ends = ['a', 'b'].filter(k => !'+-'.includes(p[k][0])), k = pick(r, ends), h = hole(p[k]), f = free(ps), to = [h.c + 1, h.c - 1].map(c => h.r + c).filter(x => f(x) && fits(p.type, k === 'a' ? x : p.a, k === 'a' ? p.b : x)); if (!to.length) return; p[k] = pick(r, to); return `${p.type === 'W' ? 'Un cable' : p.type === 'R' ? 'Una resistencia' : 'La LDR'} tenía una pata en la columna de al lado.`; },
  freno: (ps, r) => { const p = ps.find(p => p.type === 'R' && p.ohm === 470); if (!p) return; p.ohm = 100000; return 'Una resistencia era de 100 kΩ en lugar de 470 Ω: no dejaba pasar casi nada.'; },
  atajo: (ps, r) => { const l = ps.find(p => p.type === 'LED'), f = free(ps); if (!l) return; const row = [...'abcdefghij'].filter(x => '+-'.includes(net(x + hole(l.a).c)[0]) === false && net(x + hole(l.a).c) === net(l.a)).find(x => f(x + hole(l.a).c) && f(x + hole(l.b).c)); if (!row) return; ps.push(W(row + hole(l.a).c, row + hole(l.b).c)); return 'Un cable de más unía las dos patas del LED: la corriente se iba por ahí.'; }
};
export const works = (base, ps) => { if (!base.live) return base.ok(ps); const c = clone(ps), S = simulate(c); for (let k = 0; k < 150; k++) S.run(1 / 30); return base.ok(c, S); };
// Devuelve un paso de armado con un circuito que no funciona y cómo saber que quedó bien
export function fault(r = Math.random, done = null) {
  const list = BASES.filter(b => !done || done[b.need]), base = pick(r, list.length ? list : [BASES[0]]);
  for (let k = 0; k < 60; k++) {
    const ps = base.make(r), good = clone(ps), why = BREAK[pick(r, Object.keys(BREAK))](ps, r); if (!why || works(base, ps)) continue;
    if (ps.some(p => p.burnt)) continue; const kinds = new Map(); for (const p of [W('a1', 'a2'), R('a1', 'a2'), ...good]) if (['W', 'R', 'LDR'].includes(p.type)) kinds.set(p.type + (p.ohm || ''), strip(p));
    return { t: 'build', fix: 1, h: `Avería: ${base.n.toLowerCase()}`, p: 'Este circuito funcionaba y alguien le cambió una sola cosa.', goal: base.goal, preset: ps, free: 1, meter: 1, max: 9, live: base.live, del: ['W', 'R', 'LDR', 'LED'], tools: [...kinds.values(), ...(good.some(p => p.type === 'LED') ? [{ type: 'LED', color: 'rojo' }] : [])], ok: base.ok, yes: why, hint: (b, S) => diagnose(b, b.some(p => p.type === 'IC') ? S : undefined).t, good, base: base.id };
  }
  return fault(r, { led: 1 });
}

// ---------- compartir un circuito en un enlace ----------
const T = { W: 'w', R: 'r', LED: 'l', C: 'c', BTN: 'b', POT: 'p', IC: 'i', NPN: 'n', LDR: 's', SPK: 'k', D: 'd', Z: 'z', PNP: 'q', MOS: 'm', REG: 'g', RLY: 'y', OP: 'o', G4: 'a', CNT: 'x', NTC: 't', MOT: 'v' }, TI = Object.fromEntries(Object.entries(T).map(([a, b]) => [b, a])), COL = ['rojo', 'verde', 'amarillo', 'azul', 'blanco'], GS = Object.keys(GATES);
// los pines del Arduino van después de los agujeros, desde el 1000
const H = id => { const k = HOLES.findIndex(h => h.id === id); return (k < 0 ? 1000 + PINS.findIndex(h => h.id === id) : k).toString(36).padStart(2, '0'); };
export const pack = ps => ps.filter(p => !p.burnt).map(p => T[p.type] + H(p.a) + (p.b ? H(p.b) : '') + (p.type === 'R' ? p.ohm : p.type === 'C' ? Math.round(p.farad * 1e9) : p.type === 'LED' ? COL.indexOf(p.color) : p.type === 'G4' ? GS.indexOf(p.g) : '')).join('.');
export function unpack(s, uno = false) { // devuelve null si el texto no es un circuito válido
  const out = [], used = new Set(['+1', '-1']); if (typeof s !== 'string' || s.length > 1200) return null;
  for (const w of s.split('.').filter(Boolean)) {
    const m = /^([a-z])([0-9a-z]{2})(.*)$/.exec(w), type = m && TI[m[1]]; if (!type) return null; const h = x => { const k = parseInt(x, 36); return k < 1000 ? HOLES[k]?.id : uno ? PINS[k - 1000]?.id : undefined; }, p = { type, a: h(m[2]) }; if (!p.a) return null; let rest = m[3];
    if (!SOLID[type]) { p.b = h(rest.slice(0, 2)); rest = rest.slice(2); if (!p.b || p.a === p.b || !fits(type, p.a, p.b)) return null; }
    const n = +rest; if (type === 'R') { if (!(n >= 10 && n <= 1e7)) return null; p.ohm = n; } if (type === 'C') { if (!(n >= 1 && n <= 1e7)) return null; p.farad = n / 1e9; } if (type === 'LED') { if (!COL[n]) return null; p.color = COL[n]; } if (type === 'G4') { if (!GS[n]) return null; p.g = GS[n]; }
    if (type === 'POT') p.k = .5; if (type === 'LDR') p.k = .85; if (type === 'NTC') p.k = .4;
    const pins = pinsOf(p); if (pins.some(x => !hole(x) || used.has(x)) || (SOLID[type] && (SOLID[type].row ? p.a[0] !== SOLID[type].row : !/^[a-j]/.test(p.a)))) return null; pins.forEach(x => used.add(x)); out.push(p);
  }
  return out.length && out.length <= 60 ? out : null;
}
