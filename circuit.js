// Protoboard y cálculo del circuito. No dibuja nada: se puede probar con node.
export const COLS = 14, ROWS = 'abcdefghij', VBAT = 9, VLED = 2;
const RZ = { '+': -8.5, '-': -7.5, a: -5.5, b: -4.5, c: -3.5, d: -2.5, e: -1.5, f: 1.5, g: 2.5, h: 3.5, i: 4.5, j: 5.5 };
export const HOLES = [];
for (const r of ['+', '-', ...ROWS]) for (let c = 1; c <= COLS; c++) HOLES.push({ id: r + c, r, c, x: c - 7.5, z: RZ[r] + 1.5 });
const byId = new Map(HOLES.map(h => [h.id, h]));
export const hole = id => byId.get(id);
// los agujeros unidos por dentro comparten red: riel +, riel -, o media columna
export const net = id => { const h = hole(id); return h.r === '+' || h.r === '-' ? h.r : ('abcde'.includes(h.r) ? 'T' : 'B') + h.c; };
export const netHoles = n => HOLES.filter(h => net(h.id) === n);
export const holeName = id => { const h = hole(id); return h.r === '+' ? 'Riel rojo +' : h.r === '-' ? 'Riel azul −' : `Fila ${h.r}, columna ${h.c}`; };
export const dist = (a, b) => Math.hypot(hole(a).x - hole(b).x, hole(a).z - hole(b).z);
// Piezas de dos patas: distancia mínima y máxima entre agujeros
export const SPAN = { R: [1, 9], LED: [1, 4], W: [1, 30], C: [1, 3], LDR: [1, 4], SPK: [2, 4] };
export const fits = (type, a, b) => { const d = dist(a, b), [lo, hi] = SPAN[type]; return d >= lo - .01 && d <= hi + .01; };
// Piezas de cuerpo fijo: se colocan con un solo toque, desde la pata 1
export const SOLID = { BTN: { row: 'f', w: 3 }, POT: { w: 3 }, NPN: { w: 3 }, IC: { row: 'f', w: 4 } };
// Los condensadores de menos de 1 µF son cerámicos: no tienen lado
export const polar = p => p.type === 'LED' || (p.type === 'C' && p.farad >= 1e-6);
// Resistencia de la LDR según la luz del cuarto (k de 0 a 1 son 0,1 a 1000 lux). Puntos de la guía de Adafruit.
export const lux = k => 10 ** (k * 4 - 1);
const LDR = [600e3, 70e3, 10e3, 1500, 300];
export const ldrOhm = k => { const x = Math.max(0, Math.min(1, k)) * 4, i = Math.min(3, Math.floor(x)); return LDR[i] * (LDR[i + 1] / LDR[i]) ** (x - i); };
// Las franjas de color de una resistencia de 10 Ω o más: dos cifras y los ceros
export const bandsOf = ohm => { let e = Math.floor(Math.log10(ohm) + 1e-9) - 1, n = Math.round(ohm / 10 ** e); if (n > 99) { n = 10; e++; } return [n / 10 | 0, n % 10, e]; };
const run = (r, c, n) => Array.from({ length: n }, (_, i) => r + (c + i));
export function pinsOf(p) {
  if (!SOLID[p.type]) return [p.a, p.b]; const h = hole(p.a), r = h.r, c = h.c;
  if (p.type === 'POT' || p.type === 'NPN') return run(r, c, 3); // transistor: emisor, base, colector
  if (p.type === 'BTN') return ['f' + c, 'f' + (c + 2), 'e' + c, 'e' + (c + 2)];
  return [...run('f', c, 4), ...run('e', c, 4).reverse()]; // 555: 1 a 4 abajo, 5 a 8 arriba
}
export const canSit = (type, id, used) => { const h = hole(id), s = SOLID[type]; return h.r !== '+' && h.r !== '-' && (!s.row || h.r === s.row) && h.c + s.w - 1 <= COLS && !pinsOf({ type, a: id }).some(x => used.includes(x)); };

