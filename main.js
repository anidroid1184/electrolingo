import { LESSONS } from './lessons.js';
import { diagnose, solve, net, mA, VLED } from './circuit.js';
import { bandsOf, hex } from './models.js';
import { makeStage } from './stage.js';

const $ = id => document.getElementById(id), KEY = 'electrolingo-1';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nf = (n, d = 0) => n.toLocaleString('es', { maximumFractionDigits: d, useGrouping: false }), ohm = r => r >= 1000 ? nf(r / 1000, 1) + ' kΩ' : r + ' Ω';
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let P = { done: {}, days: [] }; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.done && Array.isArray(s.days)) P = s; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
const COURSE = LESSONS.filter(l => !l.free), cur = () => COURSE.findIndex(l => !P.done[l.id]), xp = () => COURSE.filter(l => P.done[l.id]).length * 20;
function streak() { const s = new Set(P.days), d = new Date(); let n = 0; if (!s.has(day(d))) d.setDate(d.getDate() - 1); while (s.has(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; }

const LUMI = m => `<svg viewBox="0 0 120 150" aria-hidden="true"><g fill="none" stroke="#8a9599" stroke-width="6" stroke-linecap="round"><path d="M46 104V136M74 104V136"/><path d="${m === 'yay' ? 'M24 74Q8 62 8 42M96 74Q112 62 112 42' : m === 'no' ? 'M24 80Q10 90 14 108M96 80Q110 90 106 108' : 'M24 78Q8 84 10 102M96 74Q112 62 112 42'}"/></g><path d="M34 138q0-8 12-8t12 8zM62 138q0-8 12-8t12 8z" fill="#10272e"/><path d="M26 92V46a34 34 0 0 1 68 0V92z" fill="#ff3b3f"/><path d="M36 48a24 24 0 0 1 14-22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/><rect x="18" y="90" width="84" height="16" rx="7" fill="#d81f27"/><circle cx="46" cy="58" r="10" fill="#fff"/><circle cx="74" cy="58" r="10" fill="#fff"/>${m === 'yay' ? '<path d="M39 59q7-9 14 0M67 59q7-9 14 0" stroke="#10272e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M48 73q12 15 24 0z" fill="#10272e"/>' : `<circle cx="47" cy="59" r="5" fill="#10272e"/><circle cx="73" cy="59" r="5" fill="#10272e"/><path d="${m === 'no' ? 'M51 80q9-8 18 0' : 'M50 75q10 8 20 0'}" stroke="#10272e" stroke-width="4.500" fill="none" stroke-linecap="round"/>`}</svg>`;
const SYM = { 'batería': '<path d="M2 22H38M54 22H90M38 6V38" stroke-width="4"/><path d="M52 13V31" stroke-width="8"/>', resistencia: '<path d="M2 22H20l5-13 9 26 9-26 9 26 9-26 5 13H90" stroke-width="4"/>', LED: '<path d="M2 26H30M58 26H90M58 12V40" stroke-width="4"/><path d="M31 12V40L57 26z" fill="#10272e" stroke-width="3"/><path d="M48 9l8-7M58 12l8-7" stroke-width="3"/>', interruptor: '<path d="M2 30H28M62 30H90M30 28L60 10" stroke-width="4"/><circle cx="30" cy="30" r="3"/><circle cx="62" cy="30" r="3"/>' };
const sym = k => `<svg viewBox="0 0 92 44" fill="none" stroke="#10272e" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SYM[k]}</svg>`;
const LC = { rojo: '#ff3b3f', verde: '#2bbf63', amarillo: '#ffb800' };
const rsvg = (b, w = 46) => `<svg viewBox="0 0 92 52" aria-hidden="true"><path d="M0 26H92" stroke="#8a9599" stroke-width="5"/><rect x="14" y="10" width="64" height="32" rx="12" fill="#e3bf8a"/>${b.map((c, i) => `<path d="M${27 + i * 11} 10V42" stroke="${c}" stroke-width="6.500"/>`).join('')}<path d="M67 10V42" stroke="#c98d1a" stroke-width="5"/></svg>`;
const icon = t => t.type === 'R' ? rsvg(bandsOf(t.ohm).map(hex)) : t.type === 'LED' ? `<svg viewBox="0 0 92 52" aria-hidden="true"><path d="M34 16H4M34 36H18" stroke="#8a9599" stroke-width="5"/><path d="M40 6h22a20 20 0 0 1 0 40H40z" fill="${LC[t.color]}"/><path d="M36 2v48" stroke="${LC[t.color]}" stroke-width="8"/></svg>` : '<svg viewBox="0 0 92 52" aria-hidden="true"><path d="M12 46C12 0 80 0 80 46" fill="none" stroke="#f2b600" stroke-width="8"/><path d="M12 34V50M80 34V50" stroke="#10272e" stroke-width="10"/></svg>';
const sname = t => t.type === 'R' ? ohm(t.ohm) : tname(t);
const tname = t => t.type === 'R' ? 'Resistencia ' + ohm(t.ohm) : t.type === 'LED' ? 'LED ' + t.color : 'Cable';

let stage; try { stage = makeStage($('gl'), $('tags')); } catch (e) { console.error(e); }

// ---------- la ruta ----------
function drawHome() {
  const s = streak(), c = cur(), W = document.documentElement.clientWidth, big = W >= 900, px = big ? 31 : Math.max(17, W / 20), amp = Math.min(W * .25, 230), row = big ? 250 : 196, top = big ? 560 : Math.max(455, W * .4 + 270);
  $('streak').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#d81f27"/></svg>${s} ${s === 1 ? 'día' : 'días'}`;
  $('xp').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#10272e"/></svg>${xp()} XP`;
  const n = COURSE[c], any = xp() > 0;
  $('lead').textContent = !stage ? 'Este navegador no puede mostrar 3D. Prueba con Chrome actualizado.' : !n ? 'Terminaste la clase 1. Inventa tus circuitos en el taller libre.' : any ? `Sigue: ${n.name}` : 'Clase 1: de no saber nada a encender tu primer LED.';
  $('cta').hidden = !stage; $('cta').textContent = !n ? 'Ir al taller' : any ? 'Continuar' : 'Empezar'; $('cta').onclick = () => go(n ? n.id : 'libre');
  const off = $('route').offsetTop, nodes = LESSONS.map((l, i) => ({ l, x: W / 2 + (i % 2 ? 1 : -1) * amp * (i === 6 ? 0 : 1), y: top + i * row, kind: l.kind, st: P.done[l.id] ? 'done' : i === c ? 'now' : l.free ? 'free' : i > c && c >= 0 ? 'lock' : 'done' }));
  const height = top + 6 * row + (big ? 230 : 190); $('route').style.height = height + 'px';
  $('nodes').innerHTML = nodes.map(n => `<button class="node ${n.st}" data-id="${n.l.id}" style="left:${n.x}px;top:${n.y - 4.6 * px}px;height:${7.4 * px + 40}px"><span>${n.l.name}</span></button>`).join('');
  $('nodes').querySelectorAll('button').forEach((b, i) => b.onclick = () => sheet(nodes[i]));
  const deco = nodes.flatMap((n, i) => big ? [{ x: W / 2 + (i % 2 ? -1 : 1) * Math.min(W * .4, 430 + (i % 3) * 60), y: n.y + off + 30, s: 1.4 }] : i < 6 ? [{ x: W / 2 + (i % 2 ? -1 : 1) * W * .36, y: n.y + off + 10, s: .8 }] : []);
  stage?.route({ nodes: nodes.map(n => ({ ...n, y: n.y + off })), px, w: W, hero: { x: big ? W / 2 + 270 : W * .795, y: off + (big ? 400 : 285), s: big ? 2.5 : 1.75 }, reach: c < 0 ? 6 : c, deco });
}
function sheet(n) { const lock = n.st === 'lock'; $('shn').textContent = n.l.name; $('shp').textContent = n.l.sub + (lock ? ' Es mejor hacer antes las paradas anteriores.' : ''); $('shgo').textContent = lock ? 'Entrar de todos modos' : n.st === 'done' ? 'Repasar' : 'Entrar'; $('shgo').onclick = () => { closeSheet(); go(n.l.id); }; $('sheet').hidden = false; back = document.activeElement; $('shgo').focus(); }
let back; const closeSheet = () => { $('sheet').hidden = true; back?.focus?.({ preventScroll: true }); };
$('shno').onclick = closeSheet; $('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); };

// ---------- navegación ----------
let L = null, steps = [], at = 0, B = null, homeY = 0, S = null, first = true;
const go = id => { if (location.hash.slice(1) === id) route(); else location.hash = id; };
const goHome = () => { if (location.hash) location.hash = ''; else route(); };
function route(i = 0) {
  const l = LESSONS.find(l => l.id === location.hash.slice(1)); if (!$('sheet').hidden) $('sheet').hidden = true;
  if (l && stage) { if (!L) homeY = scrollY; L = l; steps = [...l.steps]; at = Math.min(i, steps.length - 1); B = []; document.body.className = 'at-play'; $('home').hidden = true; $('play').hidden = false; dock(); draw(); }
  else { L = null; S = null; document.body.className = 'at-home'; $('play').hidden = true; $('home').hidden = false; dock(); drawHome(); scrollTo(0, homeY); }
  if (!first) $(l ? 'panel' : 'cta').querySelector?.('h2')?.focus({ preventScroll: true }); first = false;
}
function dock() { // en la lección, el lienzo ocupa el hueco de la escena
  const g = $('gl'); if (!L) { g.style.cssText = ''; return; } const r = $('view').getBoundingClientRect(); if (!r.width) { g.style.visibility = 'hidden'; return; }
  g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;right:auto;bottom:auto`;
}
new ResizeObserver(dock).observe($('view')); let rw = innerWidth; addEventListener('resize', () => { dock(); if (!L && innerWidth !== rw) drawHome(); rw = innerWidth; });
addEventListener('hashchange', () => route()); $('quit').onclick = goHome;
$('vtop').onclick = () => stage.view('top'); $('vin').onclick = () => stage.view(1.25); $('vout').onclick = () => stage.view(.8);
$('gl').addEventListener('keydown', e => { if (stage.key?.(e.key)) e.preventDefault(); else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') stage.spin(e.key === 'ArrowLeft' ? -.2 : .2); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });

// ---------- lección ----------
const foot = (k, t = '', h) => { $('foot').className = 'foot ' + (k || ''); $('fb').innerHTML = k ? `<b>${h || (k === 'good' ? '¡Muy bien!' : 'Todavía no')}</b>${t}` : ''; };
function next(text, on, fn) { $('next').textContent = text; $('next').disabled = !on; $('next').onclick = fn || advance; }
function win(t, h) { S.won = true; foot('good', t, h); $('skip').hidden = true; next('Continuar', true); try { navigator.vibrate?.(30); } catch (e) {} }
const advance = () => { at++; at >= steps.length ? end() : draw(); };
const hud = a => $('hud').innerHTML = a.map(([k, v, c]) => `<span class="${c || ''}">${k}<b>${v}</b></span>`).join('');
const head = s => `<h2 tabindex="-1">${s.h}</h2>${s.p ? `<p>${s.p}</p>` : ''}${s.goal ? `<p class="goal">${s.goal}</p>` : ''}`;
function draw() {
  const s = steps[at]; S = {}; stage.key = null; stage.wantsAim = null; foot(); hud([]); const free = !!L.free;
  $('panel').className = 'scrl'; document.body.classList.toggle('full', ['q', 'tri', 'match'].includes(s.t)); document.querySelector('.prog').hidden = free; $('ptitle').hidden = !free; $('ptitle').textContent = L.name; $('foot').hidden = free; document.body.classList.toggle('build', s.t === 'build');
  document.querySelector('.prog i').style.width = at / steps.length * 100 + '%'; document.querySelector('.prog').setAttribute('aria-valuenow', Math.round(at / steps.length * 100));
  const task = s.goal || s.t === 'q' || s.t === 'match'; $('skip').hidden = !task || s.t === 'q'; $('skip').onclick = advance; next('Continuar', !task); $('panel').scrollTop = 0;
  STEP[s.t](s); dock(); if (!first) $('panel').querySelector('h2')?.focus({ preventScroll: true });
}
const slider = (id, lab, min, max, step, v, u, off) => `<label class="sl ${off ? 'off' : ''}" for="${id}"><span>${lab}<output id="${id}o">${v} ${u}</output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" ${off ? 'disabled' : ''}></label>`;
const STEP = {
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
    if (s.new) B = []; if (s.preset) B = s.preset.map(p => ({ ...p })); const tools = s.tools || [];
    $('panel').innerHTML = head(s) + '<p class="note" id="st"></p><div class="tray" id="act"></div><div class="tray" id="tray"></div>'; let hinted = 0;
    const b = stage.board({ mode: 'build', parts: B, targets: [], onPlace: check, onLeg(id, why) { why === 'far' ? say('No alcanza hasta ahí. Elige un agujero más cerca.', 1) : say(); targets(); }, onSelect: () => { say(); acts(); } });
    const count = t => B.filter(p => p.type === t.type).length, max = t => s.sandbox ? 40 : t.type === 'W' ? 4 : 1;
    const say = (t, bad) => { const T = b.tool, e = $('st'); e.classList.toggle('bad', !!bad); e.hidden = false; e.textContent = t || (T ? T.type === 'LED' ? b.legA ? 'Pata corta (−): toca otro agujero.' : 'Pata larga (+): toca un agujero.' : b.legA ? 'Segunda punta: toca otro agujero.' : 'Primera punta: toca un agujero.' : b.sel ? tname(b.sel) + (b.sel.burnt ? ', quemado.' : '.') : s.look ? '' : !tools.length ? 'Toca una pieza en la protoboard.' : 'Elige una pieza de abajo.'); e.hidden = !e.textContent; };
    const targets = () => b.setTargets(s.tg && b.tool ? s.tg(B, b.legA).filter(h => !b.fixed.includes(h) && h !== b.legA && !B.some(p => p.a === h || p.b === h)) : []);
    const pick = t => { b.setTool(t && { ...t }); tray(); acts(); say(); targets(); };
    function tray() {
      const sx = $('tray').scrollLeft; $('tray').classList.toggle('many', tools.length > 3); requestAnimationFrame(() => { if ($('tray')) $('tray').scrollLeft = sx; });
      $('tray').innerHTML = s.look ? '' : tools.map((t, i) => `<button data-i="${i}" aria-pressed="${!!b.tool && tname(b.tool) === tname(t)}" ${count(t) >= max(t) ? 'disabled' : ''}>${icon(t)}${tools.length > 3 ? sname(t) : tname(t)}</button>`).join('') + (tools.length || s.hint ? (B.length && tools.length ? '' : '') + (s.hint && !S.won ? '<button id="hint">Pista</button>' : '') : '');
      $('tray').querySelectorAll('[data-i]').forEach(x => x.onclick = () => pick(x.getAttribute('aria-pressed') === 'true' ? null : tools[x.dataset.i]));
      if ($('hint')) $('hint').onclick = () => { say(s.hint); };
    }
    function acts() {
      const p = b.sel, can = p && !s.look; $('act').innerHTML = (B.length && tools.length && !p && !S.won ? '<button id="undo">Deshacer</button>' : '') + (can ? `${p.type === 'LED' && !p.burnt ? '<button id="flip">Voltear</button>' : ''}${tools.some(t => t.type === p.type) ? '<button id="del">Quitar</button>' : ''}` : '');
      if ($('undo')) $('undo').onclick = () => { B.pop(); redo(); };
      if ($('flip')) $('flip').onclick = () => { [p.a, p.b] = [p.b, p.a]; redo(); }; if ($('del')) $('del').onclick = () => { B.splice(B.indexOf(p), 1); redo(); };
    }
    function redo() { b.sel = null; b.setTool(null); foot(); b.draw(); check(); }
    function meter() { $('panel').classList.toggle('busy', B.length > 0 && !s.look); const r = b.res, l = B.filter(p => p.type === 'LED'), I = Math.max(0, ...l.map(p => r.I.get(p) || 0)); hud(r.short ? [['Peligro', 'Cortocircuito', 'alert']] : l.some(p => p.burnt) && I < 5e-4 ? [['LED', 'Quemado', 'alert']] : l.length ? [['Corriente en el LED', I > 5e-5 ? mA(I) : '0 mA'], ...(s.look ? [['LED', VLED + ' V'], ['Resistencia', '7 V']] : [])] : []); }
    function check() {
      meter(); const d = diagnose(B, b.res);
      if (s.ok && !S.won && s.ok(B)) { b.setTool(null); b.setTargets([]); b.locked = true; win(s.yes, s.big ? '¡Se hizo la luz!' : ''); $('act').innerHTML = $('tray').innerHTML = ''; $('st').hidden = true; return; }
      if (s.look) { tray(); return say(); }
      tray(); acts(); const has = k => B.some(p => p.type === k);
      if (s.sandbox) say(B.length ? d.t : '', !!B.length && !d.ok && ['short', 'burnt'].includes(d.k)); else if (s.free) { const all = has('LED') && has('R') && has('W'); if (['short', 'burnt', 'dim', 'much', 'same'].includes(d.k) || (all && !s.preset)) say(d.t, 1); else say(); } else if (tools.length && count(tools[0])) { foot('bad', s.no || d.t); say(); } else say();
      if (!s.free && tools.length === 1 && !count(tools[0]) && !b.tool) pick(tools[0]);
    }
    check();
  },
  q(s) {
    $('panel').innerHTML = `<div class="ask">${LUMI('ok')}<h2 tabindex="-1">${s.h}</h2></div><div class="opts">${shuffle(s.o).map(o => `<button aria-pressed="false">${o}</button>`).join('')}</div>`; const bs = [...$('panel').querySelectorAll('.opts button')]; let sel = null;
    bs.forEach(b => b.onclick = () => { sel = b; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); $('next').disabled = false; });
    next('Comprobar', false, () => { const ok = sel.textContent === s.o[0]; bs.forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', false); if (b.textContent === s.o[0]) b.classList.add('good'); else if (b === sel) b.classList.add('bad'); }); $('panel').querySelector('.ask svg').outerHTML = LUMI(ok ? 'yay' : 'no'); if (!ok) steps.push(s); ok ? win(s.why) : (foot('bad', s.why, 'Casi'), next('Continuar', true)); });
  },
  tri(s) {
    const F = { V: ['V = I × R', 'Voltaje: corriente por resistencia. Ejemplo: 0,02 A × 300 Ω = 6 V.'], I: ['I = V ÷ R', 'Corriente: voltaje entre resistencia. Ejemplo: 9 V ÷ 900 Ω = 0,01 A.'], R: ['R = V ÷ I', 'Resistencia: voltaje entre corriente. Ejemplo: 5 V ÷ 0,02 A = 250 Ω.'] }, seen = new Set();
    $('panel').innerHTML = head(s) + `<div class="tri"><div class="t">${Object.keys(F).map(k => `<button data-k="${k}" aria-pressed="false" aria-label="Encontrar ${k}">${k}</button>`).join('')}</div><div aria-live="polite" id="tx"><p class="note">V arriba. I y R abajo.</p></div></div>`;
    $('panel').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { $('panel').querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); const [f, t] = F[b.dataset.k]; $('tx').innerHTML = `<h2>${f}</h2><p>${t}</p>`; seen.add(b.dataset.k); if (seen.size === 3 && !S.won) win('Con dos datos siempre puedes encontrar el tercero.'); });
  },
  match(s) {
    const ks = Object.keys(SYM), a = shuffle(ks), b = shuffle(ks); let one = null, left = ks.length;
    $('panel').innerHTML = head(s) + `<div class="pair">${a.map((k, i) => `<button data-k="${k}" data-s="0" aria-pressed="false">${k}</button><button data-k="${b[i]}" data-s="1" aria-pressed="false" aria-label="Símbolo ${i + 1}">${sym(b[i])}</button>`).join('')}</div>`; const bs = [...$('panel').querySelectorAll('.pair button')];
    bs.forEach(x => x.onclick = () => { bs.forEach(y => y.classList.remove('bad')); if (!one || one.dataset.s === x.dataset.s) { one?.setAttribute('aria-pressed', false); one = x; x.setAttribute('aria-pressed', true); return; } const ok = one.dataset.k === x.dataset.k; for (const y of [one, x]) { y.setAttribute('aria-pressed', false); y.classList.add(ok ? 'good' : 'bad'); if (ok) y.disabled = true; } one = null; if (ok && !--left) win('Ya puedes empezar a leer planos.'); });
  }
};
function end() {
  const isNew = !P.done[L.id]; P.done[L.id] = 1; const d = day(new Date()); if (!P.days.includes(d)) P.days.push(d); save(); const n = COURSE[cur()], all = !n; S = null;
  document.body.classList.add('full'); document.body.classList.remove('build'); document.querySelector('.prog i').style.width = '100%'; foot(); $('skip').hidden = true; $('panel').className = 'scrl end';
  $('panel').innerHTML = `${LUMI('yay')}<h2 tabindex="-1">${all && isNew ? '¡Clase 1 completa!' : '¡Parada completada!'}</h2><p>${all && isNew ? 'Ya sabes qué es la corriente, usas la ley de Ohm y armas un LED con su resistencia.' : L.name}</p>${isNew ? '<p class="xp">+20 XP</p>' : ''}`;
  next(n ? 'Siguiente: ' + n.name : 'Ir al taller libre', true, () => go(n ? n.id : 'libre')); $('skip').hidden = false; $('skip').textContent = 'Ruta'; $('skip').onclick = () => { $('skip').textContent = 'Saltar'; goHome(); }; $('panel').querySelector('h2').focus({ preventScroll: true });
  homeY = Math.max(0, homeY);
}
addEventListener('hashchange', () => { $('skip').textContent = 'Saltar'; });

// ---------- arranque ----------
const boot = () => { route(); stage?.start(); };
(document.fonts?.load ? Promise.race([Promise.all([document.fonts.load('700 40px "Baloo 2"'), document.fonts.load('800 40px "Baloo 2"')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve()).then(boot);
document.addEventListener('visibilitychange', () => document.hidden ? stage?.stop() : stage?.start());
// instalable como app cuando vive en su propia dirección (por ejemplo GitHub Pages)
if (window.top === window && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__el = { stage, get B() { return B; } };
