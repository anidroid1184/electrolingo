// Dibujos en SVG para los pasos interactivos. Cada función devuelve texto; nada toca la página.
const INK = '#10272e', TEAL = '#0e8290', RED = '#d81f27', YEL = '#ffc928', GREY = '#9db2b7';
const svg = (w, h, x, c = 'fig') => `<svg class="${c}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${x}</svg>`;
const tx = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" font-weight="800" fill="${o.c || INK}" text-anchor="${o.a || 'middle'}">${t}</text>`;
const ln = (d, c = INK, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Curvas contra el tiempo. series: [{ f: u => valor (u de 0 a 1), c: color, n: nombre }]
export function plot(series, { lo = -10, hi = 10, unit = 'V', marks = [] } = {}) {
  const X = u => 40 + u * 310, Y = v => 130 - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * 118;
  return svg(360, 140 + (series.length > 1 ? 24 : 0), marks.map(v => ln(`M40 ${Y(v)}H350`, '#d5e0e2', 1.5) + tx(34, Y(v) + 5, `${v} ${unit}`, { a: 'end', s: 12, c: '#4b636b' })).join('') + series.map(s => ln(Array.from({ length: 181 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 180).toFixed(1)} ${Y(s.f(i / 180)).toFixed(1)}`).join(''), s.c || TEAL, s.w || 3.5)).join('') + (series.length > 1 ? series.map((s, i) => `<circle cx="${60 + i * 150}" cy="152" r="6" fill="${s.c || TEAL}"/>` + tx(72 + i * 150, 157, s.n, { a: 'start', s: 14 })).join('') : ''));
}
export const wire = ln, text = tx, draw = svg, K = { INK, TEAL, RED, YEL, GREY };
export const big = (t, s = '') => `<p class="form">${t}</p>${s ? `<p class="note">${s}</p>` : ''}`;
export const bar = (k, l, hot) => `<div class="meter"><span>${l}</span><div class="bar"><i class="${hot ? 'low' : ''}" style="width:${Math.max(0, Math.min(1, k)) * 100}%"></i></div></div>`;
export const lamp = (on, c = '#ff3b3f', s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="${on ? c : '#dbe6e8'}" stroke="${INK}" stroke-width="2.500"/></svg>`;
export const bits = (n, k = 4) => `<div class="bits">${Array.from({ length: k }, (_, i) => { const b = k - 1 - i, on = n >> b & 1; return `<span class="${on ? 'on' : ''}"><b>${on}</b><small>${2 ** b}</small></span>`; }).join('')}</div>`;
export const truth = (rows, head, now) => `<table class="truth"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr class="${i === now ? 'on' : ''}">${r.map(x => `<td>${+x}</td>`).join('')}</tr>`).join('')}</table>`;
// Resistencia que se pone roja con el calor
export const hot = k => svg(300, 70, ln('M10 35H290', '#8a9599', 7) + `<rect x="70" y="12" width="160" height="46" rx="20" fill="rgb(${Math.round(227 + 28 * k)},${Math.round(191 - 150 * k)},${Math.round(138 - 118 * k)})"/>` + (k > .6 ? [105, 150, 195].map(x => ln(`M${x} 6q-6-4 0-8`, RED, 3)).join('') : ''));
// Símbolos de los planos, todos de 92 x 44
export const SYMBOLS = {
  'batería': '<path d="M2 22H38M54 22H90M38 6V38" stroke-width="4"/><path d="M52 13V31" stroke-width="8"/>', resistencia: '<path d="M2 22H20l5-13 9 26 9-26 9 26 9-26 5 13H90" stroke-width="4"/>', LED: '<path d="M2 26H30M58 26H90M58 12V40" stroke-width="4"/><path d="M31 12V40L57 26z" fill="#10272e" stroke-width="3"/><path d="M48 9l8-7M58 12l8-7" stroke-width="3"/>', interruptor: '<path d="M2 30H28M62 30H90M30 28L60 10" stroke-width="4"/><circle cx="30" cy="30" r="3"/><circle cx="62" cy="30" r="3"/>',
  condensador: '<path d="M2 22H40M52 22H90M40 6V38M52 6V38" stroke-width="4"/>', diodo: '<path d="M2 22H30M58 22H90M58 8V36" stroke-width="4"/><path d="M31 8V36L57 22z" fill="#10272e" stroke-width="3"/>', tierra: '<path d="M46 2V20M26 20H66M33 29H59M40 38H52" stroke-width="4"/>', transistor: '<path d="M10 22H38M38 8V36M38 16L62 4V1M38 28L62 40V43" stroke-width="4"/><path d="M52 41l11 0-5-9z" fill="#10272e" stroke-width="2"/>', motor: '<path d="M2 22H28M64 22H90" stroke-width="4"/><circle cx="46" cy="22" r="18" stroke-width="4"/><path d="M38 30V15l8 9 8-9V30" stroke-width="4"/>', bobina: '<path d="M2 26H16a8 9 0 0 1 15 0a8 9 0 0 1 15 0a8 9 0 0 1 15 0a8 9 0 0 1 15 0H90" stroke-width="4"/>'
};
// Planos pequeños para leer. Piezas en fila sobre un lazo que sale del + y vuelve al −
export function plan(items, vals = {}) {
  const n = items.length, w = 100 * n + 90, one = (k, x) => `<g transform="translate(${x} 8)">${SYMBOLS[k]}</g>` + tx(x + 46, 72, vals[k] || '', { s: 14 });
  return svg(w, 150, `<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">${items.map((k, i) => one(k, 45 + i * 100)).join('')}<path d="M${45 + 100 * n - 8} 30H${w - 20}V130H20V98M20 78V30H47" stroke-width="4"/>${items.slice(1).map((_, i) => `<path d="M${135 + i * 100} 30h12" stroke-width="4"/>`).join('')}<path d="M4 78H36M12 98H28" stroke-width="5"/></g>` + tx(48, 84, '+', { s: 20 }) + tx(48, 106, '9 V', { s: 14, a: 'start' }), 'fig plan');
}
// Puente H: cuatro llaves y un motor en el medio
export function hbridge({ a, b, c, d }, t = 0) {
  const sw = (x, y, on, n) => ln(`M${x} ${y}V${y + 10}M${x} ${y + 40}V${y + 50}`) + ln(on ? `M${x} ${y + 10}V${y + 40}` : `M${x} ${y + 40}L${x - 16} ${y + 14}`, on ? RED : GREY, 5) + tx(x + (x > 180 ? 20 : -26), y + 30, n, { s: 18 }), dir = a && d && !b && !c ? 1 : b && c && !a && !d ? -1 : 0, short = (a && c) || (b && d), ang = dir * t * 200;
  return svg(360, 210, ln('M60 14H300M60 196H300', RED, 4) + sw(100, 20, a, 'A') + sw(260, 20, b, 'B') + sw(100, 132, c, 'C') + sw(260, 132, d, 'D') + ln('M100 14V20M260 14V20M100 70V132M260 70V132M100 182V196M260 182V196M100 101H148M212 101H260') + `<circle cx="180" cy="101" r="32" fill="${short ? '#ffe2df' : dir ? YEL : '#eef5f6'}" stroke="${INK}" stroke-width="4"/><g transform="rotate(${ang} 180 101)">${ln('M180 79V123M161 90L199 112M161 112L199 90', INK, 5)}</g>` + tx(330, 20, '+') + tx(330, 202, '−'));
}
