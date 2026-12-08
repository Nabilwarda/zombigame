// 3D preview renderer. It only draws the world from the game state (game.js still runs all the rules).
// Three.js (MIT) is vendored in /vendor. All shapes are built in code: no external model files.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import * as SU from './vendor/SkeletonUtils.js';
const G = window.ZR_GAME;
const NOMODEL = /[?&]primitives\b/.test(location.search);
const MODELS = {}, MINFO = {};
function loadModel(n) { return new Promise(res => new GLTFLoader().load('models/' + n + '.glb', g => { g.scene.updateMatrixWorld(true); const bn = {}; g.scene.traverse(o => { if (o.isBone) bn[o.name] = o; }); const wy = o => { const v = new THREE.Vector3(); o.getWorldPosition(v); return v.y; };
 const hd = wy(bn.Head), ft = Math.min(...['FootL', 'FootR', 'LegL_end', 'LegR_end', 'LegL', 'LegR'].filter(k => bn[k]).map(k => wy(bn[k]))); MINFO[n] = { h: Math.max(.01, (hd - ft) * 1.22), y0: ft - (hd - ft) * .03 }; MODELS[n] = g; res(); }, undefined, () => res())); }
if (!NOMODEL) Promise.all(['soldier', 'zombieA', 'zombieB'].map(loadModel)).then(() => { window.__modelsReady = Object.keys(MODELS).length; window.__minfo = MINFO; });
const U = 10, FW = 36; // 10 game pixels = 1 world unit
const cvs = document.createElement('canvas');
document.body.insertBefore(cvs, G.cv);
cvs.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false); cvs.addEventListener('webglcontextrestored', () => { try { location.reload(); } catch (_) {} }, false);
window.__ri = () => renderer.info.memory; window.__pmx = () => pm; window.__scene = () => scene; let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' }); } catch (e) { location.replace('2d.html' + location.search); throw e; }
renderer.useLegacyLights = true;
let SHADOWS = !/[?&]low\b/.test(location.search) && localStorage.getItem('zr_gfx') !== 'low';
const SH0 = true;
if (SH0) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, .5, 1, 400);
const LOW = !SHADOWS;
let lowMode0 = LOW;
let curW = 0, curH = 0, pr = Math.min(window.devicePixelRatio || 1, LOW ? 1 : 1.5);

const hemi = new THREE.HemisphereLight(0x9bb0d0, 0x2a2418, .9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, .9); sun.position.set(-16, 44, 44); scene.add(sun);
if (SH0) { sun.castShadow = SHADOWS; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 40; sc.bottom = -40; sc.near = 5; sc.far = 120; sun.shadow.bias = -.0006; sun.target.position.set(0, 0, 32); scene.add(sun.target); }
const plight = new THREE.PointLight(0xffd9a0, 1.1, 30, 1.5); scene.add(plight);
const boomL = new THREE.PointLight(0xff9a3a, 0, 40, 1.2); scene.add(boomL);
const flashL = new THREE.PointLight(0xffc860, 0, 16, 1.5); scene.add(flashL);

/* ---------- helpers ---------- */
const matCache = {};
const mat = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, flatShading: true, roughness: .85, metalness: .05 }, o || {}))); };
const box = (w, h, d, c, o) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o));
const sph = (r, c, o, seg) => new THREE.Mesh(new THREE.SphereGeometry(r, seg || 10, seg || 8), mat(c, o));
function limb(w, h, d, c, px, py, pz) { const p = new THREE.Group(); p.position.set(px, py, pz); const m = box(w, h, d, c); m.position.y = -h / 2; p.add(m); return p; }
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
const GLOW = glowTex();
const shadowMat = new THREE.MeshBasicMaterial({ map: GLOW, transparent: true, opacity: .55, color: 0x000000, depthWrite: false });
const shadowGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const addShadow = (g, r) => { if (SH0) { g.traverse(m => { if (m.isMesh && !m.userData.keep) m.castShadow = true; }); } 
   const s = new THREE.Mesh(shadowGeo, shadowMat); s.userData.keep = 1; s.visible = !SHADOWS; s.scale.set(r * 2.6, 1, r * 2.6); s.position.y = .04; g.add(s); };

/* ---------- ground and sides per biome ---------- */
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
function groundTex(k) {
  const b = k % 3, snow = k >= 3;
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), R = rng(77 + b * 13);
  const base = snow ? ['#8d96a4', '#9aa7a4', '#a39c98'][b] : ['#3b4048', '#3a4a2b', '#4b423a'][b]; g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 5200; i++) { const v = R(); g.fillStyle = v < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.05)'; g.fillRect(R() * 512, R() * 1024, 1 + R() * 3, 1 + R() * 3); }
  if (b === 0) { g.fillStyle = '#2a2e35'; g.fillRect(0, 0, 40, 1024); g.fillRect(472, 0, 40, 1024); g.fillStyle = '#5a5f68'; g.fillRect(40, 0, 4, 1024); g.fillRect(468, 0, 4, 1024); g.fillStyle = 'rgba(230,200,80,.85)'; for (let y = 20; y < 1024; y += 128) g.fillRect(250, y, 12, 70); g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 60; y < 1024; y += 256) { g.fillRect(100, y, 8, 80); g.fillRect(404, y, 8, 80); } }
  else if (b === 1) { g.fillStyle = '#5a4a32'; g.beginPath(); g.moveTo(190, 0); for (let y = 0; y <= 1024; y += 64) g.lineTo(190 + Math.sin(y / 160) * 34, y); for (let y = 1024; y >= 0; y -= 64) g.lineTo(330 + Math.sin(y / 160) * 34, y); g.closePath(); g.fill(); for (let i = 0; i < 260; i++) { g.fillStyle = R() < .5 ? 'rgba(70,110,50,.5)' : 'rgba(30,60,30,.5)'; g.beginPath(); g.arc(R() * 512, R() * 1024, 2 + R() * 6, 0, 6.3); g.fill(); } }
  else { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); } for (let y = 0; y <= 1024; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } g.fillStyle = 'rgba(230,180,40,.8)'; for (let y = 0; y < 1024; y += 64) { g.fillRect(0, y, 14, 32); g.fillRect(498, y, 14, 32); } }
  if (snow) { for (let i = 0; i < 2500; i++) { g.fillStyle = 'rgba(255,255,255,' + (.15 + R() * .35) + ')'; g.beginPath(); g.arc(R() * 512, R() * 1024, 1 + R() * 4, 0, 6.3); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const PALS = { sky: 0, fog: 0x2a3650, hemi: 0xc0d4ff, amb: 1.0 };
const PAL = [{ sky: 0x0a1020, fog: 0x1a2438, hemi: 0x8fa6d0, amb: .8 }, { sky: 0x06120c, fog: 0x10281c, hemi: 0x8fd0a0, amb: .75 }, { sky: 0x140a06, fog: 0x2e1c12, hemi: 0xd0a080, amb: .85 }];
const groundTexs = [], GLEN = 120;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, GLEN).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1 }));
ground.position.set(0, 0, 40); ground.receiveShadow = SHADOWS; scene.add(ground);
const sideGroup = new THREE.Group(); scene.add(sideGroup); let sideBiome = -1, sideW = 0; const sides = [];
let snowNow = false;
const BTEX = {};
function wallTex(style, v) {
  const k = style + v; if (BTEX[k]) return BTEX[k];
  const R = rng(900 + v * 17 + style.length), cols = 3 + (v % 3), rows = 7 + (v % 5), c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  const walls = { city: ['#6b7280', '#7a6a58', '#566070', '#8a7a68', '#5e6a62', '#74645a'], brick: ['#7a4a3a', '#6a4034', '#8a5a44', '#5a4038', '#74503c', '#664a40'] }[style];
  g.fillStyle = walls[v % walls.length]; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'; g.fillRect(R() * 128, R() * 256, 1 + R() * 3, 1 + R() * 3); }
  const cw = 128 / cols, ch = 256 / rows;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const x = q * cw + cw * .2, y = r * ch + ch * .22, w = cw * .6, h = ch * .56, t = R();
    if (r === rows - 1) { g.fillStyle = '#2a2622'; g.fillRect(x, y + h * .2, w, h * .8); continue; }
    if (t < .16) { g.fillStyle = '#ffd98a'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, w, h * .3); }
    else if (t < .26) { g.fillStyle = '#0a0c10'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(180,200,220,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .6, y + h); g.moveTo(x + w, y + h * .1); g.lineTo(x + w * .3, y + h * .7); g.stroke(); }
    else if (t < .34) { g.fillStyle = '#5a4022'; g.fillRect(x, y, w, h); g.fillStyle = '#3a2a16'; g.fillRect(x, y + h * .3, w, h * .1); g.fillRect(x, y + h * .65, w, h * .1); }
    else { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#6a8aa8'); gr.addColorStop(1, '#2a3a50'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * .5, y); g.lineTo(x + w * .75, y); g.lineTo(x + w * .25, y + h); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 1, y + h, w + 2, 2.5); g.strokeStyle = 'rgba(20,20,24,.7)'; g.lineWidth = 1.2; g.strokeRect(x, y, w, h);
  }
  for (let i = 0; i < 6; i++) { const gr = g.createLinearGradient(0, 0, 0, 90); const x0 = R() * 128; gr.addColorStop(0, 'rgba(10,10,10,.28)'); gr.addColorStop(1, 'rgba(10,10,10,0)'); g.fillStyle = gr; g.fillRect(x0, 0, 4 + R() * 10, 90 + R() * 80); }
  const gb = g.createLinearGradient(0, 200, 0, 256); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gb; g.fillRect(0, 200, 128, 56);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; BTEX[k] = t; return t;
}
function makeBuilding(R, style, snow) {
  const grp = new THREE.Group(), v = Math.floor(R() * 6), tex = wallTex(style, v);
  const shape = R(); const w = 4.5 + R() * 4, d = 5 + R() * 4, h = 6 + R() * 12;
  const side = new THREE.MeshStandardMaterial({ map: tex, roughness: .9, flatShading: true }), roofM = mat(snow ? '#e8eef4' : '#3a3d42');
  const mk = (bw, bh, bd, ruined) => { const geo = new THREE.BoxGeometry(bw, bh, bd, 4, 1, 4); if (ruined) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > bh / 2 - .01) p.setY(i, bh / 2 - R() * bh * .22); geo.computeVertexNormals(); } const m = new THREE.Mesh(geo, [side, side, roofM, roofM, side, side]); m.castShadow = SH0; return m; };
  const ruinedChance = style === 'city' ? .38 : .2, ruined = R() < ruinedChance;
  const b1 = mk(w, h, d, ruined); b1.position.y = h / 2; grp.add(b1); let top = h;
  if (!ruined && shape < .35) { const h2 = 2 + R() * 3, b2 = mk(w * .65, h2, d * .65, false); b2.position.y = h + h2 / 2; grp.add(b2); top = h + h2; }
  else if (shape > .7) { const h3 = h * (.5 + R() * .3), w3 = w * .8, b3 = mk(w3, h3, d * .9, ruined && R() < .5); b3.position.set((R() < .5 ? -1 : 1) * (w * .5 + w3 * .3), h3 / 2, d * .15); grp.add(b3); }
  if (!ruined) {
    for (let k = 0; k < 2; k++) { const ac = box(1.1, .7, 1.1, '#8a9096'); ac.position.set((R() - .5) * w * .6, top + .35, (R() - .5) * d * .6); ac.castShadow = SH0; grp.add(ac); const fan = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .08, 10), mat('#2a2e34')); fan.position.set(ac.position.x, top + .72, ac.position.z); grp.add(fan); }
    if (R() < .45) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 1.4, 10), mat('#6a4a32')); tk.position.set(w * .2, top + 1.9, -d * .2); tk.castShadow = SH0; grp.add(tk); const cone = new THREE.Mesh(new THREE.ConeGeometry(.8, .5, 10), mat('#4a3424')); cone.position.set(w * .2, top + 2.85, -d * .2); grp.add(cone); for (const [lx, lz] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) { const lg = box(.08, 1.2, .08, '#2a2a2a'); lg.position.set(w * .2 + lx, top + .6, -d * .2 + lz); grp.add(lg); } }
    if (R() < .5) { const an = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 3.2, 5), mat('#202226')); an.position.set(-w * .25, top + 1.6, d * .2); grp.add(an); const lt = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff2020 })); lt.position.set(-w * .25, top + 3.2, d * .2); grp.add(lt); }
    const cor = box(w + .3, .35, d + .3, snow ? '#f2f6fa' : '#55595f'); cor.position.y = top + .05; grp.add(cor);
    const aw = box(w * .5, .25, .9, ['#a03030', '#2a6a8a', '#3a7a3a'][Math.floor(R() * 3)]); aw.position.set(0, 2.2, d / 2 + .45); aw.rotation.x = .35; grp.add(aw);
  } else {
    for (let k = 0; k < 5; k++) { const rb = box(.3 + R() * .9, .3 + R() * .7, .3 + R() * .9, ['#6a6a68', '#55504a', '#7a7468'][k % 3]); rb.position.set((R() - .5) * w * 1.3, .4, (R() - .5) * d * 1.3 + (R() < .5 ? d * .55 : -d * .55)); rb.rotation.set(R(), R() * 3, R()); grp.add(rb); }
    for (let k = 0; k < 4; k++) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.2 + R() * 1.6, 4), mat('#5a3a28')); rod.position.set((R() - .5) * w * .8, h - .4 + R() * .4, (R() - .5) * d * .8); rod.rotation.set((R() - .5) * .5, 0, (R() - .5) * .5); grp.add(rod); }
    const sc = box(w * .9, .12, d * .9, '#18181a'); sc.position.y = h - .5; grp.add(sc);
    if (R() < .6) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xff7a1a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.set(5, 5, 1); f.position.set((R() - .5) * w * .5, h - .6, 0); f.userData.fire = 1; grp.add(f); const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0x222222, transparent: true, opacity: .5, depthWrite: false })); sm.scale.set(6, 8, 1); sm.position.set(f.position.x, h + 2.5, 0); grp.add(sm); }
  }
  if (style === 'brick' && !ruined) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(.7, .95, 6 + R() * 4, 8), mat('#6a4a3c')); ch.position.set(w * .25, top + 3.5, d * .2); ch.castShadow = SH0; grp.add(ch); const band = new THREE.Mesh(new THREE.TorusGeometry(.78, .08, 5, 12).rotateX(Math.PI / 2), mat('#d8d0c0')); band.position.set(w * .25, top + 6.5, d * .2); grp.add(band); }
  grp.userData.top = h; return grp;
}
function buildSides(b) {
  for (const s of sides) sideGroup.remove(s.m); sides.length = 0; const R = rng(5 + b);
  for (let i = 0; i < 28; i++) {
    const left = i % 2 === 0, z0 = (i >> 1) * (GLEN / 14), x = (left ? -1 : 1) * (G.W / 20 + 1.6 + R() * 3); let m;
    if (b === 0) { m = makeBuilding(R, 'city', snowNow); m.rotation.y = left ? .05 : -.05; }
    else if (b === 1) { m = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 3, 6), mat('#4a3622')); tr.position.y = 1.5; m.add(tr); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.6 - k * .6, 3.2, 7), mat(snowNow ? ['#d8e4ee', '#e6eef6', '#f4f8fc'][k] : ['#1f4a2a', '#265a32', '#2e6a3a'][k])); c.position.y = 3.4 + k * 1.8; m.add(c); } m.scale.setScalar(.9 + R() * .8); }
    else { const t = R() < .4; if (!t && R() < .75) { m = makeBuilding(R, 'brick', snowNow); } else if (t) { m = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 7 + R() * 4, 12), mat('#7a7468', { metalness: .4 })); m.position.y = 4; } else { const h = 4 + R() * 6; m = box(5, h, 7, '#5a4a40'); m.position.y = h / 2; const ch = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 4, 6), mat('#3a3430')); ch.position.set(1, h / 2 + 2, 0); m.add(ch); } }
    m.position.x = x; sideGroup.add(m); sides.push({ m, z0, y: m.position.y });
  }
  sideBiome = b; sideW = G.W;
}
function setBiome(k) {
  const b = k % 3; snowNow = k >= 3; if (!groundTexs[k]) groundTexs[k] = groundTex(k);
  ground.material.map = groundTexs[k]; ground.material.needsUpdate = true; groundTexs[k].repeat.set(3, 3);
  const p = snowNow ? PALS : PAL[b]; scene.background = new THREE.Color(p.fog); scene.fog = new THREE.Fog(p.fog, 70, 150); hemi.color.setHex(p.hemi); hemi.intensity = p.amb; buildSides(b); sideBiome = k;
}

