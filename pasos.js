// Ladrillos con los que se escriben las lecciones: piezas, pasos guiados y comprobaciones.
import { net, netHoles, diagnose, solve, pinsOf, hole, fits, dist, SOLID, canSit, polar } from './circuit.js';
export const q = (h, o, why) => ({ t: 'q', h, o, why });
export const other = p => net(p.a) === '+' ? net(p.b) : net(p.a), isCol = n => n !== '+' && n !== '-';
export const R = (ohm = 470) => ({ type: 'R', ohm }), LED = (color = 'rojo') => ({ type: 'LED', color }), W = () => ({ type: 'W' });
export const row = r => Array.from({ length: 14 }, (_, i) => r + (i + 1)), col = n => netHoles(n).map(h => h.id);
export const okR = p => p.type === 'R' && [net(p.a), net(p.b)].includes('+') && isCol(other(p));
export const okL = (p, ps) => { const r = ps.find(okR); return p.type === 'LED' && r && net(p.a) === other(r) && net(p.b) !== net(p.a) && isCol(net(p.b)); };
export const lit = ps => !!diagnose(ps).ok;
export const nextCol = n => n[0] + (+n.slice(1) <= 12 ? +n.slice(1) + 2 : +n.slice(1) - 2);


// ---------- armado guiado: une dos puntos con una pieza ----------
export const C = uF => ({ type: 'C', farad: uF * 1e-6 }), BTN = { type: 'BTN' }, POT = { type: 'POT', k: .5 }, IC = { type: 'IC' }, NPN = { type: 'NPN' }, LDR = { type: 'LDR', k: .85 }, SPK = { type: 'SPK' };
export const D = { type: 'D' }, Z = { type: 'Z' }, PNP = { type: 'PNP' }, MOS = { type: 'MOS' }, NTC = { type: 'NTC', k: .4 }, MOT = { type: 'MOT' }, RLY = { type: 'RLY' }, REG = { type: 'REG' }, OP = { type: 'OP' }, G4 = g => ({ type: 'G4', g }), CNT = { type: 'CNT' };
export const at = (t, a, b) => ({ ...t, a, ...(b ? { b } : {}) }), pin = n => ps => net(pinsOf(ps.find(p => p.type === 'IC'))[n - 1]);
export const val = (x, ps) => typeof x === 'function' ? x(ps) : x, rows = n => n === '+' || n === '-' ? row(n) : /^[DA]/.test(n) ? [n] : col(n);
export const kin = (p, t) => p.type === t.type && (!t.ohm || p.ohm === t.ohm) && (!t.g || p.g === t.g);
export const link = (h, p, goal, tool, A, B, yes, x = {}) => ({ t: 'build', h, p, goal, tools: [tool], yes, no: 'Esa conexión no es. Mira los agujeros marcados, usa Deshacer e inténtalo otra vez.',
  tg: (ps, a) => { const m = val(A, ps), n = val(B, ps); return !a ? rows(m) : net(a) === n ? rows(m) : rows(n); },
  ok: ps => { const m = val(A, ps), n = val(B, ps), strict = polar(tool); return ps.some(q => kin(q, tool) && ((net(q.a) === m && net(q.b) === n) || (!strict && net(q.a) === n && net(q.b) === m))); }, ...x });
