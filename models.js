// Piezas en 3D. Una unidad = la separación entre dos agujeros de la protoboard (2,54 mm).
import * as T from './lib/three.module.min.js';
import { HOLES, COLS, ROWS, hole, netHoles, net, pinsOf, bandsOf } from './circuit.js';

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
const COLOR = { rojo: 0xff2a2a, verde: 0x25d366, amarillo: 0xffb800 };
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
export function npnBody() { // emisor, base y colector sobre X; la cara plana mira a +Z
  const g = new T.Group(), s = new T.Shape(); s.absarc(0, 0, 1.15, Math.PI * .18, Math.PI * .82, true); s.closePath(); // arco largo por detrás y corte recto adelante
  const b = mesh(new T.ExtrudeGeometry(s, { depth: 2.3, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 28 }), M.black); b.rotation.x = -Math.PI / 2; b.rotation.z = Math.PI; b.position.y = 1.2; g.add(b);
  const l = label(1.6, 1, (x, w, h) => { x.fillStyle = '#fff'; x.font = '700 52px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('2N', w / 2, h * .3); x.fillText('3904', w / 2, h * .74); }); l.rotation.x = 0; g.add(at(l, 0, 2.5, .74));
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
// las mismas piezas con patas largas, para verlas de cerca
const legs = (g, x, y) => { for (const s of [-1, 1]) g.add(tube([V(s * x, y, 0), V(s * x, 0, 0)], .09, M.metal, 2)); return g; };
export const ldrLoose = () => { const g = new T.Group(), b = ldrBody(); b.rotation.x = Math.PI / 2; b.scale.setScalar(1.7); g.add(at(b, 0, 4.6, .1)); return legs(g, .7, 3.2); };
export const ceramicLoose = () => { const g = new T.Group(), b = ceramicBody(); b.scale.setScalar(1.8); g.add(at(b, 0, 4.2, 0)); return legs(g, .7, 3.1); };
export const capLoose = f => { const g = new T.Group(), b = capBody(f); g.add(at(b, 0, 3.2, 0), tube([V(-.45, 3.3, 0), V(-.45, 0, 0)], .1, M.metal, 2), tube([V(.45, 3.3, 0), V(.45, 1.1, 0)], .1, M.metal, 2)); return g; };
// ---------- piezas puestas en la protoboard ----------
const WIRE = [0xffc71f, 0x1c5fd6, 0x2f9e4a, 0xf07a1a]; let wireN = 0;
export function placed(p) {
  const g = new T.Group();
  if (p.type === 'BTN' || p.type === 'POT' || p.type === 'IC' || p.type === 'NPN') { // cuerpo fijo
    const hs = pinsOf(p).map(hole), x = hs.reduce((s, h) => s + h.x, 0) / hs.length, z = hs.reduce((s, h) => s + h.z, 0) / hs.length, b = p.type === 'BTN' ? buttonBody() : p.type === 'POT' ? potBody() : p.type === 'NPN' ? npnBody() : chipBody();
    g.add(at(b, x, TOP, z)); Object.assign(g.userData, b.userData, { mid: V(x, TOP + 1.7, z), path: null }); b.userData.turn?.(p.k ?? .5);
    if (p.type === 'NPN') { g.userData.mid.y = TOP + 2.4; if (p.burnt) b.traverse(o => { if (o.material === M.black) o.material = mat(0x4a2f22, { roughness: .9 }); }); const [e, , c] = hs, y = TOP + .35; g.userData.path = new T.CatmullRomCurve3([V(c.x, y, c.z + .15), V(c.x - .4, TOP + 1.6, c.z + 1), V(e.x + .4, TOP + 1.6, e.z + 1), V(e.x, y, e.z + .15)], false, 'centripetal'); } return g;
  }
  const a = hole(p.a), b = hole(p.b), A = V(a.x, TOP, a.z), B = V(b.x, TOP, b.z), d = A.distanceTo(B), mid = A.clone().lerp(B, .5), u = B.clone().sub(A).normalize(), ang = -Math.atan2(u.z, u.x);
  const down = v => v.clone().setY(TOP - .5); let path;
  if (p.type === 'R' && d < 2.95) { // de pie, como se hace cuando no hay espacio
    const body = resistorBody(p.ohm), y = TOP + 1.95; body.rotation.z = -Math.PI / 2; g.add(at(body, a.x, y, a.z), tube([down(A), A.clone().setY(y - 1.3)], .09, M.metal, 2));
    path = new T.CatmullRomCurve3([A.clone(), A.clone().setY(y + 1.35), A.clone().addScaledVector(u, .2).setY(y + 1.75), A.clone().addScaledVector(u, Math.max(.75, d * .8)).setY(y + 1.55), B.clone().setY(y), B.clone().setY(TOP - .4)], false, 'centripetal'); g.add(tube(new T.CatmullRomCurve3(path.points.slice(1), false, 'centripetal'), .09, M.metal, 30)); g.userData.mid = V(a.x, y, a.z);
  } else if (p.type === 'C' && p.farad < 1e-6 || p.type === 'LDR' || p.type === 'SPK') { // cuerpos sin lado, sobre dos patas
    const spk = p.type === 'SPK', ldr = p.type === 'LDR', y = TOP + (spk ? 1.1 : ldr ? 1.25 : 1.35), body = spk ? spkBody() : ldr ? ldrBody() : ceramicBody(), w = spk ? .9 : .5; body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body); Object.assign(g.userData, body.userData);
    const l = mid.clone().addScaledVector(u, -w), r = mid.clone().addScaledVector(u, w), k = y - (spk ? -.1 : ldr ? .1 : .5); g.add(tube([down(A), A.clone().setY(TOP + .3), l.clone().setY(k - .35), l.clone().setY(k)], .09, M.metal), tube([down(B), B.clone().setY(TOP + .3), r.clone().setY(k - .35), r.clone().setY(k)], .09, M.metal));
    const top = y + (spk ? 1.5 : ldr ? .7 : .9); path = p.type === 'C' ? null : new T.CatmullRomCurve3([A.clone(), l.clone().setY(y + .2), mid.clone().setY(top), r.clone().setY(y + .2), B.clone()], false, 'centripetal'); g.userData.mid = mid.clone().setY(top - .3);
  } else if (p.type === 'C') {
    const y = TOP + .8, body = capBody(p.farad); body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body); const h = body.userData.h;
    const l = mid.clone().addScaledVector(u, -.42), r = mid.clone().addScaledVector(u, .42); g.add(tube([down(A), A.clone().setY(TOP + .3), l.clone().setY(y - .2), l.clone().setY(y + .1)], .09, M.metal), tube([down(B), B.clone().setY(TOP + .3), r.clone().setY(y - .2), r.clone().setY(y + .1)], .09, M.metal));
    path = null; g.userData.mid = mid.clone().setY(y + h * .6);
  } else if (p.type === 'R') {
    const y = TOP + .75, body = resistorBody(p.ohm); body.position.copy(mid).setY(y); body.rotation.y = ang; g.add(body);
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
  npn: () => { const g = new T.Group(), b = npnBody(); b.scale.setScalar(1.15); g.add(at(b, 0, -2, 0)); return g; }, ldr: () => { const g = new T.Group(), b = ldrBody(); b.scale.setScalar(1.6); b.rotation.x = .7; g.add(b); return g; },
  spk: () => { const g = new T.Group(), b = spkBody(); b.rotation.x = .6; g.add(b); return g; }, meter: () => { const g = new T.Group(), b = meterBody(); b.scale.setScalar(.52); b.rotation.x = .75; g.add(at(b, 0, -.4, 0)); return g; },
  moon: () => { const s = new T.Shape(); s.absarc(0, 0, 1.7, -Math.PI * .42, Math.PI * .42, true); s.absarc(1.55, 0, 1.68, Math.PI * .68, Math.PI * 1.32, false); const g = new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3, curveSegments: 30 }); g.center(); const m = mesh(g, M.brass), o = new T.Group(); m.rotation.z = -.35; o.add(m); return o; },
  clock: () => { const g = new T.Group(), d = mesh(new T.CylinderGeometry(1.6, 1.6, .5, 48), M.white), r = mesh(new T.TorusGeometry(1.6, .22, 16, 48), M.red); d.rotation.x = Math.PI / 2; g.add(d, r, at(mesh(new T.BoxGeometry(.18, 1.1, .1), M.ink), 0, .45, .3), at(mesh(new T.BoxGeometry(.8, .18, .1), M.ink), .35, 0, .3)); return g; }
};
export function chip() { const g = new T.Group(); g.add(rbox(4.4, 1.1, 2.4, .15, M.black)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(at(mesh(new T.BoxGeometry(.4, .7, .5), M.metal), -1.65 + i * 1.1, .3, s * 1.35)); return g; }
export function cap() { const g = new T.Group(); g.add(at(mesh(new T.CylinderGeometry(1.1, 1.1, 2.6, 32), M.blue), 0, 1.4, 0), at(mesh(new T.CylinderGeometry(.95, .95, .06, 32), M.metal), 0, 2.72, 0)); return g; }
export { T, V, mat, mesh, at };