/* ---------- characters ---------- */
const HERO = { ranger: ['#4f7a4a', '#6fd36a'], sapper: ['#b9772c', '#ff9a2a'], warden: ['#4f78a6', '#4ab8ff'], medic: ['#d8e4e6', '#37e07a'], marksman: ['#8a7a4a', '#ffb030'], pyro: ['#c0481a', '#ff5a1a'], ghost: ['#4a3a90', '#b080ff'] };
const HELM = ['#3e4a28', '#6c8a58', '#7a8794', '#3c424c', '#4a4f5c'];
function makePlayer() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const o = { g, body };
  o.legL = limb(.75, 1.7, .85, '#2e3a2e', -.45, 1.7, 0); o.legR = limb(.75, 1.7, .85, '#2e3a2e', .45, 1.7, 0); body.add(o.legL, o.legR);
  o.torso = box(1.9, 1.9, 1.15, '#4f7a4a'); o.torso.position.y = 2.65; body.add(o.torso);
  o.pack = box(1.3, 1.4, .7, '#26301f'); o.pack.position.set(0, 2.7, -.9); body.add(o.pack);
  o.head = sph(.62, '#d9a97a'); o.head.position.y = 4.1; body.add(o.head);
  o.helm = new THREE.Mesh(new THREE.SphereGeometry(.72, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3e4a28')); o.helm.position.y = 4.15; body.add(o.helm);
  o.band = box(1.3, .18, 1.3, '#6fd36a'); o.band.position.y = 4.05; body.add(o.band);
  o.armL = limb(.5, 1.6, .5, '#4f7a4a', -1.2, 3.45, 0); o.armR = limb(.5, 1.6, .5, '#4f7a4a', 1.2, 3.45, 0); o.armL.rotation.x = o.armR.rotation.x = -1.35; body.add(o.armL, o.armR);
  o.gunG = new THREE.Group(); o.gunG.position.set(0, 3.0, 1.2); body.add(o.gunG); o.wep = ''; addShadow(g, 1.1); o.key = ''; return o;
}
const GM = { pistol: [[.3, .4, 1.4, 0, 0, .5]], smg: [[.4, .5, 1.9, 0, 0, .7], [.25, .8, .3, 0, -.5, .2]], shotgun: [[.45, .45, 2.8, 0, 0, 1.1], [.3, .3, 1.6, 0, -.3, 1.1]], rifle: [[.4, .5, 3.0, 0, 0, 1.2], [.3, .35, .8, 0, .4, .3]], laser: [[.6, .6, 2.4, 0, 0, .9], [.2, .2, 1.4, 0, 0, 2.2]], rocket: [[.9, .9, 2.8, 0, 0, 1.0], [1.1, 1.1, .6, 0, 0, 2.4]], minigun: [[.35, .35, 2.6, -.35, 0, 1.2], [.35, .35, 2.6, .35, 0, 1.2], [.35, .35, 2.6, 0, .35, 1.2], [.9, .9, 1.0, 0, 0, 0]] };
GM.revolver = [[.35, .45, 1.6, 0, 0, .6]]; GM.flamer = [[.7, .7, 2.2, 0, 0, .9], [.3, .3, .8, 0, .5, .3]]; GM.arc = [[.5, .5, 1.8, 0, 0, .7], [.2, .2, 1.2, 0, 0, 1.6]]; GM.grenadel = [[.8, .8, 1.8, 0, 0, .8]]; GM.sniper = [[.35, .4, 3.4, 0, 0, 1.4], [.25, .35, 1, 0, .4, .3]];
function setGun(o, w) {
  if (o.wep === w) return; o.wep = w; while (o.gunG.children.length) o.gunG.remove(o.gunG.children[0]);
  const c = G.WEAPONS[w].col; o.gunMats = [];
  GM[w].forEach((p, i) => { const m = box(p[0], p[1], p[2], i === 0 ? c : '#2a2e36', i === 0 ? { emissive: c, emissiveIntensity: .25, roughness: .5, metalness: .3 } : { metalness: .4 }); m.position.set(p[3], p[4], p[5]); o.gunG.add(m); });
}
function setPlayerLook(o, ch, gear) {
  const key = ch + '|' + gear.helm + '|' + gear.vest + '|' + gear.pack; if (o.key === key) return; o.key = key;
  const pal = HERO[ch] || HERO.ranger, vs = ['#6a7a4a', '#58704a', '#56626e', '#454d5a', '#2f3542'][gear.vest];
  const shirt = ch === 'ranger' ? vs : ch === 'sapper' && gear.vest < 2 ? '#b9772c' : ch === 'warden' && gear.vest < 2 ? '#4f78a6' : vs;
  o.torso.material = mat(shirt); o.armL.children[0].material = o.armR.children[0].material = mat(shirt);
  o.helm.material = mat(HELM[gear.helm], gear.helm >= 3 ? { metalness: .5, roughness: .45 } : undefined); o.band.material = mat(pal[1], { emissive: pal[1], emissiveIntensity: .25 });
  o.pack.scale.set(1 + gear.pack * .25, 1 + gear.pack * .2, 1 + gear.pack * .4);
}
const flashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
function setFlash(o, on) { if (o.fl === on) return; o.fl = on; o.g.traverse(m => { if (m.isMesh && m.userData.keep !== 1) { if (!m.userData.mo) m.userData.mo = m.material; m.material = on ? flashMat : m.userData.mo; } }); }
function inst(name, height, tint, tintMat) {
  const g = MODELS[name], info = MINFO[name], sc = SU.clone(g.scene), wrap = new THREE.Group(), k = height / info.h;
  sc.scale.multiplyScalar(k); sc.position.y = -info.y0 * k; wrap.add(sc);
  sc.traverse(m => { if (m.isMesh) { m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); m.frustumCulled = false; m.castShadow = SH0; m.userData.mo = m.material; if (tint) { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach(x => { if (!tintMat || x.name === tintMat) x.color.lerp(new THREE.Color(tint), tintMat ? .85 : .35); }); } } });
  const mixer = new THREE.AnimationMixer(sc), acts = {};
  for (const c of g.animations) acts[c.name] = mixer.clipAction(c);
  const o = { g: wrap, sc, mixer, acts, cur: '', m: true };
  o.play = (n, fade = .15, once) => { if (o.cur === n || !acts[n]) return; const a = acts[n]; if (once || !a.isRunning()) a.reset(); else { a.enabled = true; a.setEffectiveWeight(1); } if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } a.play(); if (o.cur && acts[o.cur]) acts[o.cur].crossFadeTo(a, fade, false); o.cur = n; };
  return o;
}
const WEPMESH = { pistol: 'Pistol', smg: 'SMG', shotgun: 'Shotgun', rifle: 'AK', laser: 'Sniper_2', rocket: 'RocketLauncher', minigun: 'ShortCannon', revolver: 'Revolver', sniper: 'Sniper', grenadel: 'GrenadeLauncher', arc: 'Revolver_Small', flamer: 'ShortCannon' };
function setModelGun(o, w) { if (o.wep === w) return; o.wep = w; o.sc.traverse(m => { if (m.name && Object.values(WEPMESH).concat(['Sniper', 'GrenadeLauncher', 'Revolver', 'Revolver_Small', 'Shovel', 'Knife_1', 'Knife_2']).includes(m.name)) m.visible = (m.name === WEPMESH[w]); }); }
const SK = { walker: '#7e9f5c', runner: '#8aa860', brute: '#7a6a8a', bloater: '#9bbf55', crawler: '#8f9f7a', spitter: '#b6c25a', boss: '#8a2a2a' };
const SH = ['#5a6b86', '#7a4a3a', '#4a5a3a', '#6a6a70', '#8a7a5a'];