export const sit = (h, p, goal, tool, ids, yes, x = {}) => ({ t: 'build', h, p, goal, tools: [tool], tg: () => ids, ok: ps => ps.some(q => q.type === tool.type && ids.includes(q.a)), yes, no: 'Va en otro lugar. Mira los agujeros marcados, usa Deshacer e inténtalo otra vez.', ...x });
// Pone la pieza de un paso guiado en un lugar válido: sirve para saltar pasos y para retomar una lección
export function autoPlace(s, ps, busy = []) {
  const t = s.tools?.[0]; if (!t || !s.tg || s.ok?.(ps)) return; const used = ['+1', '-1', ...busy, ...ps.flatMap(pinsOf)], free = h => !used.includes(h);
  if (SOLID[t.type]) { const a = s.tg(ps).find(h => canSit(t.type, h, used)); if (a) ps.push({ ...t, a }); return; }
  let best = null, bd = 99; const mid = h => 'abj'.includes(hole(h).r) ? .4 : 0;
  for (const a of s.tg(ps, null).filter(free)) for (const b of s.tg(ps, a).filter(free)) { const d = dist(a, b) + mid(a) + mid(b) + (t.type === 'R' && dist(a, b) < 3 ? 1 : 0); if (a !== b && fits(t.type, a, b) && d < bd) { bd = d; best = [a, b]; } }
  if (best) ps.push({ ...t, a: best[0], b: best[1] });
}
export const amps = (ps, on) => { const c = ps.map(p => ({ ...p, ...(p.type === 'BTN' ? { on } : {}) })), r = solve(c); return c.filter(p => p.type === 'LED').map(p => p.burnt ? 0 : r.I.get(p)); };
export const live = (ps, S, t) => ps.filter(p => p.type === t).map(p => S.I.get(p) || 0), btn = ps => ps.find(p => p.type === 'BTN'), good = i => i >= .003 && i <= .0205;
export const period = (ps, S) => Math.max(0, ...ps.filter(p => p.type === 'LED').map(S.period));
// Pregunta con número escrito: ans es el valor en la unidad u; se acepta un 3 % de diferencia
export const num = (h, ans, u, why, p) => ({ t: 'num', h, ans, u, why, p });
// Corriente del LED con la luz del cuarto en k
export const inLight = (ps, k) => { const c = ps.map(p => ({ ...p, ...(p.type === 'LDR' ? { k } : {}) })), r = solve(c); return Math.max(0, ...c.filter(p => p.type === 'LED').map(p => p.burnt ? 1 : r.I.get(p))); };
export const nightOk = ps => ps.some(p => p.type === 'LDR') && inLight(ps, .9) < .0005 && good(inLight(ps, .1));
export const night = () => [at(NPN, 'd6'), at(W(), 'a6', '-6'), at(R(47000), '+7', 'a7'), at(LDR, 'b7', '-8'), at(R(), '+11', 'a11'), at(LED('amarillo'), 'c11', 'c8')];
// El 555 a velocidad de sonido, con parlante
export const tone = (r2 = 10000) => [...osc(r2).slice(0, 7), at(C(.1), 'i6', 'i5'), at(R(220), 'h7', 'h10'), at(SPK, 'g10', 'g13'), at(W(), 'j13', '-13')];
// El oscilador completo, para los retos
export const osc = (r2 = 47000) => [at(IC, 'f5'), at(W(), 'a5', '+5'), at(W(), 'j5', '-3'), at(W(), 'g8', '+9'), at(R(1000), '+6', 'a6'), at(R(r2), 'b6', 'b7'), at(W(), 'c7', 'g6'), at(C(10), 'i6', 'i5'), at(R(), 'h7', 'h10'), at(LED(), 'g10', 'g12'), at(W(), 'j12', '-12')];

// Resuelve una copia del circuito con cambios: on es qué pulsadores están oprimidos, k el valor de los sensores, env la fuente
export const probe = (ps, { on = [], k, env } = {}) => { let n = 0; const c = ps.map(p => ({ ...p, ...(p.type === 'BTN' ? { on: on === true || !!on[n++] } : {}), ...(k !== undefined && (p.type === 'LDR' || p.type === 'NTC') ? { k } : {}) })), r = solve(c, env); return { c, r, leds: c.filter(p => p.type === 'LED').map(p => p.burnt ? 1 : Math.max(0, r.I.get(p))), by: color => c.filter(p => p.type === 'LED' && p.color === color).map(p => p.burnt ? 1 : Math.max(0, r.I.get(p)))[0] || 0 }; };
export const dark = i => i < .0005;
