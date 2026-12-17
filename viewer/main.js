import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CEIL, ROOMS, WALLS, ZONES, GUESTS, GARLANDS, layout, checks, seats, bbox, roomAt } from './data.js';
import { t, setLang } from './i18n.js';
import { planSVG, VB } from './svg.js';
import { refsHTML } from './refs.js';
import { BUILD, setTextures } from './build3d.js';
import pelican from './pelican.jpg'; import poster1 from './poster1.jpg'; import poster2 from './poster2.jpg'; import poster3 from './poster3.jpg';

const $ = (q) => document.querySelector(q);
const H = new URLSearchParams(location.hash.slice(1));
let L0 = 'en'; try { L0 = localStorage.getItem('flat-lang') || 'en'; } catch { /* storage unavailable */ }
const S = { mode: H.get('mode') || 'new', view: H.get('view') || '3d', cam: H.get('cam') || 'cabin', lang: H.get('lang') || L0, sel: null, guests: true, labels: true };
setLang(S.lang);
const SK = 'flat-moves-v3';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(SK)) || {}; } catch { /* storage unavailable */ }
const key = () => S.mode;
let items = [];
const load = () => { items = layout(S.mode); const m = saved[key()] || {}; for (const i of items) if (m[i.id]) Object.assign(i, m[i.id]); };

// ---------- 3D ----------
const stage = $('#stage');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { S.view = '2d'; $('[data-view="3d"]').disabled = true; $('[data-view="3d"]').title = t('Your browser does not support WebGL'); }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.05, 80);
let controls, world = new THREE.Group(), wallObjs = [], itemObjs = new Map();
const sun = new THREE.DirectionalLight('#fff1dc', 2.2), hemi = new THREE.HemisphereLight('#ffffff', '#b9a58c', 0.7);
const M = (c, r = 0.85, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.appendChild(renderer.domElement);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = 1.54; controls.minDistance = 0.3; controls.maxDistance = 26;
  controls.addEventListener('start', () => { fly = null; });
  sun.position.set(13, 14, 6); sun.target.position.set(5, 0, -1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(sun, sun.target, hemi, world);
  const L = new THREE.TextureLoader(), t = {};
  for (const [k, u] of Object.entries({ pelican, poster1, poster2, poster3 })) { t[k] = L.load(u); t[k].colorSpace = THREE.SRGBColorSpace; }
  setTextures(t);
}
const CAMS = {
  all: { n: 'Whole flat', room: null, p: [3.4, 14.5, 12.5], t: [3.2, 0, 3.4] },
  cabin: { n: 'Study: niche', room: 'cabinet', p: [0.85, 1.6, 3.35], t: [0.62, 0.95, 0.3], fov: 74 },
  niche: { n: 'Study: sofa wall', room: 'cabinet', p: [0.45, 1.7, 2.05], t: [1.85, 0.85, 3.7], fov: 76 },
  cabinet: { n: 'Study', room: ['cabinet', 'corridor', 'smallbalc'], p: [4.6, 6.2, 5.6], t: [0.9, 0.3, 1.9] },
  living: { n: 'Living room', room: 'living', p: [9.4, 6.8, 7.8], t: [5.2, 0.3, 4.0] },
  livin: { n: 'Living: from the balcony', room: 'living', p: [4.1, 1.65, 0.15], t: [5.1, 1.0, 5.5], fov: 74 },
  livback: { n: 'Living: from the kitchen', room: 'living', p: [6.3, 1.7, 7.2], t: [4.6, 0.95, 1.5], fov: 74 },
  bigbalc: { n: 'Big balcony', room: 'bigbalc', p: [4.9, 4.2, -4.6], t: [4.9, 0.6, -0.7] },
  bigin: { n: 'Big balcony inside', room: 'bigbalc', p: [3.95, 1.65, -0.5], t: [6.5, 0.7, -0.85], fov: 74 },
  smallin: { n: 'Small balcony inside', room: 'smallbalc', p: [-0.6, 1.65, 3.7], t: [-0.68, 0.75, 0.3], fov: 70 },
  smallbalc: { n: 'Small balcony', room: 'smallbalc', p: [-4.2, 4.6, 3.6], t: [-0.65, 0.4, 1.9] },
  bed: { n: 'Bedroom', room: 'bedroom', p: [2.9, 4.6, 10.4], t: [1.4, 0.3, 7.1] },
  bath: { n: 'Bathroom', room: ['bath', 'hall'], p: [1.6, 4.4, 7.6], t: [1.05, 0.3, 5.0] },
  child: { n: 'Kid’s room', room: 'child', p: [3.9, 5.6, 1.6], t: [1.0, 0.3, -1.8] },
};
let fly = null;
const goCam = (k, now) => {
  S.cam = k; const c = CAMS[k]; const asp = stage.clientWidth / stage.clientHeight || 1.4, f = c.fov ? 1 : Math.max(1, 1.25 / asp);
  const t = new THREE.Vector3(...c.t), p = new THREE.Vector3(...c.p).sub(t).multiplyScalar(f).add(t);
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(p); controls.target.copy(t); camera.fov = c.fov || 38; camera.updateProjectionMatrix(); fly = null; } else fly = { p0: camera.position.clone(), t0: controls.target.clone(), f0: camera.fov, p, t, f: c.fov || 38, s: performance.now() };
  vis();
};
const box = (x, y, z, w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w / 100, h / 100, d / 100), m); b.position.set(x / 100, (z + h / 2) / 100, y / 100); b.castShadow = b.receiveShadow = true; return b; };