/* ---------- skins (character accessories + weapon finishes) ---------- */
const V3 = THREE.Vector3;
const SKD = G.SKD;
function applyCharSkin(o, def) {
  if (!def || !def.m) return;
  o.sc.traverse(m => { if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => {
    if (x.name === 'Character_Main') { x.color.set(def.m); if (def.metal) { x.metalness = def.metal; x.roughness = .32; } if (def.em) { x.emissive.set(def.em[0]); x.emissiveIntensity = def.em[1]; x.userData.em0 = x.emissive.clone().multiplyScalar(def.em[1]); x.emissiveIntensity = 1; } }
    if (x.name === 'Pants' && def.p) x.color.set(def.p);
  }); });
}
const smat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .45, metalness: .35 }, o || {}));
const emat = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k || 1.2, roughness: .3, metalness: 0 });
function addAcc(o, def) {
  if (!def || !def.acc) return;
  o.mixer.update(0); o.g.updateMatrixWorld(true);
  let head, torso, shL, shR; o.sc.traverse(n => { if (!n.isBone) return; if (n.name === 'Head' && !head) head = n; if (n.name === 'Torso' && !torso) torso = n; if (n.name === 'ShoulderL') shL = n; if (n.name === 'ShoulderR') shR = n; });
  if (!head || !torso) return;
  const hp = head.getWorldPosition(new V3()), tp = torso.getWorldPosition(new V3());
  const put = (bone, mesh, x, y, z, rx, ry, rz) => { mesh.position.set(x, y, z); mesh.rotation.set(rx || 0, ry || 0, rz || 0); mesh.castShadow = SH0; mesh.frustumCulled = false; o.g.add(mesh); o.g.updateMatrixWorld(true); bone.attach(mesh); return mesh; };
  const HY = hp.y, hz = hp.z;
  for (const [t, c] of def.acc) {
    if (t === 'helmet') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.16, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), smat(c)); dome.scale.set(1, .95, 1.06); put(head, dome, hp.x, HY + .82, hz + .08);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.14, .08, 8, 30), smat(c, { roughness: .35 })); put(head, rim, hp.x, HY + .82, hz + .08, Math.PI / 2, 0, 0);
      const peak = new THREE.Mesh(new THREE.BoxGeometry(1.3, .09, .55), smat(c)); put(head, peak, hp.x, HY + .9, hz + 1.2, .18, 0, 0);
    } else if (t === 'hood') {
      const hd = new THREE.Mesh(new THREE.SphereGeometry(1.22, 24, 16, 0, Math.PI * 2, 0, Math.PI * .74), smat(c, { roughness: .85, metalness: 0 })); hd.scale.set(1, 1, 1.08); put(head, hd, hp.x, HY + .78, hz - .05);
      const pt = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.3, 10), smat(c, { roughness: .85, metalness: 0 })); put(head, pt, hp.x, HY + .75, hz - 1.15, -1.3, 0, 0);
    } else if (t === 'visor') {
      const v = new THREE.Mesh(new THREE.BoxGeometry(1.2, .3, .25), emat(c, 1.5)); put(head, v, hp.x, HY + .66, hz + 1.0);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 })); gl.scale.set(2.6, 1.5, 1); put(head, gl, hp.x, HY + .66, hz + 1.2);
    } else if (t === 'band') {
      const b = new THREE.Mesh(new THREE.TorusGeometry(1.0, .13, 8, 26), smat(c, { roughness: .8, metalness: 0 })); put(head, b, hp.x, HY + .95, hz + .08, Math.PI / 2, 0, 0);
      const k = new THREE.Mesh(new THREE.BoxGeometry(.24, .8, .14), smat(c, { roughness: .8, metalness: 0 })); put(head, k, hp.x - .95, HY + .6, hz - .55, 0, 0, .3);
    } else if (t === 'crest') {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(.18, .8, 1.5), smat(c, { roughness: .6 })); put(head, cr, hp.x, HY + 2.0, hz + .0, .1, 0, 0);
    } else if (t === 'cape') {
      const cp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.5, 1, 4), new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: .05, side: THREE.DoubleSide })); put(torso, cp, tp.x, tp.y - .7, tp.z - .62, -.14, 0, 0);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(1.7, .16, .2), smat('#d8b030', { metalness: .8 })); put(torso, fl, tp.x, tp.y + .52, tp.z - .55);
    } else if (t === 'pack') {
      const pk = new THREE.Mesh(new THREE.BoxGeometry(.95, 1.25, .5), smat(c, { roughness: .8, metalness: .1 })); put(torso, pk, tp.x, tp.y - .15, tp.z - .62);
      for (const sx of [-1, 1]) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1.1, 12), smat('#8a8f98', { metalness: .7 })); put(torso, tk, tp.x + sx * .62, tp.y - .1, tp.z - .62); }
    } else if (t === 'spikes') {
      for (const [sh, sx] of [[shL, 1], [shR, -1]]) if (sh) { const sp = sh.getWorldPosition(new V3()); const cn = new THREE.Mesh(new THREE.ConeGeometry(.2, .95, 8), smat(c, { roughness: .4 })); put(sh, cn, sp.x + sx * .42, sp.y + .55, sp.z, 0, 0, -sx * .45); const pd = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), smat('#3a1013')); put(sh, pd, sp.x + sx * .35, sp.y + .05, sp.z, 0, 0, -sx * .35); }
    } else if (t === 'aura') {
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.85, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); ring.position.y = .08; ring.userData.keep = 1; o.g.add(ring);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .35 })); gl.scale.set(6, 6, 1); gl.position.y = 2.2; gl.userData.keep = 1; o.g.add(gl);

    } else if (t === 'dhelm') {
      const mt = smat(c, { metalness: .6, roughness: .32 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), mt); dome.scale.set(1, .95, 1.1); put(head, dome, hp.x, HY + .82, hz + .08);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.16, .09, 8, 30), smat(c, { metalness: .7, roughness: .3 })); put(head, rim, hp.x, HY + .82, hz + .08, Math.PI / 2, 0, 0);
      for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.16 - i * .012, .75 - i * .07, 7), mt); put(head, sp, hp.x, HY + 1.95 - Math.abs(i - 1.4) * .12, hz + .75 - i * .38, -.35 - i * .12, 0, 0); }
      const brow = new THREE.Mesh(new THREE.BoxGeometry(1.55, .16, .3), mt); put(head, brow, hp.x, HY + 1.03, hz + 1.12, .2, 0, 0);
      const ec = def.eye || '#ffb030';
      for (const sx of [-1, 1]) { const ey = new THREE.Mesh(new THREE.BoxGeometry(.46, .13, .12), emat(ec, 2.2)); put(head, ey, hp.x + sx * .4, HY + .8, hz + 1.08, 0, 0, -sx * .22); const fin = new THREE.Mesh(new THREE.ConeGeometry(.2, .85, 6), mt); put(head, fin, hp.x + sx * 1.05, HY + .55, hz + .35, 0, 0, -sx * 1.25); }
      const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: ec, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6 })); eg.scale.set(2.6, 1.3, 1); put(head, eg, hp.x, HY + .8, hz + 1.25);
    } else if (t === 'horns') {
      for (const sx of [-1, 1]) {
        const h1 = new THREE.Mesh(new THREE.ConeGeometry(.34, 1.4, 10), smat(c, { roughness: .45, metalness: .15 })); put(head, h1, hp.x + sx * .95, HY + 1.45, hz - .05, 0, 0, -sx * .8);
        const h2 = new THREE.Mesh(new THREE.ConeGeometry(.19, 1.2, 10), smat(c, { roughness: .4, metalness: .15 })); put(head, h2, hp.x + sx * 1.6, HY + 2.45, hz - .05, 0, 0, sx * .15);
      }
    } else if (t === 'wings') {
      o.anim = o.anim || [];
      for (const sx of [-1, 1]) {
        const P = [[0, .1], [.8, 1.6], [2.3, 2.75], [1.95, 1.7], [2.05, .9], [1.45, 1.0], [1.35, .2], [.8, .45], [.5, -.5]];
        const sh = new THREE.Shape(); P.forEach((q, i) => { const x = q[0] * 1.4 * sx, y = q[1] * .95; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }); sh.closePath();
        const wg = new THREE.Group(), pv = new THREE.Group(); wg.add(pv);
        const mem = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: c, roughness: .6, metalness: .1, side: THREE.DoubleSide, emissive: new THREE.Color(c).multiplyScalar(.5), emissiveIntensity: .6 })); pv.add(mem);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 4.08, 6), smat(def.acc.find(a => a[0] === 'horns') ? def.acc.find(a => a[0] === 'horns')[1] : '#d8cfb0', { roughness: .5 })); arm.position.set(sx * 1.61, 1.3, .03); arm.rotation.z = -sx * 0.91; pv.add(arm);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(.14, .75, 6), smat('#e8dcc0')); sp.position.set(sx * 3.3, 2.7, .03); sp.rotation.z = -sx * 1.0; pv.add(sp);
        put(torso, wg, tp.x + sx * .28, tp.y + .2, tp.z - .72, -.55, -sx * .95, 0);
        o.anim.push(tm => { pv.rotation.y = sx * Math.sin(tm * 2.2) * .14; });
      }
    } else if (t === 'dscale') {
      for (const [sh2, sx] of [[shL, 1], [shR, -1]]) if (sh2) { const sp2 = sh2.getWorldPosition(new V3()); const pd = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2), smat(c, { metalness: .6, roughness: .3, emissive: new THREE.Color(c), emissiveIntensity: .4 })); put(sh2, pd, sp2.x + sx * .38, sp2.y + .12, sp2.z, 0, 0, -sx * .35);
        for (let k = 0; k < 3; k++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(.1, .5 - k * .08, 6), smat('#f1e7c6')); put(sh2, cn, sp2.x + sx * (.38 + (k - 1) * .22), sp2.y + .55 - Math.abs(k - 1) * .08, sp2.z, 0, 0, -sx * (.35 + (k - 1) * .35)); } }
    } else if (t === 'flamecrown') {
      o.anim = o.anim || []; const cones = [];
      for (let k = -2; k <= 2; k++) { const h = 1.1 - Math.abs(k) * .17, g = new THREE.ConeGeometry(.2, h, 7); g.translate(0, h / 2, 0); const cn = new THREE.Mesh(g, emat(k % 2 ? '#ffb02a' : c, 1.9)), hd = new THREE.Group(); hd.add(cn); put(head, hd, hp.x + k * .4, HY + 1.78 - Math.abs(k) * .12, hz - .1, 0, 0, -k * .16); cones.push([cn, k]); }
      const gl2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6 })); gl2.scale.set(4.2, 3.2, 1); put(head, gl2, hp.x, HY + 2.3, hz - .1);
      o.anim.push(tm => { for (const [cn, k] of cones) { cn.scale.y = 1 + .3 * Math.sin(tm * 9 + k * 1.7) + .12 * Math.sin(tm * 21 + k); cn.scale.x = 1 - .1 * Math.sin(tm * 9 + k * 1.7); } gl2.material.opacity = .5 + .15 * Math.sin(tm * 8); });
    }
  }
}
const HERODEF = {
  medic: { acc: [['helmet', '#f2f4f5'], ['visor', '#37e07a'], ['pack', '#d8dde0']] },
  marksman: { acc: [['hood', '#3a2c1c'], ['visor', '#ffb030']] },
  pyro: { acc: [['helmet', '#3a2a24'], ['visor', '#ff5a1a'], ['pack', '#7a2a14'], ['spikes', '#b84a20']] },
  ghost: { acc: [['hood', '#2a2050'], ['visor', '#b080ff'], ['cape', '#3a2a70'], ['aura', '#8a5aff']] }
};
function zAcc(o, t) {
  o.mixer.update(0); o.g.updateMatrixWorld(true);
  let head, torso; o.sc.traverse(n => { if (!n.isBone) return; if (n.name === 'Head' && !head) head = n; if (n.name === 'Torso' && !torso) torso = n; });
  if (!head || !torso) return;
  const hp = head.getWorldPosition(new V3()), tp = torso.getWorldPosition(new V3());
  const put = (bone, mesh, x, y, z, rx, ry, rz) => { mesh.position.set(x, y, z); mesh.rotation.set(rx || 0, ry || 0, rz || 0); mesh.castShadow = false; mesh.userData.own = 1; mesh.frustumCulled = false; o.g.add(mesh); o.g.updateMatrixWorld(true); bone.attach(mesh); return mesh; };
  const sc = o.hk || 1, HY = hp.y, hz = hp.z;
  const dm = (c, e) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: .1, emissive: e || 0x000000 });
  // red glowing eyes on everyone
  const ec = { frost: '#7fe0ff', necro: '#c070ff', splitter: '#ffe040', leaper: '#ffd03a', screamer: '#ff9ad0' }[t] || '#ff2a1a';
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.17 * sc, 8, 6), new THREE.MeshBasicMaterial({ color: ec })); put(head, e, hp.x + sx * .34 * sc, HY + .72 * sc, hz + .95 * sc); }
  const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: ec, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 })); eg.scale.set(1.9 * sc, .9 * sc, 1); put(head, eg, hp.x, HY + .72 * sc, hz + 1.05 * sc);
  // blood stain + torn cloth
  const bl = new THREE.Mesh(new THREE.CircleGeometry(.5 * sc, 10), new THREE.MeshBasicMaterial({ color: 0x4a0808, side: THREE.DoubleSide })); put(torso, bl, tp.x + .2 * sc, tp.y + .1, tp.z + .62 * sc);
  const bl2 = new THREE.Mesh(new THREE.CircleGeometry(.3 * sc, 8), new THREE.MeshBasicMaterial({ color: 0x5c0a0a, side: THREE.DoubleSide })); put(head, bl2, hp.x - .5 * sc, HY + .3 * sc, hz + .9 * sc, 0, -.4, 0);
  const cone = (r, h, c, e) => new THREE.Mesh(new THREE.ConeGeometry(r * sc, h * sc, 7), dm(c, e));
  if (t === 'armored') { const pl = new THREE.Mesh(new THREE.BoxGeometry(1.7 * sc, 1.4 * sc, .5 * sc), smat('#707a84')); put(torso, pl, tp.x, tp.y + .1, tp.z + .6 * sc); const hl = new THREE.Mesh(new THREE.SphereGeometry(1.2 * sc, 14, 10, 0, 6.3, 0, 1.7), smat('#59616b')); put(head, hl, hp.x, HY + .55 * sc, hz + .05); for (const sx of [-1, 1]) { const pd = new THREE.Mesh(new THREE.BoxGeometry(.8 * sc, .3 * sc, .9 * sc), smat('#707a84')); put(torso, pd, tp.x + sx * 1.15 * sc, tp.y + .75 * sc, tp.z); } }
  else if (t === 'necro') { const hd = new THREE.Mesh(new THREE.SphereGeometry(1.25 * sc, 16, 12, 0, 6.3, 0, 2.2), dm('#1b0f2e')); put(head, hd, hp.x, HY + .6 * sc, hz - .05); const ob = new THREE.Mesh(new THREE.SphereGeometry(.4 * sc, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd8a8ff })); put(torso, ob, tp.x + 1.4 * sc, tp.y - .3, tp.z + .8 * sc); const og = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xa050ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); og.scale.set(2.6 * sc, 2.6 * sc, 1); put(torso, og, tp.x + 1.4 * sc, tp.y - .3, tp.z + .8 * sc); }
  else if (t === 'frost') { for (let k = -1; k <= 1; k++) { const ic = cone(.28, 1.4 - Math.abs(k) * .3, '#bfeeff', '#2a6a8a'); put(head, ic, hp.x + k * .6 * sc, HY + 1.35 * sc, hz - .1, 0, 0, -k * .3); } for (const sx of [-1, 1]) { const ic = cone(.3, 1.3, '#bfeeff', '#2a6a8a'); put(torso, ic, tp.x + sx * 1.2 * sc, tp.y + .6 * sc, tp.z, 0, 0, -sx * 1.0); } }
  else if (t === 'charger') { for (const sx of [-1, 1]) { const hn = cone(.32, 1.9, '#e8dcc0'); put(head, hn, hp.x + sx * .85 * sc, HY + .9 * sc, hz + .2, .5, 0, -sx * .9); const pl = new THREE.Mesh(new THREE.BoxGeometry(.9 * sc, .35 * sc, .9 * sc), smat('#6a7078')); put(torso, pl, tp.x + sx * 1.15 * sc, tp.y + .7 * sc, tp.z); } }
  else if (t === 'leaper') { for (let k = -2; k <= 2; k++) { const sp = cone(.16, .9, '#d8cfb0'); put(torso, sp, tp.x + k * .32 * sc, tp.y + .25, tp.z - .65 * sc, -1.0, 0, 0); } }
  else if (t === 'screamer') { const mo = new THREE.Mesh(new THREE.SphereGeometry(.42 * sc, 10, 8), new THREE.MeshBasicMaterial({ color: 0x120408 })); mo.scale.set(1, 1.25, .5); put(head, mo, hp.x, HY + .2 * sc, hz + 1.0 * sc); }
  else if (t === 'splitter') { for (const [x, y] of [[.9, .5], [-.8, 1.1]]) { const bu = new THREE.Mesh(new THREE.SphereGeometry(.6 * sc, 10, 8), dm('#7a8a2a', '#2a3000')); put(torso, bu, tp.x + x * sc, tp.y + y * sc - .4, tp.z + .35 * sc); } }
  else if (t === 'brute' || t === 'bloater') { for (let k = 0; k < 3; k++) { const sp = cone(.18, .8, '#cfc6a8'); put(torso, sp, tp.x + (k - 1) * .5 * sc, tp.y + .9 * sc, tp.z - .55 * sc, -.5, 0, 0); } }
}
const LBL = {};
function dropLabel(w, c) { const k = w + c + (G.T ? G.T('w_' + w) : ''); if (LBL[k]) return LBL[k]; const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); const nm = String(G.T ? G.T('w_' + w) : w).toUpperCase(); x.font = 'bold 72px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = 'rgba(0,0,0,.9)'; x.strokeText(nm, 256, 68); x.fillStyle = c; x.fillText(nm, 256, 68); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return LBL[k] = t; }
function fitDrop(wm) {
  wm.updateMatrixWorld(true); let bb = new THREE.Box3().setFromObject(wm), sz = bb.getSize(new V3());
  const g = new THREE.Group(); g.add(wm);
  if (sz.y >= sz.x && sz.y >= sz.z) g.rotation.z = Math.PI / 2; else if (sz.z >= sz.x && sz.z >= sz.y) g.rotation.y = Math.PI / 2;
  g.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(g); sz = bb.getSize(new V3()); const c = bb.getCenter(new V3());
  wm.position.sub(c); const k = 4.8 / Math.max(sz.x, sz.y, sz.z); const o = new THREE.Group(); o.add(g); o.scale.setScalar(k); const top = new THREE.Group(); top.add(o); top.rotation.x = -1.2; return top;
}
const DPAL = { pistol: '#ffe45a', smg: '#ffa21c', shotgun: '#ff5a4a', rifle: '#3ad86a', laser: '#2ad8ff', rocket: '#ff3a3a', minigun: '#a05aff', revolver: '#38e0b0', flamer: '#ff6a10', arc: '#4a8aff', grenadel: '#b8d83a', sniper: '#f0f4ff' };
const MF = {}; const state0 = () => !!(G.state && G.state !== 'menu');
function freeObj(g) { scene.remove(g); g.traverse(m => { if (m.isSkinnedMesh && m.skeleton && !m.userData.skd) { m.userData.skd = 1; try { m.skeleton.dispose(); } catch (_) {} } const ms = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []; if (m.isMesh && m.userData.own && m.geometry) m.geometry.dispose(); if (m.isSprite || m.userData.own || m.userData.mo) ms.forEach(x => x.dispose()); if (m.userData.mo && m.userData.mo !== m.material) (Array.isArray(m.userData.mo) ? m.userData.mo : [m.userData.mo]).forEach(x => x.dispose && x.dispose()); }); }
function retint(o, c, k) { const C = new THREE.Color(c); o.sc.traverse(m => { if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { if (!x.map) return; x.onBeforeCompile = sh => { sh.uniforms.tcol = { value: C }; sh.fragmentShader = 'uniform vec3 tcol;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float lum_ = dot(diffuseColor.rgb, vec3(.33,.45,.22)); diffuseColor.rgb = mix(diffuseColor.rgb, (vec3(lum_) + .25) * tcol * 1.15, ' + k.toFixed(2) + ');'); }; x.customProgramCacheKey = () => 'rt' + c + k; x.needsUpdate = true; }); }); }
function darken(o, k) { o.sc.traverse(m => { if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { if (x.color && x.name !== 'Eye') { const gr = (x.color.r + x.color.g + x.color.b) / 3; x.color.r = (x.color.r * .6 + gr * .4) * k; x.color.g = (x.color.g * .6 + gr * .4) * k; x.color.b = (x.color.b * .6 + gr * .4) * k; } }); }); }
/* ---- weapon skin effects: cheap procedural shaders (flame, scales, lava, phoenix, frost) + glow and ember sprites ---- */
const FXT = { value: 0 };
function mkEnv(rd) {
  const pg = new THREE.PMREMGenerator(rd), sc = new THREE.Scene(); sc.background = new THREE.Color(0x242c34);
  const bx = (c, p, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(z[0], z[1], z[2]), new THREE.MeshBasicMaterial({ color: c })); m.position.set(p[0], p[1], p[2]); sc.add(m); };
  bx(0xffffff, [0, 9, 0], [12, .5, 12]); bx(0xffe2b0, [9, 2, 0], [.5, 6, 9]); bx(0x8aa8ff, [-9, 2, 3], [.5, 6, 9]); bx(0x59636e, [0, -7, 0], [18, .5, 18]); bx(0xffffff, [0, 3, -10], [10, 3, .5]); bx(0xb0c0d0, [0, 3, 10], [10, 3, .5]);
  const t = pg.fromScene(sc, 0, .1, 60).texture; pg.dispose(); return t;
}
let ENVM = null;
const FXN = { flame: 1, scale: 2, lava: 3, phoenix: 4, frost: 5, neon: 6, toxic: 7, shine: 8 };
const FXHEAD = `uniform float uT; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; varying vec3 vFx; varying vec3 vFn;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1.,0.,0.)),f.x),mix(h31(i+vec3(0.,1.,0.)),h31(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h31(i+vec3(0.,0.,1.)),h31(i+vec3(1.,0.,1.)),f.x),mix(h31(i+vec3(0.,1.,1.)),h31(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.03)*.3+vn(p*4.1)*.15;}
vec3 scl(vec2 p){p.y*=1.8;float r=floor(p.y);p.x+=.5*mod(r,2.);vec2 f=vec2(fract(p.x),fract(p.y))-.5;float d=length(f*vec2(1.,.8));return vec3(smoothstep(.36,.5,d),h31(vec3(floor(p.x),r,3.)),.55-f.y*1.1-d*.4);}
vec3 scT(vec3 q,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=(w.x+w.y+w.z+1e-4);return scl(q.yz)*w.x+scl(q.xz+7.)*w.y+scl(q.xy+13.)*w.z;}
`;
const FXBODY = `{ vec3 fxE=vec3(0.); vec3 q=vFx; vec3 n0=normalize(vFn); float t=uT;
 float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.2);
#if FXK==1
 float f=fbm(vec3(q.x*5.,q.y*5.-t*2.4,q.z*5.)+vec3(0.,0.,t*.4)); float m=smoothstep(.42,.8,f);
 vec3 fc=mix(uC1,uC2,smoothstep(.38,.72,f)); fc=mix(fc,uC3,smoothstep(.7,.95,f));
 fxE=fc*m*2.3+uC1*fr*.9; diffuseColor.rgb*=.5;
#elif FXK==2
 vec3 s=scT(q*12.,n0); float pulse=.6+.4*sin(t*2.2+s.y*6.);
 vec3 base=mix(diffuseColor.rgb*.6,diffuseColor.rgb*2.3,clamp(s.z,0.,1.))+(s.y-.5)*.08;
 diffuseColor.rgb=mix(base,diffuseColor.rgb*.2,s.x);
#if FXD==1
 fxE=uC1*s.x*1.1*pulse+uC2*pow(max(s.z,0.),3.)*.45*(.5+.5*sin(t*1.5+q.x*6.))+uC3*fr*.6;
#else
 fxE=uC1*s.x*1.8*pulse+uC2*pow(max(s.z,0.),4.)*.25+uC3*fr*.5;
#endif
#elif FXK==3
 float n=fbm(q*4.5+vec3(0.,0.,t*.15)); float c=abs(n-.5)*2.; float crack=1.-smoothstep(0.,.2,c); float pulse=.75+.25*sin(t*2.5+n*9.);
 diffuseColor.rgb*=.35+n*.6;
 fxE=mix(uC1,uC2,crack*crack)*crack*2.6*pulse+uC3*fr*.5+uC1*smoothstep(.62,.8,fbm(q*9.-t*.5))*.6;
#elif FXK==4
 float w=fbm(q*3.+vec3(0.,t*.4,0.)); float b=.5+.5*sin(q.x*16.+q.y*5.+w*5.-t*1.6);
 vec3 fc=mix(uC1,uC2,b); fc=mix(fc,uC3,smoothstep(.75,1.,b)*(.5+.5*sin(t*4.+q.z*8.)));
 float fl=smoothstep(.45,.85,fbm(vec3(q.x*6.,q.y*6.-t*2.,q.z*6.)));
 fxE=fc*(.9+fl*1.4)+uC3*fr*.8; diffuseColor.rgb*=.6;
#elif FXK==6
 float l=sin(q.x*16.-t*3.)*.5+.5; float g2=smoothstep(.9,.99,sin(q.y*22.+t*1.2)*.5+.5);
 fxE=uC1*(smoothstep(.86,.98,l)*1.7+g2*.9+.14)+uC2*fr*1.2;
#elif FXK==8
 float g8=fract(dot(q,vec3(.9,.5,.3))*.7-t*.28); float band=smoothstep(0.,.06,g8)*(1.-smoothstep(.06,.16,g8));
 fxE=uC1*band*1.5+uC2*fr*.4+uC3*step(.99,h31(floor(q*30.)+floor(t*3.)))*2.;
#elif FXK==7
 float n=fbm(q*5.+vec3(0.,-t*.6,0.)); float bub=smoothstep(.55,.75,n);
 fxE=mix(uC1,uC2,bub)*(.2+bub*1.6)+uC3*fr*.7+step(.985,h31(floor(q*24.+vec3(0.,-t*3.,0.))))*uC3*2.;
 diffuseColor.rgb*=.6;
#else
 float ic=fbm(q*6.+vec3(0.,0.,1.)); float vn2=1.-smoothstep(0.,.07,abs(fbm(q*7.+3.)-.5));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(uC1,uC2,ic),.7);
 float sp=step(.975,h31(floor(q*26.)+floor(t*2.5)))*3.;
 fxE=uC2*(.05+.15*ic)*(.85+.15*sin(t*1.8+ic*6.))+uC3*vn2*.55+uC3*sp+uC2*fr*1.4;
#endif
 totalEmissiveRadiance+=fxE; }`;
