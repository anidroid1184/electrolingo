// Piezas en 3D. Una unidad = la separación entre dos agujeros de la protoboard (2,54 mm).
import * as T from './lib/three.module.min.js';
import { HOLES, PINS, COLS, ROWS, hole, netHoles, net, pinsOf, bandsOf, GATES, SOLID } from './circuit.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .45, metalness: 0, ...o });
export const M = {
  metal: mat(0xd6dade, { metalness: .95, roughness: .28 }), brass: mat(0xf0b13a, { metalness: .9, roughness: .3 }),
  black: mat(0x1b2226, { roughness: .5 }), red: mat(0xe8262d), blue: mat(0x1c5fd6), white: mat(0xffffff, { roughness: .55 }),
  yellow: mat(0xffc71f), body: mat(0xe3bf8a, { roughness: .6 }), ink: mat(0x10272e, { roughness: .4 }), grey: mat(0xc3b283)
};
const mesh = (g, m, shadow = true) => { const o = new T.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = shadow; return o; };
const at = (o, x, y, z) => (o.position.set(x, y, z), o);
export const tube = (pts, r, m, seg = 24) => mesh(new T.TubeGeometry(pts instanceof T.Curve ? pts : new T.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, 10), m);
export function rbox(w, h, d, r, m) { // caja con esquinas redondeadas vistas desde arriba
  const s = new T.Shape(), x = w / 2 - r, y = d / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI);
  const b = Math.min(.18, h / 4), g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return mesh(g, m);
}

