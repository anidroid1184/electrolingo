import { LESSONS, CLASSES, SECTIONS, autoPlace } from './lessons.js';
import { diagnose, net, mA, VLED, SOLID, polar, ldrOhm, BETA, GATES, celsius } from './circuit.js';
import { makeUno, split, fill, BLANK } from './sketch.js';
import { SKETCHES } from './placa.js';
import { SYMBOLS as SYM } from './figuras.js';
import { bandsOf, hex } from './models.js';
import { makeStage } from './stage.js';
import { mark, nb, MORE, SOURCES, GLOSSARY, PARTS, unit, parse } from './library.js';
import { question, questionByKey, kindsFor, mixed, fault, seeded, pack, unpack } from './practice.js';
import { PAGES, BADGES, srcCard, EXAMPLES } from './pages.js';
import { snd } from './sound.js';

const $ = id => document.getElementById(id), KEY = 'electrolingo-1';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nf = (n, d = 0) => n.toLocaleString('es', { maximumFractionDigits: d, useGrouping: false }), ohm = r => r >= 1000 ? nf(r / 1000, 1) + ' kΩ' : r + ' Ω';
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// El avance. Los campos nuevos se completan solos, así que un avance viejo o dañado a medias sigue sirviendo.
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), num = (x, max = 1e7) => Number.isFinite(x) && x > 0 ? Math.min(x, max) : 0;
export function clean(s) {
  if (!isObj(s) || !isObj(s.done) || !Array.isArray(s.days)) return null; const keep = (o, f) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).filter(f).slice(0, 400));
  return { done: Object.fromEntries(Object.keys(s.done).filter(k => LESSONS.some(l => l.id === k)).map(k => [k, 1])), days: [...new Set(s.days.filter(d => /^\d{4}-\d\d-\d\d$/.test(d)))].slice(-800), miss: keep(s.miss, ([k, v]) => questionByKey(k) && v > 0 && v < 9), best: num(s.best, 999), bonus: Math.round(num(s.bonus)), fixed: num(s.fixed), rev: num(s.rev), perfect: num(s.perfect), burn: num(s.burn), daily: typeof s.daily === 'string' ? s.daily.slice(0, 10) : '', badges: keep(s.badges, ([k]) => BADGES.some(b => b.id === k)), kit: keep(s.kit, ([k]) => /^\w+$/.test(k)), saved: (Array.isArray(s.saved) ? s.saved : []).filter(x => isObj(x) && typeof x.n === 'string' && (typeof x.s === 'string' || unpack(x.c))).map(x => ({ n: x.n.slice(0, 40), c: unpack(x.c, true) ? x.c : '', ...(typeof x.s === 'string' ? { s: x.s.slice(0, 8000) } : {}) })).slice(0, 30), bench: unpack(s.bench) ? s.bench : '', ino: unpack(s.ino, true) ? s.ino : '', code: typeof s.code === 'string' ? s.code.slice(0, 8000) : '', mute: !!s.mute, at: isObj(s.at) && LESSONS.some(l => l.id === s.at.id) && s.at.i > 0 ? { id: s.at.id, i: s.at.i | 0 } : null };
}
const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; } };
let P = load() || clean({ done: {}, days: [] }); snd.mute = P.mute;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
const COURSE = LESSONS.filter(l => !l.free), cur = () => COURSE.findIndex(l => !P.done[l.id]), xp = () => COURSE.filter(l => P.done[l.id]).length * 20 + P.bonus, today = () => day(new Date());
addEventListener('storage', e => { if (e.key === KEY && !L) { P = load() || P; route(); } }); // otra pestaña avanzó
function streak() { const s = new Set(P.days), d = new Date(); let n = 0; if (!s.has(day(d))) d.setDate(d.getDate() - 1); while (s.has(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; }

const LUMI = (m, c = "rojo") => `<svg class="lumi ${m}" viewBox="0 0 120 150" aria-hidden="true"><g fill="none" stroke="#8a9599" stroke-width="6" stroke-linecap="round"><path d="M46 104V136M74 104V136"/><path d="${m === 'yay' ? 'M24 74Q8 62 8 42M96 74Q112 62 112 42' : m === 'no' ? 'M24 80Q10 90 14 108M96 80Q110 90 106 108' : 'M24 78Q8 84 10 102M96 74Q112 62 112 42'}"/></g><path d="M34 138q0-8 12-8t12 8zM62 138q0-8 12-8t12 8z" fill="#10272e"/><path d="M26 92V46a34 34 0 0 1 68 0V92z" fill="#ff3b3f"/><path d="M36 48a24 24 0 0 1 14-22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/><rect x="18" y="90" width="84" height="16" rx="7" fill="#d81f27"/><circle cx="46" cy="58" r="10" fill="#fff"/><circle cx="74" cy="58" r="10" fill="#fff"/>${m === 'yay' ? '<path d="M39 59q7-9 14 0M67 59q7-9 14 0" stroke="#10272e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M48 73q12 15 24 0z" fill="#10272e"/>' : `<circle cx="47" cy="59" r="5" fill="#10272e"/><circle cx="73" cy="59" r="5" fill="#10272e"/><path d="${m === 'no' ? 'M51 80q9-8 18 0' : 'M50 75q10 8 20 0'}" stroke="#10272e" stroke-width="4.500" fill="none" stroke-linecap="round"/>`}</svg>`;
const sym = k => `<svg viewBox="0 0 92 44" fill="none" stroke="#10272e" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SYM[k]}</svg>`;
const LC = { rojo: '#ff3b3f', verde: '#2bbf63', amarillo: '#ffb800', azul: '#2f7bff', blanco: '#dfe8f2' };
const rsvg = (b, w = 46) => `<svg viewBox="0 0 92 52" aria-hidden="true"><path d="M0 26H92" stroke="#8a9599" stroke-width="5"/><rect x="14" y="10" width="64" height="32" rx="12" fill="#e3bf8a"/>${b.map((c, i) => `<path d="M${27 + i * 11} 10V42" stroke="${c}" stroke-width="6.500"/>`).join('')}<path d="M67 10V42" stroke="#c98d1a" stroke-width="5"/></svg>`;
const ICO = {
  D: '<path d="M0 26H92" stroke="#8a9599" stroke-width="5"/><rect x="22" y="13" width="48" height="26" rx="6" fill="#d9642a"/><path d="M60 13V39" stroke="#10272e" stroke-width="7"/>',
  Z: '<path d="M0 26H92" stroke="#8a9599" stroke-width="5"/><rect x="22" y="13" width="48" height="26" rx="6" fill="#d9642a"/><path d="M60 13V39" stroke="#1c5fd6" stroke-width="8"/>',
  PNP: '<path d="M30 30V50M46 30V50M62 30V50" stroke="#8a9599" stroke-width="5"/><path d="M14 36V18a32 16 0 0 1 64 0v18z" fill="#1b2226"/><text x="46" y="30" fill="#fff" font-size="15" font-weight="800" text-anchor="middle">PNP</text>', MOS: '<path d="M30 30V50M46 30V50M62 30V50" stroke="#8a9599" stroke-width="5"/><path d="M14 36V18a32 16 0 0 1 64 0v18z" fill="#1b2226"/><text x="46" y="30" fill="#fff" font-size="15" font-weight="800" text-anchor="middle">MOS</text>',
  REG: '<path d="M30 36V50M46 36V50M62 36V50" stroke="#8a9599" stroke-width="5"/><rect x="24" y="1" width="44" height="14" fill="#aab8bd"/><circle cx="46" cy="8" r="4" fill="#fff"/><rect x="22" y="13" width="48" height="25" rx="3" fill="#1b2226"/><text x="46" y="32" fill="#fff" font-size="15" font-weight="800" text-anchor="middle">7805</text>',
  RLY: '<path d="M26 40V50M66 40V50" stroke="#8a9599" stroke-width="5"/><rect x="14" y="5" width="64" height="37" rx="5" fill="#1c5fd6"/><path d="M26 30H40L58 18" stroke="#fff" stroke-width="4" fill="none"/><circle cx="62" cy="30" r="4" fill="#fff"/>',
  OP: '<path d="M22 4V48M38 4V48M54 4V48M70 4V48" stroke="#8a9599" stroke-width="5"/><rect x="8" y="11" width="76" height="30" rx="4" fill="#1b2226"/><circle cx="16" cy="33" r="3" fill="#fff"/><text x="48" y="32" fill="#fff" font-size="16" font-weight="800" text-anchor="middle">LM358</text>', G4: '<path d="M18 4V48M29 4V48M40 4V48M51 4V48M62 4V48M73 4V48" stroke="#8a9599" stroke-width="5"/><rect x="8" y="11" width="76" height="30" rx="4" fill="#1b2226"/><circle cx="16" cy="33" r="3" fill="#fff"/><text x="48" y="32" fill="#fff" font-size="16" font-weight="800" text-anchor="middle">4081</text>', CNT: '<path d="M18 4V48M29 4V48M40 4V48M51 4V48M62 4V48M73 4V48" stroke="#8a9599" stroke-width="5"/><rect x="8" y="11" width="76" height="30" rx="4" fill="#1b2226"/><circle cx="16" cy="33" r="3" fill="#fff"/><text x="48" y="32" fill="#fff" font-size="16" font-weight="800" text-anchor="middle">4017</text>',
  NTC: '<path d="M38 28V50M54 28V50" stroke="#8a9599" stroke-width="5"/><ellipse cx="46" cy="19" rx="15" ry="17" fill="#17353d"/><path d="M40 12q6-6 12 0" stroke="#fff" stroke-width="3" fill="none"/>',
  MOT: '<path d="M12 20H24M12 36H24M72 27H90" stroke="#8a9599" stroke-width="6"/><rect x="22" y="6" width="52" height="42" rx="8" fill="#b9c6ca"/><rect x="22" y="6" width="14" height="42" rx="5" fill="#10272e"/>',
  UNO: '<rect x="8" y="4" width="78" height="44" rx="5" fill="#0e8290"/><rect x="2" y="10" width="18" height="14" fill="#c9d4d8"/><path d="M30 9H80M44 43H80" stroke="#10272e" stroke-width="6"/><rect x="42" y="22" width="34" height="10" fill="#10272e"/>',
  C: '<path d="M4 20H30M4 34H30" stroke="#8a9599" stroke-width="5"/><rect x="28" y="6" width="56" height="42" rx="7" fill="#2450ad"/><path d="M30 37h53" stroke="#e9eef0" stroke-width="9"/>',
  BTN: '<path d="M10 14H82M10 38H82" stroke="#8a9599" stroke-width="5"/><rect x="22" y="3" width="48" height="46" rx="6" fill="#1b2226"/><circle cx="46" cy="26" r="14" fill="#e8262d"/>',
  POT: '<path d="M28 50V30M46 50V30M64 50V30" stroke="#8a9599" stroke-width="5"/><rect x="16" y="2" width="60" height="38" rx="6" fill="#1c5fd6"/><circle cx="46" cy="21" r="14" fill="#fff"/><path d="M46 21V9" stroke="#e8262d" stroke-width="5"/>',
  NPN: '<path d="M30 30V50M46 30V50M62 30V50" stroke="#8a9599" stroke-width="5"/><path d="M20 34V20a26 18 0 0 1 52 0v14z" fill="#1b2226"/><path d="M20 30h52" stroke="#4a565b" stroke-width="3"/>',
  LDR: '<path d="M34 30V50M58 30V50" stroke="#8a9599" stroke-width="5"/><circle cx="46" cy="22" r="20" fill="#e9d9b0"/><circle cx="46" cy="22" r="17" fill="#d9542b"/><path d="M34 14h24v6H34v6h24v6H38" fill="none" stroke="#f6e3b4" stroke-width="3"/>',
  SPK: '<circle cx="46" cy="26" r="24" fill="#1b2226"/><circle cx="46" cy="26" r="18" fill="#4b5a60"/><circle cx="46" cy="26" r="8" fill="#aab8bd"/>',
  CER: '<path d="M36 30V50M56 30V50" stroke="#8a9599" stroke-width="5"/><ellipse cx="46" cy="21" rx="20" ry="18" fill="#e58a2a"/><text x="46" y="27" fill="#3a1d05" font-size="16" font-weight="800" text-anchor="middle">104</text>',
  V: '<rect x="20" y="2" width="52" height="48" rx="8" fill="#ffc71f"/><rect x="26" y="8" width="40" height="17" rx="3" fill="#10272e"/><text x="46" y="22" fill="#c9e6c3" font-size="14" font-weight="800" text-anchor="middle">9,0</text><circle cx="46" cy="37" r="8" fill="#10272e"/><path d="M46 37l4-6" stroke="#fff" stroke-width="3"/>',
  BAT: '<rect x="16" y="10" width="66" height="34" rx="5" fill="#10272e"/><rect x="16" y="10" width="20" height="34" rx="5" fill="#ffc71f"/><path d="M10 18h6M10 36h6" stroke="#8a9599" stroke-width="7"/>',
  IC: '<path d="M22 4V48M38 4V48M54 4V48M70 4V48" stroke="#8a9599" stroke-width="6"/><rect x="10" y="11" width="72" height="30" rx="4" fill="#1b2226"/><circle cx="19" cy="33" r="3" fill="#fff"/><text x="49" y="32" fill="#fff" font-size="17" font-weight="800" text-anchor="middle">555</text>'
};
const GN = { AND: '4081', OR: '4071', NAND: '4011', NOR: '4001', XOR: '4070' };
const icon = t => t.type === 'G4' ? `<svg viewBox="0 0 92 52" aria-hidden="true">${ICO.G4.replace('4081', GN[t.g])}</svg>` : t.type === 'R' ? rsvg(bandsOf(t.ohm).map(hex)) : t.type === 'LED' ? `<svg viewBox="0 0 92 52" aria-hidden="true"><path d="M34 16H4M34 36H18" stroke="#8a9599" stroke-width="5"/><path d="M40 6h22a20 20 0 0 1 0 40H40z" fill="${LC[t.color]}"/><path d="M36 2v48" stroke="${LC[t.color]}" stroke-width="8"/></svg>` : t.type === 'C' && t.farad < 1e-6 ? `<svg viewBox="0 0 92 52" aria-hidden="true">${ICO.CER}</svg>` : ICO[t.type] ? `<svg viewBox="0 0 92 52" aria-hidden="true">${ICO[t.type]}</svg>` : '<svg viewBox="0 0 92 52" aria-hidden="true"><path d="M12 46C12 0 80 0 80 46" fill="none" stroke="#f2b600" stroke-width="8"/><path d="M12 34V50M80 34V50" stroke="#10272e" stroke-width="10"/></svg>';
const sname = t => t.type === 'R' ? ohm(t.ohm) : t.type === 'C' ? uF(t.farad) : tname(t);
const NAME = { W: 'Cable', BTN: 'Pulsador', POT: 'Potenciómetro', IC: 'Chip 555', NPN: 'Transistor', LDR: 'Sensor de luz', SPK: 'Parlante', V: 'Voltímetro', D: 'Diodo', Z: 'Zener 5,1 V', PNP: 'PNP', MOS: 'MOSFET', REG: '7805', RLY: 'Relé', OP: 'LM358', CNT: 'Contador', NTC: 'Termistor', MOT: 'Motor' }, uF = f => f < 1e-6 ? nf(f * 1e9) + ' nF' : nf(f * 1e6) + ' µF';
const tname = t => t.type === 'R' ? 'Resistencia ' + ohm(t.ohm) : t.type === 'LED' ? 'LED ' + t.color : t.type === 'C' ? 'Condensador ' + uF(t.farad) : t.type === 'G4' ? 'Chip ' + t.g : NAME[t.type];

let stage; try { stage = makeStage($('gl'), $('tags')); } catch (e) { console.error(e); }

// ---------- la ruta ----------
function drawHome() {
  const s = streak(), c = cur(), W = document.documentElement.clientWidth, big = W >= 900, px = big ? 31 : Math.max(17, W / 20), amp = Math.min(W * .25, 230), row = big ? 250 : 196, top = big ? 620 : Math.max(525, W * .4 + 340), gap = big ? 180 : 155;
  $('streak').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#d81f27"/></svg>${s} ${s === 1 ? 'día' : 'días'}`;
  $('xp').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#10272e"/></svg>${xp()} XP`;
  const n = COURSE[c], any = xp() > 0;
  $('lead').textContent = !stage ? 'Este navegador no puede mostrar 3D. Prueba con Chrome actualizado.' : !n ? 'Terminaste las 24 clases. Inventa tus circuitos en el taller o repara averías en Práctica.' : any ? `Clase ${n.c}. Sigue: ${n.name}` : 'De no saber nada a diseñar circuitos y programar un Arduino.';
  $('cta').hidden = !stage; $('cta').textContent = !n ? 'Ir al taller' : any ? 'Continuar' : 'Empezar'; $('cta').onclick = () => go(n ? n.id : 'libre'); $('index').hidden = !stage; $('index').onclick = index;
  const off = $('route').offsetTop, last = LESSONS.length - 1; let y = top - row, k = 1; const sec = c => SECTIONS.find(x => x.from === c), heads = [{ c: 1, y: top - (big ? 165 : 140) }];
  const nodes = LESSONS.map((l, i) => { y += row; if (l.c && l.c !== k) { k = l.c; y += gap + (sec(k) ? 130 : 0); heads.push({ c: k, y: y - (big ? 165 : 140) }); } return ({ l, x: W / 2 + (i % 2 ? 1 : -1) * amp * (i === last ? 0 : 1), y, kind: l.kind, st: P.done[l.id] ? 'done' : i === c ? 'now' : l.free ? 'free' : i > c && c >= 0 ? 'lock' : 'done' }); });
  const height = y + (big ? 230 : 190); $('route').style.height = height + 'px';
  const doneIn = c => { const a = COURSE.filter(l => l.c === c); return `${a.filter(l => P.done[l.id]).length} de ${a.length}`; };
  $('nodes').innerHTML = heads.filter(h => h.c > 1 && sec(h.c)).map(h => `<p class="sec" style="top:${h.y - 96}px"><small>Sección ${SECTIONS.indexOf(sec(h.c)) + 1}</small>${sec(h.c).n}</p>`).join('') + heads.map(h => `<h2 class="cls" style="top:${h.y}px" id="clase-${h.c}"><b>Clase ${h.c}</b>${CLASSES[h.c]}<small>${doneIn(h.c)}</small></h2>`).join('') + nodes.map(n => `<button class="node ${n.st}" data-id="${n.l.id}" style="left:${n.x}px;top:${n.y - 4.6 * px}px;height:${7.4 * px + 40}px"><span>${n.l.name}</span></button>`).join('');
  $('nodes').querySelectorAll('.node').forEach((b, i) => b.onclick = () => sheet(nodes[i]));
  const deco = nodes.flatMap((n, i) => big ? [{ x: W / 2 + (i % 2 ? -1 : 1) * Math.min(W * .4, 430 + (i % 3) * 60), y: n.y + off + 30, s: 1.4 }] : i < last ? [{ x: W / 2 + (i % 2 ? -1 : 1) * W * .36, y: n.y + off + 10, s: .8 }] : []);
  stage?.route({ nodes: nodes.map(n => ({ ...n, y: n.y + off })), px, w: W, hero: { x: big ? W / 2 + 270 : W * .795, y: off + (big ? 400 : 285), s: big ? 2.5 : 1.75 }, reach: c < 0 ? last : c, deco });
}
// Índice para saltar a una clase sin recorrer toda la ruta
function index() {
  const now = COURSE[cur()]?.c, row = c => { const a = COURSE.filter(l => l.c === c), n = a.filter(l => P.done[l.id]).length; return `<button data-c="${c}" ${c === now ? 'aria-current="true"' : ''}><b>${c}</b><span>${CLASSES[c]}<small>${n === a.length ? 'Completa' : `${n} de ${a.length}`}</small></span></button>`; };
  modal('Todas las clases', SECTIONS.map((x, i) => `<h3>Sección ${i + 1}: ${x.n}</h3><div class="idx">${Array.from({ length: x.to - x.from + 1 }, (_, k) => row(x.from + k)).join('')}</div>`).join('') + '<h3>Talleres</h3><div class="tray"><button data-g="libre">Taller libre</button><button data-g="arduino">Taller de Arduino</button></div>', (m, close) => { m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { close(); $('clase-' + b.dataset.c).scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); }); m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { close(); go(b.dataset.g); }); });
}
function sheet(n) { const lock = n.st === 'lock'; $('shn').textContent = n.l.name; $('shp').textContent = n.l.sub + (lock ? ' Es mejor hacer antes las paradas anteriores.' : ''); $('shgo').textContent = lock ? 'Entrar de todos modos' : n.st === 'done' ? 'Repasar' : 'Entrar'; $('shgo').onclick = () => { closeSheet(); go(n.l.id); }; $('shmore').innerHTML = MORE[n.l.id] ? `<b>Para saber más</b>${MORE[n.l.id][0].map(k => `<a href="${SOURCES[k].u}" target="_blank" rel="noopener">${SOURCES[k].n}<small>${SOURCES[k].by}${SOURCES[k].l === 'en' ? ', en inglés' : ''}</small></a>`).join('')}` : ''; $('sheet').hidden = false; back = document.activeElement; $('shgo').focus(); }
const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), unb64 = t => { try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))).slice(0, 8000); } catch (e) { return null; } };
let back; const closeSheet = () => { $('sheet').hidden = true; back?.focus?.({ preventScroll: true }); };
$('shno').onclick = closeSheet; $('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); };

// ---------- navegación ----------
let L = null, steps = [], at = 0, B = null, homeY = 0, S = null, first = true;
const dec = t => { try { return decodeURIComponent(t); } catch (e) { return t; } };
const go = id => { if (location.hash.slice(1) === id) route(); else location.hash = id; };
const goHome = () => go(L?.back || '');
let terms = new Set(), slips = 0, load3 = null;
// Las prácticas son lecciones que se arman en el momento
function special(id) {
  const practice = 1, r = Math.random;
  if (id === 'repaso') { const k = Object.keys(P.miss).slice(0, 8); return { id, practice, back: 'practica', name: 'Repaso', steps: k.length ? k.map(x => ({ ...questionByKey(x).s, key: x })) : mixed(r, P.done, 6) }; }
  if (id === 'hoy') { const t = today(); return { id, practice, back: 'practica', name: 'Reto del día', steps: [...mixed(seeded(t), P.done, 5), ...(P.done.led && stage ? [fault(seeded(t + 'a'), P.done)] : [])] }; }
  if (id === 'rayo') return { id, practice, back: 'practica', name: 'Relámpago', steps: [{ t: 'rush', h: 'Relámpago' }] };
  if (id === 'averia') return { id, practice, back: 'practica', name: 'Averías', steps: [fault(r, P.done), fault(r, P.done), fault(r, P.done)] };
  const p = id.startsWith('pieza-') && PARTS.find(p => p.id === id.slice(6)); if (p) return { id, practice, peek: 1, back: 'biblioteca-piezas', name: p.n, steps: [{ t: 'comp', h: p.n, p: p.use, s: { kind: p.kind, ohm: 470, ...p.s } }] };
  return null;
}
function route(i = 0) {
  const [id, code] = dec(location.hash.slice(1)).split(/=(.*)/s), l = LESSONS.find(l => l.id === id) || special(id), pg = !l && PAGES[id.split('-')[0]]; $('sheet').hidden = $('modal').hidden = true; snd.tone(0);
  if (l && (stage || ['repaso', 'rayo', 'hoy'].includes(id))) {
    if (!L) homeY = scrollY; if (!i && !l.practice && !l.free && P.at?.id === l.id) { i = P.at.i; toast('Seguimos donde ibas'); }
    L = l; terms = new Set(); slips = 0; load3 = null; if (l.free) { const ino = id === 'arduino', [c, t] = (code || '').split('~'), b = unpack(c, ino), src = ino && t ? unb64(t) : null; load3 = b || (src ? [] : unpack(ino ? P.ino : P.bench, ino)); if (src) P.code = src; if (code !== undefined) { history.replaceState(null, '', '#' + id); toast(b || src ? 'Circuito abierto' : 'Ese enlace no trae un circuito válido'); } }
    steps = [...l.steps]; at = Math.min(i, steps.length - 1); B = rebuild(); document.body.className = 'at-play'; $('home').hidden = $('page').hidden = $('nav').hidden = true; $('play').hidden = false; $('gl').style.visibility = ''; stage?.start(); dock(); draw();
  } else {
    L = null; S = null; $('play').hidden = true; $('nav').hidden = false; document.body.className = pg ? 'at-page' : 'at-home'; $('home').hidden = !!pg; $('page').hidden = !pg; for (const a of $('nav').children) { const on = a.getAttribute('href').slice(1) === (pg ? id.split('-')[0] : ''); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }
    if (pg) { stage?.stop(); $('gl').style.cssText = 'visibility:hidden'; pg($('page'), ctx, id.split('-')[1]); scrollTo(0, 0); } else { dock(); drawHome(); stage?.start(); scrollTo(0, homeY); }
  }
  document.title = (L?.name || (pg ? id.split('-')[0].replace(/^./, c => c.toUpperCase()).replace('Practica', 'Práctica') : '')) + (L || pg ? ' · ' : '') + 'Electrolingo';
  if (!first) (l ? $('panel').querySelector('h2') : pg ? $('page').querySelector('h1') : $('cta'))?.focus?.({ preventScroll: true }); first = false;
}
// ---------- avisos, ventanas y confeti ----------
let toastT; function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 2600); }
function modal(title, html, bind) { const b4 = document.activeElement; $('mt').textContent = title; $('mb').innerHTML = html; $('modal').hidden = false; $('mx').onclick = () => { $('modal').hidden = true; b4?.focus?.({ preventScroll: true }); }; $('mx').focus({ preventScroll: true }); $('mb').closest('#modal').querySelectorAll('*').forEach(e => { e.scrollTop = 0; }); bind?.($('mb'), $('mx').onclick); }
$('modal').onclick = e => { if (e.target === $('modal')) $('mx').onclick(); };
const define = t => { const g = GLOSSARY.find(g => g.t === t); if (g) modal(g.t, `<p>${g.d}</p>`); };
$('panel').addEventListener('click', e => { const g = e.target.closest?.('.gl'); if (g) define(g.dataset.g); });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function confetti(n = 90) {
  if (still) return; const c = document.createElement('canvas'), W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'); c.className = 'confetti'; document.body.append(c);
  const ps = Array.from({ length: n }, (_, i) => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .42, a: (Math.random() - .5) * W * 1.5, b: -H * (.5 + Math.random() * .8), r: Math.random() * 6, w: 7 + Math.random() * 7, c: ['#ffc928', '#d81f27', '#0e8290', '#2bbf63', '#1c5fd6'][i % 5] })); let t0 = 0;
  const f = t => { t0 ||= t; const k = (t - t0) / 1000; x.clearRect(0, 0, W, H); if (k > 2.6) return c.remove(); x.globalAlpha = Math.min(1, (2.6 - k) * 2); for (const p of ps) { x.save(); x.translate(p.x + p.a * k * .5, p.y + p.b * k + H * .75 * k * k); x.rotate(p.r + k * 5); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2 * Math.cos(k * 8 + p.r)); x.restore(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function earn() { // insignias recién ganadas
  const s = { ...P, streak: streak(), course: COURSE }, n = BADGES.filter(b => !P.badges[b.id] && b.ok(s)); for (const b of n) P.badges[b.id] = today(); if (n.length) save(); return n;
}
// arma lo que ya debería estar puesto antes del paso actual (al retomar una lección)
function rebuild() { let b = []; for (let k = 0; k < at; k++) { const s = steps[k]; if (s.t !== 'build') continue; if (s.new) b = []; if (s.preset) b = s.preset.map(p => ({ ...p })); autoPlace(s, b); } return b; }
function dock() { // en la lección, el lienzo ocupa el hueco de la escena
  const g = $('gl'); if (!L) { g.style.cssText = document.body.className === 'at-page' ? 'visibility:hidden' : ''; return; } const r = $('view').getBoundingClientRect(); if (!r.width) { g.style.visibility = 'hidden'; return; }
  g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;right:auto;bottom:auto`;
}
new ResizeObserver(dock).observe($('view')); let rw = innerWidth; addEventListener('resize', () => { dock(); if (!L && innerWidth !== rw && !$('home').hidden) drawHome(); rw = innerWidth; });
addEventListener('hashchange', () => route()); $('quit').onclick = goHome;
$('vtop').onclick = () => stage.view('top'); $('vin').onclick = () => stage.view(1.25); $('vout').onclick = () => stage.view(.8);
$('gl').addEventListener('keydown', e => { if (stage.key?.(e.key)) e.preventDefault(); else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') stage.spin(e.key === 'ArrowLeft' ? -.2 : .2); });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('modal').hidden) $('mx').onclick(); else if (!$('sheet').hidden) closeSheet(); });

// ---------- lección ----------
const foot = (k, t = '', h) => { $('foot').className = 'foot ' + (k || ''); $('fb').innerHTML = k ? `<b>${h || (k === 'good' ? '¡Muy bien!' : 'Todavía no')}</b>${nb(t)}` : ''; };
function next(text, on, fn) { $('next').textContent = text; $('next').disabled = !on; $('next').onclick = fn || advance; }
function win(t, h) { S.won = true; snd.good(); document.querySelectorAll('#panel .lumi').forEach(e => e.classList.add('hop')); foot('good', t, h); $('skip').hidden = true; next('Continuar', true); try { navigator.vibrate?.(30); } catch (e) {} }
const advance = () => { at++; at >= steps.length ? end() : draw(); };
const hud = a => $('hud').innerHTML = a.map(([k, v, c]) => `<span class="${c || ''}">${k}<b>${v}</b></span>`).join('');
const head = s => `<h2 tabindex="-1">${s.h}</h2>${s.p ? `<p>${nb(L.practice ? s.p : mark(s.p, 2, terms))}</p>` : ''}${s.goal ? `<p class="goal">${nb(s.goal)}</p>` : ''}`;
function draw() {
  const s = steps[at]; S = {}; snd.tone(0); if (stage) { stage.key = null; stage.wantsAim = null; } if (!L.practice && !L.free) { P.at = at ? { id: L.id, i: at } : null; save(); } foot(); hud([]); const free = !!L.free;
  $('panel').className = 'scrl'; document.body.classList.toggle('full', ['q', 'num', 'tri', 'match', 'rc', 'brain', 'osc', 'gain', 'tone', 'rush', 'lab', 'order'].includes(s.t)); document.body.classList.toggle('coding', !!s.uno && !s.uno.hide); document.querySelector('.prog').hidden = free || !!L.peek; $('mute').hidden = s.t !== 'build' && s.t !== 'tone'; $('ptitle').hidden = !free && !L.peek; $('ptitle').textContent = L.name; $('foot').hidden = free || s.t === 'rush'; document.body.classList.toggle('build', s.t === 'build');
  document.querySelector('.prog i').style.width = at / steps.length * 100 + '%'; document.querySelector('.prog').setAttribute('aria-valuenow', Math.round(at / steps.length * 100));
  const ask = s.t === 'q' || s.t === 'num', task = s.goal || ask || s.t === 'match' || s.t === 'order'; $('skip').hidden = !task || ask; $('skip').textContent = 'Saltar'; $('skip').onclick = () => { if (s.t === 'build' && s.tg) { B.length = S.base ?? B.length; autoPlace(s, B); } if (s.fix) S.skipped = true, L.skips = (L.skips || 0) + 1; advance(); }; if (stage) stage.inset = 0; next(L.peek ? 'Volver' : 'Continuar', !task); $('panel').scrollTop = 0;
  STEP[s.t](s); dock(); if (!first) $('panel').querySelector('h2')?.focus({ preventScroll: true });
}
const slider = (id, lab, min, max, step, v, u, off) => `<label class="sl ${off ? 'off' : ''}" for="${id}"><span>${lab}<output id="${id}o">${v} ${u}</output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" ${off ? 'disabled' : ''}></label>`;
const seg = (vs, v) => `<div class="seg" role="group" aria-label="Condensador"><span>Condensador</span>${vs.map(x => `<button data-v="${x}" aria-pressed="${x === v}">${x} µF</button>`).join('')}</div>`;
const onSeg = f => $('panel').querySelectorAll('.seg button').forEach((b, _, all) => b.onclick = () => { all.forEach(x => x.setAttribute('aria-pressed', x === b)); f(+b.dataset.v); });
const lamp = on => `<svg viewBox="0 0 120 120" aria-hidden="true">${on ? '<circle cx="60" cy="52" r="52" fill="#ffd9d6"/>' : ''}<path d="M48 90V116M72 90V116" stroke="#8a9599" stroke-width="6"/><path d="M34 82V46a26 26 0 0 1 52 0V82z" fill="${on ? '#ff3b3f' : '#8d4a4c'}"/><rect x="27" y="78" width="66" height="13" rx="5" fill="${on ? '#d81f27' : '#6e393b'}"/></svg>`;
const miss = s => { slips++; snd.bad(); const k = s.key || (L.practice ? '' : L.id + '|' + s.h); if (k && questionByKey(k)) { P.miss[k] = 2; save(); } }; // se repasa hasta acertar dos veces
const hit = s => { if (s.key && P.miss[s.key] && L.id === 'repaso') { if (!--P.miss[s.key]) delete P.miss[s.key]; P.rev++; save(); } };
const pic = s => s.ohm ? `<div class="pic">${rsvg(bandsOf(s.ohm).map(hex))}</div>` : '';
const STEP = {
  lab(s) { // controles arriba de una figura que cambia al moverlos
    const cx = S, x = Object.fromEntries(s.ctl.map(c => [c.id, c.v])), m = {}, t0 = performance.now(), lab = c => `${nf(x[c.id], 2)}${c.u ? ' ' + c.u : ''}`;
    $('panel').innerHTML = head(s) + '<div id="lv" class="lab"></div><div class="ctls">' + s.ctl.map((c, i) => c.seg ? `<div class="seg" role="group" aria-label="${c.l}"><span>${c.l}</span>${c.seg.map((n, k) => `<button data-c="${i}" data-v="${k}" aria-pressed="${k === c.v}">${n}</button>`).join('')}</div>` : c.sw ? `<button class="sw" data-c="${i}" aria-pressed="${!!c.v}">${c.l}</button>` : c.tap ? `<button class="tapb" data-c="${i}">${c.l}</button>` : `<label class="sl" for="c${i}"><span>${c.l}<output id="c${i}o">${lab(c)}</output></span><input type="range" id="c${i}" data-c="${i}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.v}"></label>`).join('') + '</div>';
    const upd = () => { const ok = s.ok(x, m); $('lv').innerHTML = s.view(x, m, still ? .2 : (performance.now() - t0) / 1000); if (ok && !S.won) win(s.yes); };
    $('panel').querySelectorAll('[data-c]').forEach(e => { const c = s.ctl[e.dataset.c]; if (e.type === 'range') e.oninput = () => { x[c.id] = +e.value; $(e.id + 'o').textContent = lab(c); upd(); }; else e.onclick = () => { if (c.seg) { x[c.id] = +e.dataset.v; e.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e)); } else if (c.sw) { x[c.id] = +!x[c.id]; e.setAttribute('aria-pressed', !!x[c.id]); } else x[c.id]++; snd.click(); upd(); }; }); upd();
    if (s.anim && !still) { const f = t => { if (S !== cx || !$('lv')) return; $('lv').innerHTML = s.view(x, m, (t - t0) / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  },
  order(s) {
    let n = 0, a = shuffle(s.items); if (a.every((x, i) => x === s.items[i])) a.reverse(); $('panel').innerHTML = head(s) + `<div class="opts ord">${a.map(t => `<button><i></i><span>${t}</span></button>`).join('')}</div>`; const bs = [...$('panel').querySelectorAll('.ord button')];
    bs.forEach((b, i) => b.onclick = () => { bs.forEach(x => x.classList.remove('bad')); if (a[i] !== s.items[n]) { b.classList.add('bad'); snd.bad(); return foot('bad', n ? `Después de «${s.items[n - 1].split(':')[0]}» viene otra cosa.` : 'Ese no es el primero.'); } foot(); snd.leg(); n++; b.classList.add('good'); b.disabled = true; b.firstChild.textContent = n; if (n === s.items.length) win(s.yes); });
  },
  num(s) {
    $('panel').innerHTML = `<div class="ask">${LUMI('ok')}<h2 tabindex="-1">${s.h}</h2></div>${s.p ? `<p>${s.p}</p>` : ''}<label class="num"><span class="vh">Tu respuesta en ${s.u}</span><input id="ans" inputmode="decimal" autocomplete="off" maxlength="9"><b>${s.u}</b></label>`; const e = $('ans'), val = () => parseFloat(e.value.replace(',', '.'));
    const go = () => { if (S.won || S.off || isNaN(val())) return; S.off = true; e.disabled = true; const ok = Math.abs(val() - s.ans) <= Math.abs(s.ans) * .03; e.classList.add(ok ? 'good' : 'bad'); $('panel').querySelector('.ask svg').outerHTML = LUMI(ok ? 'yay' : 'no'); if (ok) { hit(s); return win(s.why); } miss(s); steps.push(s); foot('bad', s.why, 'Casi'); next('Continuar', true); };
    next('Comprobar', false, go); e.oninput = () => { $('next').disabled = isNaN(val()); }; e.onkeydown = x => { if (x.key === 'Enter') go(); };
  },
  gain(s) {
    let i = 0; $('panel').innerHTML = head(s) + `<div class="brain"><div class="dimmer">${lamp(false)}<div id="lit">${lamp(true)}</div></div><div class="bars"><p>Base<b id="gb"></b></p><p>Colector<b id="gc"></b></p><div class="bar"><i id="gbar"></i></div></div></div>` + slider('sg', 'Corriente de la base', 0, .2, .01, 0, 'mA');
    const upd = () => { const c = Math.min(14.6, i * BETA), full = i * BETA >= 14.6; $('sgo').textContent = nf(i, 2) + ' mA'; $('gb').textContent = nf(i, 2) + ' mA'; $('gc').textContent = nf(c, 1) + ' mA'; $('gbar').style.width = c / 14.6 * 100 + '%'; $('lit').style.opacity = (c / 14.6) ** .6; if (full && !S.won) win('Con 0,1 mA en la base pasan casi 15 por el LED. De ahí en adelante ya no sube: el límite lo pone la resistencia del LED.'); };
    $('sg').oninput = e => { i = +e.target.value; upd(); }; upd();
  },
  tone(s) {
    let f = 120, on = false; $('panel').innerHTML = head(s) + `<p class="form" id="form"></p><svg class="wave" viewBox="0 0 300 70" aria-hidden="true"><path id="wv" fill="none" stroke="#0e8290" stroke-width="4" stroke-linejoin="round"/></svg><p class="note">Lo que pasa en 10 milésimas de segundo.</p>` + slider('sf', 'Frecuencia', 50, 2000, 10, f, 'Hz') + '<button id="listen" aria-pressed="false">Escuchar</button>';
    const upd = () => { $('form').textContent = f + ' Hz'; $('sfo').textContent = f + ' Hz'; const n = f / 100, w = 300 / n; let d = 'M0 60'; for (let x = 0; x < 300; x += w) d += `V10H${Math.min(300, x + w / 2)}V60H${Math.min(300, x + w)}`; $('wv').setAttribute('d', d); if (on) snd.tone(f); if (!S.won && Math.abs(f - 440) <= 10) win('Es la nota con la que se afinan las orquestas: 440 vibraciones por segundo.'); };
    $('listen').onclick = e => { on = !on; e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'Silenciar' : 'Escuchar'; if (on && snd.mute) { setMute(false); toast('Sonido activado'); } snd.tone(on ? f : 0); }; $('sf').oninput = e => { f = +e.target.value; upd(); }; upd();
  },
  rush(s) { // 60 segundos de preguntas
    const cx = S, ks = kindsFor(P.done), LEN = 60; let left = LEN, score = 0, combo = 0, top = 0, last = 0, lock = false; L.score = 0;
    $('panel').innerHTML = `<div class="ask">${LUMI('ok')}<h2 tabindex="-1">60 segundos</h2></div><p>Responde todas las que puedas. Tres aciertos seguidos valen doble. Se vale tener calculadora.</p><p class="goal">Tu récord: ${P.best}</p><button class="go" id="start">Empezar</button>`; $('start').onclick = play;
    function play() { snd.good(); $('panel').innerHTML = '<div class="rush"><b id="rs">0</b><div class="bar"><i id="rt"></i></div><span id="rc"></span></div><div id="rq"></div>'; last = performance.now(); ask(); requestAnimationFrame(clock); }
    function clock(t) { if (S !== cx) return; if (!document.hidden) left -= Math.min(.2, (t - last) / 1000); last = t; $('rt').style.width = Math.max(0, left / LEN * 100) + '%'; $('rt').classList.toggle('low', left < 10); if (left <= 0) { L.score = score; L.combo = top; return advance(); } requestAnimationFrame(clock); }
    function ask() {
      if (S !== cx) return; const q = question(Math.random, ks); lock = false; $('rq').innerHTML = `<h2>${q.h}</h2>${pic(q)}<div class="opts">${shuffle(q.o).map(o => `<button>${o}</button>`).join('')}</div>`; const bs = [...$('rq').querySelectorAll('button')];
      bs.forEach(b => b.onclick = () => { if (lock) return; lock = true; const ok = b.textContent === q.o[0]; b.classList.add(ok ? 'good' : 'bad'); if (ok) { combo++; top = Math.max(top, combo); score += combo >= 3 ? 2 : 1; snd.good(); } else { combo = 0; snd.bad(); bs.find(x => x.textContent === q.o[0]).classList.add('good'); } $('rs').textContent = score; $('rc').textContent = combo >= 3 ? `Racha de ${combo}: valen doble` : ''; setTimeout(ask, ok ? 260 : 1300); });
    }
  },
  flow(s) {
    const c = s.ctl || [], F = stage.flow(s.s); F.cycles = 0; const lock = s.form && c.length === 1;
    $('panel').innerHTML = head(s) + (s.form ? '<p class="form" id="form"></p>' : '') + (c.includes('v') || lock ? slider('sv', 'Voltaje', 1, 12, .5, s.s.v, 'V', !c.includes('v')) : '') + (c.includes('r') || lock ? slider('sr', 'Resistencia', 100, 1000, 10, s.s.r, 'Ω', !c.includes('r')) : '') + (c.includes('sw') ? '<button id="sw">Abrir el interruptor</button>' : '') + (s.note ? `<p class="note">${s.note}</p>` : '');
    const show = () => { const a = []; if (s.form) $('form').textContent = `${nf(F.v, 1)} V ÷ ${F.r} Ω = ${nf(F.i * 1000, 1)} mA`; if (c.includes('v') && !s.form) a.push(['Voltaje', nf(F.v, 1) + ' V']); if (c.includes('r') && !s.form) a.push(['Resistencia', F.r + ' Ω']); if (s.hud || s.form) a.push(['Corriente', nf(F.i * 1000, 1) + ' mA']); hud(a); };
    const upd = x => { F.set(x); show(); if (s.ok && !S.won && s.ok(F)) win(s.yes); }; show();
    if ($('sv')) $('sv').oninput = e => { $('svo').textContent = nf(+e.target.value, 1) + ' V'; upd({ v: +e.target.value }); };
    if ($('sr')) $('sr').oninput = e => { $('sro').textContent = e.target.value + ' Ω'; upd({ r: +e.target.value }); };
    if ($('sw')) $('sw').onclick = e => { if (F.open) F.cycles++; upd({ open: !F.open }); e.target.textContent = F.open ? 'Cerrar el interruptor' : 'Abrir el interruptor'; };
  },
  comp(s) {
    $('panel').innerHTML = head(s); const o = stage.comp({ ...s.s, onSpot(p, e) { if (S.won) return; if (p.ok) { e.classList.add('good'); if (s.litOk) o.lit = true; win(s.yes); } else { e.classList.add('bad'); foot('bad', s.no); } } });
  },
  bands(s) {
    let d = [1, 0, 0]; const N = ['negro', 'café', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco'], lab = ['Primer número', 'Segundo número', 'Cantidad de ceros'];
    $('panel').innerHTML = head(s) + lab.map((l, i) => slider('b' + i, l, i ? 0 : 1, i === 2 ? 5 : 9, 1, d[i], '')).join('');
    const upd = () => { const v = (d[0] * 10 + d[1]) * 10 ** d[2]; stage.comp({ kind: 'resistor', ohm: v }); d.forEach((x, i) => $('b' + i + 'o').textContent = `${x} ${N[x]}`); hud([['Valor', v >= 1e6 ? nf(v / 1e6, 1) + ' MΩ' : ohm(v)]]); if (!S.won && v === s.want) win('Amarillo, violeta, café: 47 y un cero. La vas a usar para tu primer LED.'); };
    d.forEach((_, i) => $('b' + i).oninput = e => { d[i] = +e.target.value; upd(); }); upd();
  },
  probe(s) {
    $('panel').innerHTML = head(s) + '<p class="note" id="st">Desliza el dedo sobre la protoboard y suelta donde quieras.</p>'; const seen = new Set();
    const b = stage.board({ mode: 'probe', xray: !!s.xray, targets: s.from ? [s.from] : [], onProbe(id) {
      const n = net(id); b.setXray(true); b.setNet(n); $('st').textContent = n === '+' || n === '-' ? `El riel ${n === '+' ? 'rojo +' : 'azul −'} completo está unido.` : `Unidos por dentro: ${[...(n[0] === 'T' ? 'abcde' : 'fghij')].map(r => r + n.slice(1)).join(', ')}.`;
      seen.add(id); if (S.won) return; if (s.need) { if (seen.size >= s.need) win(s.yes); } else if (s.from === id) foot('bad', 'Ese es c5. Busca otro que esté unido a él.'); else if (s.ok(id)) win(s.yes); else foot('bad', typeof s.no === 'function' ? s.no(id) : s.no);
    } });
  },
  build(s) {
    const ino = s.uno, edit = ino && ino.edit, src0 = ino && (s.sandbox && P.code ? P.code : ino.code), slots = ino && !edit && split(ino.code).some(Array.isArray), IDLE = 'void setup() {}\nvoid loop() {}'; if (s.new) { B = s.sandbox && load3 ? load3 : []; load3 = null; } if (s.preset) B = s.preset.map(p => ({ ...p })); const tools = s.tools || [], base = S.base = B.length, guided = !!s.tg; const meas = new Set(); let tk = 0; s.enter?.(B); for (const p of B) if (p.type === 'BTN') p.on = false;
    stage.inset = s.scope ? 122 : 0; let hist = [];
    $('panel').innerHTML = head(s) + (s.fig || '') + '<div id="ctl"></div>' + (ino && !ino.hide ? codeBox() : '') + '<p class="note" id="st"></p><div class="tray" id="act"></div><div class="tray" id="tray"></div>';
    const cx = S, alive = () => S === cx; // las llamadas de una escena anterior no cuentan
    const b = stage.board({ env: ino ? makeUno(slots ? IDLE : src0) : s.env, mode: 'build', parts: B, targets: [], onPlace() { snd.place(); check(); }, onProbe(id, v) { snd.leg(); meas.add(net(id)); say(`${holeLabel(id)}: ${nf(Math.abs(v) < .05 ? 0 : v, 1)} V`); if (s.ok && !S.won && s.ok(B, b.sim, meas)) finish(); }, onLeg(id, why) { if (why !== 'far') snd.leg(); why === 'far' ? say('No alcanza hasta ahí. Elige un agujero más cerca.', 1) : say(); targets(); }, onSelect: () => { say(); acts(); },
      onPress(p, on) { if (on) p.used = true; snd.click(); $('push')?.classList.toggle('dn', on); $('ctl').querySelector(`[data-b="${B.filter(q => q.type === 'BTN').indexOf(p)}"]`)?.setAttribute('aria-pressed', on); }, onBurn: () => { if (!alive()) return; snd.burn(); P.burn++; save(); check(); }, onLive: r => { if (!alive()) return; meter(r); if (ino && !ino.hide) serial(r.uno); for (const p of B) if (p.type === 'RLY' && !!p.pull !== !!p.was) { p.was = !!p.pull; snd.click(); } snd.tone(r.tone && !r.short && !B.some(p => p.burnt) ? r.tone.f : 0); if (r.ticks !== tk) { tk = r.ticks; if (!r.fast && tk && !ino) snd.click(); } if (s.scope) trace(r); if (s.live && !S.won && s.ok(B, r, meas)) finish(); else if (s.sandbox && !b.tool && !b.sel) state(); } });
    const count = t => B.filter(p => p.type === t.type).length, max = t => s.sandbox ? 40 : guided ? (B.length > base ? 0 : 99) : t.type === 'W' ? Math.max(4, s.max || 0) : s.max || 6;
    const say = (t, bad) => { const T = b.tool, e = $('st'); e.classList.toggle('bad', !!bad); e.textContent = t || (T ? T.type === 'V' ? 'Toca cualquier agujero para medirlo. Para soltar el voltímetro, toca su botón otra vez.' : SOLID[T.type]?.row && T.type !== 'BTN' ? 'Toca el agujero de la pata 1, en la fila f.' : SOLID[T.type] ? 'Toca un agujero marcado para ponerlo.' : polar(T) ? T.type === 'D' || T.type === 'Z' ? b.legA ? 'Cátodo, la franja: toca otro agujero.' : 'Ánodo: toca un agujero.' : b.legA ? 'Pata corta (−): toca otro agujero.' : 'Pata larga (+): toca un agujero.' : b.legA ? 'Segunda punta: toca otro agujero.' : 'Primera punta: toca un agujero.' : b.sel ? tname(b.sel) + (b.sel.burnt ? ', quemado.' : '.') : s.look ? '' : guided || (s.live && !s.free) ? '' : !tools.length ? 'Toca una pieza en la protoboard.' : 'Elige una pieza de abajo.'); e.hidden = !e.textContent; };
    const targets = () => { if (!b.tool) return b.setTargets([]); const busy = b.used(); b.setTargets(s.tg ? s.tg(B, b.legA).filter(h => !busy.includes(h) && h !== b.legA) : SOLID[b.tool.type]?.row ? b.solid() : []); };
    const pick = t => { b.setTool(t && { ...t }); tray(); acts(); say(); targets(); };
    function tray() {
      const sx = $('tray').scrollLeft; $('tray').classList.toggle('many', tools.length > 3); requestAnimationFrame(() => { if ($('tray')) $('tray').scrollLeft = sx; });
      $('tray').innerHTML = (s.meter && !S.won ? `<button id="vm" aria-pressed="${b.tool?.type === 'V'}">${icon({ type: 'V' })}Voltímetro</button>` : '') + (s.look ? '' : tools.map((t, i) => `<button data-i="${i}" aria-pressed="${!!b.tool && tname(b.tool) === tname(t)}" ${count(t) >= max(t) || (guided && B.length > base) ? 'disabled' : ''}>${icon(t)}${tools.length > 3 ? sname(t) : tname(t)}</button>`).join('')) + (s.hint && !S.won ? '<button id="hint">Pista</button>' : '');
      $('tray').querySelectorAll('[data-i]').forEach(x => x.onclick = () => pick(x.getAttribute('aria-pressed') === 'true' ? null : tools[x.dataset.i])); if ($('hint')) $('hint').onclick = () => say(typeof s.hint === 'function' ? s.hint(B, b.sim) : s.hint); if ($('vm')) $('vm').onclick = () => { const off = b.tool?.type === 'V'; if (off) b.unprobe(); pick(off ? null : { type: 'V' }); };
    }
    function acts() {
      const p = b.sel, own = p && (!guided || B.indexOf(p) >= base), can = own && !s.look && !S.won, del = can && (s.del?.includes(p.type) || p.burnt || tools.some(t => t.type === p.type));
      $('act').innerHTML = (s.sandbox && !p ? '<button id="mine">Mis circuitos</button>' : '') + (B.length > base && tools.length && !p && !S.won ? '<button id="undo">Deshacer</button>' : '') + (can && polar(p) && !p.burnt ? '<button id="flip">Voltear</button>' : '') + (del ? '<button id="del">Quitar</button>' : '');
      if ($('mine')) $('mine').onclick = () => circuits((c, src) => { B.length = 0; B.push(...c); b.unprobe(); if (ino && src) { $('src').value = src; $('src').oninput(); load(src); } redo(); }, ino && (() => $('src').value));
      if ($('undo')) $('undo').onclick = () => { B.pop(); redo(); }; if ($('flip')) $('flip').onclick = () => { [p.a, p.b] = [p.b, p.a]; p.vc = 0; redo(); }; if ($('del')) $('del').onclick = () => { B.splice(B.indexOf(p), 1); redo(); };
    }
    // ---------- el programa del Arduino ----------
    function codeBox() {
      const parts = split(src0); let n = 0; return `<div class="ide">${edit ? `<div class="ed"><pre id="gut" aria-hidden="true"></pre><textarea id="src" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Programa">${esc(src0)}</textarea></div>` : `<pre class="code">${parts.map(x => Array.isArray(x) ? `<select data-n="${n++}" aria-label="Hueco ${n}"><option value="">elige</option>${shuffle(x.map((t, k) => `<option value="${k}">${esc(t)}</option>`)).join('')}</select>` : paint(x)).join('')}</pre>`}
      ${edit || slots ? `<div class="tray"><button class="go" id="run" ${slots ? 'disabled' : ''}>Ejecutar</button>${ino.sol ? '<button id="sol" hidden>Ver una solución</button>' : ''}${edit && !s.sandbox ? '<button id="orig">Volver al inicio</button>' : ''}</div>` : ''}<p class="note bad" id="cerr" aria-live="polite" hidden></p>${/Serial/.test(src0) || s.sandbox ? '<div class="ser"><b>Monitor serie</b><pre id="ser"></pre></div>' : ''}</div>`;
    }
    function fail(u) { const e = $('cerr'); e.hidden = !u || u.ok; if (u && !u.ok) e.textContent = `Línea ${u.line}: ${u.msg}`; $('gut')?.querySelectorAll('i').forEach((x, i) => x.classList.toggle('bad', !!u && !u.ok && i + 1 === u.line)); }
    function load(src) { b.env = makeUno(src); fail(b.env); b.draw(); if (s.sandbox) { P.code = src; save(); } check(); return b.env.ok; }
    let said = ''; function serial(u) { if (!u) return; if (!u.ok && $('cerr').hidden) fail(u); const e = $('ser'); if (!e) return; const t = u.serial.slice(-9).join('\n'); if (t !== said) { said = t; e.textContent = t; e.scrollTop = 1e6; } }
    if (ino && !ino.hide) {
      const picks = [...$('panel').querySelectorAll('[data-n]')]; picks.forEach(x => x.onchange = () => { $('run').disabled = picks.some(p => !p.value); });
      if (edit) { const t = $('src'), size = () => { const n = t.value.split('\n').length; t.rows = n; $('gut').innerHTML = Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join('\n'); }; t.oninput = size; size(); t.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('run').click(); }; }
      if ($('run')) $('run').onclick = () => { const ok = load(edit ? $('src').value : fill(ino.code, picks.map(p => +p.value))); ok ? snd.place() : snd.bad(); if ($('sol')) $('sol').hidden = false; if (ok && !S.won) { say('Programa cargado. Mira qué hace la placa.'); if (B.some(p => ['BTN', 'POT', 'LDR', 'NTC'].includes(p.type))) $('ctl').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); } if (!ok) $('cerr').scrollIntoView({ block: 'nearest' }); };
      if ($('sol')) $('sol').onclick = () => { $('src').value = ino.sol; $('src').oninput(); say('Léela con calma y toca Ejecutar.'); }; if ($('orig')) $('orig').onclick = () => { $('src').value = ino.code; $('src').oninput(); }; if (!slots) fail(b.env);
    }
    let shape = '';
    function controls() { // pulsador y perilla, también desde el panel
      const btn = B.filter(p => p.type === 'BTN'), pot = B.find(p => p.type === 'POT'), eye = B.find(p => p.type === 'LDR'), ntc = B.find(p => p.type === 'NTC'), k = btn.length + '|' + !!pot + !!eye + !!ntc; if (k === shape) return; shape = k;
      $('ctl').innerHTML = (btn.length > 1 ? `<div class="two">${btn.map((p, i) => `<button class="sw" data-b="${i}" aria-pressed="${!!p.on}">Botón ${'ABCDEFGH'[i] || i + 1}</button>`).join('')}</div>` : btn.length ? '<button class="push" id="push">Mantén oprimido</button>' : '') + (pot ? `<label class="sl" for="knob"><span>Perilla</span><input type="range" id="knob" min="0" max="100" value="${(pot.k ?? .5) * 100}"></label>` : '') + (eye ? `<label class="sl light" for="lum"><span>Luz del cuarto<output id="lumo"></output></span><input type="range" id="lum" min="0" max="100" value="${(eye.k ?? .85) * 100}"></label>` : '') + (ntc ? `<label class="sl" for="tmp"><span>Temperatura<output id="tmpo"></output></span><input type="range" id="tmp" min="0" max="100" value="${(ntc.k ?? .4) * 100}"></label>` : '');
      $('ctl').querySelectorAll('[data-b]').forEach(e => e.onclick = () => { const p = B.filter(p => p.type === 'BTN')[e.dataset.b]; stage.setOn(p, !p.on); });
      if (ntc) { const show = k => { $('tmpo').textContent = nf(celsius(k)) + ' °C'; }; show(ntc.k ?? .4); $('tmp').oninput = e => { const k = e.target.value / 100; show(k); for (const p of B) if (p.type === 'NTC') p.k = k; }; }
      if (eye) { const show = k => { $('lumo').textContent = (k < .3 ? 'Noche' : k < .55 ? 'Penumbra' : k < .8 ? 'Lámpara' : 'Día') + ', ' + unit(ldrOhm(k), 'Ω', 2); }; show(eye.k ?? .85); $('lum').oninput = e => { const k = e.target.value / 100; show(k); for (const p of B) if (p.type === 'LDR') p.k = k; }; }
      if ($('push')) { const set = on => { for (const p of B) if (p.type === 'BTN') stage.setOn(p, on); }, e = $('push'); e.onpointerdown = x => { try { e.setPointerCapture(x.pointerId); } catch (_) {} set(true); }; e.onpointerup = e.onpointercancel = e.onblur = () => set(false); e.onkeydown = x => { if (x.key === ' ' || x.key === 'Enter') { x.preventDefault(); set(true); } }; e.onkeyup = () => set(false); e.oncontextmenu = x => x.preventDefault(); }
      if ($('knob')) $('knob').oninput = e => { for (const p of B) if (p.type === 'POT') p.k = e.target.value / 100; };
    }
    let seen = '';
    function meter(r) {
      $('panel').classList.toggle('busy', B.length > 0 && !s.look); const l = B.filter(p => p.type === 'LED'), I = p => Math.max(0, r.I.get(p) || 0), caps = B.filter(p => p.type === 'C'), ic = B.some(p => p.type === 'IC'); let a = [];
      const T = ic && l.map(p => r.period(p)).find(x => x), v = p => nf(Math.max(0, p.vc || 0), 1).replace(/^(\d+)$/, '$1,0') + ' V';
      if (r.short) a = [['Peligro', 'Cortocircuito', 'alert']]; else if (l.some(p => p.burnt)) a = [['LED', 'Quemado', 'alert']]; else if (s.show) a = s.show(B, r); else if (B.some(p => p.burnt)) a = [['Se quemó', tname(B.find(p => p.burnt)), 'alert']];
      else { if (r.tone) a.push(['Tono', nf(r.tone.f) + ' Hz']); else if (r.fast) a.push(['Tono', 'en silencio']); else if (ic) { if (l.length) a.push(T ? ['Un ciclo cada', nf(T, 2) + ' s'] : ['Parpadeo', 'todavía no']); } else if (l.length === 1) a.push(['Corriente en el LED', I(l[0]) > 5e-5 ? mA(I(l[0])) : '0 mA']); else if (l.length) l.slice(0, 3).forEach(p => a.push(['LED ' + p.color, I(p) > 5e-5 ? mA(I(p)) : '0 mA'])); const q = B.find(p => p.type === 'NPN'); if (q && !r.tone) a.push(['Corriente en la base', mA(Math.max(0, r.IB.get(q) || 0))]); const mo = B.find(p => p.type === 'MOT'); if (mo) a.push(['Motor', mA(Math.abs(r.I.get(mo) || 0))]); if (r.spikes) a.push(['Picos de voltaje', r.spikes, 'alert']); if (caps.length === 1 && !s.scope && !r.fast) a.push(['Condensador', v(caps[0])]); if (s.look && L.id === 'led') a.push(['LED', VLED + ' V'], ['Resistencia', '7 V']); }
      const key = JSON.stringify(a); if (key !== seen) { seen = key; const c = $('hud').querySelector('figure'); hud(a); if (c) $('hud').append(c); }
      if (s.scope && !$('hud').querySelector('figure')) $('hud').insertAdjacentHTML('beforeend', '<figure><figcaption>Voltaje del condensador <b id="vnow"></b></figcaption><canvas id="osc" role="img" aria-label="Voltaje del condensador en los últimos 5 segundos"></canvas></figure>');
      if (s.scope && caps[0]) $('vnow').textContent = v(caps[0]);
    }
    function trace(r) { // últimos 5 s; una serie, eje de 0 a 9 V, guías en 3 y 6 V
      const c = B.find(p => p.type === 'C'), e = $('osc'); if (!c || !e) return; hist.push([r.t, c.vc || 0]); while (hist[0][0] < r.t - 5) hist.shift(); if (hist.length > 1 && hist.at(-1)[0] < hist.at(-2)[0]) hist = hist.slice(-1);
      const D = Math.min(2, devicePixelRatio || 1), w = e.clientWidth, h = e.clientHeight; if (e.width !== w * D) { e.width = w * D; e.height = h * D; } const x = e.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h);
      const Y = v => h - 3 - v / 9 * (h - 6), X = t => 26 + (t - r.t + 5) / 5 * (w - 32); x.font = '700 12px Nunito,sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#4b636b'; x.strokeStyle = '#d5e0e2'; x.lineWidth = 1;
      for (const v of [3, 6]) { x.beginPath(); x.moveTo(26, Y(v)); x.lineTo(w, Y(v)); x.stroke(); x.fillText(v + ' V', 0, Y(v)); }
      x.strokeStyle = '#0e8290'; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); hist.forEach(([t, v], i) => i ? x.lineTo(X(t), Y(v)) : x.moveTo(X(t), Y(v))); x.stroke(); const [t, v] = hist.at(-1); x.fillStyle = '#0e8290'; x.beginPath(); x.arc(X(t), Y(v), 4, 0, 7); x.fill();
    }
    function redo() { b.sel = null; b.setTool(null); foot(); b.draw(); check(); }
    function finish() { b.setTool(null); b.setTargets([]); b.locked = !s.live; b.sel = null; win(s.yes, s.fix ? '¡Reparado!' : s.big ? B.some(p => p.type === 'SPK') ? '¡Suena!' : B.some(p => p.type === 'MOT') ? '¡Está vivo!' : '¡Se hizo la luz!' : ''); $('act').innerHTML = $('tray').innerHTML = ''; $('st').hidden = true; }
    const diag = () => diagnose(B, ino || s.env || B.some(p => ['IC', 'CNT', 'MOT', 'RLY', 'OP', 'G4', 'MOS'].includes(p.type)) ? b.sim : undefined);
    function state() { const d = diag(), T = B.length && (!ino || ['short', 'burnt', 'much'].includes(d.k)) ? d.t : ''; if ($('st').textContent !== T || !T) say(T, B.length && !d.ok && ['short', 'burnt'].includes(d.k)); }
    function check() {
      controls(); meter(b.sim); if (s.sandbox) { P[ino ? 'ino' : 'bench'] = pack(B); save(); }
      if (s.ok && !S.won && !s.live && s.ok(B, b.sim, meas)) return finish();
      if (S.won) return; if (s.look) { tray(); return say(); }
      tray(); acts(); const has = k => B.some(p => p.type === k);
      if (s.sandbox) state();
      else if (guided) { if (B.length > base) { snd.bad(); foot('bad', s.no || diag().t); say(); } else { say(); if (!b.tool) pick(tools[0]); } }
      else if (s.free) { const d = diag(), all = has('LED') && has('R') && has('W'); if (['short', 'burnt', 'dim', 'much', 'same'].includes(d.k) || (all && !s.preset && !s.live)) say(d.t, !d.ok); else say(); } else say();
    }
    check(); if (s.meter && !tools.length) pick({ type: 'V' });
  },
  pins(s) {
    const F = ['', ['Tierra', 'Va al − de la batería.'], ['Disparo', 'Si baja de 3 V, enciende la salida.'], ['Salida', 'Aquí va el LED: sube y baja.'], ['Reinicio', 'En el − apaga todo. Se deja en el +.'], ['Control', 'Permite mover los límites. Hoy la dejamos libre.'], ['Umbral', 'Si pasa de 6 V, apaga la salida.'], ['Descarga', 'Vacía el condensador cuando la salida está apagada.'], ['Energía', 'Va al + de la batería.']], seen = new Set();
    $('panel').innerHTML = head(s) + '<div id="tx" aria-live="polite" class="pintx"><p class="note">Los límites de 3 V y 6 V son con una batería de 9 V.</p></div>';
    stage.comp({ kind: 'chip', spots: F.slice(1).map((_, i) => ({ p: [((i < 4 ? i : 7 - i) - 1.5) * 1.75, .4, i < 4 ? 3.8 : -5], n: i + 1 })), onSpot(p, e) { document.querySelectorAll('.spot').forEach(x => x.setAttribute('aria-pressed', x === e)); e.classList.add('good'); $('tx').innerHTML = `<h2>${p.n}. ${F[p.n][0]}</h2><p>${F[p.n][1]}</p>`; seen.add(p.n); if (!S.won && s.need.every(n => seen.has(n))) win('Esas cinco son las que más vas a usar.'); } });
  },
  rc(s) {
    let r = 10, c = 10; $('panel').innerHTML = head(s) + '<p class="form" id="form"></p>' + slider('sr', 'Resistencia', 10, 200, 5, r, 'kΩ') + seg([10, 100], c);
    const upd = () => { const t = r * c / 1000; $('form').textContent = `${r} kΩ × ${c} µF = ${nf(t, 2)} s`; if (!S.won && Math.abs(t - 2) < .001) win(`Así de simple: ${r} kΩ con ${c} µF tarda 2 segundos.`); };
    $('sr').oninput = e => { r = +e.target.value; $('sro').textContent = r + ' kΩ'; upd(); }; onSeg(v => { c = v; upd(); }); upd();
  },
  brain(s) {
    let v = 5, on = false, cyc = 0; $('panel').innerHTML = head(s) + `<div class="brain"><div id="lamp"></div><p><b id="bs"></b><span id="bw" aria-live="polite"></span></p></div><label class="sl" for="bv"><span>Voltaje que mira el 555<output id="bvo"></output></span><input type="range" id="bv" min="0" max="9" step="0.1" value="5"></label><div class="zones" aria-hidden="true"><span>Menos de 3 V<b>enciende</b></span><span>En el medio<b>recuerda</b></span><span>Más de 6 V<b>apaga</b></span></div>`;
    const upd = () => { const was = on; if (v < 3) on = true; else if (v > 6) on = false; if (on && !was) cyc++; $('bvo').textContent = nf(v, 1) + ' V'; $('lamp').innerHTML = lamp(on); $('bs').textContent = on ? 'Salida encendida' : 'Salida apagada'; $('bw').textContent = v < 3 ? 'Bajó de 3 V.' : v > 6 ? 'Pasó de 6 V.' : 'Entre 3 y 6 V no cambia.'; if (cyc > 1 && !S.won) win('Eso mismo hará el condensador, sin tu dedo.'); };
    $('bv').oninput = e => { v = +e.target.value; upd(); }; upd();
  },
  osc(s) {
    let r = 20, c = 10, tm; const cx = S; $('panel').innerHTML = head(s) + '<div class="brain"><div id="lamp"></div><p><b id="bs"></b><span>R1 está fija en 1 kΩ</span></p></div>' + slider('sr', 'R2', 5, 200, 1, r, 'kΩ') + seg([1, 10, 100], c);
    const T = () => .693 * (1 + 2 * r) * c / 1000, beat = on => { clearTimeout(tm); if (S !== cx || !$('lamp')) return; const t = T(); if (t < .4) { $('lamp').innerHTML = lamp(true); tm = setTimeout(beat, 300, true); return; } $('lamp').innerHTML = lamp(on); tm = setTimeout(beat, t * 500, !on); };
    const upd = () => { const t = T(); $('bs').textContent = t < .4 ? `${nf(t, 2)} s: tan rápido que parece siempre encendido` : `Un ciclo cada ${nf(t, 2)} s`; if (!S.won && Math.abs(t - 1) < .03) win(`Con R2 de ${r} kΩ y ${c} µF, el LED parpadea una vez por segundo.`); };
    $('sr').oninput = e => { r = +e.target.value; $('sro').textContent = r + ' kΩ'; upd(); }; onSeg(v => { c = v; upd(); beat(true); }); upd(); beat(true);
  },
  q(s) {
    $('panel').innerHTML = `<div class="ask">${LUMI('ok')}<h2 tabindex="-1">${s.h}</h2></div>${pic(s)}${s.svg || ''}<div class="opts">${shuffle(s.o).map(o => `<button aria-pressed="false">${o}</button>`).join('')}</div>`; const bs = [...$('panel').querySelectorAll('.opts button')]; let sel = null;
    bs.forEach(b => b.onclick = () => { sel = b; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); $('next').disabled = false; });
    next('Comprobar', false, () => { const ok = sel.textContent === s.o[0]; bs.forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', false); if (b.textContent === s.o[0]) b.classList.add('good'); else if (b === sel) b.classList.add('bad'); }); $('panel').querySelector('.ask svg').outerHTML = LUMI(ok ? 'yay' : 'no'); if (ok) hit(s); else { miss(s); steps.push(s); } ok ? win(s.why) : (foot('bad', s.why, 'Casi'), next('Continuar', true)); });
  },
  tri(s) {
    const F = { V: ['V = I × R', 'Voltaje: corriente por resistencia. Ejemplo: 0,02 A × 300 Ω = 6 V.'], I: ['I = V ÷ R', 'Corriente: voltaje entre resistencia. Ejemplo: 9 V ÷ 900 Ω = 0,01 A.'], R: ['R = V ÷ I', 'Resistencia: voltaje entre corriente. Ejemplo: 5 V ÷ 0,02 A = 250 Ω.'] }, seen = new Set();
    $('panel').innerHTML = head(s) + `<div class="tri"><div class="t">${Object.keys(F).map(k => `<button data-k="${k}" aria-pressed="false" aria-label="Encontrar ${k}">${k}</button>`).join('')}</div><div aria-live="polite" id="tx"><p class="note">V arriba. I y R abajo.</p></div></div>`;
    $('panel').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { $('panel').querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); const [f, t] = F[b.dataset.k]; $('tx').innerHTML = `<h2>${f}</h2><p>${t}</p>`; seen.add(b.dataset.k); if (seen.size === 3 && !S.won) win('Con dos datos siempre puedes encontrar el tercero.'); });
  },
  match(s) {
    const ks = s.keys || ['batería', 'resistencia', 'LED', 'interruptor'], a = shuffle(ks), b = shuffle(ks); let one = null, left = ks.length;
    $('panel').innerHTML = head(s) + `<div class="pair">${a.map((k, i) => `<button data-k="${k}" data-s="0" aria-pressed="false">${k}</button><button data-k="${b[i]}" data-s="1" aria-pressed="false" aria-label="Símbolo ${i + 1}">${sym(b[i])}</button>`).join('')}</div>`; const bs = [...$('panel').querySelectorAll('.pair button')];
    bs.forEach(x => x.onclick = () => { bs.forEach(y => y.classList.remove('bad')); if (!one || one.dataset.s === x.dataset.s) { one?.setAttribute('aria-pressed', false); one = x; x.setAttribute('aria-pressed', true); return; } const ok = one.dataset.k === x.dataset.k; for (const y of [one, x]) { y.setAttribute('aria-pressed', false); y.classList.add(ok ? 'good' : 'bad'); if (ok) y.disabled = true; } one = null; if (ok && !--left) win(s.yes || 'Ya puedes empezar a leer planos.'); });
  }
};
const paint = t => esc(t).replace(/(\/\/[^\n]*)|(&#34;.*?&#34;)|\b(void|int|bool|float|long|unsigned|const|if|else|for|while|return|true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP)\b|\b(pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|millis|tone|noTone|map|constrain|Serial|print|println|begin)\b/g, (m, c, q, k, f) => `<span class="${c ? 'cm' : q ? 'st' : k ? 'kw' : 'fn'}">${m}</span>`);
const DONE = ['', 'Ya sabes qué es la corriente, usas la ley de Ohm y armas un LED con su resistencia.', 'Ya conectas varias luces y sabes cómo se reparten el voltaje y la corriente.', 'Ya controlas la corriente con un botón y con una perilla.', 'Ya guardas carga y sabes medir tiempo con R y C.', 'Ya entiendes cómo decide el 555.', 'Armaste un oscilador con el 555 desde cero. Eso ya es diseñar electrónica.', 'Ya mides voltajes, usas un transistor y haces circuitos que sienten la luz.', 'Ya conviertes electricidad en sonido. Vienen las leyes que lo explican todo.', 'Ya calculas cualquier circuito con las leyes de Kirchhoff y el divisor de voltaje.', 'Ya sabes cuánto calor aguanta una pieza y cuánto dura una batería.', 'Ya diriges la corriente con diodos y fabricas voltajes fijos.', 'Ya conviertes corriente alterna en una fuente estable de 5 V.', 'Ya mandas un circuito con otro y proteges tus transistores.', 'Ya eliges entre NPN, PNP y MOSFET según el trabajo.', 'Ya mueves motores, regulas su velocidad y cambias su sentido.', 'Ya haces circuitos que miden y deciden solos.', 'Ya amplificas señales con la ganancia que tú escojas.', 'Ya piensas en ceros y unos y usas compuertas.', 'Ya construyes circuitos que recuerdan y cuentan.', 'Terminaste la electrónica básica: lees planos, encuentras fallas y diseñas un sistema completo. Ahora, a programar.', 'Ya escribes programas que mueven piezas reales.', 'Ya haces que un programa sienta y responda.', 'Ya lees sensores y controlas el brillo.', 'Terminaste las 24 clases. Electrónica y código: ya puedes inventar lo que quieras.'];
const holeLabel = id => { const n = net(id); return n === '+' ? 'Riel rojo' : n === '-' ? 'Riel azul' : `Columna ${n.slice(1)} de ${n[0] === 'T' ? 'arriba' : 'abajo'}`; };
function end() {
  if (L.peek) return goHome(); const old = streak(), d = today(); if (!P.days.includes(d)) P.days.push(d); const isNew = !L.practice && !P.done[L.id]; let gain = 0, h, t, x = '', again = null; snd.tone(0);
  if (L.practice) {
    const k = steps.length;
    if (L.id === 'rayo') { const rec = L.score > P.best; P.best = Math.max(P.best, L.score); gain = L.score * 2; h = rec && L.score ? '¡Nuevo récord!' : 'Tiempo'; t = `${L.score} ${L.score === 1 ? 'punto' : 'puntos'}. ${rec ? '' : `Tu récord es ${P.best}. `}Mejor racha: ${L.combo || 0}.`; }
    if (L.id === 'averia') { const n = k - (L.skips || 0); P.fixed += n; gain = n * 15; h = n ? 'Taller al día' : 'Otra vez será'; t = `Reparaste ${n} de ${k} circuitos. En total llevas ${P.fixed}.`; }
    if (L.id === 'hoy') { gain = P.daily === d ? 0 : 30; P.daily = d; h = 'Reto del día completo'; t = gain ? 'Mañana hay otro.' : 'Ya lo habías completado hoy. Mañana hay otro.'; }
    if (L.id === 'repaso') { const n = Object.keys(P.miss).length; gain = 10; h = 'Repaso terminado'; t = n ? `Te ${n === 1 ? 'queda 1 pregunta' : `quedan ${n} preguntas`} por afirmar.` : 'No tienes errores pendientes.'; }
    P.bonus += gain; again = L.id === 'hoy' ? null : L.id;
  } else {
    P.done[L.id] = 1; P.at = null; if (!slips && steps.some(s => s.t === 'q' || s.t === 'num')) P.perfect++; if (isNew) gain = 20;
    const full = isNew && COURSE.filter(l => l.c === L.c).every(l => P.done[l.id]); h = full ? `¡Clase ${L.c} completa!` : '¡Parada completada!'; t = full ? DONE[L.c] : L.name; if (full) setTimeout(confetti, 250, 160);
    const m = MORE[L.id]; if (m) x = `<section class="real"><h3>En la vida real</h3><p>${nb(m[1])}</p></section><section class="real"><h3>Para saber más</h3>${m[0].map(k => srcCard(SOURCES[k])).join('')}</section>`;
  }
  const s0 = streak(), got = earn(); save(); const n = COURSE.slice(COURSE.indexOf(L) + 1).find(l => !P.done[l.id]) || COURSE[cur()]; S = null; if (stage) stage.inset = 0; if (isNew || got.length || gain > 20) confetti(); snd.win();
  document.body.classList.add('full'); document.body.classList.remove('build'); document.querySelector('.prog i').style.width = '100%'; foot(); $('foot').hidden = false; $('mute').hidden = true; $('panel').className = 'scrl end';
  $('panel').innerHTML = `${LUMI('yay')}<h2 tabindex="-1">${h}</h2><p>${t}</p><div class="gains">${gain ? `<p class="xp">+<span id="gx">${gain}</span> XP</p>` : ''}${s0 > old ? `<p class="xp fire">${s0} ${s0 === 1 ? 'día' : 'días seguidos'}</p>` : ''}</div>${got.map(b => `<p class="won"><i>${b.e}</i><span><b>Insignia: ${b.n}</b>${b.d}</span></p>`).join('')}${x}`;
  if (gain && !still) { const t0 = performance.now(), e = $('gx'), f = t => { const k = Math.min(1, (t - t0) / 700); e.textContent = Math.round(gain * k); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  if (L.practice) next('Listo', true, goHome); else next(n ? 'Siguiente: ' + n.name : 'Ir al taller libre', true, () => go(n ? n.id : 'libre'));
  $('skip').hidden = L.practice && !again; $('skip').textContent = again ? 'Otra vez' : 'Ruta'; $('skip').onclick = () => again ? route() : goHome(); $('panel').scrollTop = 0; $('panel').querySelector('h2').focus({ preventScroll: true });
  homeY = Math.max(0, homeY);
}
// ---------- circuitos guardados en el taller ----------
function circuits(open, code) { // code: devuelve el programa, solo en el taller de Arduino
  const mine = P.saved.filter(c => !!code === (c.s !== undefined)), none = !B.length && !code, ex = code ? SKETCHES.map(([n, s, make]) => ({ n, make: make || (() => []), s })) : EXAMPLES, list = () => mine.map((c, i) => `<li><button data-o="${i}">${esc(c.n)}</button><button data-d="${i}" aria-label="Borrar ${esc(c.n)}">Borrar</button></li>`).join('');
  modal(code ? 'Mis proyectos' : 'Mis circuitos', `<form class="savef"><label class="vh" for="cname">Nombre</label><input id="cname" maxlength="40" placeholder="Nombre del circuito" autocomplete="off"><button class="go" ${none ? 'disabled' : ''}>Guardar</button></form><ul class="mine">${list() || '<li class="note">Todavía no guardas ninguno.</li>'}</ul><div class="tray"><button id="cshare" ${none ? 'disabled' : ''}>Compartir en un enlace</button><button id="cclear" ${B.length ? '' : 'disabled'}>Vaciar la protoboard</button></div><h3>Para empezar</h3><div class="tray">${ex.map((e, i) => `<button data-e="${i}">${e.n}</button>`).join('')}</div>`, (m, close) => {
    m.querySelector('form').onsubmit = e => { e.preventDefault(); const c = pack(B); if (!c && !code) return; if (P.saved.length >= 30) return toast('Ya tienes 30. Borra alguno primero.'); P.saved.push({ n: $('cname').value.trim() || 'Circuito ' + (P.saved.length + 1), c, ...(code ? { s: code() } : {}) }); const g = earn(); save(); close(); toast(g.length ? `Guardado. Insignia: ${g[0].n}` : 'Circuito guardado'); };
    m.querySelectorAll('[data-o]').forEach(x => x.onclick = () => { const c = mine[x.dataset.o]; open(unpack(c.c, !!code) || [], c.s); close(); }); m.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = '¿Seguro?'; return; } P.saved.splice(P.saved.indexOf(mine[x.dataset.d]), 1); save(); close(); circuits(open, code); });
    m.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { const e = ex[x.dataset.e]; open(e.make(), e.s); close(); }); $('cclear').onclick = () => { open([]); close(); };
    $('cshare').onclick = () => share('Mi circuito en Electrolingo', location.href.split('#')[0] + (code ? '#arduino=' + pack(B) + '~' + b64(code()) : '#libre=' + pack(B)));
  });
}
const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
async function share(title, url) { try { if (navigator.share) return await navigator.share({ title, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } catch (e) { modal('Copia este enlace', `<textarea readonly rows="4">${esc(url)}</textarea>`, m => m.querySelector('textarea').select()); } }
function setMute(v) { P.mute = snd.mute = v; save(); $('mute').setAttribute('aria-pressed', v); $('mute').setAttribute('aria-label', v ? 'Activar el sonido' : 'Silenciar'); } $('mute').onclick = () => { setMute(!P.mute); toast(P.mute ? 'Sonido apagado' : 'Sonido activado'); };
const ctx = { get P() { return P; }, save, go, route: () => route(), COURSE, xp, streak, cur, today, icon, LUMI, rsvg, hex, toast, modal, define, esc, share, setMute, has3d: () => !!stage, doneIn: c => { const a = COURSE.filter(l => l.c === c); return [a.filter(l => P.done[l.id]).length, a.length]; },
  restore(t) { let s = null; try { s = clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0))))); } catch (e) {} if (!s) return false; P = s; snd.mute = P.mute; save(); return true; }, backup: () => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(P)))), reset() { P = clean({ done: {}, days: [] }); save(); } };

// ---------- arranque ----------
const boot = () => { setMute(P.mute); if (!Object.keys(P.badges).length) earn(); route(); }; // quien ya traía avance recibe sus insignias sin interrumpir
(document.fonts?.load ? Promise.race([Promise.all([document.fonts.load('700 40px "Baloo 2"'), document.fonts.load('800 40px "Baloo 2"')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve()).then(boot);
document.addEventListener('visibilitychange', () => { snd.tone(0); document.hidden || document.body.className === 'at-page' ? stage?.stop() : stage?.start(); });
// si el teléfono le quita la tarjeta gráfica a la página, se avisa y se recarga donde iba
$('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); stage?.stop(); toast('El 3D se pausó. Recuperándolo…'); }); $('gl').addEventListener('webglcontextrestored', () => location.reload());
// instalable como app cuando vive en su propia dirección (por ejemplo GitHub Pages)
if (window.top === window && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__el = { stage, get B() { return B; }, get P() { return P; }, get steps() { return steps; }, get at() { return at; } };