function fxMat(base, def, uS) {
  const x = base.clone(); x.userData = { fxm: 1 };
  const u = { uT: FXT, uS: { value: uS }, uC1: { value: new THREE.Color(def.c1) }, uC2: { value: new THREE.Color(def.c2) }, uC3: { value: new THREE.Color(def.c3) } };
  const head = '#define FXK ' + FXN[def.fx] + '\n#define FXD ' + (def.dim ? 1 : 0) + '\n';
  x.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vFx; varying vec3 vFn; uniform vec3 uS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFx = transformed * uS; vFn = objectNormal;');
    sh.fragmentShader = head + FXHEAD + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FXBODY);
  };
  x.customProgramCacheKey = () => 'fx' + def.fx + (def.dim ? 'd' : '');
  return x;
}
const GUNN = new Set(Object.values(WEPMESH).concat(['Sniper', 'GrenadeLauncher', 'Revolver', 'Revolver_Small']));
function fxClear(gn) {
  gn.traverse(m => { if (m.isMesh && m.userData.fxo) { const cur = m.material; m.material = m.userData.fxo; delete m.userData.fxo; (Array.isArray(cur) ? cur : [cur]).forEach(x => x.dispose()); } });
  if (gn.userData.fxg) { gn.remove(gn.userData.fxg); gn.userData.fxg.traverse(o => { if (o.isSprite) o.material.dispose(); }); delete gn.userData.fxg; }
}
function applyWepSkin(root, def, whole) {
  let guns = [];
  if (whole) guns = [root]; else root.traverse(n => { if (GUNN.has(n.name) && !(n.parent && GUNN.has(n.parent.name))) guns.push(n); });
  root.updateMatrixWorld(true);
  for (const gn of guns) {
    fxClear(gn);
    gn.traverse(m => { if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => {
      if (!x.userData.c0) x.userData.c0 = { c: x.color.clone(), mt: x.metalness, rg: x.roughness, e: x.emissive ? x.emissive.clone() : null, ei: x.emissiveIntensity };
      const b = x.userData.c0; x.color.copy(b.c); x.metalness = b.mt; x.roughness = b.rg; if (!whole) x.envMap = null; if (x.emissive) { x.emissive.copy(b.e); x.emissiveIntensity = b.ei; }
      if (!def || !def.m) return;
      const n = x.name; if (n === 'Wood' || n === 'DarkWood') x.color.set(def.g); else if (n === 'Black' || n === 'DarkGrey' || n === 'Grey2') x.color.set(def.m).multiplyScalar(.32); else x.color.set(def.m);
      x.metalness = def.mt; x.roughness = def.rg; if (!whole && def.mt > .45) { if (!ENVM) ENVM = mkEnv(renderer); x.envMap = ENVM; x.envMapIntensity = 1.2; } if (whole && def.mt > .45) x.envMapIntensity = 2.6; if (def.e && x.emissive && n !== 'Wood' && n !== 'DarkWood' && n !== 'Black') { x.emissive.set(def.e[0]); x.emissiveIntensity = def.e[1]; }
    }); });
    if (!def || !def.fx) continue;
    const bb = new THREE.Box3().setFromObject(gn), sz = bb.getSize(new V3()), L = Math.max(sz.x, sz.y, sz.z) || 1, cw = bb.getCenter(new V3());
    gn.traverse(m => {
      if (!m.isMesh) return; const ws = m.getWorldScale(new V3()); const uS = new V3(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z)).multiplyScalar(1 / L);
      m.userData.fxo = m.material; m.material = Array.isArray(m.material) ? m.material.map(x => fxMat(x, def, uS)) : fxMat(m.material, def, uS);
    });
    // glow + embers (children of the gun so they follow it)
    const gws = Math.abs(gn.getWorldScale(new V3()).x) || 1, grp = new THREE.Group(); grp.userData.L = L; grp.userData.gws = gws; grp.userData.cw = cw; gn.add(grp); gn.userData.fxg = grp;
    const sp = (col, op) => new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op }));
    const g1 = sp(def.gl || def.c2, .55); grp.add(g1); grp.userData.g1 = g1; grp.userData.embers = [];
    for (let i = 0; i < 6; i++) { const e = sp(i % 2 ? def.c3 : def.c2, .9); e.userData = { ph: i / 6, ox: (Math.random() - .5), oz: (Math.random() - .5), sp: .5 + Math.random() * .5 }; grp.add(e); grp.userData.embers.push(e); }
    grp.position.copy(gn.worldToLocal(cw.clone())); fxGunTick(gn, 0, true);
  }
  return guns.filter(g => g.userData.fxg);
}
function fxGunTick(gn, time, still) {
  const grp = gn.userData.fxg; if (!grp) return; const L = grp.userData.L, ws = grp.userData.gws, k = L / ws, g1 = grp.userData.g1;
  g1.scale.setScalar(k * (1.7 + .25 * Math.sin(time * 9) + .15 * Math.sin(time * 23))); g1.material.opacity = .42 + .12 * Math.sin(time * 11);
  const cw = gn.localToWorld(grp.position.clone()), up = new V3(0, 1, 0);
  for (const e of grp.userData.embers) {
    const u = (still ? e.userData.ph : (time * e.userData.sp * .9 + e.userData.ph) % 1);
    const wp = cw.clone().add(new V3(e.userData.ox * L * .7, u * L * .95, e.userData.oz * L * .7));
    e.position.copy(gn.worldToLocal(wp)).sub(grp.position); e.scale.setScalar(k * .1 * (1 - u * .65)); e.material.opacity = Math.max(0, (1 - u) * .95);
  }
}
function fxTick(o, time) { if (o.fxGuns) for (const gn of o.fxGuns) if (gn.visible) fxGunTick(gn, time); if (o.anim) for (const f of o.anim) f(time); }
// preview images for the skins shop (own small renderer, only used while the shop is open)
let TR = null, TSC = null, TCAM = null;
function thumbInit() {
  TR = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); TR.setPixelRatio(1); TR.setSize(352, 352, false); TR.setClearColor(0x172016, 1);
  TSC = new THREE.Scene(); TSC.environment = mkEnv(TR); TCAM = new THREE.PerspectiveCamera(30, 1, .5, 100);
  TSC.add(new THREE.HemisphereLight(0xcfe0ff, 0x3a3020, 1.1)); const dl = new THREE.DirectionalLight(0xfff0d8, 1.4); dl.position.set(-6, 12, 14); TSC.add(dl); const rl = new THREE.DirectionalLight(0x88aaff, .7); rl.position.set(8, 6, -8); TSC.add(rl);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2c3e2c })); disc.position.y = -.01; disc.name = 'disc'; TSC.add(disc);
}
function thumb(kind, id) {
  if (!TR) thumbInit(); const def = SKD.DEF[id]; let obj;
  if (kind === 'c') {
    obj = inst('soldier', 5.0, '#4f9a4a', 'Character_Main'); setModelGun(obj, 'rifle'); obj.play('Idle_Shoot', 0); obj.mixer.update(.35);
    applyCharSkin(obj, def); addAcc(obj, def); obj.g.rotation.y = window.__cr != null ? window.__cr : (def && def.acc && def.acc.some(a => a[0] === 'wings')) ? .35 : .5; TCAM.position.set(0, 4.0, 15.8); TCAM.lookAt(0, 3.3, 0);
    obj.g.traverse(n => { if (n.userData && n.userData.keep && n.material) n.visible = true; });
  } else {
    const w = weaponMesh('rifle'); obj = { g: new THREE.Group() }; const wc = w.clone(true); wc.traverse(m => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); }); wc.rotation.set(.05, -.55, 0); obj.g.add(wc); obj.g.position.y = 1.2; TSC.add(obj.g); FXT.value = 3.3; applyWepSkin(wc, def, true); TCAM.position.set(0, 2.4, 15.5); TCAM.lookAt(0, 1.2, 0);
    if (def && def.fx) { const bg = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: def.gl, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .42 })); bg.scale.set(9, 6, 1); bg.position.set(0, 0, -2.5); obj.g.add(bg); }
  }
  if (!obj.g.parent) TSC.add(obj.g); if (kind === 'c' && obj.anim) obj.anim.forEach(f => f(1.3)); TR.render(TSC, TCAM); const url = TR.domElement.toDataURL('image/png'); TSC.remove(obj.g);
  obj.g.traverse(m => { if (m.isMesh && m.geometry && !m.userData.mo) { /* shared geometry stays */ } });
  return url;
}
window.ZR_R3D = { ready: () => !!(MODELS.soldier && MINFO.soldier), thumb };
function makeZombieM(z) {
  const t = z.type, v = z.v || 0, H0 = 4.8 * z.r / 13;
  let o, TC;
  if (t === 'bloater') { o = inst('zombieB', 5.2 * z.r / 13 * .9, '#9acd32'); o.g.children[0].scale.x *= 1.5; }
  else if (t === 'spitter') o = inst('zombieB', 4.6, '#b8ff3a');
  else if (t === 'boss') { o = inst('zombieA', 4.0 * 2.7, '#b01818'); o.g.traverse(m => { if (m.isMesh && m.userData.mo) { const ms = Array.isArray(m.userData.mo) ? m.userData.mo : [m.userData.mo]; ms.forEach(x => { if (x.emissive) { x.emissive.set('#5a0505'); x.emissiveIntensity = .8; } }); } }); for (const sg of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.2, 8), mat('#efe3c4')); h.position.set(sg * 1.5, 10.6, .2); h.rotation.z = -sg * .5; h.castShadow = SH0; o.g.add(h); } const au = new THREE.Mesh(new THREE.CircleGeometry(7, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending })); au.position.y = .12; au.userData.keep = 1; o.g.add(au); o.aura = au; }
  else if (t === 'screamer') { TC = '#c8a0c8'; o = inst('zombieB', 4.3, '#c8a0c8'); o.hk = .9; }
  else if (t === 'armored') { TC = '#6a727a'; o = inst('zombieA', 4.0 * 1.25, '#6a727a'); o.hk = 1.2; }
  else if (t === 'leaper') { TC = '#a8a040'; o = inst('zombieA', 3.6, '#a8a040'); o.hk = .85; }
  else if (t === 'necro') { TC = '#6a4a8a'; o = inst('zombieB', 4.8, '#6a4a8a'); o.hk = 1; }
  else if (t === 'frost') { TC = '#7ac0e0'; o = inst('zombieB', 4.6, '#7ac0e0'); o.hk = 1; }
  else if (t === 'charger') { TC = '#a04030'; o = inst('zombieA', 4.0 * 1.45, '#a04030'); o.hk = 1.4; }
  else if (t === 'splitter') { TC = '#8a9a30'; o = inst('zombieB', 4.7, '#8a9a30'); o.hk = 1.1; }
  else if (t === 'brute') { o = inst('zombieA', 4.0 * 1.5, '#7a5a9a'); o.hk = 1.4; }
  else if (t === 'crawler') o = inst('zombieA', 3.2, '#8f9f7a');
  else if (v === 2 && t === 'walker') o = inst('zombieB', 4.7, '#8aa860');
  else o = inst('zombieA', 4.0 * (.92 + ((z.ph0 || 0) % 1) * .2), t === 'runner' ? '#d8c43a' : ['#9ab07a', '#c0a080', '#8aa0b0'][v % 3]);
  if (t !== 'boss') { if (TC) retint(o, TC, .62); darken(o, .78); o.play('Walk', 0); zAcc(o, t); }
  o.t = t; o.sc = 1; o.isMeshModel = true; addShadow(o.g, 1.3);
  const w = t === 'runner' ? 'Run' : t === 'crawler' ? 'Crawl' : 'Walk'; o.base = o.acts[w] ? w : 'Walk'; o.play(o.base, 0);
  if (o.cur && o.acts[o.cur]) o.acts[o.cur].time = Math.random() * 1.5;
  return o;
}
function makeZombie(z) {
  if (!NOMODEL && MODELS.zombieA && MODELS.zombieB) return makeZombieM(z);
  const t = z.type, g = new THREE.Group(), body = new THREE.Group(); g.add(body); const o = { g, body, t }, sk = SK[t] || SK.walker;
  const shirt = t === 'runner' ? '#c9b537' : t === 'brute' ? '#59405f' : t === 'boss' ? '#401414' : SH[(z.v || 0) % SH.length], pants = t === 'boss' ? '#2a0e0e' : '#3a3f55';
  o.legL = limb(.75, 1.7, .85, pants, -.45, 1.7, 0); o.legR = limb(.75, 1.7, .85, pants, .45, 1.7, 0); body.add(o.legL, o.legR);
  const torso = box(1.9, 1.9, 1.1, shirt); torso.position.y = 2.65; body.add(torso);
  const rip = box(.6, .5, 1.15, sk); rip.position.set(.5, 2.4, 0); body.add(rip);
  const head = sph(.64, sk); head.position.y = 4.1; head.scale.set(1, 1.05, 1); body.add(head);
  const eyeM = new THREE.MeshBasicMaterial({ color: t === 'spitter' || t === 'boss' ? 0xffee40 : 0xff3030 }); const EYES = 1; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.2, .14, .1), eyeM); e.position.set(s * .25, 4.2, .6); body.add(e); }
  o.armL = limb(.48, 1.7, .48, sk, -1.2, 3.45, 0); o.armR = limb(.48, 1.7, .48, sk, 1.2, 3.45, 0); o.armL.rotation.x = -1.4; o.armR.rotation.x = -1.25; body.add(o.armL, o.armR);
  for (const s of [-1, 1]) { const c = box(.4, .2, .5, '#d8d4c0'); c.position.set(s * 1.2, -1.75, .1); (s < 0 ? o.armL : o.armR).add(c); }
  if (t === 'brute') for (const s of [-1, 1]) { const p = box(1, .45, 1.2, '#7a808a', { metalness: .5 }); p.position.set(s * 1.3, 3.6, 0); body.add(p); }
  if (t === 'bloater') { const b = sph(1.35, '#9acd32', { emissive: '#2a4a00' }, 10); b.position.set(0, 2.5, .5); body.add(b); }
  if (t === 'spitter') { const b = sph(.9, '#b8ff3a', { emissive: '#4a8a00', emissiveIntensity: .8 }, 8); b.position.set(0, 3.2, -.8); body.add(b); }
  if (t === 'boss') for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.5, 6), mat('#e8dcc0')); h.position.set(s * .5, 5.1, 0); h.rotation.z = -s * .35; body.add(h); }
  const vv = z.v || 0;
  if (t === 'walker' || t === 'runner') { if (vv === 1) { const cap = box(1.4, .35, 1.5, ['#2a5a8a', '#8a2a2a', '#3a3a3a'][(z.vv2 || 0) % 3]); cap.position.y = 4.65; body.add(cap); const br = box(1.3, .12, .7, '#222'); br.position.set(0, 4.55, .9); body.add(br); } else if (vv === 2) { const hr = box(1.2, .5, 1.2, ['#2a1a10', '#6a5a30', '#1a1a1a'][(z.ph0 | 0) % 3]); hr.position.y = 4.65; body.add(hr); } else { o.armL.rotation.z = .1; const tie = box(.3, 1.2, .1, '#aa2222'); tie.position.set(0, 2.8, .6); body.add(tie); } }
  if (t === 'walker' && vv === 2) { o.dropArm = true; }
  if (t === 'crawler') { body.rotation.x = 1.0; body.position.y = .3; }
  const sc = z.r / 13 * (t === 'crawler' ? 1.2 : 1) * (t === 'boss' || t === 'brute' ? 1 : .92 + ((z.ph0 || 0) % 1) * .2); g.scale.setScalar(sc); addShadow(g, 1.2); o.sc = sc; return o;
}