function buildWorld() {
  if (!renderer) return;
  world.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && !Array.isArray(o.material)) o.material.dispose(); });
  world.clear(); wallObjs = []; itemObjs.clear();
  const night = S.mode === 'party';
  document.body.classList.toggle('night', night);
  scene.background = new THREE.Color(night ? '#161b24' : '#dfe6e2');
  renderer.toneMappingExposure = night ? 0.95 : 0.92; scene.environmentIntensity = night ? 0.2 : 0.45;
  sun.intensity = night ? 0.45 : 2.2; sun.color.set(night ? '#8fa8e0' : '#fff1dc'); hemi.intensity = night ? 0.35 : 0.7;
  for (const [k, r] of Object.entries(ROOMS)) {
    const sh = new THREE.Shape(r.poly.map(([x, y]) => new THREE.Vector2(x / 100, -y / 100)));
    const g = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), M(r.floor, 0.7)); g.rotation.x = -Math.PI / 2; g.position.y = -0.1; g.receiveShadow = true; g.userData.room = k; world.add(g); wallObjs.push({ floor: k, g });
    if (!r.closed) { // tile / plank seams
      const pts = [], P = r.poly, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), wood = k === 'bigbalc', sx = wood ? 1e9 : 80, sy = wood ? 18 : 80;
      const cut = (c, ax) => { const q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[ax] > c) !== (b[ax] > c)) q.push(a[1 - ax] + ((c - a[ax]) / (b[ax] - a[ax])) * (b[1 - ax] - a[1 - ax])); } return q.sort((a, b) => a - b); };
      for (let x = Math.min(...xs) + sx; x < Math.max(...xs); x += sx) { const q = cut(x, 0); for (let i = 0; i + 1 < q.length; i += 2) pts.push(x / 100, 0.002, q[i] / 100, x / 100, 0.002, q[i + 1] / 100); }
      for (let y = Math.min(...ys) + sy; y < Math.max(...ys); y += sy) { const q = cut(y, 1); for (let i = 0; i + 1 < q.length; i += 2) pts.push(q[i] / 100, 0.002, y / 100, q[i + 1] / 100, 0.002, y / 100); }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.Object3D()); const ln = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: wood ? '#5d3f2c' : '#96938b' })); world.add(ln); wallObjs.push({ floor: k, g: ln });
    }
  }
  for (const [k, r] of Object.entries(ROOMS)) if (!k.includes('balc')) { const sh = new THREE.Shape(r.poly.map(([x, y]) => new THREE.Vector2(x / 100, -y / 100))), g = new THREE.Mesh(new THREE.ShapeGeometry(sh), M('#f1ece3', 0.95, { side: THREE.DoubleSide })); g.rotation.x = -Math.PI / 2; g.position.y = CEIL / 100; world.add(g); wallObjs.push({ ceil: k, g }); }
  for (const w of WALLS) {
    const th = w.th || 12, top = w.low || CEIL, full = new THREE.Group(), low = new THREE.Group(), gl = M('#a9d3e0', 0.08, { transparent: true, opacity: 0.22, depthWrite: false }), wm = M(w.low ? '#c9cfcc' : '#f3efe7'), fr = M('#2b2e30', 0.5), dm = M('#ece8df', 0.5), dk = M('#3a3735', 0.6);
    const P = (a, b, z, h, m, t = th) => (w.o === 'h' ? box((a + b) / 2, w.f, z, b - a, h, t, m) : box(w.f, (a + b) / 2, z, t, h, b - a, m));
    let at = w.a;
    for (const o of [...(w.op || []), { a: w.b, b: w.b }]) {
      if (o.a > at) { full.add(P(at, o.a, 0, top, wm)); low.add(P(at, o.a, 0, 12, M('#4a5456'))); }
      if (o.b > o.a) {
        const ht = o.t === 'glass' ? 222 : o.t === 'win' ? 210 : 208; full.add(P(o.a, o.b, ht, top - ht, wm));
        if (o.t === 'win') {
          const sl = o.sill || 90, g = P(o.a, o.b, sl, 210 - sl, gl, 2); g.castShadow = false; full.add(P(o.a, o.b, 0, sl, wm), g, P(o.a, o.b, sl - 4, 4, fr, th + 2), P(o.a, o.b, 206, 4, fr, 7)); low.add(P(o.a, o.b, 0, 12, M('#4a5456')));
          full.add(P((o.a + o.b) / 2 - 3, (o.a + o.b) / 2 + 3, sl, 210 - sl, fr, 6));
        }
        if (o.t === 'glass') {
          const g = P(o.a, o.b, 4, ht - 6, gl, 2); g.castShadow = false; full.add(g);
          const n = o.slide ? [o.a, (o.a * 2 + o.b) / 3, (o.a + o.b * 2) / 3, o.b - 7] : [o.a, o.a + (o.b - o.a) * 0.66, o.b - 7];
          for (const q of n) full.add(P(q, q + 7, 0, ht, fr, 7)); full.add(P(o.a, o.b, ht - 8, 8, fr, 7), P(o.a, o.b, 0, 5, fr, 7)); low.add(P(o.a, o.b, 0, 6, fr, 7));
        }
        if (o.t === 'door') { const L = o.b - o.a, h = o.hinge === 'a' ? o.a + 2 : o.b - 2, open = !o.dark && !w.r.includes('child'), m = o.dark ? dk : dm; if (open) full.add(w.o === 'h' ? box(h, w.f + o.side * (L / 2 + 5), 1, 4, 203, L, m) : box(w.f + o.side * (L / 2 + 5), h, 1, L, 203, 4, m)); else full.add(P(o.a + 2, o.b - 2, 1, 203, m, 5)); }
      }
      at = o.b;
    }
    world.add(full, low); wallObjs.push({ w, full, low });
  }
  for (const i of items) {
    const g = (BUILD[i.kind] || BUILD.box)(i); g.position.set(i.x / 100, (i.z || 0) / 100, i.y / 100); g.rotation.y = (-i.rot * Math.PI) / 180;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; o.receiveShadow = true; o.userData.id = i.id; } });
    world.add(g); itemObjs.set(i.id, { i, g });
  }
  const bulb = (x, y, z, c, p, room, dist = 5, bare = 0) => { const l = new THREE.PointLight(c, p, dist, 1.6); l.position.set(x / 100, z / 100, y / 100); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: c })); if (!bare) l.add(b); world.add(l); wallObjs.push({ floor: room, g: l }); };
  // string lights: bulbs every 22 cm on a sagging wire through the given points
  const garland = (room, p) => { const bm = new THREE.MeshBasicMaterial({ color: '#ffd58a' }), bg = new THREE.SphereGeometry(0.022, 8, 6), pts = [], G = new THREE.Group(); for (let n = 0; n + 1 < p.length; n++) { const [a, b] = [p[n], p[n + 1]], L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), q = Math.max(1, Math.round(L / 22)); for (let e = 0; e <= q; e++) { const f = e / q, y = (a[2] + (b[2] - a[2]) * f - Math.sin(f * Math.PI) * L * 0.06) / 100, v = new THREE.Vector3((a[0] + (b[0] - a[0]) * f) / 100, y, (a[1] + (b[1] - a[1]) * f) / 100); pts.push(v); if (e) { const s = new THREE.Mesh(bg, bm); s.position.copy(v); s.position.y -= 0.03; G.add(s); } } } G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#3a3226' }))); world.add(G); wallObjs.push({ floor: room, g: G }); };
  const k = night ? 0.5 : 0.18;
  bulb(500, 230, 200, '#ffc27a', 7 * k, 'living'); bulb(530, 600, 185, '#ffb766', 7 * k, 'living'); bulb(150, 290, 228, '#ffd7a0', 6 * k, 'cabinet'); bulb(70, 80, 215, '#ffe2b8', 3 * k, 'cabinet'); bulb(150, 718, 215, '#ffd7a0', 5 * k, 'bedroom'); bulb(105, 506, 215, '#ffffff', 4 * k, 'bath');
  if (night) {
    bulb(335, 240, 130, '#ff9a4a', 4, 'living', 4, 1); bulb(128, 88, 122, '#ff7a2c', 4, 'cabinet', 3.5, 1); bulb(70, 14, 185, '#ff2a1c', 3, 'cabinet', 2.5, 1);
    for (const y of [110, 330, 560]) bulb(490, y, 215, '#ffc27a', 2.5, 'living', 5, 1);
    bulb(400, -60, 200, '#ffc27a', 3, 'bigbalc', 4, 1); bulb(580, -60, 200, '#ffc27a', 3, 'bigbalc', 4, 1); bulb(-66, 105, 60, '#ffb766', 2.5, 'smallbalc', 3); bulb(-40, 220, 200, '#ffc27a', 2.5, 'smallbalc', 4, 1);
    for (const [room, ...p] of GARLANDS) garland(room, p);
    if (S.guests) GUESTS.forEach(([x, y, st], n) => {
      const c = ['#c94f4f', '#e0a13a', '#3f7fa6', '#7c5aa6', '#d9d4c8', '#3d8f6f', '#b5637e'][n % 7], g = new THREE.Group(), sit = st || items.some((i) => i.seats && i.room !== 'bigbalc' && Math.hypot(i.x - x, i.y - y) < 30), h = sit ? 0.62 : 0.95;
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, h - 0.1, 6, 14), M(c)), hd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), M('#e2b794')); const base = sit ? 0.4 : 0.2; b.position.y = base + h / 2; hd.position.y = base + h + 0.24; b.castShadow = hd.castShadow = true; g.add(b, hd); g.position.set(x / 100, 0, y / 100); world.add(g);
      wallObjs.push({ floor: roomAt(x, y), g });
    });
  }
  vis(); labels();
}
// A wall between the camera and the room drops down so you can see in
function vis() {
  if (!renderer) return;
  const room = CAMS[S.cam].room, rs = room ? [].concat(room) : null, cx = camera.position.x * 100, cy = camera.position.z * 100, down = new Set(), inside = !!rs && camera.position.y < CEIL / 100 && rs.includes(roomAt(cx, cy));
  for (const o of wallObjs) {
    if (o.ceil) { o.g.visible = !!CAMS[S.cam].fov && rs.includes(o.ceil) && camera.position.y < CEIL / 100; continue; }
    if (o.floor !== undefined) { o.g.visible = !rs || rs.includes(o.floor); continue; }
    const { w, full, low } = o;
    if (!room) { full.visible = true; low.visible = false; full.scale.y = w.low ? 0.6 : 0.42; continue; }
    full.scale.y = 1; const mine = w.r.some((r) => rs.includes(r)), c = ROOMS[rs[0]].c, q = w.o === 'h' ? cy - c[1] : cx - c[0], f = w.f - (w.o === 'h' ? c[1] : c[0]);
    const hide = !inside && Math.sign(q) === Math.sign(f) && Math.abs(q) > Math.abs(f); full.visible = mine && !hide; low.visible = mine && hide;
    if (mine && hide) down.add(w.o === 'h' ? (f > 0 ? 'S' : 'N') : f > 0 ? 'E' : 'W');
  }
  for (const { i, g } of itemObjs.values()) g.visible = rs ? rs.includes(i.room) && !(i.on && down.has(i.on)) : !i.on || i.kind === 'tv';
}
// labels over the 3D view
const lab = $('#labels'); let labEls = [];
function labels() {
  lab.innerHTML = ''; labEls = [];
  if (S.view !== '3d' || !S.labels) return;
  for (const { i, g } of itemObjs.values()) { if (i.nolabel || !(i.st || (S.mode === 'party' && (i.food || i.coats)))) continue; const e = document.createElement('button'); e.className = 'tag ' + (i.st || ''); e.textContent = t(i.name); e.onclick = () => select(i.id); lab.appendChild(e); labEls.push({ e, i, g }); }
  if (S.mode === 'party') for (const z of ZONES) { const e = document.createElement('span'); e.className = 'tag zone'; e.textContent = t(z.name); e.style.background = z.c; lab.appendChild(e); labEls.push({ e, z }); }
}
const v = new THREE.Vector3();
function placeLabels() {
  const W = stage.clientWidth, Hh = stage.clientHeight, room = CAMS[S.cam].room, used = [];
  for (const { e, i, g, z } of labEls) {
    const on = z ? !room : room && g.visible; if (!on) { e.style.display = 'none'; continue; }
    if (z) v.set(z.x / 100, 1.5, z.y / 100); else v.set(i.x / 100, ((i.z || 0) + i.h * (i.on ? 0.5 : 1)) / 100 + 0.06, i.y / 100);
    v.project(camera); let x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * Hh; if (v.z > 1 || x < 0 || x > W || y < 0 || y > Hh) { e.style.display = 'none'; continue; }
    e.style.display = ''; const w = e.offsetWidth / 2 + 3; x = Math.max(w, Math.min(W - w, x));
    for (let n = 0; n < 8; n++) { const hit = used.find((u) => Math.abs(u.x - x) < u.w + w && Math.abs(u.y - y) < 27); if (!hit) break; y = hit.y - 28; }
    used.push({ x, y, w }); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
}
function resize() { if (!renderer) return; const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function tick() {
  requestAnimationFrame(tick); if (S.view !== '3d' || !renderer) return;
  if (fly) { const k = Math.min(1, (performance.now() - fly.s) / 900), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; camera.position.lerpVectors(fly.p0, fly.p, e); controls.target.lerpVectors(fly.t0, fly.t, e); camera.fov = fly.f0 + (fly.f - fly.f0) * e; camera.updateProjectionMatrix(); if (k === 1) fly = null; }
  controls.update(); vis(); renderer.render(scene, camera); placeLabels();
}

// ---------- 2D ----------
const plan = $('#plan');
const PV = { all: VB, cabinet: [-170, -60, 520, 500], cabin: [-170, -60, 520, 500], niche: [-170, -60, 520, 500], living: [280, -200, 560, 1060], livin: [280, -200, 560, 1060], livback: [280, -200, 560, 1060], bigbalc: [280, -200, 420, 300], bigin: [280, -200, 420, 300], smallin: [-170, -60, 520, 640], smallbalc: [-170, -60, 520, 640], bed: [-150, 560, 520, 330], bath: [-150, 380, 520, 300], child: [-140, -400, 480, 450] };
const draw = () => { if (S.view === '2d') plan.innerHTML = planSVG(items, S.mode, { interactive: true, sel: S.sel, vb: PV[S.cam] }); };
let drag = null;
const pt = (e) => { const s = plan.querySelector('svg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };
plan.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-id]'); if (!g) { select(null); return; } const i = items.find((k) => k.id === g.dataset.id); select(i.id); if (i.fixed) return; const p = pt(e); drag = { i, dx: i.x - p[0], dy: i.y - p[1], moved: 0 }; plan.setPointerCapture(e.pointerId); });
plan.addEventListener('pointermove', (e) => { if (!drag) return; const p = pt(e), x = Math.round(p[0] + drag.dx), y = Math.round(p[1] + drag.dy); if (x === drag.i.x && y === drag.i.y) return; drag.i.x = x; drag.i.y = y; drag.moved = 1; draw(); });
const drop = () => { if (drag && drag.moved) moved(drag.i); drag = null; };
plan.addEventListener('pointerup', drop); plan.addEventListener('pointercancel', drop);
function moved(i) { for (const [k, r] of Object.entries(ROOMS)) { const b = r.poly; let c = false; for (let a = 0, d = b.length - 1; a < b.length; d = a++) if (b[a][1] > i.y !== b[d][1] > i.y && i.x < ((b[d][0] - b[a][0]) * (i.y - b[a][1])) / (b[d][1] - b[a][1]) + b[a][0]) c = !c; if (c) i.room = k; } (saved[key()] ||= {})[i.id] = { x: i.x, y: i.y, rot: i.rot, room: i.room }; try { localStorage.setItem(SK, JSON.stringify(saved)); } catch { /* not critical */ } draw(); buildWorld(); side(); }
const rotate = () => { const i = items.find((k) => k.id === S.sel); if (i && !i.fixed) { i.rot = (i.rot + 90) % 360; moved(i); } };
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'r' || e.key.toLowerCase() === 'к') rotate(); const a = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key], i = items.find((k) => k.id === S.sel); if (a && i && !i.fixed && S.view === '2d') { e.preventDefault(); i.x += a[0]; i.y += a[1]; moved(i); } });
if (renderer) { let d0; const ray = new THREE.Raycaster(); renderer.domElement.addEventListener('pointerdown', (e) => { d0 = [e.clientX, e.clientY]; }); renderer.domElement.addEventListener('pointerup', (e) => { if (!d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 5) return; const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera); const h = ray.intersectObjects([...itemObjs.values()].filter((o) => o.g.visible).map((o) => o.g), true)[0]; select(h ? h.object.userData.id : null); }); }

