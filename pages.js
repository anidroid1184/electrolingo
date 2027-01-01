// Las pantallas que no son 3D: práctica, biblioteca y perfil. Cada una recibe dónde dibujar y el contexto de main.js.
import { nb, GLOSSARY, PARTS, SOURCES, BOOKS, KIT, SAFETY, BANDS, parse, unit, ohmLaw, ledR, astable, fromBands } from './library.js';
import { bandsOf } from './circuit.js';
import { osc, night, tone, CLASSES } from './lessons.js';

export const srcCard = s => `<a class="src" href="${s.u}" target="_blank" rel="noopener"><b>${s.n}</b><small>${s.by}</small><span>${s.d}</span><em>${s.k} · ${s.l === 'es' ? 'español' : 'inglés'}</em></a>`;
const led = () => [{ type: 'R', ohm: 470, a: '+4', b: 'a4' }, { type: 'LED', color: 'rojo', a: 'c4', b: 'c6' }, { type: 'W', a: 'a6', b: '-6' }];
export const EXAMPLES = [{ n: 'Un LED', make: led }, { n: 'Oscilador 555', make: () => osc(47000) }, { n: 'Luz nocturna', make: night }, { n: 'Tono con parlante', make: () => tone() }, { n: 'Teremín de luz', make: () => tone().map((p, i) => i === 5 ? { type: 'LDR', k: .5, a: p.a, b: p.b } : p) }];

const classDone = c => s => s.course.filter(l => l.c === c).every(l => s.done[l.id]);
export const BADGES = [
  { id: 'luz', e: '💡', n: 'Primera luz', d: 'Enciende tu primer LED.', ok: s => s.done.led },
  ...CLASSES.slice(1).map((n, i) => ({ id: 'c' + (i + 1), e: ['⚡', '🔗', '🎚️', '🔋', '🧠', '⏱️', '🌙', '🎵', '⚖️', '♨️', '🚪', '🌊', '🧲', '🪜', '🛞', '🌡️', '📣', '🔀', '💾', '📐', '🤖', '👆', '🎛️', '🚦'][i], n, d: `Completa la clase ${i + 1}.`, ok: classDone(i + 1) })),
  { id: 'impecable', e: '🎯', n: 'Impecable', d: 'Termina cinco paradas sin fallar preguntas.', ok: s => s.perfect >= 5 },
  { id: 'tres', e: '🔥', n: 'Tres seguidos', d: 'Practica tres días seguidos.', ok: s => s.streak >= 3 },
  { id: 'semana', e: '📅', n: 'Semana completa', d: 'Practica siete días seguidos.', ok: s => s.streak >= 7 },
  { id: 'rayo', e: '⏩', n: 'Relámpago', d: 'Haz 15 puntos en Relámpago.', ok: s => s.best >= 15 },
  { id: 'tecnico', e: '🔧', n: 'Técnico', d: 'Repara 10 averías.', ok: s => s.fixed >= 10 },
  { id: 'memoria', e: '📝', n: 'Buena memoria', d: 'Corrige 10 preguntas en el repaso.', ok: s => s.rev >= 10 },
  { id: 'humo', e: '💨', n: 'Huele a quemado', d: 'Quema una pieza. Aquí no cuesta nada.', ok: s => s.burn >= 1 },
  { id: 'inventor', e: '🧪', n: 'Inventor', d: 'Guarda un circuito en el taller.', ok: s => s.saved.length >= 1 }
];