/* ---------- obstacles ---------- */
function jersey(L, T, Hh) {
  const sh = new THREE.Shape(); sh.moveTo(-T / 2, 0); sh.lineTo(T / 2, 0); sh.lineTo(T * .3, Hh * .42); sh.lineTo(T * .17, Hh); sh.lineTo(-T * .17, Hh); sh.lineTo(-T * .3, Hh * .42); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); return g;
}
function makeObs(o) {
  const g = new THREE.Group(), w = o.w / U, d = o.h / U, hz = w >= d, R = rng(Math.floor(o.seed * 1000) + 3);
  if (o.t === 'barrier' && o.seed % 3 < 1) { // wooden crate stack
    const cw = Math.min(w, d) * .98, nL = Math.max(1, Math.round(Math.max(w, d) / cw));
    for (let i = 0; i < nL; i++) for (let k = 0; k < (i % 2 ? 1 : 2); k++) {
      const c = new THREE.Group(), s = cw * (.94 + R() * .06), wood = ['#8a6238', '#7a5530', '#946a3c'][Math.floor(R() * 3)];
      const b = box(s, s * .92, s, wood); b.position.y = s * .46; c.add(b);
      for (const [ax, ay, az, sx, sy, sz] of [[0, .46, .5, 1.02, .12, .04], [0, .46, -.5, 1.02, .12, .04], [.5, .46, 0, .04, .12, 1.02], [-.5, .46, 0, .04, .12, 1.02]]) { const t = box(s * sx, s * sy * 7.5, s * sz, '#4a3420'); t.position.set(ax * s, ay * s * 2, az * s); c.add(t); }
      const x1 = box(s * 1.01, s * .09, s * .06, '#4a3420'); x1.position.set(0, s * .46, s * .5); x1.rotation.z = .75; c.add(x1);
      const pos = (i - (nL - 1) / 2) * cw; c.position.set(hz ? pos : 0, k * s * .92, hz ? 0 : pos); c.rotation.y = (R() - .5) * .12; g.add(c);
    }
  } else if (o.t === 'barrier') { // concrete jersey barrier
    const L = Math.max(w, d), T = Math.min(w, d) * 1.15, m = new THREE.Mesh(jersey(L, Math.max(T, 1.6), 2.6), mat('#9aa0a8')); if (hz) m.rotation.y = Math.PI / 2; g.add(m);
    for (const sgn of [-1, 1]) { const st = box(hz ? 1.0 : Math.max(T, 1.6) * .36, .55, hz ? Math.max(T, 1.6) * .36 : 1.0, '#d84a2a'); st.position.set(hz ? sgn * (L / 2 - .9) : 0, 2.35, hz ? 0 : sgn * (L / 2 - .9)); g.add(st); const wt = box(hz ? 1.0 : Math.max(T, 1.6) * .37, .3, hz ? Math.max(T, 1.6) * .37 : 1.0, '#f4f4f0'); wt.position.set(st.position.x + (hz ? sgn * -1.05 : 0), 2.4, st.position.z + (hz ? 0 : sgn * -1.05)); g.add(wt); }
    const cr = box(hz ? L * .5 : .06, .05, hz ? .06 : L * .5, '#6a7078'); cr.position.y = 1.6; g.add(cr);
  } else if (o.t === 'sand') {
    const n = 3, bw = w / n * 1.12;
    for (let row = 0; row < 2; row++) for (let i = 0; i < n - row; i++) {
      const bag = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat(['#b5a272', '#a8956a', '#bfae7e'][Math.floor(R() * 3)]));
      bag.scale.set(bw * .52, .62, d * .5); bag.position.set((i - (n - row - 1) / 2) * bw * .92, .55 + row * .95, (R() - .5) * .3); bag.rotation.y = (R() - .5) * .25; bag.rotation.z = (R() - .5) * .12; g.add(bag);
      const knot = box(bw * .5, .12, .08, '#6a5a3a'); knot.position.copy(bag.position).add(new THREE.Vector3(0, .3, d * .45)); g.add(knot);
    }
  } else if (o.t === 'wire') {
    for (const sg of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, 2.4, 6), mat('#3a3a40')); p.position.set(sg * (w / 2 - .4), 1.2, 0); g.add(p); const x = box(.12, 2.2, .12, '#3a3a40'); x.position.set(sg * (w / 2 - .4), 1.1, .5); x.rotation.x = .5; g.add(x); }
    const n = Math.floor(w / .95); for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.62, .05, 5, 14), mat('#c0c4ca', { metalness: .7, roughness: .4 })); t.position.set((i - (n - 1) / 2) * .95, 1.0 + (i % 2) * .15, 0); t.rotation.y = Math.PI / 2 + (i % 2 ? .2 : -.2); g.add(t); }
    const wr = box(w * .92, .06, .06, '#b0b4ba', { metalness: .6 }); wr.position.y = 1.9; g.add(wr);
  } else { // car, long axis along game y (h > w)
    const L = Math.max(w, d), Wd = Math.min(w, d), col = o.col || '#a03030', car = new THREE.Group();
    const body = box(Wd, 1.0, L, col, { metalness: .45, roughness: .45 }); body.position.y = 1.15; car.add(body);
    const hood = box(Wd * .96, .45, L * .3, col, { metalness: .45 }); hood.position.set(0, 1.55, L * .32); car.add(hood);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(Wd * .36, Wd * .5, 1.0, 4).rotateY(Math.PI / 4), mat('#1c242c', { metalness: .6, roughness: .2 })); cab.scale.set(1, 1, L * .5 / (Wd * .5)); cab.position.set(0, 2.05, -L * .06); car.add(cab);
    const roof = box(Wd * .64, .12, L * .3, col); roof.position.set(0, 2.58, -L * .06); car.add(roof);
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .45, 12).rotateZ(Math.PI / 2), mat('#15171a')); wh.position.set(sx * (Wd / 2), .62, sz * L * .31); car.add(wh); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .5, 8).rotateZ(Math.PI / 2), mat('#9a9ea4', { metalness: .8 })); hub.position.copy(wh.position); hub.position.x += sx * .03; car.add(hub); }
      const hl = box(.5, .3, .1, '#fff2b0', { emissive: '#665500' }); hl.position.set(sx * Wd * .3, 1.4, L / 2 + .02); car.add(hl); const tl = box(.5, .3, .1, '#ff2a2a', { emissive: '#550000' }); tl.position.set(sx * Wd * .3, 1.4, -L / 2 - .02); car.add(tl); }
    const bump = box(Wd * 1.02, .3, .3, '#2a2a2e'); bump.position.set(0, .75, L / 2); car.add(bump); const bump2 = bump.clone(); bump2.position.z = -L / 2; car.add(bump2);
    car.rotation.y = (R() - .5) * .18; g.add(car);
  }
  addShadow(g, Math.max(w, d) * .55); return { g, o };
}