// ---------- side panel ----------
const CH = {
  now: ['State on 17 Dec 2026. The new desk is in the niche, the sofa is on the poster wall.', 'The sofa arm covers more than half of the study balcony doorway.', 'The island stands in the middle of the kitchen, the grey armchair and the mirror in the walkways.', 'Plant shelf, surfboard and chairs take most of the big balcony.', 'The small balcony is used as storage.'],
  new: ['For everyday life after the party. The desk and the sofa already stand where you planned.', 'The sofa slides 58 cm away from the balcony door.', 'The open wooden shelf leaves. A closed wardrobe in the passage takes its things.', 'Wall dryer on the small balcony instead of the floor one.', 'Mirror goes flat by the entrance.'],
  party: ['The island stands lengthwise along the wall. The middle of the living room and kitchen is one empty floor.', 'Rug, armchairs, mirror and laundry leave the living room. The sofa slides to the window.', 'Kitchen counter is cleared of appliances: drinks at one end of the room, food at the other.', 'Big balcony is empty for standing. The wicker chairs move to the small one.', 'Study is the chill zone: sofa, grey armchair in the niche, racks behind a curtain.', "The kid's room is the shelter: keep its door unlocked and the way to it free. The cat stays there."],
};
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const cm = (v) => `${v}${v >= 120 ? '+' : ''} ${t('cm')}`;
function side() {
  const sel = items.find((i) => i.id === S.sel);
  let h = '';
  if (sel) h += `<section class="sel"><h2>${esc(t(sel.name))}</h2><p>${sel.w}×${sel.d}×${sel.h} ${t('cm')}${sel.fixed ? ', ' + t('fixed in place') : ''}</p>${sel.note ? `<p>${esc(t(sel.note))}</p>` : ''}${sel.fixed ? '' : S.view === '2d' ? `<button id="rot">${t('Rotate 90°')}</button>` : `<button id="to2d">${t('Move on the plan')}</button>`}</section>`;
  h += `<section><h2>${t({ now: "What's in the way", new: 'What changes', party: 'How it works' }[S.mode])}</h2><ul>${CH[S.mode].map((x) => `<li>${esc(t(x))}</li>`).join('')}</ul></section>`;
  h += `<section><h2>${t('Size checks')}</h2><dl>${checks(items, S.mode).map((c) => {
    const ok = c.ok ?? c.v >= c.min, txt = Array.isArray(c.txt) ? `${t(c.txt[0])}: ${c.txt[1].map(t).join(', ')}` : c.txt ? t(c.txt) : '';
    return `<div class="${ok ? 'ok' : 'bad'}"><dt>${t(c.t)}</dt><dd>${esc(txt || (c.unit === undefined && c.v < 30 ? t('almost blocked') : '') || `${c.sz ? `${c.v} ${t('m²')} (${c.sz} ${t('m')})` : c.unit === '' ? c.v : cm(c.v)}${ok ? '' : `, ${t('need')} ${c.min}`}`)}</dd></div>`;
  }).join('')}</dl></section>`;
  if (S.mode === 'party') h += `<section><h2>${t('Zones')}</h2><dl>${ZONES.map((z) => `<div><dt><i style="background:${z.c}"></i>${t(z.name)}</dt><dd>${t('standing')} ${z.stand}</dd></div>`).join('')}</dl><p>${t('Seats {s} in total, plus room for {n} people standing.', { s: seats(items), n: ZONES.reduce((s, z) => s + z.stand, 0) })}</p></section>`;
  h += `<section class="fine"><h2>${t('What is approximate')}</h2><p>${t('The plan answers the old question: 3.94 m along the balcony wall, so 3.8 m was right and 2.89 m was a measuring error.')}</p><p>${t('Walls follow the 2019 permit plan (flat 7-4-1). The study partition, the niche and the passage are drawn from your measurements: 3.0 × 2.0 m room, 1.6 m niche, 3.94 m along the balcony wall.')}</p><p>${t('Furniture sizes are estimated from the videos. Door positions inside the study and passage are assumed.')}</p><p>${t('From the photos of 17 Dec, not measured: the new desk is 130×65 cm, and the study balcony door opens outwards.')}</p></section>`;
  $('#side').innerHTML = h;
}
function select(id) { if (S.sel === id) return; S.sel = id; side(); draw(); if (id) $('#side').scrollTop = 0; }
$('#side').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'rot') rotate(); if (b.id === 'to2d') { S.view = '2d'; refresh(); } });
function refresh() {
  if (S.view === 'refs' && S.mode !== 'party') S.mode = 'party';
  load(); document.body.dataset.view = S.view;
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === S.mode);
  for (const b of document.querySelectorAll('[data-view]')) if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', b.dataset.view === S.view);
  for (const b of document.querySelectorAll('[data-cam]')) b.setAttribute('aria-pressed', b.dataset.cam === S.cam);
  $('#ll').hidden = S.view !== '3d'; $('#gl').hidden = S.mode !== 'party' || S.view !== '3d'; $('#reset').hidden = !saved[key()];
  $('#hint').textContent = t(S.view === '3d' ? 'Drag to orbit, wheel zooms, click shows the size' : 'Drag furniture, R rotates');
  setLang(S.lang); document.documentElement.lang = S.lang; document.title = t('Flat: now, new, party');
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === S.lang);
  for (const b of document.querySelectorAll('[data-cam]')) b.textContent = t(CAMS[b.dataset.cam].n);
  $('#refs').innerHTML = S.view === 'refs' ? refsHTML() : '';
  resize(); buildWorld(); draw(); side();
  history.replaceState(null, '', `#mode=${S.mode}&view=${S.view}&cam=${S.cam}&lang=${S.lang}`);
}
$('#cams').innerHTML = Object.entries(CAMS).map(([k, c]) => `<button data-cam="${k}">${c.n}</button>`).join('');
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.lang) { S.lang = d.lang; try { localStorage.setItem('flat-lang', S.lang); } catch { /* not critical */ } refresh(); } else if (d.go) { S.view = '3d'; S.mode = 'party'; if (renderer) goCam(d.go, true); else { S.cam = d.go; S.view = '2d'; } refresh(); } else if (d.mode) { S.mode = d.mode; if (S.view === 'refs') S.view = '3d'; S.sel = null; refresh(); } else if (d.view) { S.view = d.view; refresh(); if (renderer && S.view === '3d') goCam(S.cam, true); } else if (d.cam) { if (renderer) goCam(d.cam); else S.cam = d.cam; refresh(); } });
$('#guests').onchange = (e) => { S.guests = e.target.checked; buildWorld(); };
$('#lab').onchange = (e) => { S.labels = e.target.checked; labels(); };
$('#reset').onclick = () => { delete saved[key()]; try { localStorage.setItem(SK, JSON.stringify(saved)); } catch { /* not critical */ } refresh(); };
new ResizeObserver(resize).observe(stage);
if (!CAMS[S.cam]) S.cam = 'cabin';
refresh(); if (renderer) { resize(); goCam(S.cam, true); } tick();
