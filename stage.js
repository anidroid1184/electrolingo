// Escenario 3D: una sola cámara y un solo lienzo para la ruta y las lecciones.
import { T, V, M, mat, mesh, at, tube, TOP, battery, breadboard, placed, ledLoose, resistorPiece, wirePiece, bolt, star, omega, lumi, chip, cap, ledBody, buttonBody, potBody, capLoose, chipBody, minis, npnBody, ldrLoose, spkBody, ceramicLoose, meterBody, diodeBody, rodLoose, ntcLoose, motorBody, relayBody, regBody, coilBody, acBody, unoBody, dipBody } from './models.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { HOLES, PINS, hole, net, netHoles, simulate, solve, fits, holeName, pinsOf, SOLID, canSit, polar } from './circuit.js';

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const YEL = new T.Color(0xffc928), TEAL = new T.Color(0x0e8290), NIGHT = new T.Color(0x06323c);
export function makeStage(canvas, tags) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .72;
  const pm = new T.PMREMGenerator(R), env = pm.fromScene(new RoomEnvironment(), .04).texture;
  const scene = new T.Scene(); scene.environment = env; scene.background = YEL.clone();
  const sun = new T.DirectionalLight(0xffffff, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  const floor = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const persp = new T.PerspectiveCamera(32, 1, .5, 300), orth = new T.OrthographicCamera(-1, 1, 1, -1, .1, 400);
  let cam = persp, W = 1, H = 1, root = new T.Group(), tick = null, night = 0, nightTo = 0, exp = 1, running = false; scene.add(root);
  const sunBox = s => { Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 120 }); sun.shadow.camera.updateProjectionMatrix(); };
  function clear() {
    root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); scene.remove(root); root = new T.Group(); scene.add(root); tags.innerHTML = ''; tagList = []; tick = null; nightTo = 0; api.pick = null; api.press = null; held = null; api.move = null; api.done = null; home = null;
  }
  // etiquetas HTML pegadas a puntos 3D
  let tagList = [];
  function tag(pos, html, o = {}) { const e = document.createElement(o.click ? 'button' : 'span'); e.className = 'tag ' + (o.cls || ''); e.innerHTML = html; if (o.label) e.setAttribute('aria-label', o.label); if (o.click) e.onclick = () => o.click(e); tags.append(e); const t = { e, pos }; tagList.push(t); return t; }
  const tmp = V(0, 0, 0);
  const toPx = p => { tmp.copy(p).project(cam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; };

  // ---------- cámara orbital ----------
  const orb = { th: 0, ph: .9, zoom: 1, tgt: V(0, 0, 0), half: V(8, 2, 8), d: 40, T: { th: 0, ph: .9, zoom: 1 } };
  function frame(center, half, th, ph) { orb.tgt.copy(center); orb.half.copy(half); orb.home = { th, ph, zoom: 1 }; Object.assign(orb.T, orb.home); Object.assign(orb, orb.home); fit(); if (!still) { orb.zoom = .82; orb.th += .35; } }
  function place(d) { persp.position.set(orb.tgt.x + d * Math.sin(orb.ph) * Math.sin(orb.th), orb.tgt.y + d * Math.cos(orb.ph), orb.tgt.z + d * Math.sin(orb.ph) * Math.cos(orb.th)); persp.lookAt(orb.tgt); persp.updateMatrixWorld(); }
  function fit() { // distancia mínima a la que cabe toda la escena, desde el ángulo inicial
    const top = api.inset || 56, full = Math.max(120, H - top - 20); persp.aspect = W / full; const s = { th: orb.th, ph: orb.ph }; Object.assign(orb, orb.home); let lo = 5, hi = 200; persp.clearViewOffset();
    for (let k = 0; k < 22; k++) { const d = (lo + hi) / 2; place(d); let m = 0; for (let i = 0; i < 8; i++) { tmp.set(orb.tgt.x + (i & 1 ? 1 : -1) * orb.half.x, orb.tgt.y + (i & 2 ? 1 : -1) * orb.half.y, orb.tgt.z + (i & 4 ? 1 : -1) * orb.half.z).project(persp); m = Math.max(m, Math.abs(tmp.x), Math.abs(tmp.y), tmp.z > 1 ? 9 : 0); } m > .96 ? lo = d : hi = d; }
    persp.setViewOffset(W, full, 0, -top, W, H); orb.d = hi; orb.th = s.th; orb.ph = s.ph;
  }
  const clampOrb = () => { orb.T.ph = Math.max(.05, Math.min(1.45, orb.T.ph)); orb.T.zoom = Math.max(.5, Math.min(2.6, orb.T.zoom)); };

  // ---------- dedos y ratón ----------
  const ptr = new Map(); let held = null, mode = null, start = null, pinch = 0;
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', e => {
    if (home) return; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} const p = local(e); ptr.set(e.pointerId, p); start = { p, last: p, moved: 0, touch: e.pointerType === 'touch' };
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); if (mode === 'aim') api.move?.(null); mode = 'pinch'; return; }
    held = api.press?.(p); if (held) { mode = 'press'; api.setOn(held, true); return; } mode = api.wantsAim?.(p) ? 'aim' : 'orbit'; if (mode === 'aim') api.move?.(p);
  });
  canvas.addEventListener('pointermove', e => {
    if (home || !ptr.has(e.pointerId)) { if (!home && e.pointerType === 'mouse' && api.wantsAim?.(local(e))) api.move?.(local(e)); return; }
    const p = local(e); ptr.set(e.pointerId, p);
    if (mode === 'pinch' && ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); orb.T.zoom *= d / (pinch || d); pinch = d; clampOrb(); return; }
    start.moved = Math.max(start.moved, Math.hypot(p[0] - start.p[0], p[1] - start.p[1]));
    if (mode === 'aim') api.move?.([p[0], p[1] - (start.touch ? Math.min(44, Math.max(0, start.moved - 8)) : 0)]);
    if (mode === 'orbit' && start.moved > 6) { orb.T.th -= (p[0] - start.last[0]) * .008; orb.T.ph -= (p[1] - start.last[1]) * .006; clampOrb(); } start.last = p;
  });
  const up = e => {
    if (home || !ptr.has(e.pointerId)) return; const p = local(e); ptr.delete(e.pointerId); const m = mode; if (ptr.size) return; mode = null; if (held) { api.setOn(held, false); held = null; if (m === 'press' && e.type !== 'pointercancel') api.pick?.(p); return; } if (m === 'pinch') return;
    if (e.type === 'pointercancel') return api.move?.(null);
    if (m === 'aim') api.done?.(); else if (start.moved <= 6) api.pick?.(p);
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (home) return; e.preventDefault(); orb.T.zoom *= Math.exp(-e.deltaY * .0012); clampOrb(); }, { passive: false });
  const ray = new T.Raycaster(), plane = new T.Plane(V(0, 1, 0), -TOP);
  const onBoard = p => { ray.setFromCamera(new T.Vector2(p[0] / W * 2 - 1, 1 - p[1] / H * 2), cam); return ray.ray.intersectPlane(plane, V(0, 0, 0)); };

  // ---------- bolitas de carga ----------
  const eg = new T.SphereGeometry(1, 14, 10), em = new T.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb800, emissiveIntensity: .9, roughness: .3 }), m4 = new T.Matrix4();
  function charges(n, r) { const o = new T.InstancedMesh(eg.clone(), em, n); o.frustumCulled = false; root.add(o); m4.makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, m4); return { o, set(i, p, k = 1) { m4.makeScale(r * k, r * k, r * k).setPosition(p); o.setMatrixAt(i, m4); o.instanceMatrix.needsUpdate = true; } }; }

  // ---------- escena: circuito de tubo ----------
  function flow(o) { // o: { v, r, open }
    clear(); cam = persp; const S = { v: 6, r: 300, open: false, ...o }, w = 7, h = 4.4, c = new T.CurvePath(), q = 1.6;
    const P = (x, y) => V(x, y + 6, 0), L = (a, b) => c.add(new T.LineCurve3(a, b)), B = (a, k, b) => c.add(new T.QuadraticBezierCurve3(a, k, b));
    // sale del + (izquierda), sube, cruza la resistencia y vuelve al -
    L(P(-2.6, -h), P(-w + q, -h)); B(P(-w + q, -h), P(-w, -h), P(-w, -h + q)); L(P(-w, -h + q), P(-w, h - q)); B(P(-w, h - q), P(-w, h), P(-w + q, h)); L(P(-w + q, h), P(w - q, h)); B(P(w - q, h), P(w, h), P(w, h - q)); L(P(w, h - q), P(w, -h + q)); B(P(w, -h + q), P(w, -h), P(w - q, -h)); L(P(w - q, -h), P(2.6, -h));
    const N = 260, RS = 20, glass = new T.MeshPhysicalMaterial({ color: 0xd8fbff, transparent: true, opacity: .3, roughness: .08, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
    const pipe = new T.Mesh(new T.TubeGeometry(c, N, 1, RS), glass); root.add(pipe); const ps = c.getSpacedPoints(N), pos = pipe.geometry.attributes.position, nor = pipe.geometry.attributes.normal;
    const rad = p => { const k = Math.max(0, 1 - Math.abs(p.x) / 3.1); return p.y > 9 ? .85 - Math.min(1, k * 2.2) * (.12 + .4 * Math.min(1, S.r / 1000)) : .85; };
    const shape = () => { ps.forEach((p, i) => { const r = rad(p); for (let j = 0; j <= RS; j++) { const k = i * (RS + 1) + j; pos.setXYZ(k, p.x + nor.getX(k) * r, p.y + nor.getY(k) * r, p.z + nor.getZ(k) * r); } }); pos.needsUpdate = true; };
    const hot = mat(0xe3bf8a, { emissive: 0xff5a1f, emissiveIntensity: 0 }); // anillos: el cuerpo de la resistencia
    for (const x of [-2.6, 2.6]) { const t = mesh(new T.TorusGeometry(1, .26, 14, 36), hot); t.rotation.y = Math.PI / 2; root.add(at(t, x, 6 + h, 0)); }
    for (const s of [-1, 1]) root.add(tube([V(-2.6, 6 + h, s * 1), V(2.6, 6 + h, s * 1)], .16, hot, 2)); root.add(tube([V(-2.6, 7 + h, 0), V(2.6, 7 + h, 0)], .16, hot, 2));
    const cell = new T.Group(), a = mesh(new T.CylinderGeometry(1.35, 1.35, 1.8, 40), M.yellow), b = mesh(new T.CylinderGeometry(1.35, 1.35, 3.2, 40), M.ink), n = mesh(new T.CylinderGeometry(.6, .6, .4, 24), M.metal); for (const e of [a, b, n]) e.rotation.z = Math.PI / 2;
    cell.add(at(a, -1.5, 0, 0), at(b, 1, 0, 0), at(n, -2.5, 0, 0)); root.add(at(cell, 0, 6 - h, 0));
    // interruptor en el lado derecho
    const box = mesh(new T.BoxGeometry(2.5, 1.9, 2.3), M.white), lever = new T.Group(); lever.add(at(mesh(new T.CylinderGeometry(.24, .24, 2, 16), M.red), 0, 1, 0), at(mesh(new T.SphereGeometry(.46, 20, 16), M.red), 0, 2, 0)); lever.rotation.order = 'YXZ'; root.add(at(box, w, 6, 0), at(lever, w, 6, 1.1));
    tag(V(-1.5, 6 - h, 1.4), '+', { cls: 'sign' }); tag(V(1.9, 6 - h, 1.4), '−', { cls: 'sign' }); tag(V(0, 6 + h - 1.9, 0), 'resistencia'); tag(V(0, 6 - h + 2.1, 0), 'batería'); const sw = tag(V(w - .2, 4.2, 1), '');
    const LEN = c.getLength(), E = charges(34, .36); let off = 0; const pt = V(0, 0, 0);
    S.set = x => { Object.assign(S, x); shape(); sw.e.textContent = S.open ? 'abierto' : 'cerrado'; S.i = S.open ? 0 : S.v / S.r; }; S.set({});
    tick = (dt, t) => { off = (off + dt * (still ? 0 : 1) * Math.min(9, S.i * 1000 * .2) / LEN) % 1; for (let i = 0; i < 34; i++) { const u = (i / 34 + off) % 1; c.getPointAt(u, pt); E.set(i, pt, u > .985 || u < .015 ? .5 : 1); } hot.emissiveIntensity = Math.min(1.2, S.i * S.v * 3); lever.rotation.x += ((S.open ? .1 : 1.35) - lever.rotation.x) * Math.min(1, dt * 12); };
    frame(V(0, 6, 0), V(8.4, 6, 1.2), .22, 1.42); sunBox(26); return S;
  }

  // ---------- escena: una pieza de cerca ----------
  function comp(o) { // o: { kind, ohm, spots:[{p:[x,y,z], n, ok}], lit }
    clear(); cam = persp; const g = new T.Group(); root.add(g); let S0, half = V(4.5, 3, 3), c = V(0, 3, 0), th = .45, ph = 1.15;
    if (o.kind === 'battery') { const b = battery(); g.add(b); c = V(-.2, 1.7, 0); half = V(5.4, 2.2, 3); th = -.95; ph = 1.1; }
    if (o.kind === 'resistor') { const b = resistorPiece(o.ohm || 470); b.scale.setScalar(1.5); g.add(at(b, 0, 1.8, 0)); c = V(0, 1.6, 0); half = V(5.4, 1.6, 1.4); th = .2; ph = .95; }
    let L; if (o.kind === 'led') { L = ledLoose('rojo'); g.add(at(L, 0, .6, 0)); c = V(0, 5, 0); half = V(2.6, 5, 1.6); th = .25; ph = 1.35; }
    if (o.kind === 'button') { const b = buttonBody(); b.scale.setScalar(1.6); g.add(at(b, 0, .8, 0)); c = V(0, 2, 0); half = V(3, 2.2, 3); th = .5; ph = .95; }
    if (o.kind === 'pot') { const b = potBody(); b.scale.setScalar(1.6); g.add(at(b, 0, .8, 0)); c = V(0, 2, 0); half = V(3, 2.2, 3); th = .35; ph = .95; S0 = b; }
    if (o.kind === 'cap') { g.add(at(capLoose(1e-3), 0, .2, 0)); c = V(0, 3.8, 0); half = V(2.4, 3.8, 1.6); th = .55; ph = 1.2; }
    if (o.kind === 'chip') { const b = chipBody(); b.scale.setScalar(1.7); g.add(at(b, 0, .9, 0)); c = V(0, 1.4, 0); half = V(5, 1.6, 4.4); th = 0; ph = .55; }
    if (o.kind === 'npn') { const b = npnBody(); b.scale.setScalar(1.7); g.add(at(b, 0, .9, 0)); c = V(0, 3.4, 0); half = V(3, 3.4, 2.2); th = .1; ph = 1.25; }
    if (o.kind === 'ldr') { g.add(ldrLoose()); c = V(0, 3.2, 0); half = V(2.4, 3.3, 1.4); th = .25; ph = 1.3; }
    if (o.kind === 'ceramic') { g.add(ceramicLoose()); c = V(0, 2.9, 0); half = V(2.2, 3, 1.4); th = .25; ph = 1.3; }
    if (o.kind === 'spk') { const b = spkBody(); b.scale.setScalar(1.8); g.add(at(b, 0, 1.1, 0)); c = V(0, 1.5, 0); half = V(3.8, 1.8, 3.6); th = .3; ph = .8; S0 = b; }
    if (o.kind === 'meter') { g.add(meterBody()); c = V(0, .8, .2); half = V(4.3, 1.2, 4); th = .15; ph = .62; }
    if (o.kind === 'diode' || o.kind === 'zener') { g.add(rodLoose(diodeBody(o.kind === 'zener'))); c = V(0, 1, 0); half = V(4.6, 1.4, 1.4); th = .2; ph = .95; }
    if (o.kind === 'ntc') { g.add(ntcLoose()); c = V(0, 3, 0); half = V(2, 3.1, 1.4); th = .25; ph = 1.3; }
    if (o.kind === 'motor') { const b = motorBody(); b.scale.setScalar(1.6); g.add(at(b, 0, .2, 0)); c = V(0, 2.8, 0); half = V(3, 2.9, 3); th = .3; ph = 1; S0 = b; }
    if (o.kind === 'relay') { const b = relayBody(); b.scale.setScalar(1.7); g.add(at(b, 0, .9, 0)); c = V(0, 2.2, 0); half = V(4, 2.4, 3.2); th = .35; ph = .9; S0 = b; }
    if (o.kind === 'reg') { const b = regBody(); b.scale.setScalar(1.4); g.add(at(b, 0, .8, 0)); c = V(0, 3.9, 0); half = V(2.8, 3.9, 2); th = .25; ph = 1.25; }
    if (o.kind === 'coil') { g.add(at(coilBody(o.turns || 9), 0, 2.4, 0)); c = V(0, 2, 0); half = V(3.6, 2.2, 1.6); th = .4; ph = 1.05; }
    if (o.kind === 'dip') { const b = dipBody(o.n, o.name); b.scale.setScalar(1.5); g.add(at(b, 0, .9, 0)); c = V(0, 1.4, 0); half = V(o.n * .82, 1.6, 4); th = 0; ph = .6; }
    if (o.kind === 'pnp' || o.kind === 'mos') { const b = npnBody(o.kind === 'pnp' ? ['2N', '3906'] : ['2N', '7000']); b.scale.setScalar(1.7); g.add(at(b, 0, .9, 0)); c = V(0, 3.4, 0); half = V(3, 3.4, 2.2); th = .1; ph = 1.25; }
    if (o.kind === 'uno') { const b = unoBody(); b.position.set(0, 0, 13.5); g.add(b); c = V(0, 1.6, 0); half = V(8.4, 1.4, 5.8); th = .25; ph = .7; S0 = b; }
    if (o.kind === 'wire') { g.add(at(wirePiece(), 0, 1.2, 0)); c = V(0, 2.4, 0); half = V(5, 3, 1.4); th = .35; ph = 1.2; }
    if (o.kind === 'all') { const b = battery(); b.scale.setScalar(.62); const r = resistorPiece(470), l = ledLoose('rojo'), w = wirePiece(); l.scale.setScalar(.75); w.scale.setScalar(.75); g.add(at(b, -3.6, 0, -3), at(r, -3.4, .55, 3), at(l, 3.2, .1, 2.6), at(w, 3.4, .5, -3)); L = l; c = V(0, 1.6, 0); half = V(7, 2.4, 4.6); th = 0; ph = .85; }
    for (const s of o.spots || []) tag(V(...s.p), s.n, { cls: 'spot', click: e => o.onSpot(s, e), label: 'Punto ' + s.n });
    for (const s of o.names || []) tag(V(...s.p), s.n);
    tick = (dt, t) => { if (o.kind === 'spk' && !still) S0.userData.shake(.16 * Math.sin(t * 22) * Math.max(0, Math.sin(t * 1.4))); if (!still) g.rotation.y = o.spots || o.names ? 0 : Math.sin(t * .6) * .35; if (L) { L.userData.glow(o.lit ? .8 : 0); nightTo = o.lit ? .7 : 0; } S0?.userData.turn?.(.5 + .45 * Math.sin(t)); S0?.userData.spin?.(still ? 0 : dt * 7); S0?.userData.pull?.(t % 2 > 1); S0?.userData.led?.(+(t % 1.4 > .7)); };
    frame(c, half, th, ph); sunBox(14); return o;
  }

  // ---------- escena: protoboard ----------
  let puffTex; const puffMat = () => { if (!puffTex) { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(70,70,70,1)'); g.addColorStop(1, 'rgba(70,70,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); puffTex = new T.CanvasTexture(k); } return new T.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }); };
  const nfv = v => (Math.abs(v) < .05 ? 0 : v).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' V';
  function board(o) { // o: { mode:'probe'|'build', parts, targets:[ids], onProbe, onPlace, onSelect, onHover }
    clear(); cam = persp; const S = { parts: [], targets: [], tool: null, legA: null, sel: null, xray: false, ...o }, bb = breadboard(); root.add(bb);
    if (S.mode === 'build') {
      const p = hole('+1'), n = hole('-1'), x = -3.8, env = S.env || {};
      if (env.uno) { S.uno = unoBody(); root.add(S.uno, tube([V(.8, TOP + .1, -17.4), V(-2, TOP + 2.6, -17.8), V(-8.6, 3.4, -15), V(-8.9, 3.2, -9), V(p.x - .4, TOP + 1.3, p.z - .5), V(p.x, TOP + .5, p.z)], .18, M.red, 70), tube([V(1.8, TOP + .1, -17.4), V(-1.5, TOP + 3.1, -18.2), V(-9.4, 3.6, -15), V(-9.6, 3.2, -8), V(n.x - .5, TOP + 1.3, n.z), V(n.x, TOP + .5, n.z)], .18, M.black, 70)); }
      else { const b = env.ac ? acBody() : battery(); b.scale.setScalar(.85); root.add(at(b, .9, 0, -11.6)); }
      if (!env.uno) root.add(tube([V(x, 1.45, -10.45), V(x - 1.6, 1.5, -10.4), V(-7.4, 2.2, -9.6), V(p.x - .3, TOP + 1.4, p.z - .7), V(p.x, TOP + .5, p.z)], .2, M.red, 50), tube([V(x, 1.45, -12.75), V(x - 3, 1.6, -12.8), V(-8.6, 2.2, -10.5), V(-8.2, TOP + 1.5, n.z - 1), V(n.x, TOP + .5, n.z)], .2, M.black, 60));
      for (const h of [p, n]) root.add(at(mesh(new T.CylinderGeometry(.27, .27, .95, 16), M.black), h.x, TOP + .48, h.z)); S.fixed = ['+1', '-1'];
    } else S.fixed = [];
    const lamps = [0, 1, 2].map(() => { const l = new T.PointLight(0xffffff, 0, 26, 1.6); root.add(l); return l; }); // luces fijas: cambiar su número obliga a recompilar
    const layer = new T.Group(); root.add(layer);
    const mg = new T.RingGeometry(.3, .5, 24); mg.rotateX(-Math.PI / 2);
    const ring = (c, n) => { const m = new T.InstancedMesh(mg.clone(), new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, depthTest: false }), n); m.frustumCulled = false; m.count = 0; m.renderOrder = 5; root.add(m); return ids => { m.count = ids.length; ids.forEach((id, i) => { const h = hole(id); m.setMatrixAt(i, m4.makeTranslation(h.x, TOP + .03, h.z)); }); m.instanceMatrix.needsUpdate = true; return m; }; };
    const rTarget = ring(0xff9d00, 60), rNet = ring(0x00b8c9, 20), rCur = ring(0xe8262d, 2), dotsN = 5; let views = [], cur = null, ghost = null, E = null, res = null, picked = [];
    const lab = tag(V(0, 0, 0), '', { cls: 'cursor' }); lab.e.hidden = true;
    const used = S.used = () => S.tool?.type === 'V' ? [] : [...S.fixed, ...S.parts.flatMap(pinsOf)];
    const volts = id => nfv(res.V(net(id))); let probe = null, drops = new Map(), puffs = [];
    const kill = g => { g.traverse(x => x.geometry?.dispose()); g.removeFromParent(); };
    let signs = [];
    S.draw = () => {
      views.forEach(v => kill(v.g)); E?.o.removeFromParent(); signs.forEach(s => { s.e.remove(); tagList.splice(tagList.indexOf(s), 1); });
      if (!S.parts.some(p => ['C', 'IC', 'MOT', 'CNT'].includes(p.type))) !S.env?.uno && !S.env?.ac && solve(S.parts, S.env); S.sim = res = simulate(S.parts, .004, S.env); res.run(.02); lamps.forEach(l => { l.intensity = 0; }); let li = 0; views = S.parts.map(p => { const g = placed(p); layer.add(g); if (g.userData.glow && !p.burnt && li < 3) { const l = lamps[li++]; l.color.set(g.userData.color); l.position.copy(g.userData.mid).y += 1.6; g.userData.bind(l); } if (S.seen && !S.seen.has(p) && !still) drops.set(p, 0); return { p, g, b: S.glows?.get(p) || 0 }; }); S.seen = new Set(S.parts);
      signs = S.parts.filter(polar).flatMap(p => [[p.a, '+'], [p.b, '−']].map(([h, s]) => tag(V(hole(h).x, TOP + .2, hole(h).z + .62), s, { cls: 'pol' + (s === '+' ? '' : ' neg') })));
      E = charges(Math.max(1, views.length * dotsN), .3); return res;
    };
    S.setTargets = ids => { S.targets = ids || []; rTarget(S.targets); };
    S.setXray = v => { S.xray = v; bb.userData.xray(v); };
    S.setNet = (n, c = 0x00d0e0) => { for (const [k, m] of bb.userData.clips) { m.material.emissive.set(k === n ? c : 0); m.material.emissiveIntensity = k === n ? 1 : 0; } rNet(n ? netHoles(n).map(h => h.id) : []); };
    S.unprobe = () => { if (probe) { probe.e.remove(); tagList.splice(tagList.indexOf(probe), 1); probe = null; } };
    S.setTool = t => { S.tool = t; S.legA = null; S.sel = null; cursor(null); marks(); };
    const marks = () => rCur([S.legA, cur].filter(Boolean));
    function cursor(id) {
      if (id === cur && id) return; cur = id; if (ghost) { kill(ghost); ghost = null; } lab.e.hidden = !id;
      if (id) { const h = hole(id); lab.pos.set(h.x, TOP + .1, h.z); const solid = SOLID[S.tool?.type], bad = !solid && S.tool?.type !== 'V' && S.legA && !fits(S.tool.type, S.legA, id); lab.e.textContent = S.tool?.type === 'V' ? `${holeName(id)}: ${volts(id)}` : bad ? 'No alcanza' : SOLID[S.tool?.type]?.row && S.tool.type !== 'BTN' ? 'Pata 1: ' + holeName(id).toLowerCase() : holeName(id); lab.e.classList.toggle('bad', !!bad); if (solid || (S.legA && !bad && id !== S.legA)) { ghost = placed({ ...S.tool, a: solid ? id : S.legA, b: solid ? undefined : id, tint: S.tool.tint ?? 0xffc71f }); root.add(ghost); } }
      marks(); S.onHover?.(id);
    }
    const nearest = p => { const q = onBoard(p); if (!q) return null; const u = S.mode === 'build' ? used() : []; const solid = SOLID[S.tool?.type]; let b = null, bd = solid ? 3.2 : 1.1; for (const h of S.env?.uno && !solid ? [...HOLES, ...PINS] : HOLES) { if (solid && !canSit(S.tool.type, h.id, u)) continue; const d = Math.hypot(h.x - q.x, h.z - q.z); if (d < bd && !u.includes(h.id) && h.id !== S.legA) { bd = d; b = h.id; } } return b; };
    const inBoard = p => { const q = onBoard(p); return q && Math.abs(q.x) < 8.6 && q.z < 8.6 && q.z > (S.env?.uno ? -19 : -8.6); };
    const drop = () => {
      if (!cur) return; const id = cur;
      if (S.mode === 'probe') { cursor(null); return S.onProbe(id); }
      if (S.tool.type === 'V') { cursor(null); if (!probe) { probe = tag(V(0, 0, 0), '', { cls: 'volt' }); } const h = hole(id); probe.id = id; probe.pos.set(h.x, TOP + .1, h.z); probe.e.textContent = volts(id); return S.onProbe?.(id, res.V(net(id))); }
      if (SOLID[S.tool.type]) { const part = { ...S.tool, a: id }; cursor(null); S.parts.push(part); S.tool = null; marks(); S.draw(); return S.onPlace?.(part); }
      if (!S.legA) { S.legA = id; cursor(null); return S.onLeg?.(id); }
      if (!fits(S.tool.type, S.legA, id)) { cursor(null); return S.onLeg?.(S.legA, 'far', id); }
      const part = { ...S.tool, a: S.legA, b: id }; S.legA = null; cursor(null); S.parts.push(part); S.tool = null; marks(); S.draw(); S.onPlace?.(part);
    };
    api.wantsAim = p => (S.mode === 'probe' || S.tool) && !S.locked && inBoard(p); api.move = p => cursor(p && nearest(p)); api.done = drop;
    api.pick = p => { if (S.mode !== 'build' || S.locked) return; let b = null, bd = 46; for (const v of views) for (const q of [v.g.userData.mid, ...pinsOf(v.p).map(h => V(hole(h).x, TOP + .6, hole(h).z))]) { const s = toPx(q), d = Math.hypot(s[0] - p[0], s[1] - p[1]); if (d < bd) { bd = d; b = v.p; } } S.sel = b; S.onSelect?.(b); };
    api.key = k => { // teclado: flechas para moverse por los agujeros, Enter para poner la pata
      if (S.locked || !(S.mode === 'probe' || S.tool)) return false; if (k === 'Enter' || k === ' ') { drop(); return true; }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (!d) return false; const rs = (S.env?.uno ? 'AD' : '') + '+-abcdefghij', u = S.mode === 'build' ? used() : [], name = (r, c) => 'AD'.includes(rs[r]) ? rs[r] + (c - 1) : rs[r] + c; // los pines cuentan desde 0
      let h = cur ? hole(cur) : hole('c3'), r = rs.indexOf(h.r), c = h.c + +'AD'.includes(h.r); do { r += d[1]; c += d[0]; if (r < 0 || r >= rs.length || c < 1 || c > 14 || !hole(name(r, c))) return true; } while (u.includes(name(r, c)) || name(r, c) === S.legA); cursor(name(r, c)); return true;
    };
    // el pulsador se oprime directamente en la escena
    api.press = p => { if (S.tool || S.mode !== 'build') return null; for (const v of views) if (v.p.type === 'BTN') { const s = toPx(v.g.userData.mid); if (Math.hypot(s[0] - p[0], s[1] - p[1]) < 34) return v.p; } return null; };
    api.setOn = (p, on) => { p.on = on; S.onPress?.(p, on); };
    const pt = V(0, 0, 0); let off = 0, live = 0, dusk = 0;
    tick = (dt, t) => {
      off += dt; const pulse = still ? .9 : .6 + .4 * Math.sin(t * 5); if (S.targets.length) rTarget(S.targets).material.opacity = pulse; let lit = 0; const nb = res.burned; res.run(dt); if (res.burned && !nb) { const hot = S.parts.filter(p => p.burnt); S.draw(); for (const v of views) if (hot.includes(v.p)) smoke(v.g.userData.mid); S.onBurn?.(); }
      if (probe) probe.e.textContent = volts(probe.id);
      puffs = puffs.filter(f => { f.t += dt; const k = f.t / 1.6; if (k >= 1) { f.s.removeFromParent(); return false; } f.s.position.y += dt * 2.2; f.s.position.x += f.x * dt; f.s.scale.setScalar(.5 + k * 3); f.s.material.opacity = .5 * (1 - k); return true; });
      views.forEach((v, i) => {
        const I = res.I.get(v.p) || 0, a = Math.abs(I);
        v.g.userData.press?.(v.p.on); v.g.userData.pull?.(v.p.pull); v.g.userData.spin?.(still ? 0 : dt * (v.p.w || 0) * 3.2); if (v.g.userData.shake) v.g.userData.shake(res.tone && !still ? .09 * Math.sin(t * 60) : a > .002 && res.dynamic ? .1 : 0); v.g.userData.turn?.(v.p.k ?? .5);
        if (v.g.userData.path) for (let k = 0; k < dotsN; k++) { let u = (k / dotsN + (still ? .1 : off * Math.min(.5, a * 25) * 3 / Math.max(2, v.g.userData.path.getLength()))) % 1; if (I < 0) u = 1 - u; v.g.userData.path.getPointAt(u, pt); E.set(i * dotsN + k, pt, a > .0004 && !res.short ? 1 : 0); }
        if (v.g.userData.glow && !v.p.burnt) { const b = I > .0002 ? Math.min(1.25, (I / .015) ** .55) : 0; v.b = (v.b || 0) + (b - (v.b || 0)) * Math.min(1, dt * (res.dynamic ? 22 : 7)); (S.glows ||= new Map()).set(v.p, v.b); v.g.userData.glow(v.b); lit = Math.max(lit, v.b); }
        const s = S.sel === v.p ? .35 + (still ? 0 : .12 * Math.sin(t * 7)) : 0; let fall = 0; if (drops.has(v.p)) { const k = drops.get(v.p) + dt * 3.4; if (k >= 1) drops.delete(v.p); else { drops.set(v.p, k); fall = 2.6 * (1 - k) * Math.abs(Math.cos(k * 4.2)); } } v.g.position.y = s + fall;
      }); dusk = res.dynamic ? Math.max(Math.min(1, lit), dusk - dt * .22) : Math.min(1, lit); if (S.uno) S.uno.userData.led(res.L13 ? 1 : 0); const ldr = S.parts.find(p => p.type === 'LDR'); nightTo = ldr ? Math.max(0, 1 - (ldr.k ?? .85) * 1.12) : dusk * .85; // el cuarto no parpadea con el LED
      live += dt; if (live > .09) { live = 0; S.onLive?.(res); }
    };
    const smoke = p => { if (still) return; for (let k = 0; k < 7; k++) { const s = new T.Sprite(puffMat()); s.position.copy(p).add(tmp.set((Math.random() - .5) * .8, Math.random() * .8, (Math.random() - .5) * .8)); s.scale.setScalar(.5); root.add(s); puffs.push({ s, t: -k * .09, x: Math.random() - .5 }); } };
    S.setXray(S.xray); S.draw(); S.solid = () => HOLES.filter(h => canSit(S.tool.type, h.id, used())).map(h => h.id); rTarget(S.targets);
    S.env?.uno && S.mode === 'build' ? frame(V(0, 1.2, -5), V(8.4, 1.2, 13.4), 0, .56) : S.mode === 'build' ? frame(V(-.2, 1.2, -3.1), V(8.2, 1.2, 11.2), 0, .62) : frame(V(0, 1.2, 0), V(8.2, 1.2, 8.2), 0, .5); sunBox(20); return S;
  }

  // ---------- escena: la ruta ----------
  let home = null; const TILT = .92; // ángulo sobre el suelo
  function route(o) { // o: { nodes:[{x,y,kind,st}], px, height, hero:{x,y,s} } en píxeles del contenido
    clear(); cam = orth; const S = o.px, sn = Math.sin(TILT), cs = Math.cos(TILT), P = (x, y) => V((x - o.w / 2) / S, 0, y / (S * sn)); home = { ...o, S, sn };
    const pts = o.nodes.map(n => P(n.x, n.y)); const spin = [];
    // el cable que une las paradas
    const seg = (a, b, live) => { const dz = (b.z - a.z) / 2, c = new T.CubicBezierCurve3(a.clone().setY(.45), V(a.x, .45, a.z + dz), V(b.x, .45, b.z - dz), b.clone().setY(.45)); root.add(tube(c, .42, live ? M.red : M.grey, 50)); return c; };
    const live = []; pts.slice(1).forEach((p, i) => { const c = seg(pts[i], p, i < o.reach); if (i < o.reach) live.push(c); });
    const make = { ...minis, bolt, omega, star, resistor: () => { const r = resistorPiece(470); r.scale.setScalar(.75); r.rotation.z = .35; return r; }, board: () => { const b = breadboard(); b.scale.setScalar(.26); b.rotation.x = .55; b.position.y = -1; const g = new T.Group(); g.add(b); return g; }, led: () => { const l = ledLoose('verde'); l.scale.setScalar(.5); l.position.y = -2.1; l.userData.glow(.5); const g = new T.Group(); g.add(l); return g; }, free: () => { const g = new T.Group(), a = ledBody('amarillo'), b = ledBody('verde'), r = resistorPiece(1000); a.scale.setScalar(.75); b.scale.setScalar(.75); r.scale.setScalar(.6); g.add(at(a, -.9, -.8, -.3), at(b, .9, -.8, -.3), at(r, 0, -1, 1.3)); return g; } };
    o.nodes.forEach((n, i) => {
      const g = new T.Group(); g.position.copy(pts[i]); root.add(g); const col = n.st === 'lock' ? mat(0xe2cd92) : n.st === 'done' ? M.white : mat(0x0e8290);
      g.add(at(mesh(new T.CylinderGeometry(2.7, 2.7, .9, 56), col), 0, .45, 0), at(mesh(new T.CylinderGeometry(2.25, 2.25, .2, 56), n.st === 'lock' ? mat(0xf0dfae) : M.white), 0, 1, 0));
      spin.push({ g, now: n.st === 'now', i, kind: n.kind, z: pts[i].z });
    });
    const L = lumi(); L.scale.setScalar(o.hero.s); L.position.copy(P(o.hero.x, o.hero.y)); const inner = new T.Group(); inner.add(...L.children); L.add(inner); inner.rotation.x = -.42; root.add(L);
    const deco = [chip, cap, () => at(resistorPiece(220), 0, .5, 0), () => { const g = new T.Group(); g.add(ledBody('verde')); return g; }, () => at(resistorPiece(10000), 0, .5, 0), cap, chip];
    (o.deco || []).forEach((d, i) => { const g = new T.Group(); g.add(deco[i % deco.length]()); g.scale.setScalar(d.s || 1); g.rotation.y = i * 1.3 + .4; g.position.copy(P(d.x, d.y)); root.add(g); });
    const E = live.length ? charges(live.length * 5, .3) : null, pt = V(0, 0, 0);
    tick = (dt, t) => { if (still) t = 0; inner.position.y = Math.abs(Math.sin(t * 2.2)) * .25; inner.rotation.z = Math.sin(t * 1.6) * .06; inner.rotation.y = Math.sin(t * .8) * .25;
      const mid = orth.position.z - 120 * Math.cos(TILT), reach = H / (S * sn) * .5 + 9; // solo se arma y se dibuja lo que está cerca de la pantalla
      spin.forEach(s => { const near = Math.abs(s.z - mid) < reach; s.g.visible = near; if (!near) return; if (!s.h) { const it = make[s.kind](); it.position.y += 3; s.h = new T.Group(); s.h.add(it); s.g.add(s.h); if (s.kind !== 'board') s.h.rotation.x = -.35; } s.h.rotation.y = Math.sin(t * .9 + s.i) * .45; if (s.now) s.h.position.y = .25 + .25 * Math.sin(t * 3); });
      live.forEach((c, i) => { if (Math.abs(pts[i].z - mid) > reach + 8) return; for (let k = 0; k < 5; k++) { c.getPoint((k / 5 + t * .12) % 1, pt); pt.y = .95; E.set(i * 5 + k, pt); } }); };
    orth.near = .1; sunBox(26); api.scroll();
  }
  function scroll() { if (!home) return; const { S, sn } = home, zc = (scrollY + H / 2) / (S * sn), D = 120; Object.assign(orth, { left: -W / 2 / S, right: W / 2 / S, top: H / 2 / S, bottom: -H / 2 / S, far: 300 }); orth.position.set(0, D * Math.sin(TILT), zc + D * Math.cos(TILT)); orth.lookAt(0, 0, zc); orth.updateProjectionMatrix(); sun.target.position.set(0, 0, zc); }

  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; R.setSize(W, H, false); if (home) scroll(); else fit(); }
  let last = 0;
  function loop(now) {
    if (!running) return; requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || 0), t = now / 1000; last = now; resize(); if (home) scroll();
    tick?.(dt, t); night += (nightTo - night) * Math.min(1, dt * 5); if (home) night = 0;
    sun.intensity = 2.4 * (1 - night * .82); scene.environmentIntensity = .75 * (1 - night * .72); scene.background.copy(home ? YEL : TEAL).lerp(NIGHT, home ? 0 : night);
    if (!home) { const k = still ? 1 : Math.min(1, dt * 14); for (const p of ['th', 'ph', 'zoom']) orb[p] += (orb.T[p] - orb[p]) * k; place(orb.d / orb.zoom); sun.target.position.copy(orb.tgt); }
    sun.position.copy(sun.target.position).add(tmp.set(-14, 34, 12)); sun.target.updateMatrixWorld();
    for (const { e, pos } of tagList) { if (e.hidden) continue; const [x, y] = toPx(pos); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
    R.render(scene, cam);
  }
  const api = { flow, comp, board, route, scroll, toPx, clear, start() { if (!running) { running = true; requestAnimationFrame(loop); } }, stop() { running = false; }, view(k) { if (k === 'top') { const f = orb.T.ph < .15; Object.assign(orb.T, f ? orb.home : { th: 0, ph: .06 }); } else orb.T.zoom *= k; clampOrb(); }, spin(dx) { orb.T.th += dx; }, get size() { return [W, H]; } };
  return api;
}