/* ---------- pools ---------- */
const dying = [], decals = [];
const decalGeo = new THREE.PlaneGeometry(1, 1);
function spriteOf2() { let d = decals.find(x => !x.visible); if (!d && decals.length < 50) { d = new THREE.Mesh(decalGeo, new THREE.MeshBasicMaterial({ map: GLOW, transparent: true, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.rotation.order = 'YXZ'; d.visible = false; scene.add(d); decals.push(d); } return d; }
const zm = new Map(), om = new Map(), player = makePlayer(); scene.add(player.g); let pm = null, pmHero = '';
const bulletGeo = new THREE.CapsuleGeometry(.16, 1.5, 3, 8).rotateX(Math.PI / 2), bulletPool = [], ebPool = [], dropMap = new Map(), spritePool = [], ringPool = [], nadePool = [], ghostPool = [];
function spriteOf(i) { if (!spritePool[i]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); spritePool[i] = s; } return spritePool[i]; }
function ringOf(i) { if (!ringPool[i]) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.visible = false; scene.add(m); ringPool[i] = m; } return ringPool[i]; }
function poolMesh(pool, i, mk) { if (!pool[i]) { pool[i] = mk(); scene.add(pool[i]); } return pool[i]; }
const P2 = (x) => (x - G.W / 2) / U, Z2 = (y) => y / U;
const col = (h) => new THREE.Color(h);
const WGEO = {};
function eig3(C) { // Jacobi for symmetric 3x3; returns {vals, vecs(columns)}
  let A = C.map(r => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 30; it++) {
    let p = 0, q = 1, mx = Math.abs(A[0][1]); if (Math.abs(A[0][2]) > mx) { p = 0; q = 2; mx = Math.abs(A[0][2]); } if (Math.abs(A[1][2]) > mx) { p = 1; q = 2; mx = Math.abs(A[1][2]); }
    if (mx < 1e-12) break; const th = .5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), sn = Math.sin(th);
    for (let k = 0; k < 3; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - sn * b; A[k][q] = sn * a + c * b; }
    for (let k = 0; k < 3; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - sn * b; A[q][k] = sn * a + c * b; }
    for (let k = 0; k < 3; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - sn * b; V[k][q] = sn * a + c * b; }
  }
  return { vals: [A[0][0], A[1][1], A[2][2]], vecs: [0, 1, 2].map(k => new THREE.Vector3(V[0][k], V[1][k], V[2][k])) };
}
function weaponMesh(w) {
  if (WGEO[w] !== undefined) return WGEO[w] && WGEO[w].clone(); WGEO[w] = null;
  if (!MODELS.soldier) return null; MODELS.soldier.scene.updateMatrixWorld(true); let src = null; MODELS.soldier.scene.traverse(o => { if (o.name === (w === 'laser' ? 'Sniper' : WEPMESH[w]) && !src) src = o; });
  if (!src) return null; const meshes = []; src.traverse(o => { if (o.isMesh) meshes.push(o); }); if (!meshes.length) return null;
  const toF32 = (geo) => { const g = new THREE.BufferGeometry(); for (const nm of ['position', 'normal', 'uv']) { const at = geo.attributes[nm]; if (!at) continue; const n = at.count, sz = at.itemSize, arr = new Float32Array(n * sz); for (let i = 0; i < n; i++) { arr[i * sz] = at.getX(i); if (sz > 1) arr[i * sz + 1] = at.getY(i); if (sz > 2) arr[i * sz + 2] = at.getZ(i); } g.setAttribute(nm, new THREE.BufferAttribute(arr, sz)); } if (geo.index) g.setIndex(geo.index.clone()); return g; };
  const gs = meshes.map(m => { const g = toF32(m.geometry); g.applyMatrix4(m.matrixWorld); return g; });
  // PCA over all vertices (model space)
  const pts = []; for (const g of gs) { const a = g.attributes.position; for (let k = 0; k < a.count; k++) pts.push(new THREE.Vector3(a.getX(k), a.getY(k), a.getZ(k))); }
  const mean = new THREE.Vector3(); pts.forEach(p => mean.add(p)); mean.divideScalar(pts.length);
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of pts) { const d = p.clone().sub(mean), v = [d.x, d.y, d.z]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += v[a] * v[b]; }
  const e = eig3(C), ord = [0, 1, 2].sort((a, b) => e.vals[b] - e.vals[a]); let ex = e.vecs[ord[0]].clone(), ey = e.vecs[ord[1]].clone(), ez = e.vecs[ord[2]].clone();
  if (new THREE.Vector3().crossVectors(ex, ey).dot(ez) < 0) ez.negate();
  let R = new THREE.Matrix4().makeBasis(ex, ey, ez).transpose(); // world->frame
  const fr = pts.map(p => p.clone().sub(mean).applyMatrix4(R)); const bb = new THREE.Box3().setFromPoints(fr), cen = bb.getCenter(new THREE.Vector3());
  const mid = new THREE.Vector3(); fr.forEach(p => mid.add(p)); mid.divideScalar(fr.length);
  if (mid.y < cen.y) { ey.negate(); ez.negate(); R = new THREE.Matrix4().makeBasis(ex, ey, ez).transpose(); } // heavy side (magazine/grip) goes down
  const fr2 = pts.map(p => p.clone().sub(mean).applyMatrix4(R)); const bb2 = new THREE.Box3().setFromPoints(fr2), c2 = bb2.getCenter(new THREE.Vector3()), size = bb2.getSize(new THREE.Vector3());
  const grp = new THREE.Group(); const M = new THREE.Matrix4().multiplyMatrices(R, new THREE.Matrix4().makeTranslation(-mean.x, -mean.y, -mean.z));
  meshes.forEach((m, k) => { const g = gs[k]; g.applyMatrix4(M); g.translate(-c2.x, -c2.y, -c2.z); g.computeVertexNormals(); const mm = new THREE.Mesh(g, Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone()); mm.castShadow = SH0; grp.add(mm); });
  grp.scale.setScalar(6.4 / Math.max(size.x, size.y, size.z)); grp.rotation.y = 0;
  const out = new THREE.Group(); out.add(grp); WGEO[w] = out; return out.clone();
}
const dropCol = (d) => G.dropColor(d);