function linsolve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; if (!f) continue; for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; }
  }
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) b[i] -= A[i][j] * b[j]; b[i] /= A[i][i]; }
  return b;
}
// ---------- análisis de nodos ----------
// El LED son 2 V fijos cuando conduce. El 555 es el bipolar de siempre: divisor de tres resistencias
// de 5 kΩ, salida que llega a 1,5 V menos que la batería y pata 7 que descarga cuando la salida está en bajo.
// Con dt, los condensadores avanzan en el tiempo; sin dt se toman como ya cargados (no conducen).
// El transistor NPN tiene cuatro estados: cortado, activo (colector = 150 veces la base), saturado, o sin colector.
export const POT = 10000, OUTDROP = 1.5, BETA = 150, VBE = .7, VSAT = .05, SPEAKER = 8;
function analyse(parts, dt, mem) {
  const el = [], tr = []; // { p, k, a, b, G, V }: rama con conductancia G y fuente V
  for (const [i, p] of parts.entries()) {
    const n = pinsOf(p).map(net), add = (a, b, G, V = 0, k = '') => { if (a !== b) el.push({ p, k, a, b, G, V }); };
    if (p.type === 'R') add(n[0], n[1], 1 / p.ohm);
    if (p.type === 'W') add(n[0], n[1], 100);
    if (p.type === 'LDR') add(n[0], n[1], 1 / ldrOhm(p.k ?? .85));
    if (p.type === 'SPK') add(n[0], n[1], 1 / SPEAKER);
    if (p.type === 'NPN' && !p.burnt && n[0] !== n[1]) tr.push({ p, e: n[0], b: n[1], c: n[2] });
    if (p.type === 'C' && dt) add(n[0], n[1], 1 / (1 + dt / p.farad), p.vc || 0);
    if (p.type === 'LED' && !p.burnt) add(n[0], n[1], 10, VLED, 'led');
    if (p.type === 'BTN') { add(n[0], n[2], 100, 0, 'x'); add(n[1], n[3], 100, 0, 'x'); if (p.on) add(n[0], n[1], 100, 0, 'sw'); }
    if (p.type === 'POT') { const k = p.k ?? .5; add(n[0], n[1], 1 / ((1 - k) * POT + 1), 0, 'x'); add(n[1], n[2], 1 / (k * POT + 1), 0, 'x'); }
    if (p.type === 'IC') { const x = 'x' + i; add(n[7], n[4], 1 / 5000, 0, 'x'); add(n[4], x, 1 / 5000, 0, 'x'); add(x, n[0], 1 / 5000, 0, 'x'); if (p.power) { p.q ? add(n[7], n[2], .1, OUTDROP, 'out') : add(n[2], n[0], .1, 0, 'out'); if (!p.q) add(n[6], n[0], 1 / 15, 0, 'dis'); } }
  }
  const names = ['+', ...new Set(el.flatMap(e => [e.a, e.b]).concat(parts.flatMap(p => pinsOf(p).map(net))).filter(n => n !== '-' && n !== '+'))], ix = new Map(names.map((n, i) => [n, i]));
  const on = mem?.on || new Set(), st = mem?.st || new Map(), is = (t, k) => st.get(t.p) === k;
  const solveOnce = () => {
    const n = names.length, A = Array.from({ length: n }, (_, i) => { const r = Array(n).fill(0); r[i] = 1e-9; return r; }), b = Array(n).fill(0);
    const g = (p, q, G, V) => { const i = ix.get(p), j = ix.get(q); if (i !== undefined) { A[i][i] += G; b[i] += G * V; } if (j !== undefined) { A[j][j] += G; b[j] -= G * V; } if (i !== undefined && j !== undefined) { A[i][j] -= G; A[j][i] -= G; } };
    g('+', '-', 10, VBAT); for (const e of el) if (e.k !== 'led' || on.has(e.p)) g(e.a, e.b, e.G, e.V);
    for (const t of tr) if (st.get(t.p) && !is(t, 'off')) {
      g(t.b, t.e, 10, VBE); if (is(t, 'sat')) g(t.c, t.e, .2, VSAT);
      if (is(t, 'act')) for (const [m, s] of [[t.c, 1], [t.e, -1]]) { const i = ix.get(m); if (i === undefined) continue; const B = ix.get(t.b), E = ix.get(t.e), k = s * BETA * 10; if (B !== undefined) A[i][B] += k; if (E !== undefined) A[i][E] -= k; b[i] += k * VBE; }
    }
    const v = linsolve(A, b); return m => m === '-' ? 0 : v[ix.get(m)] ?? 0;
  };
  let V; const I = new Map(), IB = new Map();
  for (let k = 0; k < 90; k++) {
    V = solveOnce(); I.clear(); for (const p of parts) I.set(p, 0); let worst = null, w = 1e-7, to;
    for (const e of el) {
      const d = V(e.a) - V(e.b), i = e.k === 'led' && !on.has(e.p) ? 0 : (d - e.V) * e.G; if (e.k !== 'x' && e.k !== 'dis') I.set(e.p, i);
      if (e.k !== 'led') continue; const bad = on.has(e.p) ? -i : d - VLED; if (bad > w) { w = bad; worst = e.p; }
    }
    for (const t of tr) {
      const be = V(t.b) - V(t.e), ce = V(t.c) - V(t.e), s = st.get(t.p) || 'off', ib = s === 'off' ? 0 : (be - VBE) * 10, ic = s === 'sat' ? (ce - VSAT) * .2 : s === 'act' ? BETA * ib : 0; I.set(t.p, ic); IB.set(t.p, ib);
      const bad = (x, k) => { if (x > w) { w = x; worst = t.p; to = k; } };
      if (s === 'off') bad(be - VBE, 'act'); else { bad(-ib, 'off'); if (s === 'act') bad(VSAT - ce, 'sat'); if (s === 'sat') { bad(ic - BETA * ib, 'act'); bad(-ic - 1e-6, 'open'); } if (s === 'open') bad(ce - VSAT - 1e-3, 'sat'); }
    }
    if (!worst) break; if (worst.type === 'NPN') st.set(worst, to); else on.has(worst) ? on.delete(worst) : on.add(worst);
  }
  return { I, IB, V, total: (VBAT - V('+')) * 10 };
}
// Actualiza la memoria de cada 555 con los voltajes de sus patas. Devuelve true si algo cambió.
function think(parts, V) {
  let ch = false;
  for (const p of parts) if (p.type === 'IC') {
    const v = pinsOf(p).map(h => V(net(h))), g = v[0], power = v[7] - g > 4, top = v[4] - g; let q = p.q;
    if (!power || v[3] - g < .7) q = false; else if (v[1] - g < top / 2) q = true; else if (v[5] - g > top) q = false;
    if (q !== p.q || power !== p.power) { p.q = q; p.power = power; ch = true; }
  }
  return ch;
}
export const BURN = .03;
// Un transistor pequeño aguanta 200 mA en el colector; la base, mucho menos
const fried = (p, r) => p.type === 'NPN' && !p.burnt && ((r.IB.get(p) || 0) > .05 || (r.I.get(p) || 0) > .2);
const burnOne = (p, i) => { p.burnt = i > 1 ? Infinity : i; };
// Estado quieto: marca los LED que se queman y devuelve corrientes (A) por pieza
export function solve(parts) {
  let r = analyse(parts), burned = false;
  for (let k = 0; k < 6 && think(parts, r.V); k++) r = analyse(parts);
  for (const p of parts) if (fried(p, r)) { p.burnt = Infinity; burned = true; r = analyse(parts); }
  for (let k = 0; k < parts.length; k++) {
    const p = parts.filter(p => p.type === 'LED' && !p.burnt).sort((a, b) => r.I.get(b) - r.I.get(a))[0];
    if (!p || r.I.get(p) <= BURN) break;
    burnOne(p, r.I.get(p)); burned = true; r = analyse(parts);
  }
  return { ...r, short: r.total > 1, burned };
}
// Simulación en el tiempo, en pasos de 4 ms. La memoria (carga de cada condensador) vive en las piezas.
// Con condensadores de menos de 1 µF el 555 va a velocidad de sonido: los pasos se acortan, la corriente
// que se muestra es el promedio y el tono se mide aparte (S.tone).
export function simulate(parts, step4 = .004) {
  const S = { t: 0, on: new Set(), st: new Map(), hot: new Map(), over: 0, lit: new Map(), burned: false, short: false, I: new Map(), IB: new Map(), V: () => 0, tone: null, ticks: 0 }, knobs = () => parts.map(p => p.type === 'LDR' || p.type === 'POT' ? p.k : p.type === 'BTN' ? +!!p.on : '').join();
  S.fast = step4 === .004 && parts.some(p => p.type === 'IC') && parts.some(p => p.type === 'C' && p.farad < 1e-6);
  let H = step4, left = 0, seen = null, wait = 0; const avg = new Map();
  const step = () => {
    const r = analyse(parts, H, S); S.t += H; S.I = r.I; S.IB = r.IB; S.V = r.V; S.total = r.total;
    for (const p of parts) {
      const i = r.I.get(p);
      if (p.type === 'C') p.vc = (p.vc || 0) + i * H / p.farad;
      if (fried(p, r)) { const h = (S.hot.get(p) || 0) + H; S.hot.set(p, h); if (h > .03) { p.burnt = Infinity; S.burned = true; } }
      if (p.type !== 'LED' && p.type !== 'SPK' || p.burnt) continue;
      if (p.type === 'LED') { const h = i > BURN ? (S.hot.get(p) || 0) + H : 0; S.hot.set(p, h); if (i > .5 || h > .03) { burnOne(p, i); S.burned = true; } }
      const e = S.lit.get(p) || { on: false, ups: [], downs: [] }; if ((Math.abs(i) > .001) !== e.on) { e.on = !e.on; if (p.type === 'SPK') S.ticks++; const l = e.on ? e.ups : e.downs; if (S.t > H * 25) l.push(S.t); if (l.length > 4) l.shift(); } S.lit.set(p, e);
    }
    think(parts, r.V); S.over = r.total > 1 ? S.over + H : 0; S.short = S.over > .05 || (S.fast && r.total > 1);
  };
  // segundos por parpadeo de un LED, o 0 si no parpadea
  S.period = p => { if (S.fast) return 0; const u = S.lit.get(p)?.ups || []; if (u.length < 2) return 0; const T = u.at(-1) - u.at(-2); return S.t - u.at(-1) > T * 2.5 ? 0 : T; };
  S.run = dt => {
    if (S.fast) {
      wait -= dt; const k = knobs(); if (k !== seen && wait <= 0) { seen = k; wait = .1; const c = clock(parts); S.tone = c.amp > .002 ? c : null; H = c.T ? c.T / 40 : 2e-4; }
      for (let n = 0; n < 14; n++) { step(); for (const p of parts) avg.set(p, (avg.get(p) || 0) * .97 + S.I.get(p) * .03); } S.I = new Map(avg); return S;
    }
    left += Math.min(dt, .06); while (left >= H) { step(); left -= H; } return S;
  };
  S.dynamic = parts.some(p => p.type === 'C' || p.type === 'IC'); S.step = step; return S;
}
// Mide el ritmo de un 555 rápido con una copia del circuito: { T, f, amp }. amp es cuánto cambia la corriente del parlante.
export function clock(parts) {
  const C = Math.min(...parts.filter(p => p.type === 'C').map(p => p.farad)); let h = C * 2000, out = { T: 0, f: 0, amp: 0 };
  for (let k = 0; k < 5; k++) {
    const ps = parts.map(p => ({ ...p })), ic = ps.find(p => p.type === 'IC'), sp = ps.find(p => p.type === 'SPK'), S = simulate(ps, h), ups = []; let q = ic.q, lo = 1, hi = -1;
    for (let n = 0; n < 1500 && ups.length < 4; n++) { S.step(); if (ic.q && !q) ups.push(S.t); q = ic.q; if (ups.length && sp) { const i = S.I.get(sp) || 0; lo = Math.min(lo, i); hi = Math.max(hi, i); } }
    if (ups.length < 3) { if (k) break; h *= 10; continue; }
    const T = (ups.at(-1) - ups[1]) / (ups.length - 2); out = { T, f: 1 / T, amp: Math.max(0, hi - lo) }; if (T > h * 120) break; h = T / 240;
  }
  return out;
}
export const mA = i => (i * 1000).toLocaleString('es', { maximumFractionDigits: i < .01 ? 1 : 0 }) + ' mA';

