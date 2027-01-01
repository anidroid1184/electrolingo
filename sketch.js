// Un Arduino de mentira: lee un programa (un subconjunto de C++) y lo ejecuta contra el circuito simulado.
// No usa eval: el texto se convierte en un árbol y se recorre. No dibuja nada: se puede probar con node.
const TYPES = { int: 'i', short: 'i', int16_t: 'i', byte: 'b', uint8_t: 'b', char: 'i', bool: 'o', boolean: 'o', long: 'l', int32_t: 'l', unsigned: 'u', uint16_t: 'u16', uint32_t: 'u', float: 'f', double: 'f', String: 's', void: 'v' };
const WRAP = { i: x => (Math.trunc(x) << 16) >> 16, b: x => Math.trunc(x) & 255, o: x => +!!x, l: x => Math.trunc(x) | 0, u: x => Math.trunc(x) >>> 0, u16: x => Math.trunc(x) & 65535, f: x => +x, s: x => String(x), v: x => x };
export const CONST = { HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, LED_BUILTIN: 13, true: 1, false: 0, A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, PI: Math.PI };
export const PWM = [3, 5, 6, 9, 10, 11];
// nombre: [cantidad mínima y máxima de datos, tipo que devuelve]
const FN = { pinMode: [2, 2, 'v'], digitalWrite: [2, 2, 'v'], digitalRead: [1, 1, 'i'], analogRead: [1, 1, 'i'], analogWrite: [2, 2, 'v'], delay: [1, 1, 'v'], delayMicroseconds: [1, 1, 'v'], millis: [0, 0, 'u'], micros: [0, 0, 'u'], tone: [2, 3, 'v'], noTone: [1, 1, 'v'], map: [5, 5, 'l'], constrain: [3, 3, ''], min: [2, 2, ''], max: [2, 2, ''], abs: [1, 1, ''], sq: [1, 1, ''], sqrt: [1, 1, 'f'], pow: [2, 2, 'f'], random: [1, 2, 'l'], randomSeed: [1, 1, 'v'], 'Serial.begin': [1, 1, 'v'], 'Serial.print': [1, 2, 'v'], 'Serial.println': [0, 2, 'v'] };
class Fail extends Error { constructor(msg, line) { super(msg); this.line = line; } }