const card = (id, t, p, x = '', o = {}) => `<a class="pcard ${o.cls || ''}" href="#${id}"><h2>${t}</h2><p>${p}</p>${x ? `<em>${x}</em>` : ''}</a>`;
function practica(el, c) {
  const P = c.P, n = Object.keys(P.miss).length, daily = P.daily === c.today();
  el.innerHTML = `<div class="in"><h1 tabindex="-1">Práctica</h1><div class="cards">
    ${card('hoy', 'Reto del día', daily ? 'Ya lo completaste. Puedes repetirlo por gusto.' : 'Cinco preguntas y, si ya armaste tu primer LED, una avería. Cambia cada día.', daily ? 'Hecho hoy' : '+30 XP', { cls: daily ? '' : 'hot' })}
    ${card('repaso', 'Repaso', n ? `${n === 1 ? 'Hay 1 pregunta que fallaste' : `Hay ${n} preguntas que fallaste`}. ${n === 1 ? 'Sale' : 'Salen'} de la lista cuando la aciertas dos veces.` : 'No tienes errores pendientes. Te propongo preguntas de lo que ya viste.', n ? `${n} por repasar` : 'Al día', { cls: n ? 'hot' : '' })}
    ${card('rayo', 'Relámpago', '60 segundos de cuentas: ley de Ohm, colores, unidades y tiempos.', `Récord: ${P.best}`)}
    ${c.has3d() ? card('averia', 'Averías', 'Tres circuitos dañados al azar. Mide, encuentra la falla y repárala. Cada vez salen otros.', `Reparados: ${P.fixed}`) + card('libre', 'Taller libre', 'Todas las piezas, un voltímetro y ejemplos para abrir. Guarda y comparte lo que inventes.', `Guardados: ${P.saved.length}`) : ''}
  </div></div>`;
}