// ---------- explicaciones ----------
// puntos eléctricos unidos por cables (y por las patas gemelas del pulsador)
export function wired(parts) {
  const up = new Map(), f = n => { while (up.has(n)) n = up.get(n); return n; }, j = (a, b) => { a = f(a); b = f(b); if (a !== b) up.set(a, b); };
  for (const p of parts) { if (p.type !== 'W' && p.type !== 'BTN') continue; const n = pinsOf(p).map(net); if (p.type === 'W') j(n[0], n[1]); if (p.type === 'BTN') { j(n[0], n[2]); j(n[1], n[3]); } }
  return (a, b) => f(a) === f(b);
}
// Revisa un oscilador con 555 en el orden en que conviene repararlo. null = todo bien
export function check555(parts) {
  const ic = parts.find(p => p.type === 'IC'), same = wired(parts), n = pinsOf(ic).map(net), pin = k => n[k - 1], joins = (p, a, b) => { const [x, y] = pinsOf(p).map(net); return (same(x, a) && same(y, b)) || (same(x, b) && same(y, a)); };
  if (same('+', '-')) return 'El + y el − están unidos por cables. Quita ese cortocircuito.';
  if (same(pin(1), '+') || same(pin(8), '-')) return 'El 555 tiene la energía al revés: la pata 1 va al − y la 8 al +.';
  if (!same(pin(8), '+')) return 'La pata 8 del 555 no llega al riel rojo +.';
  if (!same(pin(1), '-')) return 'La pata 1 del 555 no llega al riel azul −.';
  if (!same(pin(4), '+')) return 'La pata 4 (reinicio) debe ir al +. Suelta o en el −, el chip no arranca.';
  if (!same(pin(2), pin(6))) return 'Las patas 2 y 6 deben estar unidas: las dos miran el mismo condensador.';
  const Rs = parts.filter(p => ['R', 'LDR', 'POT'].includes(p.type)), rail = p => pinsOf(p).map(net);
  if (!Rs.some(p => joins(p, pin(7), '+'))) return 'Falta la resistencia entre el + y la pata 7.';
  if (!Rs.some(p => joins(p, pin(7), pin(6)))) return 'Falta la resistencia entre la pata 7 y la pata 6.';
  const C = parts.filter(p => p.type === 'C').find(p => joins(p, pin(2), '-')); if (!C) return 'Falta el condensador entre la pata 2 y el −.';
  if (polar(C) && same(rail(C)[0], '-')) return 'El condensador está al revés: la franja clara va hacia el −.';
  return null;
}
// Explica en palabras qué le pasa al circuito: { k: clave, ok, t: texto }
export function diagnose(parts, r) {
  const copy = parts.map(p => ({ ...p })), has = t => parts.some(p => p.type === t); if (!r) { r = solve(parts); }
  const leds = parts.filter(p => p.type === 'LED'), dead = leds.find(p => p.burnt), I = p => r.I.get(p) || 0;
  if (r.short) return { k: 'short', t: 'Cortocircuito: el + llega al − sin nada que lo frene. En la vida real la batería se calienta mucho. Quita el cable que los une.' };
  if (dead) return { k: 'burnt', t: dead.burnt === Infinity ? 'El LED se quemó: no tenía una resistencia que frenara la corriente. Tócalo, quítalo y pon otro.' : `El LED se quemó: le pasaron ${mA(dead.burnt)} y aguanta unos 20. Quítalo y usa una resistencia más grande.` };
  const fry = parts.find(p => p.type === 'NPN' && p.burnt); if (fry) return { k: 'burnt', t: 'El transistor se quemó: le entró demasiada corriente. La base siempre lleva una resistencia. Quítalo y pon otro.' };
  if (has('IC')) {
    const t = check555(parts); if (t) return { k: 'ic', t };
    if (has('SPK')) { if (r.tone) return { k: 'tone', ok: true, t: `Suena a ${Math.round(r.tone.f).toLocaleString('es')} hercios.` }; if (!leds.length) return { k: 'wait', t: has('BTN') && !parts.some(p => p.on) ? 'Mantén oprimido el pulsador y escucha.' : r.ticks > 2 ? 'Se oye un clic en cada cambio. Con un condensador de 100 nF sería un tono.' : 'El 555 está bien conectado, pero al parlante no le llega la señal. Va de la pata 3 al − con una resistencia.' }; }
    if (!leds.length) return { k: 'none', t: 'El reloj está listo. Conecta un LED con su resistencia a la pata 3.' };
    const P = leds.map(p => r.period?.(p) || 0).find(x => x); return P ? { k: 'blink', ok: true, t: `Parpadea: un ciclo cada ${P.toLocaleString('es', { maximumFractionDigits: 2 })} s.` } : { k: 'wait', t: 'El 555 está bien conectado. Si el LED no parpadea, revisa que vaya de la pata 3 al − con su resistencia.' };
  }
  if (!leds.length) return { k: 'none', t: parts.length ? 'Falta el LED.' : 'La protoboard está vacía.' };
  if (has('NPN')) {
    const q = parts.find(p => p.type === 'NPN'), n = pinsOf(q).map(net), same = wired(parts), on = Math.max(...leds.map(I)) > .0005;
    if (!on) {
      if (same(n[0], '+') || same(n[2], '-')) return { k: 'npn', t: 'El transistor está al revés: el emisor mira al − y el colector recibe la corriente del LED.' };
      if (!same(n[0], '-')) return { k: 'npn', t: 'El emisor, la primera pata, no llega al riel azul −.' };
      const wake = copy.map(p => ({ ...p, ...(p.type === 'BTN' ? { on: true } : p.type === 'LDR' ? { k: 0 } : {}) })), s = solve(wake); if (wake.some(p => p.type === 'LED' && s.I.get(p) > .003)) return { k: 'asleep', ok: true, t: has('LDR') ? 'Hay luz, así que está dormido. Oscurece el cuarto.' : 'Está listo. Mantén oprimido el pulsador.' };
      if (r.V(n[1]) - r.V(n[0]) < .6) return { k: 'npn', t: 'El transistor está cerrado: a la base, la pata del medio, no le llega corriente.' };
      return { k: 'npn', t: 'El transistor está abierto, pero al LED le falta camino: del + por su resistencia, al LED y al colector.' };
    }
  }
  const best = Math.max(...leds.map(I));
  if (best > .0005) {
    if (best < .003) return { k: 'dim', t: `Enciende muy poquito, solo ${mA(best)}. La resistencia es demasiado grande.` };
    if (best > .0205) return { k: 'much', t: `Enciende, pero con ${mA(best)} se desgasta rápido. Busca 20 mA o menos.` };
    return { k: 'ok', ok: true, t: `¡Encendido! Por el LED pasan ${mA(best)}.` };
  }
  if (has('BTN') && !parts.some(p => p.on)) { const c = copy.map(p => p.type === 'BTN' ? { ...p, on: true } : p), s = solve(c); if (c.some(p => p.burnt)) return { k: 'press', t: 'Ojo: al oprimir el pulsador, el LED se quemaría. Le falta una resistencia que frene.' }; if (c.some(p => p.type === 'LED' && s.I.get(p) > .0005)) return { k: 'press', ok: true, t: 'Está listo. Mantén oprimido el pulsador.' }; }
  for (const p of leds) {
    if (net(p.a) === net(p.b)) return { k: 'same', t: 'Las dos patas del LED están en la misma columna, así que están unidas por dentro. Pon cada pata en una columna distinta.' };
    const flip = copy.map((q, i) => parts[i] === p ? { ...q, a: q.b, b: q.a } : { ...q }), f = analyse(flip);
    if (f.I.get(flip[parts.indexOf(p)]) > .0005) return { k: 'rev', t: 'El LED está al revés. La pata larga debe mirar hacia el +. Tócalo y voltéalo.' };
  }
  const R = parts.find(p => p.type === 'R' && net(p.a) === net(p.b));
  if (R) return { k: 'rsame', t: 'Las dos patas de la resistencia están en la misma columna: la corriente no pasa por ella.' };
  return { k: 'open', t: 'El camino está abierto. Síguelo con el dedo desde el riel rojo + hasta el riel azul −: en algún punto se corta.' };
}