// ---------- resistencia ----------
const BAND = [0x15110f, 0x6b3a1e, 0xd42a22, 0xf07a1a, 0xf7d21e, 0x2f9e4a, 0x2458c5, 0x7d3fa8, 0x8b8b8b, 0xffffff];
export { bandsOf };
export const hex = i => '#' + BAND[i].toString(16).padStart(6, '0');
function resistorBody(ohm) { // eje X, centrado
  const g = new T.Group(), pr = [[0, -1.35], [.3, -1.35], [.46, -1.22], [.5, -1], [.46, -.72], [.38, -.6], [.38, .6], [.46, .72], [.5, 1], [.46, 1.22], [.3, 1.35], [0, 1.35]].map(p => new T.Vector2(...p));
  const b = mesh(new T.LatheGeometry(pr, 28), M.body); b.rotation.z = -Math.PI / 2; g.add(b);
  const [a, c, e] = bandsOf(ohm);
  [[a, -.96, .515], [c, -.4, .4], [e, 0, .4]].forEach(([k, x, r]) => { const o = mesh(new T.CylinderGeometry(r, r, .2, 28), mat(BAND[k])); o.rotation.z = Math.PI / 2; g.add(at(o, x, 0, 0)); });
  const o = mesh(new T.CylinderGeometry(.515, .515, .18, 28), M.brass); o.rotation.z = Math.PI / 2; g.add(at(o, .96, 0, 0)); return g;
}
// ---------- LED ----------
const COLOR = { rojo: 0xff2a2a, verde: 0x25d366, amarillo: 0xffb800, azul: 0x2f7bff, blanco: 0xf4f7ff };
let haloTex;
const halo = c => {
  if (!haloTex) { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); haloTex = new T.CanvasTexture(k); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false })); s.scale.setScalar(11); return s;
};
export function ledBody(color = 'rojo') { // base en y=0, ánodo hacia -X
  const g = new T.Group(), c = COLOR[color];
  const m = new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .82, roughness: .12, clearcoat: 1, emissive: c, emissiveIntensity: .12, depthWrite: true, toneMapped: false });
  const pr = [[0, 0], [1.16, 0], [1.2, .05], [1.2, .36], [1.14, .42], [1, .42], [1, 2.2]]; for (let i = 1; i <= 12; i++) { const t = i / 12 * Math.PI / 2; pr.push([Math.cos(t), 2.2 + Math.sin(t)]); }
  const dome = mesh(new T.LatheGeometry(pr.map(p => new T.Vector2(Math.max(p[0], 0), p[1])), 40), m); dome.receiveShadow = false;
  const post = at(mesh(new T.BoxGeometry(.16, 1.5, .3), M.metal, false), -.42, .95, 0), anvil = at(mesh(new T.CylinderGeometry(.52, .2, .8, 16), M.metal, false), .22, 1.3, 0), stem = at(mesh(new T.BoxGeometry(.2, 1, .3), M.metal, false), .42, .5, 0);
  const h = at(halo(c), 0, 2, 0), u = g.userData;
  const core = at(mesh(new T.SphereGeometry(.42, 16, 12), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), false), 0, 1.9, 0);
  g.add(post, anvil, stem, core, dome, h); u.color = c;
  const off = new T.Color(c).multiplyScalar(.42), full = new T.Color(c); m.color.copy(off); m.emissiveIntensity = .05;
  g.userData.glow = b => { m.color.copy(off).lerp(full, Math.min(1, b * 1.5)); m.emissiveIntensity = .05 + b * 1.5; m.opacity = .82 + Math.min(1, b) * .13; h.material.opacity = Math.min(.8, b * .62); if (u.light) u.light.intensity = b * 48; core.material.opacity = Math.min(1, b * 1.2); };
  g.userData.burn = () => { m.color.set(0x2a2320); m.emissive.set(0); m.opacity = .93; }; return g;
}
export function ledLoose(color) { // con las dos patas rectas, para verlo de cerca
  const g = new T.Group(), b = ledBody(color); b.position.y = 5.2; g.add(b);
  g.add(tube([V(-.42, 5.4, 0), V(-.42, 4.7, 0), V(-.62, 4.3, 0), V(-.62, 0, 0)], .12, M.metal), tube([V(.42, 5.4, 0), V(.42, 1.5, 0)], .12, M.metal)); g.userData = b.userData; return g;
}
// ---------- batería de 9 V ----------
export function battery() { // acostada, terminales hacia -X
  const g = new T.Group(), w = 9.6, h = 3.4, d = 5.6;
  const b = rbox(w * .74, h, d, .5, M.ink), t = rbox(w * .27, h + .02, d + .02, .5, M.yellow);
  g.add(at(b, w * .13, 0, 0), at(t, -w * .36, 0, 0));
  const face = at(mesh(new T.BoxGeometry(.18, h * .86, d * .88), M.black), -w / 2 - .02, h / 2, 0); g.add(face);
  const pos = mesh(new T.CylinderGeometry(.62, .62, .6, 24), M.metal), neg = mesh(new T.CylinderGeometry(.95, .8, .6, 6), M.metal);
  pos.rotation.z = neg.rotation.z = Math.PI / 2; g.add(at(pos, -w / 2 - .35, h / 2, 1.35), at(neg, -w / 2 - .35, h / 2, -1.35));
  const k = document.createElement('canvas'); k.width = 512; k.height = 400; const x = k.getContext('2d');
  x.fillStyle = '#fff'; x.font = '700 210px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('9 V', 256, 215);
  const tx = new T.CanvasTexture(k); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const l = mesh(new T.PlaneGeometry(5.4, 4.2), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .5 }), false); l.rotation.x = -Math.PI / 2; g.add(at(l, w * .13, h + .02, 0));
  return g;
}
// ---------- protoboard ----------
export const TOP = 2.4;
function boardTexture() {
  const P = 110, W = 16 * P, k = document.createElement('canvas'); k.width = k.height = W; const x = k.getContext('2d');
  const X = u => (u + 8) * P, Z = u => (u + 8) * P;
  x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, W);
  x.fillStyle = '#dedbd1'; x.fillRect(0, Z(1.5) - .5 * P, W, P); x.fillStyle = '#cbc7bb'; x.fillRect(0, Z(1.5) - .5 * P, W, .13 * P);
  x.fillStyle = '#d8d4c8'; x.fillRect(0, Z(-4.92), W, .07 * P);
  x.fillStyle = '#e8262d'; x.fillRect(X(-7), Z(-7.68), 14 * P, .13 * P); x.fillStyle = '#1c5fd6'; x.fillRect(X(-7), Z(-5.42), 14 * P, .13 * P);
  for (const h of HOLES) { const a = X(h.x), b = Z(h.z), s = .23 * P; x.fillStyle = '#d3cfc3'; x.fillRect(a - s * 1.35, b - s * 1.35, s * 2.7, s * 2.7); x.fillStyle = '#22292b'; x.fillRect(a - s, b - s, s * 2, s * 2); x.fillStyle = '#5b5a50'; x.fillRect(a - s, b + s * .55, s * 2, s * .45); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#54605f'; x.font = `700 ${.52 * P}px "Baloo 2",sans-serif`;
  for (let c = 1; c <= COLS; c++) { x.fillText(c, X(c - 7.5), Z(-4.56)); x.fillText(c, X(c - 7.5), Z(7.62)); }
  for (const r of ROWS) for (const s of [-7.45, 7.45]) x.fillText(r, X(s), Z(hole(r + 1).z));
  x.font = `800 ${.95 * P}px "Baloo 2",sans-serif`; for (const s of [-7.45, 7.45]) { x.fillStyle = '#e8262d'; x.fillText('+', X(s), Z(-7)); x.fillStyle = '#1c5fd6'; x.fillText('−', X(s), Z(-6)); }
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
let btex;
export function breadboard() {
  const g = new T.Group(), side = mat(0xf3f1ea), top = new T.MeshStandardMaterial({ map: btex ||= boardTexture(), roughness: .6 });
  const b = rbox(16, TOP, 16, .5, side), p = mesh(new T.PlaneGeometry(15.6, 15.6), top); p.castShadow = false;
  // el borde de la textura se recorta 0,2 por lado para respetar las esquinas
  const uv = p.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .0125 + uv.getX(i) * .975, .0125 + uv.getY(i) * .975);
  p.rotation.x = -Math.PI / 2; g.add(b, at(p, 0, TOP + .012, 0));
  const clips = new Map(), cg = new T.Group(); g.add(cg);
  for (const n of new Set(HOLES.map(h => net(h.id)))) { const hs = netHoles(n), a = hs[0], z = hs.at(-1), m = M.brass.clone(), c = mesh(new T.BoxGeometry(z.x - a.x + .55, .9, z.z - a.z + .55), m, false); cg.add(at(c, (a.x + z.x) / 2, 1.3, (a.z + z.z) / 2)); clips.set(n, c); }
  cg.visible = false;
  g.userData = { clips, xray(on) { cg.visible = on; for (const m of [side, top]) { m.transparent = on; m.opacity = on ? .42 : 1; m.depthWrite = !on; m.needsUpdate = true; } b.castShadow = !on; } }; return g;
}
// ---------- pulsador, potenciómetro, condensador y 555 ----------
const label = (w, h, draw) => { const k = document.createElement('canvas'); k.width = w * 100; k.height = h * 100; draw(k.getContext('2d'), k.width, k.height); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5 }), false); m.rotation.x = -Math.PI / 2; return m; };
const leg = (x, z, y, dz) => tube([V(x, y, z - dz), V(x, y, z - dz * .3), V(x, y - .25, z), V(x, -.5, z)], .11, M.metal, 12);
export function buttonBody() { // origen: centro entre las cuatro patas (2 x 3), y = 0 sobre la protoboard
  const g = new T.Group(); g.add(at(rbox(2.5, 1.2, 2.5, .2, M.black), 0, .25, 0), at(rbox(2.5, .16, 2.5, .2, M.metal), 0, 1.42, 0)); for (const x of [-1, 1]) for (const s of [-1, 1]) g.add(leg(x, 1.5 * s, .8, .4 * s), at(mesh(new T.SphereGeometry(.14, 12, 8), M.black), x * .95, 1.56, s * .95));
  const cap = at(mesh(new T.CylinderGeometry(.78, .82, .7, 32), M.red), 0, 1.95, 0); g.add(cap); g.userData.press = on => { cap.position.y = on ? 1.68 : 1.95; }; return g;
}
export function potBody() { // tres patas en línea sobre X, separadas 1
  const g = new T.Group(); g.add(at(rbox(2.9, 1.5, 2.5, .18, M.blue), 0, .3, -.1)); for (const x of [-1, 0, 1]) g.add(tube([V(x, .5, 0), V(x, -.5, 0)], .11, M.metal, 2));
  const k = new T.Group(); k.add(at(mesh(new T.CylinderGeometry(1, 1.05, .6, 36), M.white), 0, .3, 0), at(mesh(new T.BoxGeometry(.26, .14, 1), M.red), 0, .64, -.45)); g.add(at(k, 0, 1.8, -.1)); g.userData.turn = v => { k.rotation.y = 2.3 - v * 4.6; }; g.userData.turn(.5); return g;
}
const capSize = f => { const u = f * 1e6; return u >= 1000 ? [1.25, 4] : u >= 100 ? [1, 3] : [.85, 2.4]; };
export function capBody(farad) { // pata + hacia -X, franja hacia +X
  const [r, h] = capSize(farad), g = new T.Group(), skin = mat(0x1a3f8f, { roughness: .35 });
  g.add(at(mesh(new T.CylinderGeometry(r, r, h, 40), skin), 0, h / 2, 0), at(mesh(new T.CylinderGeometry(r * .86, r * .86, .05, 40), M.metal), 0, h + .01, 0));
  const st = mesh(new T.CylinderGeometry(r + .015, r + .015, h * .98, 16, 1, true, Math.PI / 2 - .5, 1), mat(0xe9eef0, { side: T.DoubleSide }), false); g.add(at(st, 0, h / 2, 0));
  for (const y of [.25, .5, .75]) { const d = mesh(new T.BoxGeometry(.04, .13, .34), M.ink, false); g.add(at(d, r + .02, h * y, 0)); }
  for (const s of [-1, 1]) { const d = mesh(new T.BoxGeometry(s < 0 ? .5 : .5, .03, .1), M.ink, false); g.add(at(d, s * r * .5, h + .05, 0)); if (s < 0) g.add(at(mesh(new T.BoxGeometry(.1, .03, .5), M.ink, false), s * r * .5, h + .05, 0)); } g.userData.h = h; return g;
}
export function chipBody(pins = true) { // 8 patas; la 1 abajo a la izquierda; origen en el centro
  const g = new T.Group(); g.add(at(rbox(3.9, 1.25, 2.45, .12, M.black), 0, .3, 0));
  const notch = mesh(new T.CylinderGeometry(.34, .34, .06, 24, 1, false, 0, Math.PI), mat(0x4a565b), false); g.add(at(notch, -1.94, 1.54, 0), at(mesh(new T.CylinderGeometry(.16, .16, .04, 20), M.white, false), -1.5, 1.565, .82));
  g.add(at(label(2.4, 1.1, (x, w, h) => { x.fillStyle = '#fff'; x.font = '800 96px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('555', w / 2, h / 2 + 8); }), .2, 1.57, 0));
  if (pins) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(leg(i - 1.5, 1.5 * s, .85, .35 * s)); return g;
}
export function npnBody(name = ['2N', '3904']) { // emisor, base y colector sobre X; la cara plana mira a +Z
  const g = new T.Group(), s = new T.Shape(); s.absarc(0, 0, 1.15, Math.PI * .18, Math.PI * .82, true); s.closePath(); // arco largo por detrás y corte recto adelante
  const b = mesh(new T.ExtrudeGeometry(s, { depth: 2.3, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 28 }), M.black); b.rotation.x = -Math.PI / 2; b.rotation.z = Math.PI; b.position.y = 1.2; g.add(b);
  const l = label(1.6, 1, (x, w, h) => { x.fillStyle = '#fff'; x.font = '700 52px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name[0], w / 2, h * .3); x.fillText(name[1], w / 2, h * .74); }); l.rotation.x = 0; g.add(at(l, 0, 2.5, .74));
  for (const x of [-1, 0, 1]) g.add(tube([V(x * .5, 1.3, 0), V(x * .5, 1, 0), V(x, .5, 0), V(x, -.5, 0)], .1, M.metal, 14)); return g;
}
export function ldrBody() { // disco con zigzag; patas a ±0,5 sobre X
  const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(1, 1, .5, 40), mat(0xe9d9b0)), at(mesh(new T.CylinderGeometry(.9, .9, .03, 40), mat(0xd9542b, { roughness: .35 }), false), 0, .26, 0));
  const z = []; for (let i = 0; i < 6; i++) { const y = -.62 + i * .25, w = Math.sqrt(Math.max(.1, .6 - y * y)); z.push(V(i % 2 ? w : -w, .3, y), V(i % 2 ? -w : w, .3, y)); } g.add(tube(new T.CatmullRomCurve3(z, false, 'catmullrom', .1), .06, mat(0xf6e3b4), 120));
  for (const x of [-.72, .72]) g.add(at(mesh(new T.SphereGeometry(.1, 10, 8), M.metal, false), x, .28, 0)); return g;
}
export function spkBody() { // parlante redondo visto desde arriba
  const g = new T.Group(); g.add(at(mesh(new T.CylinderGeometry(1.9, 1.7, .9, 48, 1, true), mat(0x1b2226, { side: T.DoubleSide })), 0, .45, 0), at(mesh(new T.CylinderGeometry(1.7, 1.7, .06, 48), M.black), 0, .03, 0), at(mesh(new T.CylinderGeometry(.95, .95, .7, 32), M.metal), 0, -.2, 0)); const ring = mesh(new T.TorusGeometry(1.72, .14, 12, 48), M.metal); ring.rotation.x = Math.PI / 2; g.add(at(ring, 0, .92, 0));
  const cone = new T.Group(); const c = mesh(new T.CylinderGeometry(1.6, .55, .5, 48, 1, true), mat(0x4b5a60, { side: T.DoubleSide, roughness: .8 })), d = mesh(new T.SphereGeometry(.58, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x8a9aa0, { roughness: .5 })); d.scale.y = .5; cone.add(at(c, 0, .68, 0), at(d, 0, .44, 0)); g.add(cone);
  g.userData.shake = a => { cone.position.y = a; }; return g;
}
export function ceramicBody() { const g = new T.Group(), d = mesh(new T.SphereGeometry(.85, 32, 20), mat(0xe58a2a, { roughness: .4 })); d.scale.z = .38; g.add(d); const l = label(1.1, .6, (x, w, h) => { x.fillStyle = '#3a1d05'; x.font = '800 50px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('104', w / 2, h / 2 + 4); }); l.rotation.x = 0; g.add(at(l, 0, 0, .335)); return g; }
export function meterBody() { // multímetro con pantalla y dos puntas
  const g = new T.Group(); g.add(at(rbox(4.4, 1, 6.6, .6, M.yellow), 0, 0, 0), at(rbox(3.9, .3, 6.1, .45, M.ink), 0, .85, 0)); const scr = label(3.1, 1.5, (x, w, h) => { x.fillStyle = '#c9e6c3'; x.fillRect(0, 0, w, h); x.fillStyle = '#10272e'; x.font = '800 118px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('9,0 V', w / 2, h / 2 + 10); }); g.add(at(scr, 0, 1.18, -1.9));
  const k = mesh(new T.CylinderGeometry(1.05, 1.15, .45, 40), M.black); g.add(at(k, 0, 1.35, .6), at(mesh(new T.BoxGeometry(.22, .1, .9), M.white, false), 0, 1.61, .2));
  for (const [s, m] of [[-1, M.black], [1, M.red]]) { g.add(at(mesh(new T.CylinderGeometry(.34, .34, .3, 20), m), s * .9, 1.25, 2.45), tube([V(s * .9, 1.4, 2.45), V(s * 1.2, 2.3, 3.2), V(s * 2.6, 1.2, 4.1), V(s * 3.6, .5, 2.4), V(s * 3.7, .45, 1)], .15, m, 40)); const p = mesh(new T.CylinderGeometry(.27, .2, 2.6, 18), m), t = mesh(new T.CylinderGeometry(.07, .03, .9, 10), M.metal); p.rotation.x = t.rotation.x = -Math.PI / 2; g.add(at(p, s * 3.7, .45, -.2), at(t, s * 3.7, .45, -1.9)); } return g;
}
const txt = (w, h, t, size, color = '#fff') => label(w, h, (x, W, H) => { x.fillStyle = color; x.font = `800 ${size}px "Baloo 2",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, W / 2, H / 2 + size * .08); });
export function dipBody(n, name) { // chip de n patas por lado, con su nombre
  const g = new T.Group(), w = n - .1; g.add(at(rbox(w, 1.25, 2.45, .12, M.black), 0, .3, 0), at(mesh(new T.CylinderGeometry(.34, .34, .06, 24, 1, false, 0, Math.PI), mat(0x4a565b), false), -w / 2, 1.54, 0), at(mesh(new T.CylinderGeometry(.16, .16, .04, 20), M.white, false), -w / 2 + .45, 1.565, .82), at(txt(Math.min(3.4, n - 1), 1, name, 74), .2, 1.57, 0));
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) g.add(leg(i - (n - 1) / 2, 1.5 * s, .85, .35 * s)); return g;
}
export function diodeBody(zener) { // eje X; la franja queda del lado del cátodo (+X)
  const g = new T.Group(), b = mesh(new T.CylinderGeometry(.46, .46, 1.7, 28), zener ? mat(0xd9622b, { roughness: .2, transparent: true, opacity: .92 }) : M.black), f = mesh(new T.CylinderGeometry(.475, .475, .28, 28), zener ? M.black : mat(0xdfe5e7)); b.rotation.z = f.rotation.z = Math.PI / 2; g.add(b, at(f, .5, 0, 0)); return g;
}
export function ntcBody() { const g = new T.Group(), b = mesh(new T.SphereGeometry(.62, 28, 18), mat(0x2f6b3f, { roughness: .35 })); b.scale.set(1, 1.15, .8); g.add(b); return g; }
export function motorBody() { // motor pequeño de pie, con hélice
  const g = new T.Group(); g.add(at(mesh(new T.CylinderGeometry(1.25, 1.25, 2.3, 40), M.metal), 0, 1.15, 0), at(mesh(new T.CylinderGeometry(1.27, 1.27, .5, 40), M.ink), 0, .25, 0), at(mesh(new T.CylinderGeometry(.42, .42, .25, 24), M.brass), 0, 2.4, 0));
  const r = new T.Group(); r.add(at(mesh(new T.CylinderGeometry(.1, .1, .9, 12), M.metal), 0, 0, 0)); for (let k = 0; k < 3; k++) { const h = new T.Group(), b = mesh(new T.BoxGeometry(1.5, .08, .55), k ? M.yellow : M.red); b.rotation.x = .35; h.add(at(b, .9, .3, 0)); h.rotation.y = k * Math.PI * 2 / 3; r.add(h); } g.add(at(r, 0, 2.8, 0)); g.userData.spin = a => { r.rotation.y += a; }; return g;
}
export function relayBody() { // caja transparente: adentro se ven la bobina y la lengüeta
  const g = new T.Group(), c = mesh(new T.CylinderGeometry(.52, .52, 1.3, 28), mat(0xb5642a, { metalness: .5, roughness: .4 })), arm = new T.Group(); c.rotation.z = Math.PI / 2;
  g.add(at(rbox(3.9, .4, 2.5, .15, M.blue), 0, .25, 0), at(c, -.55, 1.15, .45), at(mesh(new T.BoxGeometry(.2, 1, .5), M.metal), .35, 1.1, .45)); arm.add(at(mesh(new T.BoxGeometry(2, .1, .35), M.brass), 1, 0, 0)); g.add(at(arm, -.95, 1.55, -.55));
  const box = mesh(new T.BoxGeometry(3.8, 1.9, 2.4), new T.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: .25, roughness: .1, depthWrite: false })); box.castShadow = false; g.add(at(box, 0, 1.55, 0)); for (const [x, z] of [[-1.5, 1.5], [1.5, 1.5], [-1.5, -1.5], [.5, -1.5], [1.5, -1.5]]) g.add(leg(x, z, .6, .3 * Math.sign(z)));
  g.userData.pull = on => { arm.rotation.z = on ? -.2 : .1; }; g.userData.pull(false); return g;
}
export function regBody() { // 7805: lengüeta de metal atrás, letras adelante
  const g = new T.Group(); g.add(at(mesh(new T.BoxGeometry(2.9, 2.4, .9), M.black), 0, 2.2, 0), at(mesh(new T.BoxGeometry(2.9, 3.9, .22), M.metal), 0, 2.95, -.5), at(mesh(new T.TorusGeometry(.42, .1, 10, 28), M.ink), 0, 4.2, -.38)); const l = txt(2, .9, '7805', 72); l.rotation.x = 0; g.add(at(l, 0, 2.3, .47)); for (const x of [-1, 0, 1]) g.add(tube([V(x, 1.1, 0), V(x, -.5, 0)], .12, M.metal, 2)); return g;
}
export function coilBody(turns = 9) { // electroimán: cobre sobre un núcleo de hierro
  const g = new T.Group(), core = mesh(new T.CylinderGeometry(.55, .55, 6, 28), M.metal), pts = []; core.rotation.z = Math.PI / 2; for (let i = 0; i <= turns * 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(V(-2.1 + i / (turns * 16) * 4.2, Math.cos(a) * .85, Math.sin(a) * .85)); }
  g.add(core, tube([V(-3, -2.2, 0), V(-2.5, -1, .3), ...pts, V(2.5, -1, .3), V(3, -2.2, 0)], .15, mat(0xc8702f, { metalness: .7, roughness: .3 }), turns * 26)); return g;
}
export function acBody() { // generador lento de corriente alterna, en lugar de la batería
  const g = new T.Group(); g.add(at(rbox(9.6, 3.4, 5.6, .6, mat(0x0e8290)), 0, 0, 0), at(mesh(new T.CylinderGeometry(.5, .5, .5, 24), M.red), -4.9, 1.7, 1.35), at(mesh(new T.CylinderGeometry(.5, .5, .5, 24), M.black), -4.9, 1.7, -1.35)); g.children[1].rotation.z = g.children[2].rotation.z = Math.PI / 2;
  const l = label(6, 3.4, (x, w, h) => { x.fillStyle = '#10272e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc928'; x.lineWidth = 18; x.beginPath(); for (let i = 0; i <= 100; i++) { const X = 40 + i / 100 * (w - 80), Y = h / 2 - Math.sin(i / 100 * Math.PI * 4) * h * .32; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }); g.add(at(l, .8, 3.43, 0)); return g;
}
export function unoBody() { // placa tipo Arduino UNO, recortada. Los pines digitales miran a la protoboard
  const g = new T.Group(), top = TOP - .9; g.add(at(rbox(16, .5, 10.6, .5, mat(0x0c7f8c, { roughness: .5 })), 0, top - .5, -13.5));
  const silk = label(16, 10.6, (x, w, h) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 62px "Baloo 2",sans-serif'; for (let i = 0; i < 14; i++) x.fillText(i, (i - 6.5 + 8) * 100, h - 228); for (let i = 0; i < 6; i++) x.fillText('A' + i, (i - 6.5 + 8) * 100, 245); x.font = '800 110px "Baloo 2",sans-serif'; x.fillText('UNO', w * .24, h * .5); }); g.add(at(silk, 0, top + .01, -13.5));
  const head = (n, x, z) => { g.add(at(mesh(new T.BoxGeometry(n + .1, .9, 1), M.black), x, top + .45, z)); for (let i = 0; i < n; i++) g.add(at(mesh(new T.BoxGeometry(.46, .02, .46), mat(0x000000), false), x - (n - 1) / 2 + i, TOP + .005, z)); }; head(14, 0, -9.6); head(6, -4, -17.4);
  g.add(at(rbox(6.6, .7, 2, .1, M.black), 1.4, top, -13.9), at(rbox(2.6, 2, 3.2, .1, M.metal), 7.2, top, -13.2), at(mesh(new T.BoxGeometry(1.3, .5, 1.3), M.metal), 5, top + .25, -16.6)); const led = at(mesh(new T.BoxGeometry(.5, .3, .3), new T.MeshStandardMaterial({ color: 0x7a5a10, emissive: 0xffa800, emissiveIntensity: 0 })), 5.6, top + .15, -11); g.add(led); g.add(at(txt(.9, .6, 'L', 52), 6.4, top + .02, -11));
  g.userData.led = on => { led.material.emissiveIntensity = on * 3; }; return g;
}
// las mismas piezas con patas largas, para verlas de cerca
export const rodLoose = b => { const g = new T.Group(); b.scale.setScalar(1.8); g.add(at(b, 0, 1, 0), tube([V(-1.4, 1, 0), V(-4, 1, 0)], .1, M.metal, 2), tube([V(1.4, 1, 0), V(4, 1, 0)], .1, M.metal, 2)); return g; };
const legs = (g, x, y) => { for (const s of [-1, 1]) g.add(tube([V(s * x, y, 0), V(s * x, 0, 0)], .09, M.metal, 2)); return g; };
export const ldrLoose = () => { const g = new T.Group(), b = ldrBody(); b.rotation.x = Math.PI / 2; b.scale.setScalar(1.7); g.add(at(b, 0, 4.6, .1)); return legs(g, .7, 3.2); };
export const ntcLoose = () => { const g = new T.Group(), b = ntcBody(); b.scale.setScalar(2); g.add(at(b, 0, 4.2, 0)); return legs(g, .5, 3.1); };
export const ceramicLoose = () => { const g = new T.Group(), b = ceramicBody(); b.scale.setScalar(1.8); g.add(at(b, 0, 4.2, 0)); return legs(g, .7, 3.1); };
export const capLoose = f => { const g = new T.Group(), b = capBody(f); g.add(at(b, 0, 3.2, 0), tube([V(-.45, 3.3, 0), V(-.45, 0, 0)], .1, M.metal, 2), tube([V(.45, 3.3, 0), V(.45, 1.1, 0)], .1, M.metal, 2)); return g; };
// ---------- piezas puestas en la protoboard ----------
const WIRE = [0xffc71f, 0x1c5fd6, 0x2f9e4a, 0xf07a1a]; let wireN = 0;
export function placed(p) {
  const g = new T.Group();
  if (SOLID[p.type]) { // cuerpo fijo
    const MK = { BTN: buttonBody, POT: potBody, NPN: () => npnBody(), PNP: () => npnBody(['2N', '3906']), MOS: () => npnBody(['2N', '7000']), REG: regBody, RLY: relayBody, OP: () => dipBody(4, 'LM358'), G4: () => dipBody(7, p.g + ' ' + GATES[p.g].n), CNT: () => dipBody(8, 'CD4017'), IC: () => chipBody() };
    const hs = pinsOf(p).map(hole), xs = hs.map(h => h.x), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = hs.reduce((s, h) => s + h.z, 0) / hs.length, zc = (Math.min(...hs.map(h => h.z)) + Math.max(...hs.map(h => h.z))) / 2, b = MK[p.type]();
    g.add(at(b, x, TOP, zc)); Object.assign(g.userData, b.userData, { mid: V(x, TOP + 1.7, zc), path: null }); b.userData.turn?.(p.k ?? .5); if (p.type === 'REG') g.userData.mid.y = TOP + 2.4;
    if (['NPN', 'PNP', 'MOS'].includes(p.type)) { g.userData.mid.y = TOP + 2.4; if (p.burnt) b.traverse(o => { if (o.material === M.black) o.material = mat(0x4a2f22, { roughness: .9 }); }); const [e, , c] = hs, y = TOP + .35; g.userData.path = new T.CatmullRomCurve3([V(c.x, y, c.z + .15), V(c.x - .4, TOP + 1.6, c.z + 1), V(e.x + .4, TOP + 1.6, e.z + 1), V(e.x, y, e.z + .15)], false, 'centripetal'); } return g;
  }
  const a = hole(p.a), b = hole(p.b), A = V(a.x, TOP, a.z), B = V(b.x, TOP, b.z), d = A.distanceTo(B), mid = A.clone().lerp(B, .5), u = B.clone().sub(A).normalize(), ang = -Math.atan2(u.z, u.x);
  const down = v => v.clone().setY(TOP - .5); let path;
  const coal = b => { if (p.burnt) b.traverse(o => { if (o.isMesh) o.material = mat(0x2b211c, { roughness: .95 }); }); return b; };
  if (p.type === 'R' && d < 2.95) { // de pie, como se hace cuando no hay espacio
    const body = coal(resistorBody(p.ohm)), y = TOP + 1.95; body.rotation.z = -Math.PI / 2; g.add(at(body, a.x, y, a.z), tube([down(A), A.clone().setY(y - 1.3)], .09, M.metal, 2));
    path = new T.CatmullRomCurve3([A.clone(), A.clone().setY(y + 1.35), A.clone().addScaledVector(u, .2).setY(y + 1.75), A.clone().addScaledVector(u, Math.max(.75, d * .8)).setY(y + 1.55), B.clone().setY(y), B.clone().setY(TOP - .4)], false, 'centripetal'); g.add(tube(new T.CatmullRomCurve3(path.points.slice(1), false, 'centripetal'), .09, M.metal, 30)); g.userData.mid = V(a.x, y, a.z);
  } else if (p.type === 'D' || p.type === 'Z') {
    const y = TOP + .6, body = diodeBody(p.type === 'Z'); body.position.copy(mid).setY(y); body.rotation.y = ang; if (d < 2) body.scale.set(.55, .8, .8); g.add(body); const e = d < 2 ? .45 : .84, l = mid.clone().addScaledVector(u, -e).setY(y), r = mid.clone().addScaledVector(u, e).setY(y);
    g.add(tube([down(A), A.clone().setY(y - .15), A.clone().lerp(l, .3).setY(y), l], .09, M.metal), tube([down(B), B.clone().setY(y - .15), B.clone().lerp(r, .3).setY(y), r], .09, M.metal)); path = new T.CatmullRomCurve3([A.clone(), A.clone().setY(y + .2), mid.clone().setY(y + .75), B.clone().setY(y + .2), B.clone()], false, 'centripetal'); g.userData.mid = mid.clone().setY(y);
  } else if (p.type === 'MOT') {
    const y = TOP + .5, body = motorBody(); body.position.copy(mid).setY(y); g.add(body); Object.assign(g.userData, body.userData); g.add(tube([down(A), A.clone().setY(y), mid.clone().addScaledVector(u, -1.1).setY(y + .3)], .12, M.red), tube([down(B), B.clone().setY(y), mid.clone().addScaledVector(u, 1.1).setY(y + .3)], .12, M.black)); path = null; g.userData.mid = mid.clone().setY(y + 2);
  } else if (p.type === 'C' && p.farad < 1e-6 || p.type === 'LDR' || p.type === 'SPK' || p.type === 'NTC') { // cuerpos sin lado, sobre dos patas
    const spk = p.type === 'SPK', ldr = p.type === 'LDR', y = TOP + (spk ? 1.1 : ldr ? 1.25 : 1.35), body = spk ? spkBody() : ldr ? ldrBody() : p.type === 'NTC' ? ntcBody() : ceramicBody(), w = spk ? .9 : .5; body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body); Object.assign(g.userData, body.userData);
    const l = mid.clone().addScaledVector(u, -w), r = mid.clone().addScaledVector(u, w), k = y - (spk ? -.1 : ldr ? .1 : .5); g.add(tube([down(A), A.clone().setY(TOP + .3), l.clone().setY(k - .35), l.clone().setY(k)], .09, M.metal), tube([down(B), B.clone().setY(TOP + .3), r.clone().setY(k - .35), r.clone().setY(k)], .09, M.metal));
    const top = y + (spk ? 1.5 : ldr ? .7 : .9); path = p.type === 'C' ? null : new T.CatmullRomCurve3([A.clone(), l.clone().setY(y + .2), mid.clone().setY(top), r.clone().setY(y + .2), B.clone()], false, 'centripetal'); g.userData.mid = mid.clone().setY(top - .3);
  } else if (p.type === 'C') {
    const y = TOP + .8, body = capBody(p.farad); body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body); const h = body.userData.h;
    const l = mid.clone().addScaledVector(u, -.42), r = mid.clone().addScaledVector(u, .42); g.add(tube([down(A), A.clone().setY(TOP + .3), l.clone().setY(y - .2), l.clone().setY(y + .1)], .09, M.metal), tube([down(B), B.clone().setY(TOP + .3), r.clone().setY(y - .2), r.clone().setY(y + .1)], .09, M.metal));
    path = null; g.userData.mid = mid.clone().setY(y + h * .6);
  } else if (p.type === 'R') {
    const y = TOP + .75, body = coal(resistorBody(p.ohm)); body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body);
    const e = 1.3, l = mid.clone().addScaledVector(u, -e).setY(y), r = mid.clone().addScaledVector(u, e).setY(y);
    const s = Math.min(.35, (d / 2 - e) * .8), leg = (H, q, k) => tube([down(H), H.clone().setY(y - s), H.clone().addScaledVector(u, k * s).setY(y), q], .09, M.metal);
    g.add(leg(A, l, 1), leg(B, r, -1));
    path = new T.CatmullRomCurve3([A.clone(), A.clone().setY(y + .2), mid.clone().setY(y + .62), B.clone().setY(y + .2), B.clone()], false, 'centripetal'); g.userData.mid = mid.clone().setY(y);
  } else if (p.type === 'LED') {
    const y = TOP + 1.9, body = ledBody(p.color); body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body);
    const l = mid.clone().addScaledVector(u, -.42), r = mid.clone().addScaledVector(u, .42);
    g.add(tube([down(A), A.clone().setY(TOP + .7), l.clone().setY(y - .45), l.clone().setY(y + .1)], .1, M.metal), tube([down(B), B.clone().setY(TOP + .7), r.clone().setY(y - .45), r.clone().setY(y + .1)], .1, M.metal));
    path = new T.CatmullRomCurve3([A.clone(), l.clone().setY(y - .3), mid.clone().setY(y + 1.2), r.clone().setY(y - .3), B.clone()], false, 'centripetal'); g.userData.mid = mid.clone().setY(y + 1.4);
    if (p.burnt) body.userData.burn(); Object.assign(g.userData, { glow: body.userData.glow, color: body.userData.color, bind: l => { body.userData.light = l; } });
    // signos junto a las patas, para no confundirlas
  } else {
    p.tint ??= WIRE[wireN++ % 4]; const h = TOP + 1.1 + Math.min(2.2, d * .22), m = mat(p.tint, { roughness: .5 });
    path = new T.CatmullRomCurve3([A.clone().setY(TOP + .5), A.clone().lerp(B, .12).setY(TOP + (h - TOP) * .75 + .3), mid.clone().setY(h), B.clone().lerp(A, .12).setY(TOP + (h - TOP) * .75 + .3), B.clone().setY(TOP + .5)]);
    g.add(tube(path, .2, m, 40)); for (const e of [A, B]) g.add(at(mesh(new T.CylinderGeometry(.27, .27, .95, 16), M.black), e.x, TOP + .48, e.z)); g.userData.mid = mid.clone().setY(h);
  }
  g.userData.path = path; return g;
}
export const wirePiece = () => { const g = new T.Group(), pts = [V(-3.6, .5, 0), V(-2.4, 2.9, .4), V(0, 3.6, 0), V(2.4, 2.9, -.4), V(3.6, .5, 0)]; g.add(tube(pts, .3, M.yellow, 60)); for (const s of [-3.6, 3.6]) g.add(at(mesh(new T.CylinderGeometry(.4, .4, 1.2, 20), M.black), s, .7, 0), at(mesh(new T.CylinderGeometry(.09, .09, 1.1, 10), M.metal), s, -.3, 0)); return g; };
export const resistorPiece = ohm => { const g = new T.Group(); g.add(resistorBody(ohm), tube([V(-1.3, 0, 0), V(-4, 0, 0)], .09, M.metal, 2), tube([V(1.3, 0, 0), V(4, 0, 0)], .09, M.metal, 2)); return g; };

// ---------- figuras de la ruta ----------
const extrude = (pts, m, dp = .7) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: dp, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3 }); g.center(); return mesh(g, m); };
export const bolt = () => extrude([[.5, 2], [-1.1, -.25], [-.1, -.25], [-.5, -2], [1.1, .35], [.1, .35]], M.yellow);
export const star = () => extrude(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .85 : 1.9, t = i * Math.PI / 5 + Math.PI / 2; return [r * Math.cos(t), r * Math.sin(t)]; }), M.brass);
export function omega() { const g = new T.Group(), r = mesh(new T.TorusGeometry(1.2, .3, 16, 40, Math.PI * 1.55), M.red); r.rotation.z = -Math.PI * .275; g.add(at(r, 0, .5, 0)); for (const s of [-1, 1]) g.add(at(mesh(new T.BoxGeometry(1.05, .56, .6), M.red), s * 1.12, -.72, 0)); return g; }
export function lumi() { // la mascota: un LED con cara
  const g = new T.Group(), b = ledBody('rojo'), eye = new T.SphereGeometry(.25, 20, 16), pu = new T.SphereGeometry(.14, 16, 12); b.position.y = 1.5; g.add(b); b.userData.glow(.5); b.children.forEach(x => { if (x.isSprite) x.visible = false; }); b.children.forEach(x => { if (x.material?.clearcoat) x.material.opacity = .95; });
  for (const s of [-1, 1]) { g.add(at(mesh(eye, M.white, false), s * .4, 3.45, .86), at(mesh(pu, M.ink, false), s * .38, 3.46, 1.05), tube([V(s * .42, 1.6, 0), V(s * .5, .3, 0)], .12, M.metal), tube([V(s * 1, 2.6, .1), V(s * 1.55, 2.5 + (s > 0 ? 0 : .5), .3), V(s * 1.75, s > 0 ? 1.9 : 3.5, .4)], .1, M.metal)); const f = mesh(new T.SphereGeometry(.36, 20, 14), M.ink); f.scale.set(1, .6, 1.4); g.add(at(f, s * .52, .2, .14)); }
  const sm = mesh(new T.TorusGeometry(.26, .06, 10, 20, Math.PI), M.ink, false); sm.rotation.z = Math.PI; g.add(at(sm, 0, 3.0, 1.02)); return g;
}
export const minis = { // figuras pequeñas para la ruta
  series: () => { const g = new T.Group(); for (const [x, c] of [[-1.15, 'rojo'], [1.15, 'verde']]) g.add(at(ledBody(c), x, -1.2, 0)); g.scale.setScalar(.85); return g; },
  parallel: () => { const g = new T.Group(); for (const [z, c] of [[-1.1, 'amarillo'], [1.1, 'rojo']]) { const l = ledBody(c); l.userData.glow(.4); g.add(at(l, 0, -1.2, z)); } g.scale.setScalar(.8); return g; },
  button: () => { const g = new T.Group(); g.add(at(buttonBody(), 0, -1.1, 0)); return g; }, pot: () => { const g = new T.Group(); g.add(at(potBody(), 0, -1.1, 0)); return g; },
  cap: () => { const g = new T.Group(); g.add(at(capBody(1e-3), 0, -2, 0)); return g; }, cap2: () => { const g = new T.Group(); g.add(at(capBody(1e-5), -.9, -1.4, 0), at(capBody(1e-4), 1, -1.4, 0)); return g; },
  chip: () => { const g = new T.Group(); g.add(at(chipBody(), 0, -.9, 0)); return g; },
  diode: () => { const g = rodLoose(diodeBody()); g.scale.setScalar(.72); g.rotation.z = .35; g.position.y = -.5; const o = new T.Group(); o.add(g); return o; }, motor: () => { const g = new T.Group(), b = motorBody(); b.scale.setScalar(.95); g.add(at(b, 0, -1.9, 0)); g.userData.spin = b.userData.spin; return g; },
  relay: () => { const g = new T.Group(); g.add(at(relayBody(), 0, -1.1, 0)); return g; }, reg: () => { const g = new T.Group(), b = regBody(); b.scale.setScalar(.8); g.add(at(b, 0, -2.1, 0)); return g; }, coil: () => { const g = new T.Group(), b = coilBody(7); b.scale.setScalar(.7); g.add(b); return g; },
  ntc: () => { const g = new T.Group(), b = ntcLoose(); b.scale.setScalar(.7); g.add(at(b, 0, -2, 0)); return g; }, op: () => { const g = new T.Group(); g.add(at(dipBody(4, 'LM358'), 0, -.9, 0)); return g; }, gate: () => { const g = new T.Group(), b = dipBody(7, 'CD4081'); b.scale.setScalar(.72); g.add(at(b, 0, -.7, 0)); return g; }, count: () => { const g = new T.Group(), b = dipBody(8, 'CD4017'); b.scale.setScalar(.64); g.add(at(b, 0, -.6, 0)); return g; },
  wave: () => { const g = new T.Group(); g.add(tube(Array.from({ length: 41 }, (_, i) => V(-2.2 + i * .11, Math.sin(i / 40 * Math.PI * 4) * 1.15, 0)), .24, M.red, 90)); return g; }, node: () => { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(.62, 28, 20), M.red)); for (const a of [.5, 2.6, 4.7]) g.add(tube([V(0, 0, 0), V(Math.cos(a) * 2, Math.sin(a) * 2, 0)], .22, M.yellow, 4)); return g; },
  hot: () => { const r = resistorPiece(100); r.scale.setScalar(.75); r.rotation.z = .35; r.traverse(o => { if (o.material === M.body) o.material = mat(0xe3703a, { emissive: 0xff3b00, emissiveIntensity: .55 }); }); return r; }, batt: () => { const g = new T.Group(), b = battery(); b.scale.setScalar(.42); g.add(at(b, 0, -.8, 0)); return g; },
  uno: () => { const g = new T.Group(), b = unoBody(); b.scale.setScalar(.27); b.position.set(0, -.4, 3.6); g.add(b); return g; }, plan: () => { const g = new T.Group(), s = label(4, 3, (x, w, h) => { x.fillStyle = '#0b5f74'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineJoin = 'round'; x.beginPath(); x.moveTo(60, 180); x.lineTo(60, 60); x.lineTo(120, 60); for (let i = 0; i < 6; i++) x.lineTo(132 + i * 22, i % 2 ? 90 : 30); x.lineTo(262, 60); x.lineTo(340, 60); x.lineTo(340, 240); x.lineTo(60, 240); x.lineTo(60, 210); x.moveTo(25, 180); x.lineTo(95, 180); x.moveTo(40, 210); x.lineTo(80, 210); x.stroke(); }); s.rotation.x = -.5; g.add(s); return g; },
  code: () => { const g = new T.Group(), s = label(4, 3, (x, w, h) => { x.fillStyle = '#10272e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc928'; x.font = `800 ${h * .62}px "Baloo 2"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('{ }', w / 2, h * .54); }); s.rotation.x = -.5; g.add(s); return g; },
  iron: () => { const g = new T.Group(), a = mesh(new T.CylinderGeometry(.42, .36, 2, 24), M.blue), b = mesh(new T.CylinderGeometry(.2, .2, 1.3, 20), M.metal), c = mesh(new T.ConeGeometry(.2, .6, 20), M.brass); g.add(at(a, 0, 1, 0), at(b, 0, -.6, 0), at(c, 0, -1.5, 0)); c.rotation.x = Math.PI; g.rotation.z = -.6; const o = new T.Group(); o.add(g); return o; },
  npn: () => { const g = new T.Group(), b = npnBody(); b.scale.setScalar(1.15); g.add(at(b, 0, -2, 0)); return g; }, ldr: () => { const g = new T.Group(), b = ldrBody(); b.scale.setScalar(1.6); b.rotation.x = .7; g.add(b); return g; },
  spk: () => { const g = new T.Group(), b = spkBody(); b.rotation.x = .6; g.add(b); return g; }, meter: () => { const g = new T.Group(), b = meterBody(); b.scale.setScalar(.52); b.rotation.x = .75; g.add(at(b, 0, -.4, 0)); return g; },
  moon: () => { const s = new T.Shape(); s.absarc(0, 0, 1.7, -Math.PI * .42, Math.PI * .42, true); s.absarc(1.55, 0, 1.68, Math.PI * .68, Math.PI * 1.32, false); const g = new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3, curveSegments: 30 }); g.center(); const m = mesh(g, M.brass), o = new T.Group(); m.rotation.z = -.35; o.add(m); return o; },
  clock: () => { const g = new T.Group(), d = mesh(new T.CylinderGeometry(1.6, 1.6, .5, 48), M.white), r = mesh(new T.TorusGeometry(1.6, .22, 16, 48), M.red); d.rotation.x = Math.PI / 2; g.add(d, r, at(mesh(new T.BoxGeometry(.18, 1.1, .1), M.ink), 0, .45, .3), at(mesh(new T.BoxGeometry(.8, .18, .1), M.ink), .35, 0, .3)); return g; }
};
export function chip() { const g = new T.Group(); g.add(rbox(4.4, 1.1, 2.4, .15, M.black)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(at(mesh(new T.BoxGeometry(.4, .7, .5), M.metal), -1.65 + i * 1.1, .3, s * 1.35)); return g; }
export function cap() { const g = new T.Group(); g.add(at(mesh(new T.CylinderGeometry(1.1, 1.1, 2.6, 32), M.blue), 0, 1.4, 0), at(mesh(new T.CylinderGeometry(.95, .95, .06, 32), M.metal), 0, 2.72, 0)); return g; }
export { T, V, mat, mesh, at };
