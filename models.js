// Piezas en 3D. Una unidad = la separación entre dos agujeros de la protoboard (2,54 mm).
import * as T from './lib/three.module.min.js';
import { HOLES, COLS, ROWS, hole, netHoles, net } from './circuit.js';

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
export const bandsOf = ohm => { const e = Math.floor(Math.log10(ohm)) - 1, n = Math.round(ohm / 10 ** e); return [n / 10 | 0, n % 10, e]; };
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
  const h = at(halo(c), 0, 2, 0), light = at(new T.PointLight(c, 0, 26, 1.6), 0, 3, 0);
  const core = at(mesh(new T.SphereGeometry(.42, 16, 12), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), false), 0, 1.9, 0);
  g.add(post, anvil, stem, core, dome, h, light);
  const off = new T.Color(c).multiplyScalar(.42), full = new T.Color(c); m.color.copy(off); m.emissiveIntensity = .05;
  g.userData.glow = b => { m.color.copy(off).lerp(full, Math.min(1, b * 1.5)); m.emissiveIntensity = .05 + b * 1.5; m.opacity = .82 + Math.min(1, b) * .13; h.material.opacity = Math.min(.8, b * .62); light.intensity = b * 48; core.material.opacity = Math.min(1, b * 1.2); };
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
// ---------- piezas puestas en la protoboard ----------
const WIRE = [0xffc71f, 0x1c5fd6, 0x2f9e4a, 0xf07a1a]; let wireN = 0;
export function placed(p) {
  const g = new T.Group(), a = hole(p.a), b = hole(p.b), A = V(a.x, TOP, a.z), B = V(b.x, TOP, b.z), d = A.distanceTo(B), mid = A.clone().lerp(B, .5), u = B.clone().sub(A).normalize(), ang = -Math.atan2(u.z, u.x);
  const down = v => v.clone().setY(TOP - .5); let path;
  if (p.type === 'R') {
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
    if (p.burnt) body.userData.burn(); g.userData.glow = body.userData.glow;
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
  const g = new T.Group(), b = ledBody('rojo'), eye = new T.SphereGeometry(.25, 20, 16), pu = new T.SphereGeometry(.14, 16, 12); b.position.y = 1.5; g.add(b); b.userData.glow(.5); b.children.forEach(x => { if (x.isSprite || x.isLight) x.visible = false; }); b.children.forEach(x => { if (x.material?.clearcoat) x.material.opacity = .95; });
  for (const s of [-1, 1]) { g.add(at(mesh(eye, M.white, false), s * .4, 3.45, .86), at(mesh(pu, M.ink, false), s * .38, 3.46, 1.05), tube([V(s * .42, 1.6, 0), V(s * .5, .3, 0)], .12, M.metal), tube([V(s * 1, 2.6, .1), V(s * 1.55, 2.5 + (s > 0 ? 0 : .5), .3), V(s * 1.75, s > 0 ? 1.9 : 3.5, .4)], .1, M.metal)); const f = mesh(new T.SphereGeometry(.36, 20, 14), M.ink); f.scale.set(1, .6, 1.4); g.add(at(f, s * .52, .2, .14)); }
  const sm = mesh(new T.TorusGeometry(.26, .06, 10, 20, Math.PI), M.ink, false); sm.rotation.z = Math.PI; g.add(at(sm, 0, 3.0, 1.02)); return g;
}
export function chip() { const g = new T.Group(); g.add(rbox(4.4, 1.1, 2.4, .15, M.black)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(at(mesh(new T.BoxGeometry(.4, .7, .5), M.metal), -1.65 + i * 1.1, .3, s * 1.35)); return g; }
export function cap() { const g = new T.Group(); g.add(at(mesh(new T.CylinderGeometry(1.1, 1.1, 2.6, 32), M.blue), 0, 1.4, 0), at(mesh(new T.CylinderGeometry(.95, .95, .06, 32), M.metal), 0, 2.72, 0)); return g; }
export { T, V, mat, mesh, at };