function lex(src) {
  const out = [], def = {}, re = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)'|0[xX][\da-fA-F]+|0[bB][01]+|B[01]{1,8}\b|\d*\.\d+|\d+\.?|[A-Za-z_]\w*|<<=|>>=|\+\+|--|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|<<|>>|[-+*\/%=<>!&|^~?:;,.(){}\[\]]|\s+/gy; let m, line = 1, i = 0;
  while (i < src.length) {
    re.lastIndex = i; m = re.exec(src); if (!m) { if (src[i] === '"') throw new Fail('Falta cerrar las comillas', line); throw new Fail(`No entiendo el símbolo «${src[i]}»`, line); } const s = m[0], at = line; i += s.length; line += s.split('\n').length - 1;
    if (/^\s|^\/[\/*]/.test(s)) continue;
    if (s[0] === '#') { const d = /^#define\s+(\w+)\s+([^\n/]+)/.exec(s); if (d) { def[d[1]] = lex(d[2]).filter(t => t.k !== 'end'); continue; } throw new Fail(s.startsWith('#include') ? 'Aquí todavía no hay librerías: quita el #include' : 'No entiendo esa línea', at); }
    if (s[0] === '"') { out.push({ k: 'str', v: JSON.parse(s.replace(/\\'/g, "'")), line: at }); continue; } if (s[0] === "'") { out.push({ k: 'num', v: s.charCodeAt(1), t: 'i', line: at }); continue; }
    if (/^(\d|\.\d|B[01]+$)/.test(s)) { const fl = /\./.test(s) && !/^0x/i.test(s); out.push({ k: 'num', v: /^B/.test(s) ? parseInt(s.slice(1), 2) : Number(s), t: fl ? 'f' : Math.abs(Number(s)) > 32767 ? 'l' : 'i', line: at }); const u = /^[uUlL]+/.exec(src.slice(i)); if (u) { i += u[0].length; out.at(-1).t = 'u'; } continue; }
    if (def[s]) { out.push(...def[s].map(t => ({ ...t, line: at }))); continue; } out.push({ k: /^\w/.test(s) ? 'id' : 'op', v: s, line: at });
  }
  out.push({ k: 'end', v: 'el final', line }); return out;
}
const PREC = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
function parse(src) {
  const T = lex(src); let i = 0; const t = () => T[i], is = v => t().v === v && t().k !== 'str', prev = () => T[Math.max(0, i - 1)].line;
  const eat = v => { if (is(v)) return T[i++]; if (v === ';') throw new Fail('Falta un punto y coma (;) al final de la línea', prev()); throw new Fail(t().k === 'end' ? `Falta «${v}» antes del final` : `Esperaba «${v}» y encontré «${t().v}»`, t().line); }, got = v => is(v) && !!++i;
  const isType = () => t().k === 'id' && (TYPES[t().v] || ['const', 'static', 'volatile'].includes(t().v));
  function type() { let ty = null; while (isType()) { const w = T[i].v; if (!TYPES[w] && w !== 'const' && w !== 'static' && w !== 'volatile') break; if (TYPES[w]) { if (ty && !(ty === 'u' || (ty === 'l' && 'li'.includes(TYPES[w])))) break; ty = ty === 'u' ? (TYPES[w] === 'i' ? 'u16' : 'u') : ty || TYPES[w]; } i++; } if (!ty) throw new Fail('Falta decir el tipo, por ejemplo int', t().line); return ty; }
  const name = () => { if (t().k !== 'id' || TYPES[t().v]) throw new Fail(`Esperaba un nombre y encontré «${t().v}»`, t().line); return T[i++].v; };
  const args = end => { const a = []; if (!is(end)) do { if (is(end)) break; a.push(assign()); } while (got(',')); eat(end); return a; };
  const bin = l => { if (l === PREC.length) return unary(); let a = bin(l + 1); while (t().k === 'op' && PREC[l].includes(t().v)) { const o = T[i++]; a = { k: 'bin', o: o.v, a, b: bin(l + 1), line: o.line }; } return a; };
  function assign() { const a = bin(0), o = t(); if (got('?')) { const x = assign(); eat(':'); return { k: 'cond', c: a, a: x, b: assign(), line: o.line }; } if (o.k === 'op' && /^(=|[-+*\/%]=|<<=|>>=)$/.test(o.v)) { i++; if (a.k !== 'var' && a.k !== 'idx') throw new Fail('A la izquierda del = va el nombre de una variable', o.line); return { k: 'set', o: o.v.slice(0, -1), a, b: assign(), line: o.line }; } return a; }
  function unary() {
    const o = t(); if (o.k === 'op' && ['!', '-', '+', '~'].includes(o.v)) { i++; return { k: 'un', o: o.v, a: unary(), line: o.line }; } if (o.v === '++' || o.v === '--') { i++; return { k: 'inc', o: o.v, pre: 1, a: unary(), line: o.line }; }
    if (o.v === '(' && T[i + 1].k === 'id' && TYPES[T[i + 1].v]) { i++; const ty = type(); eat(')'); return { k: 'cast', ty, a: unary(), line: o.line }; }
    let a; if (got('(')) { a = assign(); eat(')'); } else if (o.k === 'num') { i++; a = { k: 'num', v: o.v, ty: o.t }; } else if (o.k === 'str') { i++; a = { k: 'num', v: o.v, ty: 's' }; }
    else if (o.k === 'id') { if (TYPES[o.v]) { const ty = type(); eat('('); a = { k: 'cast', ty, a: assign(), line: o.line }; eat(')'); } else { i++; let n = o.v; if (n === 'Serial') { eat('.'); n += '.' + name(); } if (got('(')) a = { k: 'call', n, a: args(')'), line: o.line }; else a = { k: 'var', n, line: o.line }; } }
    else throw new Fail(o.k === 'end' ? 'El programa termina antes de tiempo. ¿Falta una llave }?' : `No esperaba «${o.v}» aquí`, o.v === ';' || o.v === '}' ? prev() : o.line);
    for (;;) { if (got('[')) { a = { k: 'idx', a, i: assign(), line: o.line }; eat(']'); } else if (is('++') || is('--')) a = { k: 'inc', o: T[i++].v, a, line: o.line }; else return a; }
  }
  function decl(ty) { const ds = []; do { const line = t().line, n = name(); let arr = null, init = null; if (got('[')) { arr = is(']') ? -1 : assign(); eat(']'); } if (got('=')) init = got('{') ? { k: 'list', a: args('}') } : assign(); ds.push({ n, ty, arr, init, line }); } while (got(',')); eat(';'); return { k: 'decl', ds, line: ds[0].line }; }
  const block = () => { const b = []; while (!is('}')) { if (t().k === 'end') throw new Fail('Falta cerrar una llave }', t().line); b.push(stmt()); } i++; return { k: 'block', b }; };
  function stmt() {
    const o = t(); if (got('{')) return block(); if (got(';')) return { k: 'block', b: [] }; if (isType()) return decl(type()); const paren = () => { eat('('); const c = assign(); eat(')'); return c; };
    if (got('if')) { const c = paren(); if (is(';')) throw new Fail('Sobra el ; después del if: así no controla nada', o.line); const a = stmt(); return { k: 'if', c, a, b: got('else') ? stmt() : null, line: o.line }; } if (got('while')) { const c = paren(); return { k: 'for', c, b: stmt(), line: o.line }; }
    if (got('do')) { const b = stmt(); eat('while'); const c = paren(); eat(';'); return { k: 'for', c, b, post: 1, line: o.line }; }
    if (got('for')) { eat('('); const a = got(';') ? null : isType() ? decl(type()) : ((x) => { eat(';'); return { k: 'ex', a: x, line: o.line }; })(assign()); const c = is(';') ? null : assign(); eat(';'); const n = is(')') ? null : assign(); eat(')'); return { k: 'for', a, c, n, b: stmt(), line: o.line }; }
    if (got('return')) { const a = is(';') ? null : assign(); eat(';'); return { k: 'ret', a, line: o.line }; } if (got('break') || got('continue')) { eat(';'); return { k: o.v, line: o.line }; }
    if (got('switch')) { const c = paren(); eat('{'); const cs = []; while (!got('}')) { if (got('default')) { eat(':'); cs.push({ v: null, b: [] }); } else if (got('case')) { const v = assign(); eat(':'); cs.push({ v, b: [] }); } else { if (!cs.length) throw new Fail('Dentro de switch va case', t().line); cs.at(-1).b.push(stmt()); } } return { k: 'switch', c, cs, line: o.line }; }
    if (got('else')) throw new Fail('Este else no tiene un if antes', o.line); const a = assign(); eat(';'); return { k: 'ex', a, line: o.line };
  }
  const G = [], F = {}; while (t().k !== 'end') { if (t().v === '}') throw new Fail('Sobra una llave }', t().line); if (!isType()) throw new Fail(t().k === 'id' ? `«${t().v}» no puede ir suelto aquí: debe ir dentro de setup o de loop` : `No esperaba «${t().v}» aquí`, t().line); const ty = type(), at = i, n = name(); if (got('(')) { const ps = []; if (!got(')')) { do { ps.push({ ty: type(), n: name() }); } while (got(',')); eat(')'); } const line = T[at].line; if (got(';')) continue; eat('{'); F[n] = { ty, ps, b: block(), line }; } else { i = at; G.push(decl(ty)); } }
  for (const n of ['setup', 'loop']) if (!F[n]) throw new Fail(`Falta la función ${n}()`, 1); check(G, F); return { G, F };
}
// Nombres que no existen, antes de empezar a correr
function near(n, list) { const d = (a, b) => { const r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = r[0]; r[0] = i; for (let j = 1; j <= b.length; j++) { const q = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, p + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1)); p = q; } } return r[b.length]; }; const b = list.map(x => [d(n, x), x]).sort((a, b) => a[0] - b[0])[0]; return b && b[0] <= Math.max(1, n.length / 4) ? `. ¿Querías decir «${b[1]}»?` : ''; }
function check(G, F) {
  const walk = (x, sc) => {
    if (!x) return; if (Array.isArray(x)) return x.forEach(y => walk(y, sc));
    if (x.k === 'decl') { for (const d of x.ds) { walk(d.init, sc); if (d.arr !== -1) walk(d.arr, sc); sc.add(d.n); } return; } if (x.k === 'block') { const s = new Set(sc); return x.b.forEach(y => walk(y, s)); } if (x.k === 'for') { const s = new Set(sc); walk(x.a, s); walk(x.c, s); walk(x.n, s); return walk(x.b, s); }
    if (x.k === 'var' && !sc.has(x.n) && !(x.n in CONST)) throw new Fail(`No conozco «${x.n}»${FN[x.n] || F[x.n] ? ': le faltan los paréntesis' : near(x.n, [...sc, ...Object.keys(CONST)])}`, x.line);
    if (x.k === 'set' && x.a.k === 'var' && x.a.n in CONST && !sc.has(x.a.n)) throw new Fail(`«${x.a.n}» no se puede cambiar`, x.line);
    if (x.k === 'call') { const f = F[x.n], b = FN[x.n]; if (!f && !b) throw new Fail(`No conozco la función «${x.n}»${near(x.n, [...Object.keys(FN), ...Object.keys(F)])}`, x.line); const [lo, hi] = f ? [f.ps.length, f.ps.length] : b; if (x.a.length < lo || x.a.length > hi) throw new Fail(`${x.n} necesita ${lo === hi ? lo : `entre ${lo} y ${hi}`} ${hi === 1 ? 'dato' : 'datos'} y le diste ${x.a.length}`, x.line); }
    if (x.k === 'if' && x.c.k === 'set') throw new Fail('Para comparar se usan dos iguales: ==', x.line);
    for (const k of ['a', 'b', 'c', 'n', 'i', 'v', 'cs']) if (x[k] && typeof x[k] === 'object') walk(x[k], sc);
  }; const g = new Set(); for (const d of G) walk(d, g); for (const f of Object.values(F)) walk(f.b, new Set([...g, ...f.ps.map(p => p.n)]));
}
export function compile(src) { try { if (String(src).length > 8000) throw new Fail('El programa es demasiado largo para esta placa', 1); return { ok: true, prog: parse(String(src)) }; } catch (e) { if (e instanceof Fail) return { ok: false, line: e.line, msg: e.message }; return { ok: false, line: 1, msg: 'No pude leer el programa' }; } }

// ---------- la placa ----------
export function makeUno(src) {
  const c = compile(src), U = { v: 5, uno: true, src, ok: c.ok, msg: c.msg, line: c.line, mode: Array(20).fill(0), out: Array(20).fill(0), pwm: Array(20).fill(-1), acc: Array(20).fill(0), tone: null, serial: [], now: 0, clk: 0, edges: {}, falls: {}, reads: new Set(), loops: 0, soft: false, pins: [] };
  let volt = () => 0, seed = 1, line = 1; const id = p => p < 14 ? 'D' + p : 'A' + (p - 14), pinOk = p => { if (!(p >= 0 && p < 20)) throw new Fail(`El pin ${p} no existe en esta placa`, line); return p | 0; };
  const level = (p, v) => { if (!!U.out[p] !== !!v) (v ? U.edges : U.falls)[p] = [...((v ? U.edges : U.falls)[p] || []), U.clk].slice(-12); U.out[p] = v; };
  const put = s => { const L = U.serial; if (!L.length) L.push(''); for (const ch of s) { if (ch === '\n') L.push(''); else if (L.at(-1).length < 80) L[L.length - 1] += ch; } while (L.length > 60) L.shift(); };
  const show = (a, t) => t[0] === 'f' ? Number(a[0]).toFixed(a[1] ?? 2) : String(a[0]);
  const DO = {
    pinMode: ([p, m]) => { p = pinOk(p); U.mode[p] = m; if (m !== 1) { U.pwm[p] = -1; U.clk = Math.max(U.clk, U.now + .5); } }, digitalWrite: ([p, v]) => { p = pinOk(p); U.pwm[p] = -1; if (U.mode[p] === 1) level(p, v ? 1 : 0); }, digitalRead: ([p]) => { p = pinOk(p); U.reads.add(p); return U.mode[p] === 1 ? +!!U.out[p] : +(volt(id(p)) > 2.5); },
    analogRead: ([p]) => { p = pinOk(p < 6 ? p + 14 : p); if (p < 14) throw new Fail('analogRead usa los pines A0 a A5', line); U.reads.add(p); return Math.max(0, Math.min(1023, Math.floor(volt(id(p)) / 5 * 1024))); }, analogWrite: ([p, v]) => { p = pinOk(p); U.mode[p] = 1; v = Math.max(0, Math.min(255, Math.trunc(v))); if (v === 0 || v === 255 || !PWM.includes(p)) { U.pwm[p] = -1; level(p, v > 127 ? 1 : 0); } else U.pwm[p] = v; },
    delay: ([ms]) => { U.clk += Math.max(0, ms); }, delayMicroseconds: ([u]) => { U.clk += Math.max(0, u) / 1000; }, millis: () => Math.floor(U.clk), micros: () => Math.floor(U.clk * 1000), tone: ([p, f, ms]) => { p = pinOk(p); U.mode[p] = 1; U.tone = { p, f, end: ms ? U.clk + ms : Infinity }; }, noTone: ([p]) => { if (U.tone?.p === p) { U.tone = null; level(p, 0); } },
    map: ([x, a, b, c, d]) => Math.trunc((x - a) * (d - c) / (b - a || 1)) + c, constrain: ([x, a, b]) => Math.min(b, Math.max(a, x)), min: a => Math.min(...a), max: a => Math.max(...a), abs: ([x]) => Math.abs(x), sq: ([x]) => x * x, sqrt: ([x]) => Math.sqrt(x), pow: ([a, b]) => a ** b,
    random: ([a, b]) => { if (b === undefined) { b = a; a = 0; } seed = (seed * 48271) % 2147483647; return b > a ? a + seed % (b - a) : a; }, randomSeed: ([s]) => { seed = (Math.trunc(s) % 2147483646) + 1; }, 'Serial.begin': () => {}, 'Serial.print': (a, t) => put(show(a, t)), 'Serial.println': (a, t) => put((a.length ? show(a, t) : '') + '\n')
  };
  const rank = { s: 9, f: 8, u: 5, l: 4, u16: 3, i: 2, b: 2, o: 2, v: 0 }, join = (a, b) => rank[a] >= rank[b] ? (rank[a] === 2 ? 'i' : a) : (rank[b] === 2 ? 'i' : b);
  // cada expresión devuelve [valor, tipo]
  function* ev(x, sc) {
    switch (x.k) {
      case 'num': return [x.v, x.ty];
      case 'var': { const v = find(sc, x.n); if (v) { if (v.arr) return [v.arr, v.ty]; return [v.v, v.ty]; } return [CONST[x.n], x.n === 'PI' ? 'f' : 'i']; }
      case 'idx': { const [r, k] = yield* cell(x, sc); return [r.arr[k], r.ty]; }
      case 'cast': { const [v] = yield* ev(x.a, sc); return [WRAP[x.ty](v), x.ty]; }
      case 'un': { const [v, t] = yield* ev(x.a, sc); return x.o === '!' ? [+!v, 'o'] : [x.o === '-' ? -v : x.o === '~' ? ~v : v, t === 'b' || t === 'o' ? 'i' : t]; }
      case 'cond': { const [c] = yield* ev(x.c, sc); return yield* ev(c ? x.a : x.b, sc); }
      case 'inc': { const [v, t] = yield* ev(x.a, sc), n = WRAP[t](v + (x.o === '++' ? 1 : -1)); yield* store(x.a, n, sc); return [x.pre ? n : v, t]; }
      case 'set': { let [v, t] = yield* ev(x.b, sc); if (x.o) { const a = yield* ev(x.a, sc); [v, t] = calc(x.o, a, [v, t]); } return yield* store(x.a, v, sc); }
      case 'bin': { const a = yield* ev(x.a, sc); if (x.o === '&&' && !a[0]) return [0, 'o']; if (x.o === '||' && a[0]) return [1, 'o']; const b = yield* ev(x.b, sc); line = x.line; return calc(x.o, a, b); }
      case 'call': { const a = [], t = []; for (const y of x.a) { const [v, ty] = yield* ev(y, sc); a.push(v); t.push(ty); } line = x.line; const f = c.prog.F[x.n]; if (f) return yield* call(f, a); const r = DO[x.n](a, t); if (x.n === 'delay' || x.n === 'delayMicroseconds') yield; return [r ?? 0, FN[x.n][2] || t.reduce(join)]; }
    } return [0, 'i'];
  }
  function calc(o, [a, s], [b, t]) { const ty = join(s, t); switch (o) { case '+': return [ty === 's' ? String(a) + b : fit(a + b, ty), ty]; case '-': return [fit(a - b, ty), ty]; case '*': return [fit(a * b, ty), ty]; case '/': if (!b && ty !== 'f') throw new Fail('Hay una división por cero', line); return [ty === 'f' ? a / b : Math.trunc(a / b), ty]; case '%': if (!b) throw new Fail('Hay una división por cero', line); return [Math.trunc(a) % Math.trunc(b), ty]; case '==': return [+(a === b), 'o']; case '!=': return [+(a !== b), 'o']; case '<': return [+(a < b), 'o']; case '>': return [+(a > b), 'o']; case '<=': return [+(a <= b), 'o']; case '>=': return [+(a >= b), 'o']; case '&&': case '||': return [+!!b, 'o']; case '&': return [a & b, ty]; case '|': return [a | b, ty]; case '^': return [a ^ b, ty]; case '<<': return [a << b, ty]; case '>>': return [a >> b, ty]; } return [0, 'i']; }
  const fit = (x, t) => t === 'f' || t === 's' ? x : WRAP[t](x);
  const find = (sc, n) => { for (let s = sc; s; s = s.up) if (Object.hasOwn(s.v, n)) return s.v[n]; return null; };
  function* cell(x, sc) { const v = x.a.k === 'var' && find(sc, x.a.n); if (!v?.arr) throw new Fail('Eso no es una lista', x.line); const [k] = yield* ev(x.i, sc); if (k < 0 || k >= v.arr.length) throw new Fail(`La lista tiene ${v.arr.length} datos y pediste el ${k}. Se cuenta desde 0`, x.line); return [v, k]; }
  function* store(a, v, sc) { if (a.k === 'idx') { const [r, k] = yield* cell(a, sc); return [r.arr[k] = WRAP[r.ty](v), r.ty]; } const r = find(sc, a.n); if (!r || r.arr) throw new Fail('Eso no se puede cambiar', a.line); return [r.v = WRAP[r.ty](v), r.ty]; }
  let depth = 0; function* call(f, a) { if (++depth > 40) throw new Fail('Una función se llama a sí misma sin parar', f.line); const sc = { v: {}, up: top }; f.ps.forEach((p, i) => { sc.v[p.n] = { ty: p.ty, v: WRAP[p.ty](a[i]) }; }); const r = yield* ex(f.b, sc); depth--; return [r?.ret !== undefined ? WRAP[f.ty](r.ret) : 0, f.ty]; }
  function* ex(x, sc) {
    if (x.line) line = x.line; U.clk += .004; yield;
    switch (x.k) {
      case 'block': { const s = { v: {}, up: sc }; for (const y of x.b) { const r = yield* ex(y, s); if (r) return r; } return; }
      case 'decl': for (const d of x.ds) { if (d.arr !== null) { const list = d.init?.a || [], n = d.arr === -1 ? list.length : (yield* ev(d.arr, sc))[0], arr = Array(Math.max(0, Math.min(500, n))).fill(0); for (let i = 0; i < list.length && i < arr.length; i++) arr[i] = WRAP[d.ty]((yield* ev(list[i], sc))[0]); sc.v[d.n] = { ty: d.ty, arr }; } else sc.v[d.n] = { ty: d.ty, v: d.init ? WRAP[d.ty]((yield* ev(d.init, sc))[0]) : d.ty === 's' ? '' : 0 }; } return;
      case 'ex': yield* ev(x.a, sc); return;
      case 'if': { const [v] = yield* ev(x.c, sc); return yield* v ? ex(x.a, sc) : x.b ? ex(x.b, sc) : nothing(); }
      case 'for': { const s = { v: {}, up: sc }; if (x.a) yield* ex(x.a, s); let go = x.post; for (;;) { if (!go && x.c && !(yield* ev(x.c, s))[0]) return; go = false; const r = yield* ex(x.b, s); if (r?.brk) return; if (r && !r.cont) return r; if (x.n) yield* ev(x.n, s); U.clk += .002; yield; } }
      case 'switch': { const [v] = yield* ev(x.c, sc); let on = -1; for (let i = 0; i < x.cs.length && on < 0; i++) if (x.cs[i].v && (yield* ev(x.cs[i].v, sc))[0] === v) on = i; if (on < 0) on = x.cs.findIndex(c => !c.v); if (on < 0) return; const s = { v: {}, up: sc }; for (const c of x.cs.slice(on)) for (const y of c.b) { const r = yield* ex(y, s); if (r?.brk) return; if (r) return r; } return; }
      case 'ret': return { ret: x.a ? (yield* ev(x.a, sc))[0] : 0 }; case 'break': return { brk: 1 }; case 'continue': return { cont: 1 };
    }
  }
  function* nothing() {}
  const top = { v: {}, up: null }; function* main() { for (const d of c.prog.G) { yield* ex(d, top); } yield* call(c.prog.F.setup, []); for (;;) { yield* call(c.prog.F.loop, []); U.loops++; yield; } }
  const gen = c.ok ? main() : null;
  // Avanza el programa hasta el instante actual y deja listas las fuentes de cada pin
  U.step = (S, H) => {
    U.now += H * 1000; volt = S.V; if (gen && U.ok) { if (U.clk < U.now - 400) U.clk = U.now; try { for (let n = 0; U.clk <= U.now && n < 4000; n++) gen.next(); } catch (e) { U.ok = false; U.run = true; U.msg = e instanceof Fail ? e.message : 'El programa se detuvo'; U.line = e.line || line; } }
    if (U.tone && U.now > U.tone.end) { level(U.tone.p, 0); U.tone = null; } U.soft = !!U.tone; U.pins = [];
    for (let p = 0; p < 20; p++) { let v = U.out[p]; if (U.mode[p] === 1) { if (U.pwm[p] >= 0) { U.soft = true; U.acc[p] += U.pwm[p] / 255; v = U.acc[p] >= 1 ? 1 : 0; U.acc[p] -= v; } if (U.tone?.p === p) { U.flip = !U.flip; v = +U.flip; } U.pins.push({ id: id(p), v: v ? 5 : 0, G: 1 / 25 }); } else if (U.mode[p] === 2) U.pins.push({ id: id(p), v: 5, G: 1 / 30000 }); }
    S.L13 = U.mode[13] === 1 && (U.pwm[13] >= 0 ? U.pwm[13] > 60 : U.out[13]); S.uno = U;
  };
  // Milisegundos entre los dos últimos encendidos de un pin, o 0
  U.period = p => { const e = U.edges[p] || []; return e.length > 1 && U.now - e.at(-1) < 3 * (e.at(-1) - e.at(-2)) ? e.at(-1) - e.at(-2) : 0; };
  return U;
}
export const BLANK = 'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}\n';
// Huecos para elegir: «⟦correcta|otra⟧». split los separa; fill pone la opción elegida en cada uno (la primera si no se dice)
export const split = src => src.split(/⟦([^⟧]*)⟧/).map((x, i) => i % 2 ? x.split('|') : x);
export const fill = (src, pick = []) => { let n = 0; return split(src).map(x => Array.isArray(x) ? x[pick[n++] ?? 0] : x).join(''); };
export const envFor = (s, src) => s.uno ? makeUno(src ?? s.uno.sol ?? fill(s.uno.code)) : s.env;