/* ---------- frame ---------- */
let pmBlob = null; let camShift = 0, bossT = 0, hadBoss = false; let shadowOn = SHADOWS; let t0 = performance.now(), fpsAcc = 0, fpsN = 0, lowMode = LOW;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - t0) / 1000); t0 = now; fpsAcc += dt; fpsN++;
  if (fpsAcc > 2) { const fps = fpsN / fpsAcc; window.__fps = fps; if (!lowMode && fps < 24 && pr > 1) { pr = 1; curW = 0; } fpsAcc = 0; fpsN = 0; }
  const cw = parseInt(G.cv.style.width) || 360, ch = parseInt(G.cv.style.height) || 640;
  if (cw !== curW || ch !== curH) { curW = cw; curH = ch; renderer.setPixelRatio(pr); renderer.setSize(cw, ch, false); cvs.style.width = cw + 'px'; cvs.style.height = ch + 'px'; camera.aspect = cw / ch; camera.updateProjectionMatrix(); }
  const wv = G.wv, st = G.state, P = G.P, wn = wv ? wv.n : 1, bi = G.biomeOf(wn) + (Math.floor((wn - 1) / 15) % 2) * 3, H = G.H;
  if (sideBiome !== bi || sideW !== G.W) setBiome(bi);
  // camera: fixed angled view of the whole field
  const zc = H / (2 * U), dist = 1; camera.fov = 52; const fx = P ? (P2(P.x)) * .22 : 0; camShift += (fx - camShift) * Math.min(1, dt * 4); const bz = bossT > 0 ? Math.sin(Math.min(1, (1.6 - bossT) / .5) * Math.PI) * 8 * (bossT > .6 ? 1 : bossT / .6) : 0; camera.position.set(camShift, 46 - bz * .9, zc + 38 + (H - 640) * .01 - bz * .6); if (H < 600) { const f = Math.max(.7, H / 640), ty = zc - 5; camera.position.y *= f; camera.position.z = ty + (camera.position.z - ty) * f; } camera.lookAt(camShift * .6, 0, zc - 5); camera.updateProjectionMatrix();
  groundTexs[bi].offset.y = (G.scroll / U) / (GLEN / 3) * 1; ground.position.z = 40;
  for (const s of sides) s.m.position.z = ((s.z0 + G.scroll / U) % GLEN) - 25;
  if (!P) { renderer.render(scene, camera); return; }
  const live = st === 'play' || st === 'pause' || st === 'perk' || st === 'over';
  // player
  const gear = G.gear(); const HEROQ = () => (location.search.match(/[?&]hero=(\w+)/) || [])[1] || P.ch || 'ranger'; const CSQ = () => { const q = (location.search.match(/[?&]cskin=(\w+)/) || [])[1]; return SKD.DEF[q] ? q : G.skinIds().c; }; const WSQ = () => { const q = (location.search.match(/[?&]wskin=(\w+)/) || [])[1]; return SKD.DEF[q] ? q : G.skinIds().w; };
  if (!NOMODEL && MODELS.soldier && (!pm || pmHero !== HEROQ() + '|' + CSQ())) { if (pm) scene.remove(pm.g); pmHero = HEROQ() + '|' + CSQ(); pm = inst('soldier', 5.0, { ranger: '#4f9a4a', sapper: '#d9822a', warden: '#3a78c8', medic: '#e6eef0', marksman: '#b59a5a', pyro: '#e0501a', ghost: '#6a52c8' }[HEROQ()] || '#4f9a4a', 'Character_Main'); { const cd = (G.skinIds().c === 'default' || !SKD.DEF[CSQ()] || !SKD.DEF[CSQ()].acc) && HERODEF[HEROQ()] && !(location.search.match(/[?&]cskin=/)) ? HERODEF[HEROQ()] : SKD.DEF[CSQ()]; pm.play('Idle_Shoot', 0); applyCharSkin(pm, cd); addAcc(pm, cd); } addShadow(pm.g, 1.1); scene.add(pm.g); if (!pmBlob) { pmBlob = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: GLOW, transparent: true, opacity: .75, color: 0x000000, depthWrite: false })); pmBlob.scale.set(2.3, 1, 2.3); pmBlob.position.y = .06; pmBlob.renderOrder = 1; scene.add(pmBlob); } player.g.visible = false; pm.play('Idle_Shoot', 0); }
  if (pm) {
    const vm0 = Math.hypot(P.vx || 0, P.vy || 0); pm.vs = (pm.vs || 0) + (vm0 - (pm.vs || 0)) * Math.min(1, dt * 12); const vm = pm.vs; if (!pm.mvOn && vm > 38) pm.mvOn = true; else if (pm.mvOn && vm < 10) pm.mvOn = false; const mv = !!pm.mvOn; pm.play(mv ? 'Run_Gun' : 'Idle_Shoot', .12);
    // legs follow travel direction: body turns toward it (max 50deg off aim), runs backwards if moving against aim, cycle speed follows real speed
    { let tgt = 0, ts = 1; if (mv) { let df = Math.atan2(P.vy, P.vx) - P.ang; df = Math.atan2(Math.sin(df), Math.cos(df)); if (Math.abs(df) > Math.PI / 2) { df = Math.atan2(Math.sin(df + Math.PI), Math.cos(df + Math.PI)); ts = -1; } tgt = Math.max(-.87, Math.min(.87, df)); }
      pm.yo = (pm.yo || 0); let dd = tgt - pm.yo; pm.yo += dd * Math.min(1, dt * 10); pm.ts = ts; const run = pm.acts.Run_Gun; if (run) run.timeScale = ts * Math.max(.6, Math.min(1.5, vm / 300)); }
    pm.mixer.update(dt); setModelGun(pm, (location.search.match(/[?&]gun=(\w+)/) || [])[1] || P.wep);
    pm.g.position.set(P2(P.x), 0, Z2(P.y)); if (pmBlob) pmBlob.position.set(P2(P.x), .06, Z2(P.y)); pm.g.rotation.y = Math.PI / 2 - P.ang - (pm.yo || 0); const k = P.hurt > 0 ? 1.05 : 1; pm.g.scale.setScalar(k);
    if (pm.wsk !== WSQ()) { pm.wsk = WSQ(); pm.fxGuns = applyWepSkin(pm.sc, SKD.DEF[pm.wsk]); } fxTick(pm, G.time); FXT.value = G.time;
    pm.sc.traverse(m => { if (m.isMesh && m.userData.mo && m.userData.mo.name === 'Character_Main' && m.userData.mo.emissive) { const mo = m.userData.mo; if (P.hurt > 0) mo.emissive.setScalar(.5); else if (mo.userData.em0) mo.emissive.copy(mo.userData.em0); else mo.emissive.setScalar(0); } });
    plight.position.set(P2(P.x), 7, Z2(P.y) + 1); flashL.position.set(P2(P.x) + Math.cos(P.ang) * 2, 3, Z2(P.y) + Math.sin(P.ang) * 2); flashL.intensity = P.flash > 0 ? 2.2 : 0;
  } else {
  setPlayerLook(player, P.ch || 'ranger', gear);
  player.g.visible = true; player.g.position.set(P2(P.x), 0, Z2(P.y)); player.g.rotation.y = Math.PI / 2 - P.ang;
  const sw = Math.sin(P.wp || 0) * (Math.abs(P.vx || 0) + Math.abs(P.vy || 0) > 20 ? .7 : 0); player.legL.rotation.x = sw; player.legR.rotation.x = -sw; player.body.position.y = Math.abs(sw) * .12;
  setGun(player, (location.search.match(/[?&]gun=(\w+)/) || [])[1] || P.wep); player.gunG.position.z = 1.2 - (P.rec || 0) * .35;
  player.g.scale.setScalar(P.hurt > 0 ? 1.06 : 1);
  plight.position.set(P2(P.x), 7, Z2(P.y) + 1); flashL.position.set(P2(P.x) + Math.cos(P.ang) * 2, 3, Z2(P.y) + Math.sin(P.ang) * 2); flashL.intensity = P.flash > 0 ? 2.2 : 0;
  }
  // zombies
  const seen = new Set();
  for (const z of G.zs) {
    let o = zm.get(z); if (!o) { o = makeZombie(z); zm.set(z, o); scene.add(o.g); } seen.add(z);
    o.g.position.set(P2(z.x), 0, Z2(z.y)); o.g.rotation.y = Math.PI / 2 - (z.fa === undefined ? Math.PI / 2 : z.fa);
    if (o.m) { o.mixer.update(dt * (o.t === 'runner' ? 1.1 : .8 + (z.sp || 1.5) * .15)); setFlash(o, z.flash > 0); if (z.atk > 0 && o.acts.Punch && o.t !== 'crawler') o.play('Punch', .1); else o.play(o.base, .2); continue; }
    const w = Math.sin(z.ph * 1.6), sc = o.sc * (z.flash > 0 ? 1.1 : 1); o.g.scale.setScalar(sc);
    setFlash(o, z.flash > 0); o.legL.rotation.x = w * .7; o.legR.rotation.x = -w * .7; o.armL.rotation.x = -1.4 + Math.sin(z.ph * 1.2) * .22; o.armR.rotation.x = -1.25 - Math.sin(z.ph * 1.2) * .22; o.body.rotation.z = Math.sin(z.ph * .8) * .07; if (o.t !== 'crawler') o.body.position.y = Math.abs(w) * .1;
  }
  const dscroll = G.scroll - (window.__ps === undefined ? G.scroll : window.__ps); window.__ps = G.scroll;
  for (const [z, o] of zm) if (!seen.has(z)) { zm.delete(z); if (dying.length > 24) { const d = dying.shift(); freeObj(d.o.g); } o.dt = 0; o.dir = Math.random() < .5 ? -1 : 1; setFlash(o, false); if (o.m) o.play('Death', .1, true); dying.push({ o }); const sp = spriteOf2(); if (sp) { sp.position.set(o.g.position.x, .06, o.g.position.z); sp.userData.age = 0; sp.userData.s = (o.t === 'boss' ? 7 : o.t === 'bloater' ? 4.5 : 3) * (.8 + Math.random() * .5); sp.rotation.z = Math.random() * 6; sp.material.color.set(o.t === 'bloater' || o.t === 'spitter' ? 0x6a9a1a : 0x7a0c0c); sp.visible = true; } }
  for (let i = dying.length - 1; i >= 0; i--) { const d = dying[i], o = d.o; o.dt += dt; if (o.m) { o.mixer.update(dt); o.g.position.z += dscroll / U; if (o.dt > .55) o.g.position.y -= dt * 7; if (o.dt > 1.0) { freeObj(o.g); dying.splice(i, 1); } continue; } const f = Math.min(1, o.dt / .45), e = 1 - (1 - f) * (1 - f); o.g.position.z += dscroll / U; o.body.rotation.x = -e * 1.5 * (o.t === 'crawler' ? 0 : 1); o.body.rotation.z = e * .4 * o.dir; o.body.position.y = -e * .9 + (o.t === 'crawler' ? .3 : 0); o.legL.rotation.x = o.legR.rotation.x = 0; o.armL.rotation.x = -1.4 + e * 1.8; o.armR.rotation.x = -1.2 + e * 2.2; if (o.dt > .5) { o.g.scale.multiplyScalar(.85); } if (o.dt > .9) { freeObj(o.g); dying.splice(i, 1); } }
  for (const dc of decals) if (dc.visible) { dc.userData.age += dt; dc.position.z += dscroll / U; const a = dc.userData.age, sc = dc.userData.s * Math.min(1, a * 6 + .3); dc.scale.set(sc, sc, 1); dc.material.opacity = Math.max(0, .75 - a / 4); if (a > 4) dc.visible = false; }
  { let hb = false; for (const z of G.zs) if (z.type === 'boss') hb = true; if (hb && !hadBoss) bossT = 1.6; hadBoss = hb; if (bossT > 0) bossT -= dt; hemi.color.setHex(bossT > 0 && Math.floor(bossT * 6) % 2 ? 0xff5a4a : (snowNow ? PALS : PAL[bi % 3]).hemi); }
  { const arr = []; for (const z of G.zs) if (z.type === 'boss') { const o = zm.get(z); if (!o) continue; const v = new THREE.Vector3(o.g.position.x, 14.5, o.g.position.z).project(camera); arr.push({ x: (v.x + 1) / 2 * G.W, y: (1 - v.y) / 2 * H, z }); if (o.aura) o.aura.material.opacity = .25 + .15 * Math.sin(now / 160); } window.ZR_BOSS_SCREEN = arr.length ? arr : null; }
  // obstacles
  const oseen = new Set();
  for (const ob of G.obs) { let m = om.get(ob); if (!m) { m = makeObs(ob); om.set(ob, m); scene.add(m.g); } oseen.add(ob); m.g.position.set(P2(ob.x), 0, Z2(ob.y)); const hp = ob.hp / (ob.mhp || 1); m.g.scale.y = ob.t === 'wire' ? 1 : .8 + .2 * Math.max(0, Math.min(1, hp)); m.g.position.x += ob.hit > 0 ? (Math.random() - .5) * .15 : 0; }
  for (const [ob, m] of om) if (!oseen.has(ob)) { scene.remove(m.g); om.delete(ob); }
  // bullets
  { const sd = SKD.DEF[WSQ()], fxs = sd && sd.fx; if (!MF.s) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.translate(64, 64); x.fillStyle = 'rgba(255,255,255,.95)'; for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -62); x.lineTo(7, 0); x.lineTo(0, 62); x.lineTo(-7, 0); x.closePath(); x.fill(); } const t = new THREE.CanvasTexture(cv); MF.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); MF.s.visible = false; scene.add(MF.s); }
    const f = MF.s; f.visible = P.flash > 0 && state0(); if (f.visible) { const col = (fxs && sd.fl) || G.WEAPONS[P.wep].col; f.material.color.set(col); f.material.rotation = Math.random() * 6.28; f.scale.setScalar((fxs ? 5.4 : 2.8) * (.8 + Math.random() * .4)); f.position.set(P2(P.x) + Math.cos(P.ang) * 2.9, 2.7, Z2(P.y) + Math.sin(P.ang) * 2.9); flashL.color.set(col); } }
  let bi2 = 0; for (const b of G.bs) { const m = poolMesh(bulletPool, bi2++, () => new THREE.Mesh(bulletGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }))); if (!m.userData.gl) { const gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gs.scale.set(3, 3, 1); gs.material.opacity = .6; m.userData.gl = gs; m.add(gs); } m.userData.gl.material.color.set(b.col); m.visible = true; m.position.set(P2(b.x), 2.6, Z2(b.y)); m.rotation.y = Math.atan2(b.vx, b.vy); m.material.color.set(b.sk ? b.sk.c3 : b.col); const s = b.aoe ? 2.4 : Math.max(.8, b.r / 2.6); m.scale.set(s, s, b.aoe ? 1.3 : (b.sk ? 2.6 : 1)); m.userData.gl.scale.setScalar(b.sk ? 5.2 : 3); m.userData.gl.material.opacity = b.sk ? .9 : .6; }
  for (let i = bi2; i < bulletPool.length; i++) bulletPool[i].visible = false;
  let ei = 0; for (const q of G.eb) { const m = poolMesh(ebPool, ei++, () => new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9aff3a }))); m.visible = true; m.position.set(P2(q.x), 2.4, Z2(q.y)); }
  for (let i = ei; i < ebPool.length; i++) ebPool[i].visible = false;
  // drops
  const dseen = new Set();
  for (const d of G.ds) { let m = dropMap.get(d); if (!m) { m = new THREE.Group(); const c = (d.kind === 'weapon' && DPAL[d.w]) || dropCol(d); const wm = d.kind === 'weapon' && GM[d.w] ? new THREE.Group() : null; if (wm) {
    const raw = weaponMesh(d.w); const fw = new THREE.Group();
    if (raw) { raw.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(raw), sz = bb.getSize(new V3()), cc = bb.getCenter(new V3()), k = 7.6 / (Math.max(sz.x, sz.y, sz.z) || 1); raw.position.sub(cc); raw.traverse(mm => { if (!mm.isMesh) return; const cl = x => { const y = x.clone(); y.userData = {}; const nn = x.name, bc = new THREE.Color(c); if (nn === 'Wood' || nn === 'DarkWood') y.color.copy(bc).multiplyScalar(.5); else if (nn === 'Black' || nn === 'DarkGrey' || nn === 'Grey2') y.color.copy(bc).multiplyScalar(.26); else y.color.copy(bc).lerp(new THREE.Color('#ffffff'), .08); if (y.emissive) { y.emissive.copy(y.color); y.emissiveIntensity = (nn === 'Wood' || nn === 'DarkWood' || nn === 'Black' || nn === 'DarkGrey' || nn === 'Grey2') ? .25 : .42; } y.metalness = .15; y.roughness = .5; return y; }; mm.material = Array.isArray(mm.material) ? mm.material.map(cl) : cl(mm.material); mm.userData.mo = mm.material; }); const wr = new THREE.Group(); wr.add(raw); wr.scale.setScalar(k); fw.add(wr); }
    else { GM[d.w].forEach((p, i) => { const bx = new THREE.Mesh(new THREE.BoxGeometry(p[0], p[1], p[2]), smat(i === 0 ? '#e4eaee' : '#7d8791', { roughness: .45, metalness: .3 })); bx.position.set(p[3], p[4], p[5]); bx.userData.own = 1; fw.add(bx); }); fw.scale.setScalar(1.45); }
    fw.rotation.x = -.95; fw.position.set(0, 3.9, 0); m.add(fw); m.userData.wm = fw;
    const gl0 = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .45 })); gl0.scale.set(9, 6, 1); gl0.material.opacity = .5; gl0.position.set(0, 3.9, 0); gl0.userData.nospin = 1; m.add(gl0);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.1, .3, 32), smat('#1b2026', { roughness: .5, metalness: .4 })); pad.position.y = .15; m.add(pad); const rg = new THREE.Mesh(new THREE.TorusGeometry(2.8, .16, 8, 40).rotateX(Math.PI / 2), emat(c, 1.6)); rg.position.y = .36; m.add(rg); const rg2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, .08, 6, 36).rotateX(Math.PI / 2), emat(c, 1.0)); rg2.position.y = .34; m.add(rg2); m.userData.rg2 = rg2;
    const bm2 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.7, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); bm2.position.y = 4.8; m.add(bm2);
    const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: dropLabel(d.w, c), transparent: true, depthWrite: false, depthTest: false })); lb.scale.set(9, 2.25, 1); lb.position.y = 8.2; lb.renderOrder = 5; lb.userData.nospin = 1; m.add(lb); const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, .12, 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .45, depthWrite: false })); disc.position.y = .1; m.add(disc); } else if (d.kind === 'heal') { const sh = new THREE.Shape(); sh.moveTo(0, -1.2); sh.bezierCurveTo(-.2, -.9, -1.3, -.2, -1.3, .5); sh.bezierCurveTo(-1.3, 1.2, -.3, 1.5, 0, .8); sh.bezierCurveTo(.3, 1.5, 1.3, 1.2, 1.3, .5); sh.bezierCurveTo(1.3, -.2, .2, -.9, 0, -1.2); const hg = new THREE.ExtrudeGeometry(sh, { depth: .7, bevelEnabled: true, bevelThickness: .25, bevelSize: .22, bevelSegments: 3 }); hg.translate(0, 0, -.35); const hm = new THREE.Mesh(hg, mat('#e8364a', { emissive: '#7a0a18', emissiveIntensity: .6, roughness: .35 })); hm.position.y = 2.6; hm.scale.setScalar(1.3); hm.castShadow = SH0; m.add(hm); const cr1 = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .9, 3, 8), mat('#ffffff', { emissive: '#aaaaaa' })); cr1.position.set(0, 2.9, .75); const cr2 = cr1.clone(); cr2.rotation.z = Math.PI / 2; m.add(cr1, cr2); m.userData.wm = hm; }
  else if (d.kind === 'nuke') { const br = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.4, 16), mat('#e6c622', { roughness: .5, metalness: .2 })); br.position.y = 2.3; br.castShadow = SH0; m.add(br); for (const yy of [1.7, 2.9]) { const bd = new THREE.Mesh(new THREE.TorusGeometry(1.11, .12, 6, 20).rotateX(Math.PI / 2), mat('#1a1a1a')); bd.position.y = yy; m.add(bd); } const core = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 10), new THREE.MeshBasicMaterial({ color: 0x7dff3a })); core.position.y = 3.7; m.add(core); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0x7dff3a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(5, 5, 1); glow.position.y = 3.7; m.add(glow); m.userData.wm = br; }
  else { const b = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.4, 12), mat('#8a6a3a')); b.position.y = .8; m.add(b); const lid = new THREE.Mesh(new THREE.SphereGeometry(.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { emissive: c, emissiveIntensity: .6 })); lid.position.y = 1.5; m.add(lid); } const bm = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 10, 10, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending })); bm.position.y = 6; if (d.kind !== 'weapon') m.add(bm); addShadow(m, 1.2); dropMap.set(d, m); scene.add(m); } dseen.add(d); m.position.set(P2(d.x), Math.sin(d.ph) * .25, Z2(d.y)); if (d.kind === 'weapon' && m.userData.wm) { m.userData.wm.position.y = 3.9 + Math.sin(d.ph * 2.2) * .45; if (m.userData.rg2) m.userData.rg2.scale.setScalar(.85 + .15 * Math.sin(d.ph * 3)); } m.rotation.y = d.kind === 'weapon' ? Math.sin(d.ph * 1.1) * .6 : (m.userData.wm ? d.ph * 1.5 : d.ph * .4); m.visible = !(d.life < 3 && Math.floor(d.life * 6) % 2); }
  for (const [d, m] of dropMap) if (!dseen.has(d)) { freeObj(m); dropMap.delete(d); }
  // grenades
  let gi = 0; for (const g of G.grs) { if (g.t < 0) continue; const m = poolMesh(nadePool, gi++, () => sph(.5, '#3d5a2a')), f = g.t / g.dur; m.visible = true; m.position.set(P2(g.x0 + (g.x1 - g.x0) * f), .8 + Math.sin(f * Math.PI) * 7, Z2(g.y0 + (g.y1 - g.y0) * f)); }
  for (let i = gi; i < nadePool.length; i++) nadePool[i].visible = false;
  // particles
  let si = 0, ri = 0;
  for (const p of G.parts) {
    if (p.ring) { if (ri < 6) { const m = ringOf(ri++), f = 1 - Math.max(0, Math.min(1, p.t / (p.t0 || .4))); m.visible = true; m.position.set(P2(p.x), .3, Z2(p.y)); const r = p.ring * (.15 + f * .85) / U; m.scale.set(r, 1, r); m.material.color.set(p.col.length === 7 ? p.col : '#ffb300'); m.material.opacity = Math.max(0, 1 - f); } continue; }
    if (si >= 200) break; const k = p.k, s = spriteOf(si++); s.visible = true; s.position.set(P2(p.x), k === 'smoke' ? 1.8 : k === 'spark' ? 2.2 : 1.0, Z2(p.y));
    const add = k === 'fire' || k === 'spark' || k === 'pring'; s.material.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; s.material.color.set(p.col && p.col.length === 7 ? p.col : '#ffffff');
    let sz = (p.r || 2) / U * 1.6; if (k === 'fire') sz = (p.r || 8) / U * 2.4; if (k === 'smoke') sz = (p.r || 8) / U * 2.5; if (k === 'pring') sz = 2.5; if (k === 'gib') sz = .5; s.scale.set(sz, sz, 1); s.material.opacity = Math.max(0, Math.min(1, p.t * 3)) * (k === 'smoke' ? (p.al || .35) : 1);
  }
  { let bl = 0; for (const p of G.parts) if (p.ring && p.t0 && p.col === '#ffb300') { const f = p.t / p.t0; bl = Math.max(bl, f * 6); boomL.position.set(P2(p.x), 4, Z2(p.y)); } boomL.intensity = bl; }
  for (let i = si; i < spritePool.length; i++) spritePool[i].visible = false; for (let i = ri; i < ringPool.length; i++) ringPool[i].visible = false;
  let ghi = 0; for (const gh of G.ghosts) { const m = poolMesh(ghostPool, ghi++, () => { const gg = new THREE.Group(); const t = box(1.9, 3.4, 1.1, '#9ad8ff'); t.position.y = 2.6; gg.add(t); const h = sph(.65, '#cfeeff'); h.position.y = 4.4; gg.add(h); for (const q of gg.children) q.material = new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }); return gg; }); m.visible = true; m.position.set(P2(gh.x), 0, Z2(gh.y)); m.rotation.y = Math.PI / 2 - gh.ang; m.children.forEach(c => c.material.opacity = Math.min(.5, gh.t * 1.6)); }
  for (let i = ghi; i < ghostPool.length; i++) ghostPool[i].visible = false;
  renderer.render(scene, camera);
}
setBiome(0);
requestAnimationFrame(frame);
window.__r3d = { scene, camera, renderer };