const TABS = [['glosario', 'Glosario'], ['piezas', 'Piezas'], ['calculadoras', 'Calculadoras'], ['armar', 'Armarlo de verdad'], ['fuentes', 'Fuentes']];
const field = (id, l, v, u) => `<label>${l}<span class="fi"><input id="${id}" value="${v}" inputmode="text" autocomplete="off" autocapitalize="off" maxlength="12"><b>${u}</b></span></label>`;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const SECTION = {
  glosario(el) {
    const list = q => GLOSSARY.filter(g => !q || norm(g.t + ' ' + g.d).includes(norm(q))).map(g => `<div><dt>${g.t}</dt><dd>${g.d}</dd></div>`).join('') || '<p class="note">No está en el glosario. Prueba con otra palabra.</p>';
    el.innerHTML = `<label class="find"><span class="vh">Buscar en el glosario</span><input id="gq" type="search" placeholder="Buscar una palabra" autocomplete="off"></label><dl id="gl2">${list('')}</dl>`; el.querySelector('#gq').oninput = e => { el.querySelector('#gl2').innerHTML = list(e.target.value.trim()); };
  },
  piezas(el, c) { el.innerHTML = `<div class="cards">${PARTS.map(p => `<article class="part"><div>${c.icon(p.tool)}<h2>${p.n}</h2></div><p>${nb(p.use)}</p><p><b>Cómo reconocerla.</b> ${nb(p.see)}</p><p><b>Error común.</b> ${nb(p.err)}</p>${c.has3d() ? `<a class="btn" href="#pieza-${p.id}" aria-label="Ver ${p.n} en 3D">Ver en 3D</a>` : ''}</article>`).join('')}</div>`; },
  calculadoras(el, c) {
    el.innerHTML = `<p>Escribe como quieras: 4,7k, 470, 20m o 100n.</p><div class="cards">
      <section class="calc"><h2>Ley de Ohm</h2><p>Llena dos y deja la otra vacía.</p><div class="fs">${field('oV', 'Voltaje', '9', 'V')}${field('oI', 'Corriente', '', 'A')}${field('oR', 'Resistencia', '470', 'Ω')}</div><output id="oo"></output></section>
      <section class="calc"><h2>Resistencia para un LED</h2><p>Rojo, 2 V. Azul o blanco, unos 3 V.</p><div class="fs">${field('lV', 'Batería', '9', 'V')}${field('lF', 'Voltaje de cada LED', '2', 'V')}${field('lN', 'LEDs en serie', '1', '')}${field('lI', 'Corriente', '15m', 'A')}</div><output id="lo"></output></section>
      <section class="calc"><h2>Colores de una resistencia</h2><div class="pic" id="cp"></div><div class="fs">${['Primera', 'Segunda', 'Ceros'].map((l, i) => `<label>${l}<select id="c${i}">${BANDS.slice(0, i === 2 ? 7 : 10).map((b, k) => i || k ? `<option value="${k}">${b}</option>` : '').join('')}</select></label>`).join('')}${field('cv', 'O escribe el valor', '470', 'Ω')}</div><output id="co"></output></section>
      <section class="calc"><h2>Oscilador 555</h2><div class="fs">${field('tA', 'R1', '1k', 'Ω')}${field('tB', 'R2', '47k', 'Ω')}${field('tC', 'Condensador', '10u', 'F')}</div><output id="to"></output></section>
      <section class="calc"><h2>Tiempo RC</h2><div class="fs">${field('rR', 'Resistencia', '10k', 'Ω')}${field('rC', 'Condensador', '100u', 'F')}</div><output id="ro"></output></section></div>`;
    const $ = id => el.querySelector('#' + id), v = id => parse($(id).value), bad = 'Revisa los números: todos deben ser mayores que cero.', on = (ids, f) => { for (const i of ids) $(i).addEventListener('input', f); f(); }, pos = (...a) => a.every(x => x > 0);
    on(['oV', 'oI', 'oR'], () => { const k = ['V', 'I', 'R'].filter(x => $('o' + x).value.trim()), o = Object.fromEntries(k.map(x => [x, v('o' + x)])); if (k.length !== 2) { $('oo').textContent = k.length > 2 ? 'Deja vacía la que quieres encontrar.' : 'Faltan datos: llena dos.'; return; } if (!pos(...Object.values(o))) { $('oo').textContent = bad; return; } const r = ohmLaw(o), m = ['V', 'I', 'R'].find(x => !k.includes(x)); $('oo').innerHTML = `<b>${{ V: 'Voltaje', I: 'Corriente', R: 'Resistencia' }[m]}: ${unit(r[m], { V: 'V', I: 'A', R: 'Ω' }[m])}</b>La resistencia gasta ${unit(r.P, 'W')}.${r.P > .25 ? ' Es demasiado para una de 1/4 W: se quemaría.' : ''}`; });
    on(['lV', 'lF', 'lN', 'lI'], () => { const a = [v('lV'), v('lF'), v('lI'), Math.round(v('lN'))]; if (!pos(...a)) { $('lo').textContent = bad; return; } const r = ledR(...a); $('lo').innerHTML = !r ? `<b>No alcanza</b>${a[3] > 1 ? 'Esos LEDs piden' : 'Ese LED pide'} ${unit(a[1] * a[3], 'V')} o más y la batería da ${unit(a[0], 'V')}.` : `<b>Usa ${unit(r.R, 'Ω')}</b>El cálculo da ${unit(r.exact, 'Ω')}; ese es el valor comercial siguiente. Pasarán ${unit(r.i, 'A')} y la resistencia gastará ${unit(r.P, 'W')}.${r.P > .25 ? ' Necesitas una de más de 1/4 W.' : ''}`; });
    const show = o => { const b = bandsOf(o); $('cp').innerHTML = c.rsvg(b.map(c.hex)); $('co').innerHTML = `<b>${unit(o, 'Ω')}</b>${b.map(i => BANDS[i]).join(', ')}. Con franja dorada, puede variar un 5 %.`; }; const sel = ['c0', 'c1', 'c2'];
    sel.forEach(i => $(i).onchange = () => { const o = fromBands(...sel.map(i => +$(i).value)); $('cv').value = o; show(o); }); on(['cv'], () => { const o = v('cv'); if (!(o >= 10 && o <= 99e6)) { $('co').textContent = 'Escribe un valor entre 10 Ω y 99 MΩ.'; return; } bandsOf(o).forEach((b, i) => { $(sel[i]).value = b; }); show(o); });
    on(['tA', 'tB', 'tC'], () => { const a = ['tA', 'tB', 'tC'].map(v); if (!pos(...a)) { $('to').textContent = bad; return; } const r = astable(...a); $('to').innerHTML = `<b>${r.f >= 20 ? unit(r.f, 'Hz') : 'Un ciclo cada ' + unit(r.T, 's')}</b>${r.f >= 20 ? `Cada ciclo dura ${unit(r.T, 's')}` : `Frecuencia: ${unit(r.f, 'Hz')}`}. Pasa encendido el ${Math.round(r.duty * 100)} % del tiempo.${a[0] < 1000 ? ' R1 debería ser de 1 kΩ o más, para cuidar la pata 7.' : ''}`; });
    on(['rR', 'rC'], () => { const a = ['rR', 'rC'].map(v); if (!pos(...a)) { $('ro').textContent = bad; return; } const t = a[0] * a[1]; $('ro').innerHTML = `<b>${unit(t, 's')} para llegar al 63 %</b>Se considera lleno después de 5 veces ese tiempo: ${unit(5 * t, 's')}.`; });
  },
  armar(el, c) {
    const P = c.P; el.innerHTML = `<p>Todo lo que armas aquí funciona con piezas reales. Marca lo que ya tienes.</p>${KIT.map(([t, items]) => `<section><h2>${t}</h2><ul class="kit">${items.map(([id, n, d]) => `<li><label><input type="checkbox" data-k="${id}" ${P.kit[id] ? 'checked' : ''}><span><b>${n}</b>${d}</span></label></li>`).join('')}</ul></section>`).join('')}<button id="kshare">Compartir la lista</button><section><h2>Antes de conectar</h2><dl>${SAFETY.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>${srcCard(SOURCES.nfpa)}${srcCard(SOURCES.aap)}</section>`;
    el.querySelectorAll('[data-k]').forEach(x => x.onchange = () => { x.checked ? P.kit[x.dataset.k] = 1 : delete P.kit[x.dataset.k]; c.save(); });
    el.querySelector('#kshare').onclick = async () => { const t = KIT.map(([t, i]) => t + '\n' + i.map(([id, n, d]) => `${P.kit[id] ? '[x]' : '[ ]'} ${n} (${d})`).join('\n')).join('\n\n'); try { if (navigator.share) return await navigator.share({ title: 'Lista de piezas de Electrolingo', text: t }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t); c.toast('Lista copiada'); } catch (e) { c.modal('Lista de piezas', `<textarea readonly rows="12">${c.esc(t)}</textarea>`); } };
  },
  fuentes(el) { const S = Object.values(SOURCES), kinds = [['Simulador', 'Simuladores'], ['Curso', 'Cursos'], ['Libro', 'Libros gratuitos'], ['Guía', 'Guías prácticas'], ['Hoja de datos', 'Hojas de datos'], ['Seguridad', 'Seguridad']]; el.innerHTML = `<p>Gratis, salvo los libros del final. Primero lo que está en español. Se abren en otra pestaña y necesitan internet.</p>${kinds.map(([k, t]) => `<section><h2>${t}</h2><div class="srcs">${S.filter(s => s.k === k).sort((a, b) => (a.l === 'en') - (b.l === 'en')).map(srcCard).join('')}</div></section>`).join('')}<section><h2>Libros de pago que valen la pena</h2><ul class="books">${BOOKS.map(b => `<li>${b}</li>`).join('')}</ul></section>`; }
};
function biblioteca(el, c, tab) {
  const t = SECTION[tab] ? tab : 'glosario'; el.innerHTML = `<div class="in"><h1 tabindex="-1">Biblioteca</h1><nav class="tabs" aria-label="Secciones de la biblioteca">${TABS.map(([id, n]) => `<a href="#biblioteca-${id}" ${id === t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><div id="sec"></div></div>`; SECTION[t](el.querySelector('#sec'), c); const a = el.querySelector('.tabs [aria-current]'); a.parentNode.scrollLeft = a.offsetLeft - 60;
}

function perfil(el, c) {
  const P = c.P, n = Object.keys(P.done).filter(k => c.COURSE.some(l => l.id === k)).length, xp = c.xp(), lv = Math.floor(Math.sqrt(xp / 25)) + 1, a = 25 * (lv - 1) ** 2, b = 25 * lv ** 2, got = BADGES.filter(x => P.badges[x.id]).length, days = new Set(P.days), key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const cal = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - 27 + i); return `<i class="${days.has(key(d)) ? 'on' : ''}"></i>`; }).join('');
  el.innerHTML = `<div class="in"><h1 tabindex="-1">Mi perfil</h1><section class="me">${c.LUMI('ok')}<div><h2>Nivel ${lv}</h2><div class="bar"><i style="width:${(xp - a) / (b - a) * 100}%"></i></div><p>${xp} XP. Faltan ${b - xp} para el nivel ${lv + 1}.</p></div></section>
    <dl class="stats"><div><dt>Paradas</dt><dd>${n} de ${c.COURSE.length}</dd></div><div><dt>Racha</dt><dd>${c.streak()} ${c.streak() === 1 ? 'día' : 'días'}</dd></div><div><dt>Averías reparadas</dt><dd>${P.fixed}</dd></div><div><dt>Récord relámpago</dt><dd>${P.best}</dd></div></dl>
    <section><h2>Últimas cuatro semanas</h2><div class="cal" role="img" aria-label="Practicaste ${P.days.length} ${P.days.length === 1 ? 'día' : 'días'} en total">${cal}</div></section>
    <section><h2>Insignias: ${got} de ${BADGES.length}</h2><ul class="badges">${BADGES.map(x => `<li class="${P.badges[x.id] ? 'on' : ''}"><i aria-hidden="true">${x.e}</i><b>${x.n}</b><span>${x.d}</span></li>`).join('')}</ul></section>
    <section><h2>Ajustes</h2><div class="tray"><button id="psnd" aria-pressed="${!P.mute}">Sonido: ${P.mute ? 'apagado' : 'activado'}</button><button id="pbak">Copiar mi avance</button><button id="pres">Recuperar avance</button><button id="pdel">Borrar todo</button></div><p class="note">Tu avance vive solo en este navegador. Para pasarlo a otro equipo, cópialo aquí y recupéralo allá.</p></section></div>`;
  const $ = id => el.querySelector('#' + id); $('psnd').onclick = () => { c.setMute(!P.mute); c.route(); };
  $('pbak').onclick = async () => { const t = c.backup(); try { await navigator.clipboard.writeText(t); c.toast('Código copiado. Guárdalo en un mensaje o una nota.'); } catch (e) { c.modal('Tu código', `<p>Cópialo completo.</p><textarea readonly rows="6">${t}</textarea>`); } };
  $('pres').onclick = () => c.modal('Recuperar avance', '<p>Pega el código que copiaste. Reemplaza el avance de este equipo.</p><textarea id="code" rows="5" aria-label="Código"></textarea><button class="go" id="okc">Recuperar</button><p class="note bad" id="cerr" aria-live="polite"></p>', (m, close) => { m.querySelector('#okc').onclick = () => { if (c.restore(m.querySelector('#code').value)) { close(); c.route(); c.toast('Avance recuperado'); } else m.querySelector('#cerr').textContent = 'Ese código no es válido. Cópialo completo otra vez.'; }; });
  $('pdel').onclick = () => c.modal('¿Borrar todo?', '<p>Se borran tus paradas, insignias y circuitos guardados en este navegador. No se puede deshacer.</p><button class="go" id="okd">Borrar todo</button>', (m, close) => { m.querySelector('#okd').onclick = () => { c.reset(); close(); c.route(); }; });
}
export const PAGES = { practica, biblioteca, perfil };
