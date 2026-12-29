// «2196» materials + detailed props (kiosk goods, hero pistol, envelope/rag/list, scale, machines).
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth } from './base2196.js';
import * as ART from './art2196.js';

// ---------------- painter helpers ----------------
function blotch(g, w, h, col, seed, n = 40, rmax = 120, a = 0.15) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, rad = 20 + r() * rmax; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col.replace('A', (a * (0.4 + r())).toFixed(3))); gr.addColorStop(1, col.replace('A', '0')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
}
function speck(g, w, h, seed, n = 1500, a = 0.12) { const r = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * 1.6 * r()})`; const s = 1 + r() * 3; g.fillRect(r() * w, r() * h, s, s); } }
function paintConcrete(g) { g.fillStyle = '#5e6475'; g.fillRect(0, 0, 512, 512); blotch(g, 512, 512, 'rgba(24,26,40,A)', 11, 30, 150, 0.35); blotch(g, 512, 512, 'rgba(170,180,200,A)', 12, 24, 100, 0.2); speck(g, 512, 512, 13, 2600, 0.14); const r = rng(14); g.strokeStyle = 'rgba(18,18,28,0.5)'; g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 90; y += (r() - 0.3) * 80; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 4; i++) { const x = r() * 512; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(23,16,8,0.5)'); gr.addColorStop(1, 'rgba(23,16,8,0)'); g.fillStyle = gr; g.fillRect(x, 0, 18 + r() * 40, 220 + r() * 260); } }
function paintMetalPanels(g) { g.fillStyle = '#394254'; g.fillRect(0, 0, 512, 512); const r = rng(21); for (let py = 0; py < 4; py++) for (let px = 0; px < 2; px++) { const x = px * 256, y = py * 128; g.fillStyle = `rgba(${30 + r() * 50},${40 + r() * 50},${60 + r() * 60},0.35)`; g.fillRect(x + 4, y + 4, 248, 120); g.strokeStyle = 'rgba(10,12,20,0.75)'; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, 250, 122); g.strokeStyle = 'rgba(180,200,230,0.18)'; g.lineWidth = 2; g.strokeRect(x + 7, y + 7, 242, 114); for (const [rx, ry] of [[14, 14], [242, 14], [14, 114], [242, 114]]) { g.fillStyle = '#161c28'; g.beginPath(); g.arc(x + rx, y + ry, 5, 0, 7); g.fill(); g.fillStyle = 'rgba(220,230,250,0.35)'; g.beginPath(); g.arc(x + rx - 1.5, y + ry - 1.5, 2, 0, 7); g.fill(); } } blotch(g, 512, 512, 'rgba(120,60,25,A)', 22, 18, 90, 0.35); speck(g, 512, 512, 23, 1600, 0.10); }
function paintRust(g) { g.fillStyle = '#6a3a22'; g.fillRect(0, 0, 512, 512); blotch(g, 512, 512, 'rgba(190,90,30,A)', 31, 30, 120, 0.5); blotch(g, 512, 512, 'rgba(30,16,10,A)', 32, 30, 100, 0.5); blotch(g, 512, 512, 'rgba(40,80,90,A)', 33, 12, 90, 0.35); speck(g, 512, 512, 34, 2000, 0.16); }
function paintAsphalt(g) { g.fillStyle = '#232433'; g.fillRect(0, 0, 512, 512); speck(g, 512, 512, 41, 5200, 0.22); blotch(g, 512, 512, 'rgba(10,10,20,A)', 42, 26, 130, 0.4); blotch(g, 512, 512, 'rgba(90,110,150,A)', 43, 16, 100, 0.16); const r = rng(44); g.strokeStyle = 'rgba(5,5,12,0.7)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 100; y += (r() - 0.5) * 100; g.lineTo(x, y); } g.stroke(); } }
function paintCardboard(g) { g.fillStyle = '#a8783f'; g.fillRect(0, 0, 512, 512); blotch(g, 512, 512, 'rgba(70,40,12,A)', 51, 22, 120, 0.3); blotch(g, 512, 512, 'rgba(225,180,110,A)', 52, 18, 100, 0.25); speck(g, 512, 512, 53, 1400, 0.10); g.strokeStyle = 'rgba(70,44,16,0.55)'; g.lineWidth = 3; g.strokeRect(30, 30, 452, 452); g.fillStyle = 'rgba(215,200,160,0.5)'; g.fillRect(0, 236, 512, 40); }
function paintWood(g) { g.fillStyle = '#5a3b25'; g.fillRect(0, 0, 512, 512); const r = rng(61); for (let i = 0; i < 8; i++) { const y = i * 64; g.fillStyle = `rgba(${60 + r() * 50},${35 + r() * 30},${18 + r() * 20},0.5)`; g.fillRect(0, y, 512, 62); g.fillStyle = 'rgba(12,7,4,0.8)'; g.fillRect(0, y + 60, 512, 4); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(25,14,8,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 2.5; const yy = y + 6 + r() * 50; g.beginPath(); g.moveTo(r() * 512, yy); g.bezierCurveTo(r() * 512, yy + 6, r() * 512, yy - 6, r() * 512, yy); g.stroke(); } } speck(g, 512, 512, 62, 1200, 0.12); }
function paintBrick(g) { g.fillStyle = '#3f3a44'; g.fillRect(0, 0, 512, 512); const r = rng(71); for (let row = 0; row < 8; row++) { const y = row * 64; const off = (row % 2) * 64; for (let col = -1; col < 5; col++) { const x = col * 128 + off; g.fillStyle = `rgb(${92 + r() * 44},${44 + r() * 20},${38 + r() * 22})`; g.fillRect(x + 4, y + 4, 120, 56); g.fillStyle = 'rgba(255,220,200,0.10)'; g.fillRect(x + 4, y + 4, 120, 5); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 4, y + 53, 120, 7); } } speck(g, 512, 512, 72, 2200, 0.14); blotch(g, 512, 512, 'rgba(15,12,20,A)', 73, 20, 120, 0.35); }
function paintHazard(g) { g.fillStyle = '#e0b21e'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#18141a'; for (let i = -2; i < 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + 64, 0); g.lineTo(i * 128 + 64 + 512, 512); g.lineTo(i * 128 + 512, 512); g.closePath(); g.fill(); } blotch(g, 512, 512, 'rgba(40,30,20,A)', 81, 24, 110, 0.45); speck(g, 512, 512, 82, 1500, 0.16); }
function paintPaper(g) { g.fillStyle = '#d9cfbb'; g.fillRect(0, 0, 512, 512); blotch(g, 512, 512, 'rgba(120,95,55,A)', 91, 22, 110, 0.22); speck(g, 512, 512, 92, 1400, 0.07); }
function paintFabric(g) { g.fillStyle = '#2f3b52'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 4) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y, 512, 2); } for (let x = 0; x < 512; x += 4) { g.fillStyle = 'rgba(255,255,255,0.045)'; g.fillRect(x, 0, 2, 512); } blotch(g, 512, 512, 'rgba(10,10,25,A)', 95, 20, 120, 0.3); }

function nmTex(seed = 1) { // shared subtle bump-like grain canvas (used as map only for micro variation)
  const [c, g] = cvs(256, 256); speck(g, 256, 256, seed, 2400, 0.2); return c;
}

// ---------------- materials ----------------
export function makeMats() {
  const S = (key, painter, opt = {}) => canvasMat(key, 512, 512, painter, { roughness: 0.86, ...opt });
  const M = {
    concrete: S('concrete', paintConcrete, { roughness: 0.92 }),
    metal: S('metalpanels', paintMetalPanels, { roughness: 0.48, metalness: 0.55 }),
    rust: S('rust', paintRust, { roughness: 0.82, metalness: 0.25 }),
    asphalt: S('asphalt', paintAsphalt, { roughness: 0.55 }),
    cardboard: S('cardboard', paintCardboard, { roughness: 0.95 }),
    wood: S('wood', paintWood, { roughness: 0.7 }),
    brick: S('brick', paintBrick, { roughness: 0.9 }),
    hazard: S('hazard', paintHazard, { roughness: 0.7 }),
    paper: S('paper', paintPaper, { roughness: 0.95 }),
    fabric: S('fabric', paintFabric, { roughness: 0.95 }),
  };
  const std = (color, opt = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.0, ...opt });
  Object.assign(M, {
    steel: std('#aab4c4', { metalness: 0.88, roughness: 0.28 }),
    darkSteel: std('#2e3442', { metalness: 0.85, roughness: 0.36 }),
    gunMetal: std('#1b1d26', { metalness: 0.9, roughness: 0.3 }),
    brass: std('#d6a84a', { metalness: 0.9, roughness: 0.28 }),
    gold: std('#f0b93c', { metalness: 0.92, roughness: 0.22, emissive: '#3a2400', emissiveIntensity: 0.35 }),
    copper: std('#b86a3c', { metalness: 0.85, roughness: 0.35 }),
    chrome: std('#d6dde8', { metalness: 0.95, roughness: 0.12 }),
    rubber: std('#191a22', { roughness: 0.92 }),
    blackMatte: std('#12121a', { roughness: 0.95 }),
    plasticRed: std('#c9342c', { roughness: 0.45 }),
    plasticBlue: std('#2a6fd6', { roughness: 0.45 }),
    plasticBlueL: std('#57b6f0', { roughness: 0.8, transparent: true, opacity: 0.85 }),
    plasticYellow: std('#e8b62a', { roughness: 0.5 }),
    plasticGreen: std('#2f9e57', { roughness: 0.5 }),
    plasticWhite: std('#e8e6de', { roughness: 0.55 }),
    plasticOrange: std('#e8682a', { roughness: 0.5 }),
    plasticCyan: std('#27bfd0', { roughness: 0.45 }),
    leather: std('#6a4326', { roughness: 0.72 }),
    boot: std('#7a4f2b', { roughness: 0.8 }),
    sole: std('#1a171c', { roughness: 0.95 }),
    tin: std('#b6bcc6', { metalness: 0.8, roughness: 0.34 }),
    glass: new THREE.MeshStandardMaterial({ color: '#bfe8ff', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.26, depthWrite: false }),
    glassJar: new THREE.MeshStandardMaterial({ color: '#d8f0ff', roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.34, depthWrite: false }),
    water: std('#8fd8ff', { roughness: 0.15, transparent: true, opacity: 0.75 }),
    oil: std('#1d150c', { roughness: 0.25 }),
    dark: std('#0a0c14', { roughness: 0.95 }),
    smokeStack: std('#2a3348', { roughness: 0.9 }),
  });
  // glow colours (unlit, for lamps & neon cores)
  const G = {
    warm: new THREE.MeshBasicMaterial({ color: '#fff1c8', toneMapped: false }),
    amber: new THREE.MeshBasicMaterial({ color: '#ffb44a', toneMapped: false }),
    neonCyan: new THREE.MeshBasicMaterial({ color: '#5ff2ff', toneMapped: false }),
    neonPink: new THREE.MeshBasicMaterial({ color: '#ff4f9a', toneMapped: false }),
    neonGreen: new THREE.MeshBasicMaterial({ color: '#7dff6a', toneMapped: false }),
    neonYellow: new THREE.MeshBasicMaterial({ color: '#ffd84a', toneMapped: false }),
    neonRed: new THREE.MeshBasicMaterial({ color: '#ff4a3a', toneMapped: false }),
    neonBlue: new THREE.MeshBasicMaterial({ color: '#4a9bff', toneMapped: false }),
    windowWarm: new THREE.MeshBasicMaterial({ color: '#ffca6e', toneMapped: false }),
    windowTeal: new THREE.MeshBasicMaterial({ color: '#59d8e8', toneMapped: false }),
    windowPink: new THREE.MeshBasicMaterial({ color: '#ff6aa8', toneMapped: false }),
    windowPale: new THREE.MeshBasicMaterial({ color: '#ffe7b8', toneMapped: false }),
  };
  return { M, G };
}

// sign material shortcuts -------------------------------------------------
export function signMat(canvas, opt = {}) { return glowMat(canvas, opt); }
export function txtMat(text, opt = {}) { return glowMat(ART.labelCanvas(text, opt)); }
export function plateMat(text, w, h, opt = {}) { return new THREE.MeshStandardMaterial({ map: mkTex(ART.labelCanvas(text, { w: 512, h: Math.round(512 * h / w), ...opt }), { repeat: false }), roughness: 0.6, metalness: 0.2 }); }

// =====================================================================
// PROPS
// =====================================================================
export function mkBottle(M, ART_, kind = 'water', labelMat = null) {
  const g = grp();
  const body = cyl(0.036, 0.04, 0.19, 16, M.plasticBlueL); body.position.y = 0.095; g.add(body);
  // water inside
  const wtr = cyl(0.031, 0.034, 0.14, 14, M.water); wtr.position.y = 0.075; wtr.castShadow = false; g.add(wtr);
  // label band
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0412, 0.0412, 0.085, 18, 1, true), labelMat || txtMat('ВОДА', { bg: '#0b5cb8', fg: '#ffffff', w: 512, h: 256, border: '#8fe0ff', bw: 14 })); lbl.position.y = 0.092; g.add(lbl);
  const neck = cyl(0.016, 0.034, 0.06, 14, M.plasticBlueL); neck.position.y = 0.22; g.add(neck);
  const cap = cyl(0.019, 0.019, 0.035, 12, M.plasticBlue); cap.position.y = 0.265; g.add(cap);
  const ring = torus(0.019, 0.004, M.plasticBlue, 6, 14); ring.rotation.x = Math.PI / 2; ring.position.y = 0.235; g.add(ring);
  return g;
}
export function mkCan(M, labelText = 'ЕДА', bg = '#b8322a') {
  const g = grp();
  const b = cyl(0.043, 0.043, 0.108, 16, M.tin); b.position.y = 0.054; g.add(b);
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0442, 0.0442, 0.086, 18, 1, true), txtMat(labelText, { bg, fg: '#fff3d6', w: 512, h: 256, pad: 0.9 })); lbl.position.y = 0.054; g.add(lbl);
  const top = torus(0.038, 0.006, M.steel, 6, 18); top.rotation.x = Math.PI / 2; top.position.y = 0.109; g.add(top);
  return g;
}
export function mkTapeRoll(M, coreLabel = true) {
  const g = grp();
  const roll = torus(0.048, 0.024, M.rubber, 8, 22); roll.rotation.x = Math.PI / 2; roll.position.y = 0.024; g.add(roll);
  const band = cyl(0.049, 0.049, 0.048, 20, new THREE.MeshStandardMaterial({ color: '#3a3d48', roughness: 0.55, metalness: 0.35 }), true); band.position.y = 0.024; g.add(band);
  const core = cyl(0.03, 0.03, 0.05, 16, txtMat('ИЗОЛЕНТА', { bg: '#f0c22a', fg: '#1a1512', w: 512, h: 128, pad: 0.92 }), true); core.position.y = 0.025; g.add(core);
  return g;
}
export function mkBoot(M, side = 1) {
  const g = grp();
  const shaft = box(0.1, 0.2, 0.105, M.boot, 0.02); shaft.position.set(0, 0.14, 0); g.add(shaft);
  const foot = box(0.1, 0.075, 0.24, M.boot, 0.02); foot.position.set(0, 0.05, 0.06 * side); g.add(foot);
  const toe = sph(0.055, 12, 8, M.boot); toe.scale.set(0.92, 0.72, 1.0); toe.position.set(0, 0.048, 0.17 * side); g.add(toe);
  const sole = box(0.108, 0.026, 0.25, M.sole); sole.position.set(0, 0.013, 0.06 * side); g.add(sole);
  const rim = torus(0.056, 0.012, M.plasticGreen, 6, 16); rim.rotation.x = Math.PI / 2; rim.position.y = 0.235; g.add(rim);
  // laces
  for (let i = 0; i < 4; i++) { const l = box(0.07, 0.008, 0.008, M.plasticYellow); l.position.set(0, 0.17 - i * 0.03, 0.058 - i * 0.012); g.add(l); }
  // pull tab
  const tab = box(0.03, 0.05, 0.01, M.plasticGreen); tab.position.set(0, 0.245, -0.06); g.add(tab);
  return g;
}
export function mkCarton(M, text = 'ЛАПША', bg = '#d9a322', fg = '#401a08', w = 0.16, h = 0.2, d = 0.09, lblMat = null) {
  const g = grp();
  const b = box(w, h, d, M.cardboard, 0.012); b.position.y = h / 2; g.add(b);
  const lm = lblMat || txtMat(text, { bg, fg, w: 256, h: 256, pad: 0.86 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.62), lm); p.position.set(0, h * 0.52, d / 2 + 0.002); g.add(p);
  const p2 = p.clone(); p2.position.z = -d / 2 - 0.002; p2.rotation.y = Math.PI; g.add(p2);
  return g;
}
export function mkCardboardBox(M, w = 0.4, h = 0.3, d = 0.3, text = '2196', o = {}) {
  const g = grp();
  const b = box(w, h, d, M.cardboard, 0.015); b.position.y = h / 2; g.add(b);
  if (text) { const lm = o.mat || txtMat(text, { bg: o.bg || '#7a5226', fg: o.fg || '#f3e2c2', w: 384, h: 192, pad: 0.86 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, Math.min(h * 0.55, w * 0.4)), lm); p.position.set(0, h * 0.52, d / 2 + 0.003); g.add(p); }
  if (o.open) { // open flaps
    for (const s of [-1, 1]) { const f = box(w * 0.48, 0.012, d, M.cardboard); f.position.set(s * w * 0.27, h + 0.03, 0); f.rotation.z = -s * 0.7; g.add(f); }
  } else {
    for (const s of [-1, 1]) { const f = box(w * 0.99, 0.01, d * 0.49, M.cardboard); f.position.set(0, h + 0.004, s * d * 0.255); g.add(f); }
  }
  // tape strip on top
  const tp = box(w * 0.2, 0.012, d + 0.01, M.plasticYellow); tp.position.y = h + 0.008; g.add(tp);
  return g;
}
export function mkCrate(M, w = 0.5, h = 0.28, d = 0.34, col = 'red') {
  const m = { red: M.plasticRed, blue: M.plasticBlue, yellow: M.plasticYellow, green: M.plasticGreen, dark: M.rubber }[col] || M.plasticRed;
  const g = grp();
  const bot = box(w, 0.03, d, m); bot.position.y = 0.015; g.add(bot);
  for (const s of [-1, 1]) { const f = box(w, h, 0.025, m); f.position.set(0, h / 2, s * (d / 2 - 0.0125)); g.add(f); const sd = box(0.025, h, d, m); sd.position.set(s * (w / 2 - 0.0125), h / 2, 0); g.add(sd); }
  // slats with holes (dark inserts)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const hole = box(w * 0.14, h * 0.34, 0.02, M.dark); hole.position.set(-w * 0.33 + i * w * 0.22, h * 0.55, s * (d / 2 + 0.002)); g.add(hole); }
  // rim
  const rim = box(w + 0.03, 0.035, d + 0.03, m); rim.position.y = h; g.add(rim);
  return g;
}
export function mkJar(M, sx = 1) {
  const g = grp();
  const glass = cyl(0.085, 0.085, 0.2, 20, M.glassJar); glass.position.y = 0.1; g.add(glass);
  // coins
  const r = rng(7);
  for (let i = 0; i < 46; i++) { const co = cyl(0.022, 0.024, 0.007, 10, i % 3 ? M.gold : M.brass); co.position.set((r() - 0.5) * 0.11, 0.012 + i * 0.0034, (r() - 0.5) * 0.11); co.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); g.add(co); }
  const lid = cyl(0.09, 0.09, 0.03, 20, M.brass); lid.position.y = 0.214; g.add(lid);
  const handle = torus(0.045, 0.007, M.brass, 6, 16, Math.PI); handle.position.y = 0.23; g.add(handle);
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0875, 0.0875, 0.085, 20, 1, true, -0.7, 1.4), txtMat('3 ГОДА', { bg: '#f4ecd8', fg: '#a3221c', w: 256, h: 256, border: '#a3221c', bw: 14 })); lbl.position.y = 0.105; lbl.rotation.y = Math.PI; g.add(lbl);
  return g;
}

// ---------------- hero pistol (detailed) ----------------
export function mkPistol(M) {
  const g = grp();
  // origin: grip bottom centre; barrel points +x (muzzle at +x)
  const slideM = M.gunMetal, gripM = new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6, metalness: 0.1 });
  const slide = box(0.2, 0.032, 0.03, slideM); slide.position.set(0.055, 0.135, 0); g.add(slide);
  const slideTop = box(0.19, 0.012, 0.026, M.darkSteel); slideTop.position.set(0.055, 0.155, 0); g.add(slideTop);
  const barrel = cyl(0.0085, 0.0085, 0.03, 12, M.gunMetal); barrel.rotation.z = Math.PI / 2; barrel.position.set(0.165, 0.14, 0); g.add(barrel);
  const bore = cyl(0.005, 0.005, 0.004, 10, M.dark); bore.rotation.z = Math.PI / 2; bore.position.set(0.181, 0.14, 0); g.add(bore);
  // frame
  const frame = box(0.155, 0.026, 0.026, slideM); frame.position.set(0.035, 0.108, 0); g.add(frame);
  const rail = box(0.06, 0.012, 0.02, M.darkSteel); rail.position.set(0.1, 0.093, 0); g.add(rail);
  // serrations on slide rear
  for (let i = 0; i < 7; i++) { const s = box(0.004, 0.03, 0.032, M.darkSteel); s.position.set(-0.03 + i * 0.008, 0.136, 0); g.add(s); }
  // sights
  const rs = box(0.012, 0.012, 0.026, M.gunMetal); rs.position.set(-0.024, 0.168, 0); g.add(rs);
  const fs = box(0.006, 0.009, 0.008, M.gunMetal); fs.position.set(0.14, 0.166, 0); g.add(fs);
  // ejection port
  const port = box(0.045, 0.012, 0.034, M.dark); port.position.set(0.04, 0.146, 0); g.add(port);
  // trigger guard
  const tg = torus(0.024, 0.005, slideM, 6, 16, Math.PI * 1.15); tg.rotation.set(Math.PI / 2, 0, -0.3); tg.position.set(0.02, 0.078, 0); g.add(tg);
  const trg = box(0.006, 0.028, 0.008, M.darkSteel); trg.position.set(0.014, 0.085, 0); trg.rotation.z = 0.25; g.add(trg);
  // grip (angled)
  const grip = box(0.052, 0.125, 0.03, gripM, 0.008); grip.position.set(-0.035, 0.045, 0); grip.rotation.z = 0.26; g.add(grip);
  const backstrap = box(0.02, 0.12, 0.034, gripM); backstrap.position.set(-0.06, 0.05, 0); backstrap.rotation.z = 0.26; g.add(backstrap);
  // duct-tape wraps (grey rings) around grip
  for (const [yy, ww, zz] of [[0.075, 0.062, 0.036], [0.05, 0.064, 0.037], [0.022, 0.066, 0.038]]) {
    const tp = box(ww, 0.026, zz, new THREE.MeshStandardMaterial({ color: '#b9bec6', roughness: 0.55, metalness: 0.25 })); tp.position.set(-0.036 - (0.07 - yy) * 0.27, yy, 0); tp.rotation.z = 0.26; g.add(tp);
    const tl = box(ww * 0.5, 0.006, zz * 0.2, M.plasticWhite); tl.position.set(-0.03, yy + 0.012, zz / 2); tl.rotation.z = 0.26; g.add(tl);
  }
  // grip screw + magazine base
  const screw = cyl(0.008, 0.008, 0.034, 10, M.steel); screw.rotation.x = Math.PI / 2; screw.position.set(-0.045, 0.095, 0); g.add(screw);
  const magBase = box(0.06, 0.01, 0.036, M.darkSteel); magBase.position.set(-0.062, -0.02, 0); magBase.rotation.z = 0.26; g.add(magBase);
  // hammer
  const ham = box(0.016, 0.026, 0.012, M.gunMetal); ham.position.set(-0.052, 0.15, 0); ham.rotation.z = -0.4; g.add(ham);
  // serial plate (tiny white plate with scratched number)
  const pl = box(0.045, 0.01, 0.002, M.steel); pl.position.set(0.06, 0.116, 0.0135); g.add(pl);
  return g;
}

// ---------------- hero bundle: rag / envelope / list ----------------
// group origin at bottom centre; laid on counter along xy-plane (z up after rotation).
// state(sec): 0 = wrapped bundle (rag), 1..2 = rag unfolds revealing envelope, 3 = envelope, 4 = list out.
export function mkBundle(M, envTex, ragTex, listTex) {
  const root = grp();
  const PW = 0.40, PH = 0.56; // big envelope (A3-ish): a pistol (22 cm) would fit folded inside
  // --- envelope
  const envGroup = grp();
  const paperSide = new THREE.MeshStandardMaterial({ color: '#b89464', roughness: 0.95 });
  const envFront = new THREE.MeshStandardMaterial({ map: mkTex(envTex, { repeat: false }), roughness: 0.92 });
  const envBack = new THREE.MeshStandardMaterial({ map: mkTex(ragTex, { repeat: false }), roughness: 0.9 });
  // box with 6 materials: +x -x +y -y +z(front) -z(back)
  const eb = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.012), [paperSide, paperSide, paperSide, paperSide, envFront, paperSide]);
  eb.castShadow = true; eb.receiveShadow = true; eb.position.set(0, PH / 2, 0.006); envGroup.add(eb);
  // NOTE: no second textured plane over the front — the box face already carries the full
  // envelope canvas (title «ПИСТОЛЕТ» must read once, never cut or doubled).
  // subtle real flap edge along the printed V seam (paper coloured, 2 mm thick)
  const flapEdgeMat = new THREE.MeshStandardMaterial({ color: '#b28c5a', roughness: 0.95 });
  for (const s of [-1, 1]) {
    const len = Math.hypot(PW / 2, PH * 0.27);
    const fe = box(len, 0.004, 0.003, flapEdgeMat); fe.position.set(s * PW / 4, PH * (1 - 0.14), 0.0135); fe.rotation.z = s * Math.atan2(PH * 0.27, PW / 2); envGroup.add(fe);
  }
  // string closure button on the flap tip (above the printed title, not over it)
  const btn = cyl(0.015, 0.015, 0.006, 14, M.plasticWhite); btn.rotation.x = Math.PI / 2; btn.position.set(0, PH * 0.735, 0.017); envGroup.add(btn);
  // red wax seal in the lower-right corner (clear of the «ПИСТОЛЕТ» title block)
  const wax = cyl(0.026, 0.028, 0.006, 14, M.plasticRed); wax.rotation.x = Math.PI / 2; wax.position.set(PW * 0.37, PH * 0.09, 0.016); envGroup.add(wax);
  const waxRing = torus(0.02, 0.004, M.brass, 6, 18); waxRing.position.set(PW * 0.37, PH * 0.09, 0.02); envGroup.add(waxRing);
  envGroup.position.z = 0.012; envGroup.visible = false; root.add(envGroup);
  // --- list sheet (slides out from the top of the envelope)
  const listGroup = grp();
  const listMat = new THREE.MeshStandardMaterial({ map: mkTex(listTex, { repeat: false }), roughness: 0.95, side: THREE.DoubleSide });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(PW * 0.86, PH * 0.86), listMat); sheet.position.set(0, PH * 0.43, 0); sheet.castShadow = true; listGroup.add(sheet);
  // slight bend: second panel
  listGroup.position.set(0, -PH * 0.35, 0.03); listGroup.visible = false; root.add(listGroup);
  // --- rag (folded cloth bundle wrapping the envelope)
  const ragGroup = grp();
  const ragMat = new THREE.MeshStandardMaterial({ map: mkTex(ragTex, { repeat: false }), roughness: 0.82, metalness: 0.05, side: THREE.DoubleSide });
  // wrap: a cloth panel folded over the envelope: top panel + two side folds + front drape
  const topCloth = new THREE.Mesh(new THREE.PlaneGeometry(PW * 1.06, PH * 0.62, 8, 6), ragMat);
  { const pos = topCloth.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, Math.sin(x * 22) * 0.012 + Math.cos(y * 19) * 0.012 + Math.sin((x + y) * 14) * 0.006); } topCloth.geometry.computeVertexNormals(); }
  topCloth.position.set(0, PH * 0.72, 0.06); topCloth.rotation.x = -0.28; topCloth.castShadow = true; ragGroup.add(topCloth);
  const frontCloth = new THREE.Mesh(new THREE.PlaneGeometry(PW * 1.08, PH * 0.62, 8, 6), ragMat);
  { const pos = frontCloth.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, Math.sin(x * 20 + 1) * 0.014 + Math.cos(y * 17) * 0.012); } frontCloth.geometry.computeVertexNormals(); }
  frontCloth.position.set(0, PH * 0.3, 0.062); frontCloth.castShadow = true; ragGroup.add(frontCloth);
  const leftFold = new THREE.Mesh(new THREE.PlaneGeometry(0.07, PH * 0.9), ragMat); leftFold.position.set(-PW * 0.53, PH * 0.5, 0.045); leftFold.rotation.y = Math.PI / 2; ragGroup.add(leftFold);
  const rightFold = new THREE.Mesh(new THREE.PlaneGeometry(0.07, PH * 0.9), ragMat); rightFold.position.set(PW * 0.53, PH * 0.5, 0.045); rightFold.rotation.y = -Math.PI / 2; ragGroup.add(rightFold);
  // twine cross + knot
  const twine = M.plasticWhite;
  const t1 = box(PW * 1.1, 0.01, 0.012, twine); t1.position.set(0, PH * 0.5, 0.076); ragGroup.add(t1);
  const t2 = box(0.012, PH * 0.42, 0.012, twine); t2.position.set(0, PH * 0.5, 0.078); ragGroup.add(t2);
  const knot = sph(0.022, 10, 8, twine); knot.position.set(0, PH * 0.5, 0.086); ragGroup.add(knot);
  root.add(ragGroup);
  return {
    root, envGroup, listGroup, ragGroup, PW, PH,
    // k: 0..1 rag unfolds; listOut 0..1 sheet slides; o: { put: 0..1 (bundle still in the air, 1 = on the counter),
    // sag: 0..1 heavy landing squash, tilt: rad roll on the counter, lift: 0..1 envelope corner lift }
    set(k = 0, listOut = 0, o = {}) {
      const put = o.put === undefined ? 1 : clamp(o.put), sag = clamp(o.sag || 0), tilt = o.tilt || 0, lift = clamp(o.lift || 0);
      // root sits on bundleRoot at counter level; put = lifted above it (descending onto the counter)
      const BASE_S = 0.62;
      root.position.set(0, 0.19 * (1 - smooth(put)), 0);
      root.rotation.z = tilt;
      root.scale.set(BASE_S * (1 + 0.045 * sag), BASE_S * (1 - 0.10 * sag), BASE_S * (1 + 0.045 * sag));
      // rag: unfolds — top panel swings up/back then flattens down-left, front panel drops open
      const un = smooth(clamp(k));
      ragGroup.visible = un < 0.999;
      ragGroup.scale.setScalar(1 + 0.15 * un);
      ragGroup.position.set(-0.16 * un, -0.02 * un, 0.02 * un);
      ragGroup.rotation.z = 0.25 * un; ragGroup.rotation.x = 0.1 * un;
      topCloth.rotation.x = -0.28 - 1.9 * un; topCloth.position.y = PH * 0.72 - 0.2 * un;
      frontCloth.rotation.x = 1.65 * un; frontCloth.position.y = PH * 0.3 - 0.18 * un;
      envGroup.visible = un > 0.35;
      envGroup.scale.setScalar(0.9 + 0.1 * smooth(clamp((un - 0.35) / 0.65)));
      envGroup.rotation.y = -0.16 * lift; envGroup.position.z = 0.012 + 0.05 * lift;
      const lo = smooth(clamp(listOut));
      listGroup.visible = lo > 0.01;
      listGroup.position.set(0, -PH * 0.35 + lo * PH * 0.5, 0.062 + 0.02 * lo);
      listGroup.rotation.z = 0.03 * Math.sin(lo * 3.1);
    },
  };
}

// ---------------- scale (weigh station) ----------------
export function mkScale(M, G) {
  const g = grp();
  const pipe = STR(0.03);
  // gantry frame
  g.add(pipe([-0.55, 0, 0], [-0.55, 2.2, 0], M.steel, 0.035), pipe([0.55, 0, 0], [0.55, 2.2, 0], M.steel, 0.035), pipe([-0.55, 2.2, 0], [0.55, 2.2, 0], M.steel, 0.04));
  g.add(pipe([-0.55, 2.2, 0], [0, 2.5, 0], M.steel, 0.03), pipe([0.55, 2.2, 0], [0, 2.5, 0], M.steel, 0.03));
  // hook + hanger rod
  g.add(pipe([0, 2.5, 0], [0, 1.7, 0], M.rust, 0.018));
  const hk = torus(0.05, 0.012, M.steel, 6, 14, Math.PI * 1.4); hk.position.set(0, 1.66, 0); g.add(hk);
  // platform tray
  const tray = cyl(0.48, 0.44, 0.06, 24, M.rust); tray.position.y = 0.95; g.add(tray); g.userData.tray = tray;
  const trayRim = torus(0.47, 0.02, M.steel, 8, 28); trayRim.rotation.x = Math.PI / 2; trayRim.position.y = 0.98; tray.add(trayRim);
  // cables from tray corners to hook
  for (const a of [0, 1, 2]) { const ang = a * 2.094 + 0.5; const x = Math.cos(ang) * 0.42, z = Math.sin(ang) * 0.42; g.add(pipe([x, 1.0, z], [0.02 * Math.cos(ang), 1.64, 0.02 * Math.sin(ang)], M.darkSteel, 0.008)); }
  // jumble loaded on tray: circuit boards (green with chips), copper wires, chips
  const boardM = new THREE.MeshStandardMaterial({ color: '#1d6b3f', roughness: 0.6, metalness: 0.2 });
  const chipM = new THREE.MeshStandardMaterial({ color: '#15161c', roughness: 0.5 }); const pinM = M.steel;
  const rb = rng(33);
  for (let i = 0; i < 9; i++) {
    const b = box(0.18 + rb() * 0.08, 0.008, 0.11 + rb() * 0.05, boardM); b.position.set((rb() - 0.5) * 0.5, 1.01 + i * 0.012, (rb() - 0.5) * 0.4); b.rotation.set((rb() - 0.5) * 0.4, rb() * 3, (rb() - 0.5) * 0.5); tray.add(b);
    for (let k = 0; k < 4; k++) { const ch = box(0.03, 0.012, 0.03, chipM); ch.position.set(b.position.x + (rb() - 0.5) * 0.12, b.position.y + 0.012, b.position.z + (rb() - 0.5) * 0.08); tray.add(ch); }
  }
  for (let i = 0; i < 14; i++) { const w = box(0.14, 0.006, 0.012, i % 3 ? M.copper : M.plasticRed); w.position.set((rb() - 0.5) * 0.62, 1.02 + rb() * 0.02, (rb() - 0.5) * 0.42); w.rotation.set(0, rb() * 3, (rb() - 0.5) * 0.6); tray.add(w); }
  // post with display (on the right side)
  g.add(pipe([0.55, 0, 0], [0.55, 1.55, 0], M.darkSteel, 0.03));
  const head = box(0.52, 0.34, 0.08, M.darkSteel); head.position.set(0.55, 1.72, 0.02); g.add(head);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.26), glowMat(ART.labelCanvas('12.4 КГ', { bg: '#06131a', fg: '#5ff2ff', w: 512, h: 256, pad: 0.86, border: '#0d3a44', bw: 16 }))); disp.position.set(0.55, 1.74, 0.065); g.add(disp);
  const price = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.14), glowMat(ART.labelCanvas('40 ЗА КГ', { bg: '#1a0d05', fg: '#ffd45c', w: 512, h: 128, pad: 0.86 }))); price.position.set(0.55, 1.55, 0.066); g.add(price);
  // counterweight stack
  for (let i = 0; i < 4; i++) { const cw = cyl(0.1, 0.1, 0.035, 18, i === 3 ? M.brass : M.rust); cw.position.set(0.55, 0.03 + i * 0.04, 0); g.add(cw); }
  // strut base feet
  for (const s of [-0.55, 0.55]) { const ft = box(0.5, 0.06, 0.5, M.metal); ft.position.set(s, 0.03, 0); g.add(ft); }
  return g;
}

// ---------------- simple hand truck / cart of junk for pits ----------------
export function mkCart(M, G) {
  const g = grp();
  const bed = box(0.9, 0.06, 0.55, M.rust, 0.02); bed.position.y = 0.3; g.add(bed);
  const pipe = STR(0.02);
  g.add(pipe([-0.42, 0.3, 0.25], [-0.42, 0.95, 0.34], M.steel, 0.02), pipe([0.42, 0.3, 0.25], [0.42, 0.95, 0.34], M.steel, 0.02), pipe([-0.42, 0.95, 0.34], [0.42, 0.95, 0.34], M.steel, 0.024));
  for (const [x, z] of [[-0.34, 0.16], [0.34, 0.16], [-0.34, -0.16], [0.34, -0.16]]) { const w = torus(0.09, 0.035, M.rubber, 8, 18); w.rotation.y = Math.PI / 2; w.position.set(x, 0.09, z); g.add(w); }
  // junk load
  const r = rng(303);
  for (let i = 0; i < 16; i++) {
    const kind = i % 4;
    let o;
    if (kind === 0) o = box(0.22 + r() * 0.15, 0.05 + r() * 0.1, 0.14 + r() * 0.1, [M.rust, M.metal, M.darkSteel][i % 3]);
    else if (kind === 1) o = cyl(0.05, 0.05, 0.22 + r() * 0.2, 10, [M.copper, M.steel, M.rust][i % 3]);
    else if (kind === 2) o = torus(0.08 + r() * 0.06, 0.02, [M.rubber, M.plasticRed, M.copper][i % 3], 6, 14);
    else o = box(0.2, 0.02, 0.16, M.copper);
    o.position.set((r() - 0.5) * 0.7, 0.42 + r() * 0.16, (r() - 0.5) * 0.4); o.rotation.set(r() * 0.5, r() * 3, r() * 0.5); g.add(o);
  }
  return g;
}
// cable bundle prop (flexible look via several tubes)
export function mkCableBundle(M, G, col = 'red', len = 1.2) {
  const g = grp(); const r = rng(col.length * 97 + Math.round(len * 31));
  const mats = [M.copper, M.plasticRed, M.plasticBlue, M.rubber, M.plasticYellow];
  for (let i = 0; i < 7; i++) {
    const off = (i - 3) * 0.035;
    const pts = [];
    for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push([t * len, off * Math.cos(t * 5 + i) + Math.sin(t * 9 + i * 2) * 0.02, off * Math.sin(t * 4 + i * 1.7) + Math.cos(t * 7 + i) * 0.03]); }
    g.add(tube(pts, 0.012 + r() * 0.006, mats[(i + col.length) % mats.length], 16));
  }
  return g;
}

// ---------------- robot arm (factory) ----------------
export function mkRobotArm(M, G) {
  const g = grp();
  const base = cyl(0.42, 0.52, 0.24, 20, M.darkSteel); base.position.y = 0.12; g.add(base);
  const turret = cyl(0.32, 0.36, 0.35, 18, M.plasticOrange); turret.position.y = 0.42; g.add(turret);
  const shoulder = grp(); shoulder.position.set(0, 0.62, 0); g.add(shoulder);
  const joint1 = cyl(0.17, 0.17, 0.44, 14, M.darkSteel); joint1.rotation.z = Math.PI / 2; shoulder.add(joint1);
  const upper = box(0.2, 1.15, 0.24, M.plasticOrange, 0.04); upper.position.y = 0.55; shoulder.add(upper);
  const stripe = box(0.205, 0.09, 0.245, M.darkSteel); stripe.position.y = 0.72; shoulder.add(stripe);
  // hydraulic piston
  const piston = cyl(0.045, 0.045, 0.7, 10, M.steel); piston.position.set(0.17, 0.4, 0.1); piston.rotation.z = 0.12; shoulder.add(piston);
  const elbow = grp(); elbow.position.set(0, 1.16, 0); shoulder.add(elbow);
  const joint2 = cyl(0.14, 0.14, 0.4, 14, M.darkSteel); joint2.rotation.z = Math.PI / 2; elbow.add(joint2);
  const fore = box(0.16, 0.95, 0.18, M.plasticOrange, 0.03); fore.position.y = 0.46; elbow.add(fore);
  const foreBand = box(0.168, 0.08, 0.188, M.hazard); foreBand.position.y = 0.3; elbow.add(foreBand);
  const wrist = grp(); wrist.position.set(0, 0.95, 0); elbow.add(wrist);
  const joint3 = cyl(0.1, 0.1, 0.3, 12, M.darkSteel); joint3.rotation.z = Math.PI / 2; wrist.add(joint3);
  // gripper: two claws + tool torch
  for (const s of [-1, 1]) { const claw = box(0.045, 0.3, 0.08, M.steel); claw.position.set(s * 0.09, 0.17, 0); claw.rotation.z = -s * 0.28; wrist.add(claw); }
  const torch = cyl(0.05, 0.07, 0.26, 12, M.darkSteel); torch.position.y = 0.12; wrist.add(torch);
  const tip = cyl(0.02, 0.035, 0.08, 10, M.copper); tip.position.y = -0.05; wrist.add(tip);
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), G.warm); spark.position.y = -0.12; spark.visible = false; wrist.add(spark);
  return { group: g, shoulder, elbow, wrist, spark, setPose(a, b, c) { shoulder.rotation.z = a; elbow.rotation.z = b; wrist.rotation.z = c; } };
}

// ---------------- kiosk sign / decals / labels factory (text canvases cached) ----------------
export function kioskLabels() {
  return {
    awning: ART.kioskAwningCanvas(),
    shopDecal: ART.shopWindowDecalCanvas(),
    tagWater: ART.skuTagCanvas('ВОДА', '5'),
    tagFood: ART.skuTagCanvas('ЕДА', '12'),
    tagTape: ART.skuTagCanvas('ИЗОЛЕНТА', '8'),
    tagBoots: ART.skuTagCanvas('БОТИНКИ', '40'),
    posterLaw: ART.posterLayerCanvas(),
    posterTop: ART.posterTopCanvas(),
    posterNoPaper: ART.postedCanvas('БУМАГИ НЕТ', 'И НЕ БУДЕТ • 2196', '#e9dcc0', '#8f1d1d', { draw: (g, W, H) => { g.save(); g.strokeStyle = '#8f1d1d'; g.lineWidth = 26; g.beginPath(); g.moveTo(120, 110); g.lineTo(W - 120, 340); g.moveTo(W - 120, 110); g.lineTo(120, 340); g.stroke(); g.restore(); } }),
    posterOld: ART.posterTopCanvas(), // placeholder, replaced below
    clock: ART.clockCanvas(),
    oldPhoto: ART.oldWorldCanvas(),
    code: ART.codeCanvas(5),
    code2: ART.codeCanvas(9),
    env: ART.envelopeCanvas(),
    rag: ART.ragCanvas(),
    list: ART.listCanvas(),
  };
}