/* ---------- graphics setting (live) ---------- */
const gb = document.createElement('button'); gb.id = 'gfxb';
gb.style.cssText = 'position:fixed;top:56px;right:8px;z-index:5;font:700 11px sans-serif;color:#fff;background:rgba(20,30,40,.75);border:1px solid rgba(255,255,255,.35);border-radius:12px;padding:5px 9px;opacity:.8';
function applyGfx(high) {
  localStorage.setItem('zr_gfx', high ? 'high' : 'low'); gb.textContent = 'GFX: ' + (high ? 'HIGH' : 'LOW'); lowMode = !high;
  pr = Math.min(window.devicePixelRatio || 1, high ? 1.5 : 1); curW = 0;
  renderer.shadowMap.enabled = high && SH0; sun.castShadow = high && SH0; scene.traverse(o => { if (o.material) { const a = Array.isArray(o.material) ? o.material : [o.material]; a.forEach(m => m.needsUpdate = true); } });
  for (const k in matCache) matCache[k].needsUpdate = true; shadowOn = high && SH0;
  scene.traverse(o => { if (o.isMesh && o.userData.keep === 1) o.visible = !shadowOn; });
}
gb.addEventListener('click', e => { e.stopPropagation(); applyGfx(!shadowOn); });
gb.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
document.body.appendChild(gb); gb.textContent = 'GFX: ' + (SHADOWS ? 'HIGH' : 'LOW');
