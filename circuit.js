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
export const SPAN = { R: [3, 9], LED: [1, 4], W: [1, 30] };
export const fits = (type, a, b) => { const d = dist(a, b), [lo, hi] = SPAN[type]; return d >= lo - .01 && d <= hi + .01; };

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
// Análisis de nodos. El LED se modela como 2 V fijos cuando conduce y abierto cuando no.
function analyse(parts) {
  const names = ['+', ...new Set(parts.flatMap(p => [net(p.a), net(p.b)]).filter(n => n !== '-' && n !== '+'))];
  const ix = new Map(names.map((n, i) => [n, i])), on = new Set();
  const run = () => {
    const n = names.length, A = Array.from({ length: n }, (_, i) => { const r = Array(n).fill(0); r[i] = 1e-9; return r; }), b = Array(n).fill(0);
    const g = (p, q, G, V = 0) => { const i = ix.get(p), j = ix.get(q); if (i !== undefined) { A[i][i] += G; b[i] += G * V; } if (j !== undefined) { A[j][j] += G; b[j] -= G * V; } if (i !== undefined && j !== undefined) { A[i][j] -= G; A[j][i] -= G; } };
    g('+', '-', 10, VBAT);
    for (const p of parts) {
      if (net(p.a) === net(p.b) || p.burnt) continue;
      if (p.type === 'R') g(net(p.a), net(p.b), 1 / p.ohm);
      if (p.type === 'W') g(net(p.a), net(p.b), 100);
      if (p.type === 'LED' && on.has(p)) g(net(p.a), net(p.b), 10, VLED);
    }
    const v = linsolve(A, b); return m => m === '-' ? 0 : v[ix.get(m)];
  };
  let V, I = new Map();
  for (let k = 0; k < 40; k++) {
    V = run(); let worst = null, w = 1e-7;
    for (const p of parts) {
      const d = V(net(p.a)) - V(net(p.b));
      const i = p.burnt || net(p.a) === net(p.b) ? 0 : p.type === 'R' ? d / p.ohm : p.type === 'W' ? d * 100 : on.has(p) ? (d - VLED) * 10 : 0;
      I.set(p, i);
      if (p.type !== 'LED' || p.burnt || net(p.a) === net(p.b)) continue;
      const bad = on.has(p) ? -i : d - VLED; if (bad > w) { w = bad; worst = p; }
    }
    if (!worst) break; on.has(worst) ? on.delete(worst) : on.add(worst);
  }
  return { I, V, total: (VBAT - V('+')) * 10 };
}
export const BURN = .03;
// Marca los LED que se queman y devuelve corrientes (A) por pieza
export function solve(parts) {
  let r = analyse(parts), burned = false;
  for (let k = 0; k < parts.length; k++) {
    const p = parts.filter(p => p.type === 'LED' && !p.burnt).sort((a, b) => r.I.get(b) - r.I.get(a))[0];
    if (!p || r.I.get(p) <= BURN) break;
    p.burnt = r.I.get(p) > 1 ? Infinity : r.I.get(p); burned = true; r = analyse(parts);
  }
  return { ...r, short: r.total > 1, burned };
}
export const mA = i => (i * 1000).toLocaleString('es', { maximumFractionDigits: i < .01 ? 1 : 0 }) + ' mA';
// Explica en palabras qué le pasa al circuito: { k: clave, ok, t: texto }
export function diagnose(parts, r = solve(parts)) {
  const leds = parts.filter(p => p.type === 'LED'), L = leds[0];
  const dead = leds.find(p => p.burnt);
  if (r.short) return { k: 'short', t: 'Cortocircuito: el + llega al − sin nada que lo frene. En la vida real la batería se calienta mucho. Quita el cable que los une.' };
  if (dead) return { k: 'burnt', t: dead.burnt === Infinity ? 'El LED se quemó: no tenía una resistencia que frenara la corriente. Tócalo, quítalo y pon otro.' : `El LED se quemó: le pasaron ${mA(dead.burnt)} y aguanta unos 20. Quítalo y usa una resistencia más grande.` };
  if (!L) return { k: 'none', t: parts.length ? 'Falta el LED.' : 'La protoboard está vacía.' };
  const lit = leds.map(p => r.I.get(p)), best = Math.max(...lit);
  if (best > .0005) {
    if (best < .003) return { k: 'dim', t: `Enciende muy poquito, solo ${mA(best)}. La resistencia es demasiado grande.` };
    if (best > .0205) return { k: 'much', t: `Enciende, pero con ${mA(best)} se desgasta rápido. Busca 20 mA o menos.` };
    return { k: 'ok', ok: true, t: `¡Encendido! Por el LED pasan ${mA(best)}.` };
  }
  for (const p of leds) {
    if (net(p.a) === net(p.b)) return { k: 'same', t: 'Las dos patas del LED están en la misma columna, así que están unidas por dentro. Pon cada pata en una columna distinta.' };
    const flip = parts.map(q => q === p ? { ...q, a: q.b, b: q.a } : { ...q }), f = analyse(flip);
    if (f.I.get(flip[parts.indexOf(p)]) > .0005) return { k: 'rev', t: 'El LED está al revés. La pata larga debe mirar hacia el +. Tócalo y voltéalo.' };
  }
  const R = parts.find(p => p.type === 'R' && net(p.a) === net(p.b));
  if (R) return { k: 'rsame', t: 'Las dos patas de la resistencia están en la misma columna: la corriente no pasa por ella.' };
  return { k: 'open', t: 'El camino está abierto. Síguelo con el dedo desde el riel rojo + hasta el riel azul −: en algún punto se corta.' };
}
