// «2196» high-density set dressing: instanced bolts/rivets/slats/bars/lamps + crisp ink edge outlines.
// Everything is deterministic, unlit or standard PBR (no blur / grain / glow post effects).
import * as THREE from './lib/three.module.js';
import { rng, grp, box, cyl, sph, torus, cone, plane, tube, STR, lerp, clamp, FONT } from './base2196.js';

// ----- instancing kit -------------------------------------------------------
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  cyl8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  cyl12: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cyl16: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  cone8: new THREE.ConeGeometry(0.5, 1, 8),
  sph: new THREE.SphereGeometry(0.5, 10, 7),
  dome: new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
  torus: new THREE.TorusGeometry(0.5, 0.16, 6, 14),
  ring: new THREE.TorusGeometry(0.5, 0.05, 6, 22),
  ringT: new THREE.TorusGeometry(0.5, 0.035, 6, 18),
};
const _d = new THREE.Object3D();
export class Inst {
  constructor() { this.b = new Map(); }
  add(mat, geo, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    const key = mat.uuid + '|' + geo;
    let a = this.b.get(key);
    if (!a) { a = { mat, geo, m: [] }; this.b.set(key, a); }
    _d.position.set(x, y, z); _d.rotation.set(rx, ry, rz); _d.scale.set(sx, sy, sz); _d.updateMatrix();
    a.m.push(_d.matrix.clone());
    return this;
  }
  row(mat, geo, x0, y0, z0, x1, y1, z1, n, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1); this.add(mat, geo, lerp(x0, x1, t), lerp(y0, y1, t), lerp(z0, z1, t), sx, sy, sz, rx, ry, rz); }
    return this;
  }
  build(parent, shadows = true) {
    for (const a of this.b.values()) {
      const im = new THREE.InstancedMesh(GEO[a.geo], a.mat, a.m.length);
      const arr = im.instanceMatrix.array;
      a.m.forEach((mx, i) => { mx.toArray(arr, i * 16); });
      im.instanceMatrix.needsUpdate = true;
      const basic = !!a.mat.isMeshBasicMaterial;
      im.castShadow = shadows && !basic && !a.mat.transparent;
      im.receiveShadow = shadows && !basic;
      im.frustumCulled = false;
      parent.add(im);
    }
    this.b.clear();
    return parent;
  }
}

// ----- ink edge outlines (toon line art on 3D boxes) ------------------------
const _edgeMats = new Map();
export function edgeOf(obj, threshold = 26, color = 0x0f0d16, opacity = 0.9) {
  const key = color + '|' + opacity;
  let em = _edgeMats.get(key);
  if (!em) { em = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }); _edgeMats.set(key, em); }
  const list = [];
  obj.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh && o.geometry && (o.geometry.type === 'BoxGeometry' || o.geometry.type === 'CylinderGeometry' || o.geometry.type === 'ConeGeometry') && !o.userData._edge && !(o.material && o.material.transparent)) list.push(o);
  });
  for (const o of list) {
    o.userData._edge = true;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, threshold), em);
    e.raycast = () => {};
    o.add(e);
  }
  return obj;
}

// =====================================================================
// KIOSK INTERIOR — dense hero set dressing
// =====================================================================
export function detailKiosk(g, M, G) {
  const I = new Inst();
  const r = rng(21961);
  const D = grp();

  // ---- back wall pilasters, bolts, conduits, clamps ----
  for (let k = 0; k < 8; k++) {
    const x = -3.0 + k * 0.86;
    if (Math.abs(x + 2.62) < 0.62) continue; // skip doorway
    I.add(M.darkSteel, 'box', x, 1.62, -2.16, 0.075, 3.16, 0.06);
    I.row(M.steel, 'sph', x - 0.02, 0.25, -2.12, x - 0.02, 3.05, -2.12, 14, 0.026, 0.026, 0.02);
    I.row(M.steel, 'sph', x + 0.02, 0.25, -2.12, x + 0.02, 3.05, -2.12, 14, 0.026, 0.026, 0.02);
  }
  // horizontal conduits above shelves + clamps
  D.add(STR(0.024)([-3.25, 3.06, -2.1], [3.25, 3.06, -2.1], M.steel, 0.024));
  D.add(STR(0.018)([-3.25, 3.0, -2.13], [3.25, 3.0, -2.13], M.copper, 0.018));
  D.add(STR(0.03)([-3.25, 2.9, -2.14], [1.2, 2.9, -2.14], M.darkSteel, 0.03));
  for (let k = 0; k < 11; k++) { const x = -3.1 + k * 0.6; I.add(M.darkSteel, 'ring', x, 3.06, -2.1, 0.09, 0.09, 0.09, 0, 0, Math.PI / 2); I.add(M.darkSteel, 'box', x, 3.12, -2.14, 0.03, 0.12, 0.05); }
  // ceiling cable tray with cables, junction boxes, sprinklers
  I.add(M.darkSteel, 'box', 0, 3.07, -0.95, 6.5, 0.05, 0.05);
  I.add(M.darkSteel, 'box', 0, 3.07, -0.35, 6.5, 0.05, 0.05);
  for (let k = 0; k < 26; k++) I.add(M.darkSteel, 'box', -3.1 + k * 0.25, 3.045, -0.65, 0.035, 0.03, 0.64);
  for (let k = 0; k < 10; k++) { I.add(M.blackMatte, 'box', -3.15 + k * 0.7, 3.12, -0.65, 0.04, 0.12, 0.04); }
  for (const [c, dz, mat] of [[0.02, 0, M.rubber], [-0.035, 0.07, M.copper], [-0.05, -0.06, M.plasticBlue], [0.055, -0.03, M.plasticRed]]) {
    D.add(tube([[-3.2, 3.085 + c * 0.3, -0.65 + dz], [-1.2, 3.075 + c * 0.3 + c, -0.65 + dz * 1.4], [0.6, 3.08 + c * 0.3, -0.65 + dz * 0.8], [3.15, 3.085 + c * 0.3, -0.65 + dz]], 0.013, mat, 22));
  }
  for (const [x, z] of [[-2.1, -0.95], [0.9, -0.95], [2.3, -0.95]]) {
    I.add(M.darkSteel, 'box', x, 3.14, -0.65, 0.26, 0.14, 0.2);
    I.add(M.steel, 'sph', x + 0.1, 3.14, -0.54, 0.05);
    D.add(STR(0.02)([x, 3.07, -0.7], [x, 2.86, -0.7], M.steel, 0.02));
  }
  for (const [x, z] of [[-2.6, 0.4], [-1.1, 1.6], [0.9, 2.3], [2.4, 1.1], [-2.2, 2.5]]) {
    I.add(M.brass, 'cyl8', x, 3.18, z, 0.045, 0.08, 0.045);
    I.add(M.steel, 'cyl12', x, 3.13, z, 0.09, 0.02, 0.09);
  }
  // can lights over the shop floor (warm emissive disc + ring)
  for (const [x, z] of [[-1.7, 0.5], [1.9, 0.4], [-1.2, 2.2], [1.5, 2.3]]) {
    I.add(M.darkSteel, 'cyl12', x, 3.13, z, 0.3, 0.08, 0.3);
    I.add(G.warm, 'cyl12', x, 3.086, z, 0.24, 0.02, 0.24);
  }

  // ---- shelves: brackets, rail clips, hanging blister packs, extra back stock ----
  for (const y of [1.08, 1.55, 2.02, 2.49]) {
    for (let k = 0; k < 7; k++) { const x = -1.95 + k * 0.65; I.add(M.darkSteel, 'box', x, y - 0.07, -2.12, 0.04, 0.04, 0.28); I.add(M.darkSteel, 'box', x, y - 0.15, -2.16, 0.04, 0.16, 0.04); }
    for (let k = 0; k < 22; k++) I.add(M.steel, 'box', -1.98 + k * 0.19, y + 0.03, -1.848, 0.045, 0.06, 0.02);
    for (let k = 0; k < 25; k++) I.add(M.plasticWhite, 'box', -2.0 + k * 0.165, y + 0.028, -1.846, 0.06, 0.038, 0.012);
  }
  // hanging blister cards on the left shelf end (colourful small goods)
  const cols = [M.plasticRed, M.plasticYellow, M.plasticBlue, M.plasticGreen, M.plasticOrange, M.plasticCyan];
  for (let c = 0; c < 3; c++) {
    D.add(STR(0.012)([-2.0 + c * 0.13, 1.98, -1.82], [-2.0 + c * 0.13, 1.94, -1.68], M.steel, 0.012));
    for (let k = 0; k < 5; k++) {
      const z = -1.74 - k * 0.045, y = 1.9 - k * 0.005;
      I.add(M.paper, 'box', -2.0 + c * 0.13, y, z, 0.09, 0.13, 0.012, 0.1, 0, 0.04 * c);
      I.add(cols[(c * 2 + k) % 6], 'box', -2.0 + c * 0.13, y - 0.01, z + 0.012, 0.06, 0.07, 0.02);
    }
  }
  // extra small back-row goods: jars, small bottles, stacked boxes
  for (let k = 0; k < 34; k++) {
    const x = -1.95 + r() * 3.9, shelf = k % 4, y = [1.08, 1.55, 2.02, 2.49][shelf];
    if (Math.abs(x) < 0.32 && shelf < 2) continue;
    const kind = Math.floor(r() * 3);
    const mat = cols[Math.floor(r() * 6)];
    if (kind === 0) { I.add(mat, 'cyl8', x, y + 0.07, -1.98, 0.075, 0.13, 0.075); I.add(M.plasticWhite, 'cyl8', x, y + 0.145, -1.98, 0.06, 0.025, 0.06); }
    else if (kind === 1) { I.add(M.tin, 'cyl8', x, y + 0.06, -1.99, 0.08, 0.1, 0.08); I.add(mat, 'box', x, y + 0.06, -1.945, 0.09, 0.07, 0.01); }
    else { I.add(M.cardboard, 'box', x, y + 0.06, -1.99, 0.12, 0.11, 0.1); I.add(mat, 'box', x, y + 0.06, -1.935, 0.08, 0.05, 0.01); }
  }
  // price tag clips + small promo strips on shelf lips
  for (let k = 0; k < 16; k++) { const x = -1.9 + k * 0.255; I.add(M.plasticYellow, 'box', x, 1.555 - 0.03, -1.83, 0.05, 0.035, 0.012); }

  // ---- counter front: rivets, embossed panels, trim, handles, labels ----
  const cz = 0.86, cd = 0.62, ch = 1.0;
  const fz = cz + cd / 2;
  for (let k = 0; k < 4; k++) {
    const x = -1.45 + k * 0.88;
    I.add(M.darkSteel, 'box', x, 0.62, fz + 0.004, 0.7, 0.5, 0.012);
    I.add(M.blackMatte, 'box', x, 0.62, fz + 0.011, 0.64, 0.44, 0.008);
    I.add(M.metal, 'box', x, 0.62, fz + 0.016, 0.58, 0.38, 0.008);
    I.row(M.brass, 'sph', x - 0.33, 0.37, fz + 0.02, x + 0.33, 0.37, fz + 0.02, 5, 0.022);
    I.row(M.brass, 'sph', x - 0.33, 0.87, fz + 0.02, x + 0.33, 0.87, fz + 0.02, 5, 0.022);
  }
  I.row(M.steel, 'sph', -1.7, 0.955, fz + 0.017, 1.7, 0.955, fz + 0.017, 26, 0.026);
  // rubber bumper strip along the top front edge
  { const _m = box(3.56, 0.03, 0.03, M.rubber); _m.position.set(0, 0.985, fz + 0.12); D.add(_m); }
  // left under-counter cabinet doors with hinges & knobs
  for (const x of [-1.28, -0.72]) {
    { const _m = box(0.5, 0.7, 0.03, M.darkSteel); _m.position.set(x, 0.5, fz + 0.02); D.add(_m); }
    I.add(M.brass, 'sph', x + (x < -1 ? -0.17 : 0.17), 0.58, fz + 0.05, 0.05);
    I.add(M.brass, 'sph', x + (x < -1 ? 0.17 : -0.17), 0.58, fz + 0.05, 0.05);
    I.add(M.steel, 'box', x - 0.22, 0.62, fz + 0.04, 0.03, 0.1, 0.02); I.add(M.steel, 'box', x - 0.22, 0.44, fz + 0.04, 0.03, 0.1, 0.02);
  }
  // ---- counter top extras (kept clear of the hero pistol / bundle / boots) ----
  // pen cup + pens
  {
    const pc = cyl(0.045, 0.04, 0.11, 14, M.darkSteel); pc.position.set(-0.42, 1.075 + 0.055, 0.62); pc.castShadow = true; D.add(pc);
    for (let k = 0; k < 5; k++) { const p = cyl(0.006, 0.006, 0.16, 6, [M.plasticRed, M.plasticBlue, M.plasticYellow, M.plasticGreen, M.plasticCyan][k]); p.position.set(-0.42 + (k - 2) * 0.012, 1.16, 0.62 + (k % 2) * 0.012); p.rotation.z = (k - 2) * 0.09; p.rotation.x = (k % 3 - 1) * 0.08; D.add(p); }
  }
  // calculator with key grid
  {
    const calc = grp(); calc.position.set(-0.64, 1.075, 0.62); calc.rotation.y = 0.32;
    const cb = box(0.11, 0.02, 0.16, M.darkSteel); cb.position.y = 0.01; calc.add(cb);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.035), new THREE.MeshBasicMaterial({ color: '#9be28a' })); sc.rotation.x = -Math.PI / 2; sc.position.set(0, 0.021, -0.05); calc.add(sc);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = box(0.017, 0.008, 0.017, (i + j) % 3 ? M.plasticWhite : M.plasticOrange); k.position.set(-0.033 + i * 0.022, 0.022, -0.012 + j * 0.024); calc.add(k); }
    D.add(calc); edgeOf(calc, 30);
  }
  // receipt roll, coins, box cutter, tape measure
  { const roll = cyl(0.035, 0.035, 0.09, 14, M.plasticWhite); roll.rotation.z = Math.PI / 2; roll.position.set(-0.52, 1.11, 0.9); D.add(roll); }
  { const cr = grp(); cr.position.set(-0.04, 1.075, 0.66); for (let k = 0; k < 7; k++) { const c = cyl(0.016, 0.016, 0.004, 10, k % 2 ? M.brass : M.gold); c.position.set(Math.cos(k * 1.9) * 0.025, 0.003 + k * 0.004, Math.sin(k * 1.9) * 0.025); c.rotation.set((k % 3) * 0.1, 0, (k % 2) * 0.1); cr.add(c); } D.add(cr); }
  { const bc = grp(); bc.position.set(0.62, 1.075, 0.66); bc.rotation.y = -0.4; const h = box(0.14, 0.025, 0.035, M.plasticYellow); h.position.y = 0.014; bc.add(h); const bl = box(0.02, 0.028, 0.036, M.steel); bl.position.set(0.07, 0.014, 0); bc.add(bl); D.add(bc); edgeOf(bc, 30); }
  { const tm = cyl(0.045, 0.045, 0.04, 16, M.plasticRed); tm.position.set(1.02, 1.075 + 0.02, 0.62); D.add(tm); const cl = box(0.025, 0.012, 0.02, M.steel); cl.position.set(1.04, 1.075 + 0.008, 0.64); D.add(cl); }
  // small bell on the counter left
  { const bell = grp(); bell.position.set(-1.42, 1.075, 0.98); const base = cyl(0.045, 0.05, 0.014, 14, M.darkSteel); base.position.y = 0.007; bell.add(base); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.brass); dome.position.y = 0.016; dome.castShadow = true; bell.add(dome); const kn = sph(0.012, 8, 6, M.brass); kn.position.y = 0.062; bell.add(kn); D.add(bell); edgeOf(bell, 35); }
  // paper bag + string bundle right end
  { const bag = box(0.16, 0.22, 0.09, M.paper); bag.position.set(1.24, 1.075 + 0.11, 0.98); bag.rotation.y = 0.3; D.add(edgeOf(bag, 30)); const hd = tube([[1.2, 1.27, 0.98], [1.24, 1.33, 0.98], [1.28, 1.27, 0.98]], 0.007, M.paper, 8); D.add(hd); }
  // vertical hanging price strips on the counter front ends
  for (const x of [-1.66, 1.66]) { I.add(M.darkSteel, 'box', x, 0.6, fz + 0.02, 0.05, 0.9, 0.03); I.row(M.steel, 'sph', x, 0.2, fz + 0.04, x, 1.0, fz + 0.04, 9, 0.024); }

  // ---- under-counter clutter (left side, behind counter front? visible from low angles) ----
  { const st = mkStack(M, 0); st.position.set(-0.95, 0, 0.18); D.add(st); st.rotation.y = 0.2; }
  { const st = mkStack(M, 1); st.position.set(-0.4, 0, 0.1); D.add(st); st.rotation.y = -0.3; }

  // ---- right wall: breaker panel, conduits, key rack, extinguisher, calendar ----
  const rx = 3.3;
  { const bp = box(0.5, 0.68, 0.12, M.darkSteel); bp.position.set(rx - 0.08, 1.72, -1.2); bp.rotation.y = -Math.PI / 2; D.add(edgeOf(bp, 28));
    const inner = box(0.42, 0.58, 0.02, M.metal); inner.position.set(rx - 0.15, 1.72, -1.2); inner.rotation.y = -Math.PI / 2; D.add(inner);
    for (let k = 0; k < 8; k++) { const sw = box(0.035, 0.07, 0.03, k % 3 === 0 ? M.plasticRed : M.plasticWhite); sw.position.set(rx - 0.17, 1.47 + Math.floor(k / 4) * 0.44, -1.37 + (k % 4) * 0.1); D.add(sw); }
    for (let k = 0; k < 3; k++) { const led = box(0.03, 0.03, 0.02, k === 0 ? G.neonGreen : G.neonRed); led.position.set(rx - 0.17, 1.99, -1.36 + k * 0.12); D.add(led); }
    D.add(STR(0.022)([rx - 0.08, 2.06, -1.2], [rx - 0.08, 3.1, -1.2], M.steel, 0.022), STR(0.022)([rx - 0.08, 2.06, -1.28], [rx - 0.08, 3.1, -1.28], M.copper, 0.022));
  }
  // key rack with hooks & keys
  { const brd = box(0.04, 0.34, 0.6, M.wood); brd.position.set(rx - 0.05, 1.55, 0.15); D.add(edgeOf(brd, 28));
    for (let k = 0; k < 6; k++) { const hy = 1.66 - (k % 2) * 0.14, hz = -0.08 + k * 0.09; I.add(M.steel, 'box', rx - 0.085, hy, hz, 0.08, 0.015, 0.015); I.add(k % 3 ? M.brass : M.steel, 'box', rx - 0.11, hy - 0.06, hz, 0.02, 0.1, 0.03); I.add(M.brass, 'ringT', rx - 0.11, hy - 0.015, hz, 0.05, 0.05, 0.05, 0, Math.PI / 2, 0); }
  }
  // fire extinguisher on the right wall
  { const ex = grp(); ex.position.set(rx - 0.22, 0.0, 0.95);
    const body = cyl(0.07, 0.07, 0.4, 16, M.plasticRed); body.position.y = 0.48; ex.add(body);
    const top = sph(0.07, 12, 8, M.plasticRed); top.position.y = 0.68; ex.add(top);
    const valve = cyl(0.025, 0.025, 0.08, 10, M.brass); valve.position.y = 0.76; ex.add(valve);
    const handle = box(0.14, 0.02, 0.03, M.blackMatte); handle.position.set(-0.05, 0.8, 0); ex.add(handle);
    ex.add(tube([[0.03, 0.78, 0], [0.1, 0.72, 0.05], [0.12, 0.45, 0.06], [0.1, 0.3, 0.04]], 0.012, M.blackMatte, 12));
    const band = cyl(0.072, 0.072, 0.08, 16, M.plasticWhite); band.position.y = 0.52; ex.add(band);
    const brk = box(0.04, 0.3, 0.08, M.darkSteel); brk.position.set(0.07, 0.5, 0); ex.add(brk);
    D.add(ex); edgeOf(ex, 30);
  }
  // wall calendar + 2 framed certificates near the clock
  { const cal = box(0.36, 0.5, 0.02, M.paper); cal.position.set(rx - 0.03, 2.2, 1.55); cal.rotation.y = -Math.PI / 2; D.add(edgeOf(cal, 28)); }
  for (const [z, y, col] of [[-0.35, 2.55, M.brass], [-0.35, 1.98, M.brass]]) { const fr = box(0.05, 0.46, 0.38, col); fr.position.set(rx - 0.04, y, z); D.add(edgeOf(fr, 28)); const pp = box(0.02, 0.38, 0.3, M.paper); pp.position.set(rx - 0.07, y, z); D.add(pp); }

  // ---- doorway trim: hinges, threshold, bolts, door number plate ----
  for (const s of [-1, 1]) { I.add(M.steel, 'box', -2.62 + s * 0.48, 0.45, -2.2, 0.05, 0.16, 0.04); I.add(M.steel, 'box', -2.62 + s * 0.48, 1.8, -2.2, 0.05, 0.16, 0.04); }
  I.row(M.steel, 'sph', -3.02, 2.28, -2.19, -2.22, 2.28, -2.19, 7, 0.026);
  I.add(M.hazard, 'box', -2.62, 0.012, -2.05, 0.98, 0.02, 0.22);
  // door frame handle + latch plate
  I.add(M.brass, 'box', -2.15, 1.1, -2.14, 0.04, 0.2, 0.05); I.add(M.brass, 'box', -2.19, 1.02, -2.1, 0.16, 0.035, 0.04);

  // ---- floor: drain grate, mat, floor cable run, dropped goods ----
  { const gr = grp(); gr.position.set(2.2, 0.012, 1.6); const fr = box(0.5, 0.02, 0.5, M.darkSteel); gr.add(fr); for (let k = 0; k < 8; k++) { const b = box(0.04, 0.012, 0.44, M.blackMatte); b.position.set(-0.2 + k * 0.057, 0.012, 0); gr.add(b); } D.add(gr); edgeOf(gr, 30); }
  { const mat = box(1.7, 0.024, 0.9, M.fabric); mat.position.set(0.1, 0.014, 2.15); D.add(edgeOf(mat, 30)); }
  D.add(tube([[-2.0, 0.02, 1.5], [-0.8, 0.02, 1.65], [0.4, 0.02, 1.5], [1.7, 0.02, 1.75]], 0.018, M.rubber, 20));
  // fallen bottle + can near the crates (left floor)
  { const b = cyl(0.036, 0.04, 0.19, 14, M.plasticBlueL); b.rotation.z = Math.PI / 2; b.rotation.y = 0.5; b.position.set(-1.78, 0.045, 0.62); D.add(b); const c = cyl(0.043, 0.043, 0.108, 14, M.tin); c.rotation.z = Math.PI / 2; c.position.set(-1.55, 0.05, 0.48); c.rotation.y = -0.4; D.add(c); }
  // wall-mounted soap/sanitizer bottle by the curtain
  { const s = cyl(0.05, 0.055, 0.16, 12, M.plasticWhite); s.position.set(-3.02, 1.3, -2.12); D.add(s); const p = box(0.03, 0.06, 0.1, M.plasticBlue); p.position.set(-3.02, 1.22, -2.02); D.add(p); }
  // second small shelf light ballast boxes + cable loops
  for (const x of [-1.3, 1.3]) { I.add(M.darkSteel, 'box', x, 2.88, -1.9, 0.24, 0.07, 0.12); I.row(M.steel, 'sph', x - 0.09, 2.88, -1.83, x + 0.09, 2.88, -1.83, 3, 0.022); }

  I.build(D); g.add(D);
  return D;
}

function mkStack(M, kind) {
  const g = grp();
  const cols = kind ? [M.plasticBlue, M.plasticRed] : [M.plasticRed, M.plasticYellow];
  for (let i = 0; i < 3; i++) {
    const crate = box(0.46, 0.24, 0.34, cols[i % 2]); crate.position.y = 0.12 + i * 0.245; crate.rotation.y = i * 0.12 - 0.1; g.add(crate);
    for (let k = 0; k < 3; k++) { const hole = box(0.1, 0.07, 0.01, M.dark); hole.position.set(-0.12 + k * 0.12, 0.14 + i * 0.245, 0.175); hole.rotation.y = i * 0.12 - 0.1; g.add(hole); }
  }
  // bottles poking out of the top crate
  for (let k = 0; k < 4; k++) { const b = cyl(0.036, 0.04, 0.2, 12, M.plasticBlueL); b.position.set(-0.14 + k * 0.09, 0.86, (k % 2) * 0.1 - 0.05); g.add(b); }
  return edgeOf(g, 30);
}

// =====================================================================
// KIOSK EXTERIOR — facade (kiosk-local frame), street & far backdrop (world frame)
// =====================================================================
export function detailKioskExt(g, M, G) {
  const FI = new Inst(), SI = new Inst();
  const F = grp(); F.position.set(0, 0, -0.5); // matches K in makeKioskExt
  const D = grp();

  // ---- facade: panel ribs, seams, rivet rows either side of the serving window ----
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) FI.add(M.darkSteel, 'box', s * (1.86 + k * 0.08), 1.5, 1.31, 0.05, 2.8, 0.04);
    FI.row(M.steel, 'sph', s * 1.83, 0.25, 1.335, s * 1.83, 2.85, 1.335, 16, 0.035);
    FI.row(M.steel, 'sph', s * 2.15, 0.25, 1.335, s * 2.15, 2.85, 1.335, 16, 0.035);
    for (let k = 0; k < 5; k++) FI.add(M.blackMatte, 'box', s * 1.98, 0.45 + k * 0.55, 1.325, 0.34, 0.018, 0.02);
  }
  FI.row(M.steel, 'sph', -1.62, 2.24, 1.395, 1.62, 2.24, 1.395, 11, 0.03);
  FI.row(M.steel, 'sph', -1.62, 2.16, 1.395, 1.62, 2.16, 1.395, 11, 0.02);
  for (const x of [-1.72, 1.72]) FI.row(M.steel, 'sph', x, 1.1, 1.395, x, 2.16, 1.395, 6, 0.028);
  { const _m = edgeOf(box(3.3, 0.035, 0.04, M.darkSteel), 28); _m.position.set(0, 1.62, 1.4); F.add(_m); }
  // awning ribs under the fabric + scalloped valance trim
  for (let k = 0; k < 9; k++) { const x = -2.0 + k * 0.5; FI.add(M.darkSteel, 'box', x, 2.38, 1.74, 0.04, 0.05, 0.94, 0.32); FI.add(M.brass, 'sph', x, 2.12, 2.16, 0.06); }
  for (let k = 0; k < 18; k++) FI.add(k % 2 ? M.plasticRed : M.plasticWhite, 'cone8', -2.125 + k * 0.25, 2.04, 2.165, 0.2, 0.1, 0.05, Math.PI, 0, 0);
  // sign frame bolts + support truss
  FI.row(M.steel, 'sph', -2.05, 4.24, 0.98, 2.05, 4.24, 0.98, 15, 0.035);
  FI.row(M.steel, 'sph', -2.05, 3.2, 0.98, 2.05, 3.2, 0.98, 15, 0.035);
  for (const x of [-1.6, -0.55, 0.55, 1.6]) F.add(STR(0.035)([x, 3.18, 0.95], [x, 4.2, 0.95], M.darkSteel, 0.035), STR(0.028)([x - 0.28, 3.2, 0.94], [x + 0.28, 4.16, 0.94], M.darkSteel, 0.028), STR(0.028)([x + 0.28, 3.2, 0.94], [x - 0.28, 4.16, 0.94], M.darkSteel, 0.028));
  // roof: vents, fan grille, antennas, gutter brackets, drain pipe
  for (const [x, z] of [[-1.3, -0.2], [0.2, 0.3]]) {
    const v = grp(); v.position.set(x, 3.16, z);
    v.add(edgeOf(box(0.34, 0.44, 0.34, M.darkSteel), 28));
    const cap = cone(0.28, 0.2, 12, M.rust); cap.position.y = 0.32; v.add(cap);
    const band = box(0.4, 0.06, 0.4, M.steel); band.position.y = 0.06; v.add(band);
    for (let k = 0; k < 4; k++) { const sl = box(0.3, 0.02, 0.02, M.blackMatte); sl.position.set(0, 0.16 + k * 0.05, 0.18); v.add(sl); }
    F.add(v);
  }
  { const fan = grp(); fan.position.set(1.0, 3.22, 0.7); const fb = box(0.7, 0.28, 0.6, M.metal); fb.position.y = 0.14; fan.add(edgeOf(fb, 28)); for (let k = 0; k < 6; k++) { const b = box(0.06, 0.24, 0.02, M.darkSteel); b.position.set(-0.25 + k * 0.1, 0.14, 0.31); b.rotation.x = 0.3; fan.add(b); } const hub = cyl(0.28, 0.28, 0.02, 16, M.darkSteel); hub.rotation.x = Math.PI / 2; hub.position.set(0, 0.14, 0.31); fan.add(hub); F.add(fan); }
  for (const [x, h] of [[-1.9, 1.5], [1.7, 2.1]]) {
    F.add(STR(0.025)([x, 3.16, -0.8], [x, 3.16 + h, -0.8], M.darkSteel, 0.025));
    for (let k = 0; k < 4; k++) FI.add(M.darkSteel, 'box', x, 3.5 + k * (h / 4.2), -0.8, 0.34 - k * 0.05, 0.02, 0.02);
    FI.add(G.neonRed, 'sph', x, 3.2 + h, -0.8, 0.09);
  }
  for (let k = 0; k < 9; k++) FI.add(M.rust, 'box', -2.1 + k * 0.52, 3.1, 1.42, 0.05, 0.16, 0.12);
  F.add(STR(0.055)([2.16, 3.12, 1.4], [2.16, 0.05, 1.4], M.rust, 0.055), STR(0.055)([2.16, 0.12, 1.4], [2.16, 0.05, 1.55], M.rust, 0.055));
  for (let k = 0; k < 6; k++) FI.add(M.darkSteel, 'ring', 2.16, 0.4 + k * 0.5, 1.4, 0.14, 0.14, 0.14, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) FI.add(M.steel, 'sph', s * 2.21, 0.35 + k * 0.5, 0.95, 0.07);
    const jb = box(0.1, 0.3, 0.24, M.darkSteel); jb.position.set(s * 2.24, 1.55, 0.2); F.add(edgeOf(jb, 28));
  }
  FI.build(F); g.add(F);

  // ---- street (world coordinates) ----
  for (const x of [-2.2, -0.9, 0.9, 2.2]) {
    SI.add(M.darkSteel, 'cyl12', x, 0.45, 3.0, 0.16, 0.9, 0.16);
    SI.add(M.plasticYellow, 'cyl12', x, 0.78, 3.0, 0.168, 0.1, 0.168);
    SI.add(M.darkSteel, 'sph', x, 0.92, 3.0, 0.17);
  }
  { const hy = grp(); hy.position.set(3.6, 0, 1.2);
    const b = cyl(0.12, 0.14, 0.55, 14, M.plasticRed); b.position.y = 0.3; hy.add(b);
    const d = sph(0.13, 12, 8, M.plasticRed); d.position.y = 0.58; hy.add(d);
    const cap = cyl(0.05, 0.06, 0.08, 10, M.brass); cap.position.y = 0.72; hy.add(cap);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const n = cyl(0.055, 0.055, 0.1, 10, M.brass); n.rotation.z = Math.PI / 2; n.position.set(Math.cos(a) * 0.14, 0.42, Math.sin(a) * 0.14); n.rotation.y = -a; hy.add(n); }
    const base = cyl(0.17, 0.19, 0.06, 14, M.darkSteel); base.position.y = 0.03; hy.add(base);
    D.add(hy); edgeOf(hy, 30);
  }
  { const st = mkStack(M, 1); st.position.set(2.75, 0, 1.55); st.rotation.y = -0.25; D.add(st); }
  { const st = mkStack(M, 0); st.position.set(2.15, 0, 2.0); st.rotation.y = 0.3; D.add(st); }
  for (const [x, z, s] of [[-2.75, 2.35, 0.34], [-2.4, 2.5, 0.26], [-2.95, 2.65, 0.28], [3.05, 2.55, 0.3]]) {
    const b = sph(s, 12, 9, M.blackMatte); b.scale.set(1, 0.86, 1); b.position.set(x, s * 0.82, z); D.add(b);
    const t = cone(s * 0.34, s * 0.5, 8, M.blackMatte); t.position.set(x, s * 1.55, z); D.add(t);
  }
  { const mh = cyl(0.48, 0.48, 0.02, 24, M.darkSteel); mh.position.set(-1.2, 0.018, 3.6); D.add(mh); for (let k = 0; k < 3; k++) SI.add(M.metal, 'ring', -1.2, 0.032, 3.6, 0.9 - k * 0.24, 0.9 - k * 0.24, 0.9, Math.PI / 2, 0, 0); for (let k = 0; k < 8; k++) SI.add(M.metal, 'box', -1.2 + Math.cos(k * 0.785) * 0.24, 0.031, 3.6 + Math.sin(k * 0.785) * 0.24, 0.08, 0.012, 0.04, 0, -k * 0.785, 0); }
  for (let k = 0; k < 16; k++) SI.add(k % 2 ? M.concrete : M.metal, 'box', -5.6 + k * 0.75, 0.06, 4.4, 0.72, 0.12, 0.3);
  const wet = new THREE.MeshStandardMaterial({ color: '#2b3e66', roughness: 0.05, metalness: 0.55, emissive: '#0c1628', emissiveIntensity: 0.5 });
  for (const [x, z, sx, sz, rot] of [[-1.5, 2.6, 1.1, 0.5, 0.4], [1.9, 4.0, 1.5, 0.55, -0.2], [-3.4, 1.2, 1.3, 0.6, 0.8], [0.4, 5.2, 1.8, 0.7, 0.1], [3.6, 0.4, 1.0, 0.45, -0.5]]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(1, 20), wet); p.rotation.x = -Math.PI / 2; p.rotation.z = rot; p.scale.set(sx / 2, sz / 2, 1); p.position.set(x, 0.013, z); D.add(p);
  }
  // standing sale sign board on the left
  { const sb = grp(); sb.position.set(-2.0, 0, 2.35); sb.rotation.y = 0.35;
    const fr = box(0.08, 1.1, 0.08, M.wood); fr.position.y = 0.55; sb.add(fr);
    const bd = box(0.66, 0.8, 0.05, M.darkSteel); bd.position.y = 1.15; sb.add(edgeOf(bd, 28));
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const c = cv.getContext('2d'); c.fillStyle = '#1c1208'; c.fillRect(0, 0, 256, 320); c.strokeStyle = '#ffcf5a'; c.lineWidth = 10; c.strokeRect(8, 8, 240, 304);
    c.fillStyle = '#ffd45c'; c.font = FONT(80, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('24', 128, 96); c.fillStyle = '#5ff2ff'; c.font = FONT(40, 900); c.fillText('ЧАСА', 128, 168); c.fillStyle = '#fff3df'; c.font = FONT(34, 900); c.fillText('БЕЗ СНА', 128, 232);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.72), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), toneMapped: false })); pl.position.set(0, 1.15, 0.031); sb.add(pl);
    D.add(sb);
  }
  // overhead utility poles + more wires
  for (const [x, z] of [[-4.6, 3.6], [4.9, 1.0]]) {
    D.add(STR(0.1)([x, 0, z], [x, 6.8, z], M.darkSteel, 0.1), STR(0.06)([x - 0.7, 6.3, z], [x + 0.7, 6.3, z], M.wood, 0.06), STR(0.05)([x - 0.55, 6.7, z], [x + 0.55, 6.7, z], M.wood, 0.05));
    for (const dx of [-0.55, 0, 0.55]) SI.add(M.plasticWhite, 'cyl8', x + dx, 6.36, z, 0.08, 0.12, 0.08);
  }
  const cab = (a, b, sag, mat, rad = 0.022) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * sag, lerp(a[2], b[2], t)]); } D.add(tube(pts, rad, mat, 22)); };
  cab([-4.6, 6.7, 3.6], [-2.0, 3.9, 0.5], 0.7, M.rubber);
  cab([4.9, 6.7, 1.0], [2.1, 4.1, 0.6], 0.6, M.rubber);
  cab([-4.6, 6.3, 3.6], [4.9, 6.3, 1.0], 1.4, M.copper, 0.018);
  cab([-4.6, 6.3, 3.6], [4.9, 6.3, 1.0], 1.9, M.rubber, 0.018);
  // far tower roof kits: antenna masts, red beacons, balcony ledges
  for (const [x, z, w, h] of [[-8, -9, 6, 26], [7, -12, 7, 34], [-2, -18, 8, 44], [14, -20, 9, 52], [-15, -16, 9, 38], [1, -30, 12, 70], [-24, -6, 7, 22], [24, -5, 8, 24]]) {
    D.add(STR(0.07)([x, h, z], [x, h + 2.8, z], M.darkSteel, 0.07));
    D.add(STR(0.04)([x - 0.6, h + 2.1, z], [x + 0.6, h + 2.1, z], M.darkSteel, 0.04));
    const b = sph(0.14, 8, 6, G.neonRed); b.position.set(x, h + 2.9, z); D.add(b);
    for (let k = 0; k < 3; k++) { const ledge = box(w + 0.2, 0.12, 0.3, M.darkSteel); ledge.position.set(x, h * (0.55 + k * 0.13), z + 3.1); D.add(ledge); }
  }
  // mid-building fire escapes / window AC boxes / balconies
  for (const [bx, by, bz] of [[-4.9, 4.2, 4.0], [4.7, 3.4, 4.9]]) {
    for (let k = 0; k < 4; k++) {
      { const _m = box(1.2, 0.08, 0.5, M.darkSteel); _m.position.set(bx, by + k * 2.4, bz); D.add(_m); }
      { const _m = box(1.2, 0.06, 0.05, M.rust); _m.position.set(bx, by + k * 2.4 + 0.7, bz + 0.24); D.add(_m); }
      for (const dx of [-0.58, 0.58]) { const _m = box(0.05, 0.7, 0.05, M.rust); _m.position.set(bx + dx, by + k * 2.4 + 0.35, bz + 0.24); D.add(_m); }
      for (const dx of [-0.4, 0, 0.4]) { const _m = box(0.04, 0.62, 0.04, M.rust); _m.position.set(bx + dx, by + k * 2.4 + 0.35, bz + 0.24); D.add(_m); }
    }
    { const _m = box(0.6, 0.42, 0.34, M.plasticWhite); _m.position.set(bx + 0.1, by - 1.6, bz + 0.2); D.add(_m); }
  }
  // small glowing shop signs across the street (distant colour points)
  for (const [x, y, z, col] of [[-9, 5.2, -2.4, G.neonPink], [-6.5, 7.8, -3.2, G.neonCyan], [8.2, 6.4, -3.0, G.amber], [5.5, 8.9, -4.0, G.neonGreen], [-12, 9.0, -6, G.neonRed]]) {
    D.add(STR(0.04)([x, 0, z - 0.3], [x, y + 0.9, z - 0.3], M.darkSteel, 0.04));
    const s = box(1.4, 0.7, 0.08, col); s.position.set(x, y, z - 0.25); s.rotation.y = 0.2 * Math.sign(x); D.add(s);
    const fr = box(1.52, 0.82, 0.05, M.darkSteel); fr.position.set(x, y, z - 0.3); fr.rotation.y = 0.2 * Math.sign(x); D.add(fr);
  }
  SI.build(D);
  g.add(D);
  return g;
}

// =====================================================================
// CITY CUTAWAY — structural ribs, catwalks, machinery, pipes, sparks
// =====================================================================
export function detailCity(g, M, G) {
  const I = new Inst();
  const r = rng(3030);
  const D = grp();

  // slab panel seams + rivet grid + tall ribs between tiers
  for (let k = 0; k < 7; k++) {
    const x = -6.3 + k * 2.1;
    I.add(M.darkSteel, 'box', x, 3.4, -2.87, 0.09, 25.6, 0.08);
    I.row(M.steel, 'sph', x - 0.16, -8.4, -2.84, x - 0.16, 14.8, -2.84, 24, 0.05);
    I.row(M.steel, 'sph', x + 0.16, -8.4, -2.84, x + 0.16, 14.8, -2.84, 24, 0.05);
  }
  for (let k = 0; k < 13; k++) I.add(M.darkSteel, 'box', 0, -8.8 + k * 2.05, -2.86, 14.4, 0.07, 0.07);

  // vertical service pipes with flange rings
  for (const [x, z, mat, rad] of [[-5.6, -2.45, M.darkSteel, 0.16], [5.6, -2.45, M.darkSteel, 0.16], [-4.8, -2.38, M.rust, 0.07], [4.8, -2.38, M.rust, 0.07], [-3.1, -2.34, M.copper, 0.055], [2.2, -2.34, M.copper, 0.045]]) {
    D.add(STR(rad)([x, -8.6, z], [x, 15, z], mat, rad));
    for (let k = 0; k < 16; k++) I.add(M.steel, 'ring', x, -8.0 + k * 1.5, z, rad * 2.7, rad * 2.7, rad * 2.7, 0, 0, Math.PI / 2);
  }
  // landing lips + railings for all three tiers
  const tiers = [[6.2, 0], [-0.62, 0], [-8.22, 0]];
  for (const [y] of tiers.slice(0, 2)) {
    const lipY = y + 0.2;
    for (const x of [-5.9, -4.4, -2.9, -1.4, 0.1, 1.6, 3.1, 4.6, 5.9]) {
      I.add(M.darkSteel, 'box', x, lipY + 0.35, -1.72, 0.04, 0.7, 0.04);
      I.add(M.darkSteel, 'box', x, lipY - 0.12, -1.86, 0.07, 0.3, 0.3, 0.5, 0, 0);
    }
    D.add(STR(0.024)([-6.1, lipY + 0.72, -1.72], [6.1, lipY + 0.72, -1.72], M.brass, 0.024));
    D.add(STR(0.018)([-6.1, lipY + 0.4, -1.72], [6.1, lipY + 0.4, -1.72], M.darkSteel, 0.018));
  }
  // support brackets under each tier
  for (const y of [-0.92, 5.92]) for (let k = 0; k < 8; k++) { const x = -5.6 + k * 1.6; D.add(STR(0.05)([x, y - 0.1, -1.8], [x, y - 0.85, -2.6], M.darkSteel, 0.05)); I.add(M.steel, 'sph', x, y - 0.1, -1.8, 0.12); }

  // TOP tier: tower antennas, beacons, skybridge lamps & AC boxes
  const towerX = [-5.0, -2.9, -0.6, 1.8, 4.9];
  towerX.forEach((x, i) => {
    const h = 3.3 + (i % 3) * 0.85, top = 6.3 + h;
    I.add(M.darkSteel, 'cyl6', x, top + 0.9, -2.7, 0.05, 1.8, 0.05);
    I.row(M.darkSteel, 'box', x - 0.25, top + 1.25, -2.7, x + 0.25, top + 1.25, -2.7, 3, 0.03, 0.03, 0.03);
    I.add(G.neonRed, 'sph', x, top + 1.86, -2.7, 0.11);
    // balcony rings + balcony rails on tower faces
    for (const yy of [6.3 + h * 0.35, 6.3 + h * 0.55]) {
      I.add(M.gold, 'box', x, yy, -2.16, 1.56, 0.06, 0.12);
      I.row(M.brass, 'box', x - 0.72, yy + 0.2, -2.1, x + 0.72, yy + 0.2, -2.1, 6, 0.025, 0.36, 0.025);
      D.add(STR(0.02)([x - 0.74, yy + 0.38, -2.1], [x + 0.74, yy + 0.38, -2.1], M.gold, 0.02));
    }
    // warm windows glow strip at the base
    I.row(G.windowWarm, 'box', x - 0.45, 6.48, -2.16, x + 0.45, 6.48, -2.16, 4, 0.16, 0.12, 0.03);
  });
  // skybridge lamps + underside truss
  for (let k = 0; k < 8; k++) { const x = -4.0 + k * 1.1; I.add(G.windowWarm, 'sph', x, 8.92, -2.1, 0.12); I.add(M.gold, 'box', x, 8.44, -2.25, 0.06, 0.5, 0.06, 0, 0, 0.6); I.add(M.gold, 'box', x, 8.44, -2.25, 0.06, 0.5, 0.06, 0, 0, -0.6); }
  for (const x of [-2.0, 0.0, 2.0]) I.add(G.neonCyan, 'box', x, 8.5, -1.98, 0.5, 0.06, 0.02);

  // MID tier: railings, ladders, control booth, steampipes with flanges, hanging chains
  for (const x of [-4.6, -3.4, -2.1]) { I.add(G.neonCyan, 'box', x, -0.42, -2.18, 0.85, 0.14, 0.03); }
  for (const x of [-6.0, -3.9, -1.4, 0.8, 2.6, 4.4, 6.0]) { I.add(M.darkSteel, 'box', x, 1.85, -2.02, 0.04, 1.1, 0.04); I.add(M.darkSteel, 'box', x, 2.4, -2.02, 0.05, 0.05, 0.05); }
  D.add(STR(0.024)([-6.2, 2.38, -2.02], [6.2, 2.38, -2.02], M.steel, 0.024));
  // ladders from floor slab to belt
  for (const x of [-2.3, 3.3]) { for (const dx of [-0.18, 0.18]) I.add(M.steel, 'box', x + dx, 1.62, -2.05, 0.04, 1.25, 0.04); for (let k = 0; k < 6; k++) I.add(M.steel, 'box', x, 1.1 + k * 0.2, -2.05, 0.38, 0.03, 0.03); }
  // control booth (left) with teal screen + mast
  { const cb = grp(); cb.position.set(-5.2, 0, -2.0);
    { const _m = edgeOf(box(1.5, 1.25, 0.6, M.darkSteel), 28); _m.position.set(0, 0.75, 0); cb.add(_m); }
    const scr = box(1.1, 0.45, 0.05, G.neonCyan); scr.position.set(0, 0.98, 0.33); cb.add(scr);
    const deskm = box(1.3, 0.08, 0.2, M.metal); deskm.position.set(0, 0.62, 0.36); cb.add(deskm);
    for (let k = 0; k < 6; k++) { const l = sph(0.035, 6, 5, k % 2 ? G.neonGreen : G.amber); l.position.set(-0.4 + k * 0.16, 0.46, 0.32); cb.add(l); }
    cb.add(STR(0.025)([0.5, 1.38, 0], [0.5, 2.3, 0], M.steel, 0.025)); const lb = sph(0.09, 8, 6, G.amber); lb.position.set(0.5, 2.32, 0); cb.add(lb);
    D.add(cb);
  }
  // conveyor rollers / belt supports
  for (let k = 0; k < 17; k++) { const x = -5.9 + k * 0.74; I.add(M.steel, 'box', x, 1.18, -2.0, 0.05, 0.3, 0.16); I.add(M.darkSteel, 'cyl8', x, 1.14, -2.0, 0.14, 0.12, 0.14, 0, 0, Math.PI / 2); }
  // hanging chains with hooks in mid tier
  for (const [x, len] of [[-3.4, 1.5], [-0.3, 2.1], [2.7, 1.2]]) {
    D.add(STR(0.015)([x, 5.9, -1.9], [x, 5.9 - len, -1.9], M.darkSteel, 0.015));
    for (let k = 0; k < Math.round(len * 5); k++) I.add(M.steel, 'ring', x, 5.85 - k * 0.19, -1.9, 0.12, 0.15, 0.12, k % 2 ? 0 : Math.PI / 2, 0, 0);
    I.add(M.steel, 'torus', x, 5.9 - len - 0.12, -1.9, 0.34, 0.34, 0.34, 0, 0, 0.6);
  }
  // pipes with flanges across the mid tier
  for (const [y, mat, rad] of [[0.2, M.copper, 0.07], [4.9, M.steel, 0.06], [5.35, M.hazard, 0.08]]) {
    D.add(STR(rad)([-6.5, y, -1.92], [6.5, y, -1.92], mat, rad));
    for (let k = 0; k < 14; k++) I.add(M.darkSteel, 'ring', -6.2 + k * 0.95, y, -1.92, rad * 2.8, rad * 2.8, rad * 2.8, 0, 0, Math.PI / 2);
  }

  // PITS tier: rebar rods, sparks, debris, broken beams, small lit windows
  for (let k = 0; k < 22; k++) {
    const x = -6.2 + r() * 12.4, y = -6.6 + r() * 5.2, z = -2.1 - r() * 0.7;
    I.add(M.rust, 'box', x, y, z, 0.04 + r() * 0.04, 0.5 + r() * 0.9, 0.04 + r() * 0.04, (r() - 0.5) * 1.2, r() * 3, (r() - 0.5) * 1.4);
  }
  for (let k = 0; k < 54; k++) {
    const x = -6.0 + r() * 12, y = -7.9 + r() * 5.4, z = -2.2 + r() * 0.5;
    I.add(k % 4 ? G.amber : G.neonRed, 'sph', x, y, z, 0.07 + r() * 0.07);
  }
  for (let k = 0; k < 12; k++) {
    const x = -5.9 + r() * 11.8, y = -6.4 + r() * 4.4, z = -1.82;
    I.add(k % 3 ? G.windowWarm : G.neonRed, 'box', x, y, z, 0.16 + r() * 0.2, 0.1 + r() * 0.12, 0.03);
  }
  for (const [x, y, len, rot] of [[-3.9, -4.0, 2.4, 0.2], [1.9, -5.9, 3.0, -0.15], [4.4, -3.2, 1.8, 0.3]]) {
    I.add(M.concrete, 'box', x, y, -1.95, len, 0.14, 0.22, 0, 0, rot);
    I.add(M.rust, 'box', x + 0.2, y + 0.02, -1.94, len * 0.6, 0.16, 0.24, 0, 0.1, rot + 0.5);
  }
  // cable bundles running through the pits (extra arcs)
  for (let i = 0; i < 6; i++) {
    const pts = []; const x0 = -5.6 + i * 2.1, y0 = -2.2 - (i % 3) * 1.9;
    for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([x0 + t * 2.2, y0 - Math.sin(t * Math.PI) * (0.7 + (i % 2) * 0.5), -1.66]); }
    D.add(tube(pts, 0.026, [M.rubber, M.copper, M.plasticRed, M.plasticYellow][i % 4], 18));
  }

  // elevator shaft: guide rails, ties, counterweight, floor lights, suspension cables
  D.add(STR(0.04)([-6.72, -8.2, -1.44], [-6.72, 13, -1.44], M.darkSteel, 0.04), STR(0.04)([-6.08, -8.2, -1.44], [-6.08, 13, -1.44], M.darkSteel, 0.04));
  for (let k = 0; k < 20; k++) I.add(M.steel, 'box', -6.4, -8.0 + k * 1.08, -1.52, 0.76, 0.04, 0.04);
  for (const y of [-7.4, -3.1, 2.2, 6.6, 10.4, 13.0]) {
    I.add(M.hazard, 'box', -6.4, y + 0.42, -1.56, 0.78, 0.14, 0.12);
    I.add(G.neonCyan, 'sph', -6.4, y + 0.52, -1.48, 0.09);
  }
  const cw = box(0.3, 0.5, 0.22, M.rust); cw.position.set(-5.95, 4.4, -1.62); D.add(edgeOf(cw, 28));
  D.add(STR(0.014)([-6.4, 2.45, -1.5], [-6.4, 13, -1.5], M.steel, 0.014), STR(0.014)([-6.3, 2.45, -1.5], [-6.3, 13, -1.5], M.steel, 0.014), STR(0.012)([-5.95, 4.66, -1.62], [-5.95, 13, -1.55], M.steel, 0.012));

  // extra floating drone lights
  for (let k = 0; k < 46; k++) {
    const d = I.add(k % 5 ? G.neonCyan : G.windowWarm, 'sph', (r() - 0.5) * 12.4, -7 + r() * 19.4, -1.5 + r() * 1.1, 0.11 + r() * 0.06);
  }
  // big 2196 sign backing frame bolts
  I.row(M.brass, 'sph', -1.78, 13.18, -2.86, 1.78, 13.18, -2.86, 9, 0.07);
  I.row(M.brass, 'sph', -1.78, 14.02, -2.86, 1.78, 14.02, -2.86, 9, 0.07);

  I.build(D); g.add(D);
  return D;
}

// =====================================================================
// PITS — scrap canyon dressing
// =====================================================================
export function detailPits(g, M, G) {
  const I = new Inst();
  const r = rng(9091);
  const D = grp();

  // hazard edge bolts + kerb
  I.row(M.steel, 'sph', -4.8, 0.04, 3.34, 4.8, 0.04, 3.34, 17, 0.07);
  for (let k = 0; k < 12; k++) I.add(M.concrete, 'box', -4.6 + k * 0.84, 0.03, 3.38, 0.78, 0.06, 0.14);

  // scaffold towers (left & right) with braces, planks, ladders & flood lamps
  const scaffold = (x, z, w, d, h, ry) => {
    const S = grp(); S.position.set(x, 0, z); S.rotation.y = ry;
    for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) S.add(STR(0.035)([sx, 0, sz], [sx, h, sz], M.steel, 0.035));
    for (const yy of [0.3, h * 0.5, h - 0.1]) {
      S.add(STR(0.025)([-w / 2, yy, d / 2], [w / 2, yy, d / 2], M.steel, 0.025), STR(0.025)([-w / 2, yy, -d / 2], [w / 2, yy, -d / 2], M.steel, 0.025));
      S.add(STR(0.025)([-w / 2, yy, d / 2], [-w / 2, yy, -d / 2], M.steel, 0.025), STR(0.025)([w / 2, yy, d / 2], [w / 2, yy, -d / 2], M.steel, 0.025));
    }
    S.add(STR(0.022)([-w / 2, 0.3, d / 2], [w / 2, h * 0.5, d / 2], M.steel, 0.022), STR(0.022)([w / 2, 0.3, d / 2], [-w / 2, h * 0.5, d / 2], M.steel, 0.022));
    for (const yy of [h * 0.5, h - 0.06]) { for (let k = 0; k < 5; k++) { const pk = box(w + 0.2, 0.04, d / 5.6, M.wood); pk.position.set(0, yy, -d / 2 + d / 10 + k * d / 5.4); S.add(pk); } }
    for (let k = 0; k < 7; k++) { const _m = box(0.38, 0.035, 0.035, M.steel); _m.position.set(0, 0.35 + k * (h - 0.4) / 7, d / 2 + 0.02); S.add(_m); }
    // flood lamp on top rail
    const pole = cyl(0.03, 0.03, 0.9, 8, M.darkSteel); pole.position.set(w / 2 - 0.1, h + 0.45, 0); S.add(pole);
    const shade = box(0.34, 0.2, 0.24, M.darkSteel); shade.position.set(w / 2 - 0.1, h + 0.92, 0.08); S.add(edgeOf(shade, 28));
    const lens = box(0.28, 0.14, 0.03, G.windowWarm); lens.position.set(w / 2 - 0.1, h + 0.92, 0.21); S.add(lens);
    D.add(S);
  };
  scaffold(-3.3, -1.25, 1.15, 0.8, 2.35, 0.25);
  scaffold(3.5, -1.55, 1.1, 0.8, 2.9, -0.3);
  // junk boxes and crates on scaffold planks
  for (const [x, y, z, sx, sy, sz, ry, mat] of [[-3.4, 1.23, -1.3, 0.4, 0.3, 0.32, 0.2, M.cardboard], [-3.0, 1.2, -1.15, 0.34, 0.26, 0.3, -0.3, M.rust], [3.5, 1.5, -1.55, 0.42, 0.3, 0.34, 0.3, M.cardboard], [3.8, 1.47, -1.5, 0.3, 0.24, 0.26, -0.4, M.metal]]) {
    const bx = box(sx, sy, sz, mat); bx.position.set(x, y + sy / 2, z); bx.rotation.y = ry; D.add(edgeOf(bx, 28));
  }

  // rusty barrels (standing + tipped) with band rings
  const drum = (x, y, z, mat, tipped = false, ry = 0) => {
    const dg = grp(); dg.position.set(x, y, z); dg.rotation.y = ry;
    const body = cyl(0.3, 0.3, 0.86, 16, mat); body.position.y = 0.43; dg.add(body);
    for (const yy of [0.2, 0.64]) { const ring = torus(0.305, 0.022, M.darkSteel, 6, 18); ring.rotation.x = Math.PI / 2; ring.position.y = yy; dg.add(ring); }
    const lid = cyl(0.29, 0.29, 0.03, 16, M.darkSteel); lid.position.y = 0.87; dg.add(lid);
    const bung = cyl(0.045, 0.045, 0.04, 8, M.brass); bung.position.set(0.14, 0.89, 0.04); dg.add(bung);
    dg.add(edgeOf(body, 32));
    if (tipped) { dg.rotation.z = Math.PI / 2; dg.position.y = 0.3; }
    D.add(dg);
  };
  drum(-3.05, 0, 1.9, M.rust, false, 0.3); drum(-3.72, 0, 1.75, M.plasticBlue); drum(-3.35, 0, 2.35, M.rust, true, 0.7);
  drum(3.15, 0, 2.2, M.plasticRed, false, -0.2); drum(3.8, 0, 2.0, M.rust); drum(-0.6, 0, -1.55, M.plasticYellow, false, 0.5);

  // pallets with junk
  const pallet = (x, z, ry, loaded) => {
    const p = grp(); p.position.set(x, 0, z); p.rotation.y = ry;
    for (let k = 0; k < 5; k++) { const _m = box(1.0, 0.035, 0.11, M.wood); _m.position.set(0, 0.13, -0.36 + k * 0.18); p.add(_m); }
    for (const sx of [-0.42, 0, 0.42]) { const _m = box(0.1, 0.11, 0.9, M.wood); _m.position.set(sx, 0.055, 0); p.add(_m); }
    if (loaded) { const b1 = box(0.56, 0.34, 0.44, M.cardboard); b1.position.set(-0.2, 0.32, 0.1); b1.rotation.y = 0.2; p.add(edgeOf(b1, 28)); const b2 = box(0.4, 0.26, 0.36, M.rust); b2.position.set(0.26, 0.28, -0.18); b2.rotation.y = -0.3; p.add(edgeOf(b2, 28)); }
    D.add(p);
  };
  pallet(-1.0, 2.1, 0.3, true); pallet(1.3, 2.3, -0.25, false); pallet(2.4, 1.2, 0.5, true);

  // junk mound: instanced debris behind/beside the scale
  for (let k = 0; k < 60; k++) {
    const x = -4.4 + r() * 8.8, z = -1.75 + r() * 3.3;
    if (Math.abs(x - 0.35) < 0.9 && Math.abs(z + 1.2) < 1.0) continue; // keep scale clear
    const mat = [M.rust, M.metal, M.darkSteel, M.copper, M.cardboard, M.plasticGreen][Math.floor(r() * 6)];
    const kind = Math.floor(r() * 4);
    if (kind === 0) I.add(mat, 'box', x, 0.05 + r() * 0.08, z, 0.14 + r() * 0.22, 0.05 + r() * 0.1, 0.12 + r() * 0.18, r() * 0.8, r() * 3, r() * 0.8);
    else if (kind === 1) I.add(mat, 'cyl8', x, 0.08 + r() * 0.06, z, 0.1 + r() * 0.08, 0.2 + r() * 0.24, 0.1 + r() * 0.08, Math.PI / 2 * (r() > 0.5 ? 1 : 0), r() * 3, r() * 0.6);
    else if (kind === 2) I.add(mat, 'ring', x, 0.04, z, 0.18 + r() * 0.16, 0.18 + r() * 0.16, 0.18, 0, r() * 3, 0);
    else I.add(mat, 'box', x, 0.03, z, 0.2 + r() * 0.2, 0.03, 0.14 + r() * 0.14, 0, r() * 3, 0);
  }
  // gears, hubcaps, tires
  for (const [x, z, s] of [[-2.4, 0.6, 0.36], [1.7, -0.4, 0.42], [2.9, 0.5, 0.3], [-1.6, -1.0, 0.28]]) {
    const gg = grp(); gg.position.set(x, s * 1.1, z); gg.rotation.set(r() * 0.5, r() * 3, r() * 0.4);
    const wheel = torus(s, s * 0.2, M.steel, 8, 16); gg.add(wheel);
    for (let k = 0; k < 8; k++) { const t = box(s * 0.34, s * 0.34, s * 0.3, M.steel); const a = k / 8 * Math.PI * 2; t.position.set(Math.cos(a) * s * 1.12, Math.sin(a) * s * 1.12, 0); t.rotation.z = a; gg.add(t); }
    const hub = cyl(s * 0.36, s * 0.36, s * 0.3, 12, M.rust); hub.rotation.x = Math.PI / 2; gg.add(hub);
    D.add(gg); edgeOf(gg, 30);
  }
  for (let k = 0; k < 4; k++) { const t = torus(0.32, 0.13, M.blackMatte, 8, 18); t.rotation.x = Math.PI / 2; t.position.set(-4.15, 0.14 + k * 0.25, 0.2); t.rotation.z = 0.99; D.add(t); }

  // more hanging cables + chain with visible links
  for (let i = 0; i < 7; i++) {
    const x0 = -7.4 + i * 2.2, x1 = x0 + 1.4 + r() * 1.6, y0 = 7.2 + r() * 1.0, sag = 1.4 + r() * 2.4;
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([lerp(x0, x1, t), y0 - Math.sin(t * Math.PI) * sag, -2.45 + r() * 0.1]); }
    D.add(tube(pts, 0.03 + r() * 0.025, [M.rubber, M.copper, M.rubber, M.plasticRed, M.plasticYellow][i % 5], 22));
  }
  for (let k = 0; k < 22; k++) I.add(M.darkSteel, 'ring', 2.9 + Math.sin(k * 1.3) * 0.02, 6.9 - k * 0.16, -1.0, 0.14, 0.2, 0.14, k % 2 ? 0 : Math.PI / 2, 0, 0);
  // flanges on the huge crossing pipes
  for (const [a, b, rad] of [[[-11, 3.4, -4.2], [11, 2.6, -4.6], 0.42], [[-11, 3.9, -4.4], [11, 3.1, -4.8], 0.2]]) {
    for (let k = 0; k < 13; k++) { const t = k / 12; I.add(M.darkSteel, 'ring', lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), rad * 2.7, rad * 2.7, rad * 1.2, Math.PI / 2, 0, Math.PI / 2); }
  }
  // floodlight poles at both ends of the ledge
  for (const [x, z, ry] of [[-4.35, 1.4, 0.35], [4.4, 0.8, -0.4]]) {
    const p = grp(); p.position.set(x, 0, z); p.rotation.y = ry;
    p.add(STR(0.055)([0, 0, 0], [0, 3.6, 0], M.darkSteel, 0.055));
    p.add(STR(0.04)([0, 3.55, 0], [0.5, 3.8, 0.1], M.darkSteel, 0.04));
    const hd = box(0.36, 0.22, 0.28, M.darkSteel); hd.position.set(0.54, 3.82, 0.12); hd.rotation.x = 0.5; p.add(edgeOf(hd, 28));
    const gl = box(0.3, 0.03, 0.22, G.windowWarm); gl.position.set(0.54, 3.73, 0.2); gl.rotation.x = 0.5; p.add(gl);
    const base = box(0.3, 0.12, 0.3, M.concrete); base.position.y = 0.06; p.add(base);
    D.add(p);
  }
  // scattered small debris on the ledge floor
  for (let k = 0; k < 26; k++) {
    const x = -4.2 + r() * 8.4, z = -1.4 + r() * 4.2;
    if (Math.abs(x - 0.35) < 0.7 && Math.abs(z + 1.2) < 0.7) continue;
    I.add(k % 3 ? M.rust : M.paper, 'box', x, 0.02, z, 0.08 + r() * 0.16, 0.025, 0.08 + r() * 0.12, 0, r() * 3, 0);
  }
  // hazard plate + sign posts on the ledge back
  for (const x of [-4.5, -2.4, 1.6, 4.6]) { I.add(M.steel, 'box', x, 0.28, -1.82, 0.05, 0.55, 0.05); I.add(M.hazard, 'box', x, 0.55, -1.82, 0.34, 0.24, 0.02); }

  I.build(D); g.add(D);
  return D;
}

// =====================================================================
// FACTORY HALL — machine bays, safety fences, pipes, pallets, catwalk
// =====================================================================
export function detailFactory(g, M, G) {
  const I = new Inst();
  const r = rng(12007);
  const D = grp();

  // ---- back wall catwalk at y=4.4 with railings and ladders ----
  { const cy = 4.5, cz = -5.55; const dk = box(23, 0.12, 0.9, M.metal); dk.position.set(0, cy, cz); D.add(edgeOf(dk, 28));
    for (let k = 0; k <= 22; k++) { const x = -11 + k; I.add(M.steel, 'box', x, cy + 0.55, cz + 0.42, 0.045, 1.1, 0.045); }
    D.add(STR(0.032)([-11.3, cy + 1.1, cz + 0.42], [11.3, cy + 1.1, cz + 0.42], M.steel, 0.032), STR(0.024)([-11.3, cy + 0.6, cz + 0.42], [11.3, cy + 0.6, cz + 0.42], M.steel, 0.024));
    for (let k = -5; k <= 5; k++) { I.add(M.darkSteel, 'box', k * 2, cy - 0.25, cz + 0.3, 0.08, 0.8, 0.08, 0, 0, 0.5); }
    for (const lx of [-7.4, 2.6, 9.4]) { for (const dx of [-0.22, 0.22]) I.add(M.steel, 'box', lx + dx, cy / 2, cz + 0.42, 0.045, cy, 0.045); for (let k = 0; k < 12; k++) I.add(M.steel, 'box', lx, 0.3 + k * 0.35, cz + 0.42, 0.44, 0.03, 0.03); }
  }

  // ---- wall service pipes with flanges, breaker boxes, conduits ----
  for (const [y, mat, rad] of [[1.3, M.copper, 0.07], [6.4, M.steel, 0.09], [7.0, M.hazard, 0.05], [3.4, M.rust, 0.06]]) {
    D.add(STR(rad)([-12.5, y, -6.08], [12.5, y, -6.08], mat, rad));
    for (let k = 0; k < 22; k++) I.add(M.darkSteel, 'ring', -12 + k * 1.15, y, -6.08, rad * 2.6, rad * 2.6, rad * 2.6, 0, 0, Math.PI / 2);
  }
  for (const x of [-9.6, -4.2, -0.8, 3.1, 8.6]) {
    I.add(M.darkSteel, 'box', x, 2.2, -6.02, 0.62, 0.86, 0.16);
    I.add(M.metal, 'box', x, 2.2, -5.93, 0.5, 0.72, 0.04);
    for (let k = 0; k < 6; k++) I.add(k % 2 ? G.neonGreen : G.neonRed, 'sph', x - 0.16 + (k % 3) * 0.16, 2.36 - Math.floor(k / 3) * 0.18, -5.9, 0.05);
    D.add(STR(0.03)([x, 2.63, -6.04], [x, 6.35, -6.04], M.steel, 0.03));
  }

  // ---- machine bay dressing: bolts, gauges, levers, pipes, oil drums ----
  for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) {
    const z = -3.7;
    // base plate + anchor bolts
    I.add(M.darkSteel, 'box', x, 0.04, z, 2.3, 0.08, 1.5);
    for (const sx of [-1.0, -0.35, 0.35, 1.0]) for (const sz of [-0.64, 0.64]) I.add(M.steel, 'sph', x + sx, 0.1, z + sz, 0.1);
    // control panel + gauges on front face (right of the screen)
    I.add(M.darkSteel, 'box', x + 0.78, 1.35, z + 0.66, 0.34, 0.62, 0.06);
    I.add(M.plasticWhite, 'box', x + 0.78, 1.5, z + 0.7, 0.26, 0.18, 0.03);
    for (let k = 0; k < 3; k++) { I.add(M.brass, 'ring', x + 0.7 + (k % 2) * 0.14, 1.24 - Math.floor(k / 2) * 0.14, z + 0.7, 0.12, 0.12, 0.12); I.add(M.dark, 'cyl8', x + 0.7 + (k % 2) * 0.14, 1.24 - Math.floor(k / 2) * 0.14, z + 0.705, 0.07, 0.02, 0.07, Math.PI / 2, 0, 0); }
    for (let k = 0; k < 4; k++) { I.add([M.plasticRed, M.plasticGreen, M.plasticYellow, M.plasticBlue][k], 'box', x + 0.7 + (k % 2) * 0.14, 0.96 - Math.floor(k / 2) * 0.12, z + 0.71, 0.05, 0.05, 0.03); }
    // side vent louvers
    for (let k = 0; k < 7; k++) I.add(M.blackMatte, 'box', x - 0.9, 0.55 + k * 0.08, z + 0.66, 0.3, 0.025, 0.03, 0.4, 0, 0);
    // feed pipe from the base to the floor + elbow
    D.add(STR(0.05)([x + 0.95, 0.6, z + 0.3], [x + 1.05, 0.08, z + 0.3], M.copper, 0.05), STR(0.05)([x + 1.05, 0.08, z + 0.3], [x + 1.5, 0.08, z + 0.3], M.copper, 0.05));
    I.add(M.brass, 'cyl12', x + 1.05, 0.08, z + 0.3, 0.16, 0.16, 0.16);
    // small warning plate (hazard strip) on the base
    I.add(M.hazard, 'box', x - 0.45, 0.09, z + 0.67, 0.5, 0.1, 0.02);
    // handwheel on the side
    D.add(STR(0.03)([x - 1.08, 1.3, z + 0.1], [x - 1.3, 1.3, z + 0.1], M.steel, 0.03));
    I.add(M.plasticRed, 'ring', x - 1.36, 1.3, z + 0.1, 0.3, 0.3, 0.3, 0, 0, Math.PI / 2);
    for (let k = 0; k < 3; k++) I.add(M.plasticRed, 'box', x - 1.36, 1.3, z + 0.1, 0.02, 0.26, 0.03, 0, 0, k * Math.PI / 3);
  }

  // ---- safety bollards + floor grates ----
  for (let k = 0; k < 12; k++) {
    const x = -6.2 + k * 1.13;
    I.add(M.plasticYellow, 'cyl12', x, 0.42, 0.18, 0.11, 0.84, 0.11);
    I.add(M.blackMatte, 'cyl12', x, 0.62, 0.18, 0.114, 0.14, 0.114);
    I.add(M.darkSteel, 'box', x, 0.025, 0.18, 0.3, 0.05, 0.3);
  }
  for (const [gx, gz, gw, gd] of [[-3.8, 2.3, 1.1, 0.46], [3.4, 2.5, 1.1, 0.46], [0.2, 4.0, 1.1, 0.46], [6.4, -1.9, 1.1, 0.46]]) {
    I.add(M.darkSteel, 'box', gx, 0.012, gz, gw, 0.02, gd);
    for (let k = 0; k < 10; k++) I.add(M.metal, 'box', gx - gw / 2 + 0.06 + k * (gw - 0.12) / 9, 0.02, gz, 0.04, 0.02, gd - 0.06);
    for (const sz of [-gd / 2, gd / 2]) I.add(M.steel, 'box', gx, 0.02, gz + sz, gw + 0.08, 0.03, 0.05);
  }

  // ---- pallets with boxes in the foreground corners + loose crates / drums ----
  const pallet = (x, z, ry, n) => {
    const p = grp(); p.position.set(x, 0, z); p.rotation.y = ry;
    for (let k = 0; k < 5; k++) { const pl = box(1.0, 0.035, 0.11, M.wood); pl.position.set(0, 0.13, -0.36 + k * 0.18); p.add(pl); }
    for (const sx of [-0.42, 0, 0.42]) { const rn = box(0.1, 0.11, 0.9, M.wood); rn.position.set(sx, 0.055, 0); p.add(rn); }
    for (let k = 0; k < n; k++) {
      const bw = 0.42 + (k % 2) * 0.08, bh = 0.28 + (k % 3) * 0.05, bd = 0.38;
      const bx = box(bw, bh, bd, k % 2 ? M.cardboard : M.plasticBlue); bx.position.set(-0.22 + (k % 2) * 0.44, 0.15 + bh / 2 + Math.floor(k / 2) * 0.34, (k % 3 - 1) * 0.1); bx.rotation.y = (k - 1) * 0.12; p.add(edgeOf(bx, 28));
    }
    if (n > 2) { const top = box(0.44, 0.3, 0.4, M.cardboard); top.position.set(0.02, 0.15 + 0.68 + 0.15, 0.02); top.rotation.y = 0.25; p.add(edgeOf(top, 28)); }
    D.add(p);
  };
  pallet(-7.0, 2.6, 0.3, 4); pallet(6.9, 2.9, -0.35, 3); pallet(7.4, -0.6, 0.15, 5); pallet(-7.6, -0.9, -0.2, 2);

  // cool drums with bands + spout + label plates
  for (const [x, z, mat] of [[-6.9, 0.2, M.plasticBlue], [-7.4, 1.3, M.plasticRed], [7.5, 0.9, M.plasticYellow], [6.7, -1.8, M.plasticBlue], [-4.6, 3.2, M.rust]]) {
    const dr = grp(); dr.position.set(x, 0, z);
    const b = cyl(0.34, 0.34, 0.95, 18, mat); b.position.y = 0.475; dr.add(b);
    for (const yy of [0.18, 0.75]) { const rg = torus(0.345, 0.022, M.darkSteel, 6, 18); rg.rotation.x = Math.PI / 2; rg.position.y = yy; dr.add(rg); }
    const lid = cyl(0.33, 0.33, 0.04, 18, M.darkSteel); lid.position.y = 0.96; dr.add(lid);
    const cap = cyl(0.06, 0.06, 0.04, 10, M.brass); cap.position.set(0.15, 0.99, 0.08); dr.add(cap);
    const lb = box(0.26, 0.2, 0.02, M.hazard); lb.position.set(0, 0.5, 0.35); dr.add(lb);
    D.add(dr); edgeOf(dr, 32);
  }

  // ---- tool cart + toolbox + oil cans near the left wall ----
  { const tc = grp(); tc.position.set(-3.9, 0, 1.9); tc.rotation.y = 0.35;
    const body = box(0.9, 0.75, 0.5, M.plasticRed); body.position.y = 0.55; tc.add(edgeOf(body, 28));
    for (let k = 0; k < 3; k++) { const d = box(0.78, 0.18, 0.03, M.darkSteel); d.position.set(0, 0.32 + k * 0.22, 0.26); tc.add(d); const h = box(0.36, 0.03, 0.04, M.steel); h.position.set(0, 0.36 + k * 0.22, 0.29); tc.add(h); }
    for (const sx of [-0.36, 0.36]) for (const sz of [-0.18, 0.18]) { const w = torus(0.07, 0.03, M.rubber, 6, 12); w.rotation.y = Math.PI / 2; w.position.set(sx, 0.08, sz); tc.add(w); }
    const top = box(0.96, 0.04, 0.54, M.metal); top.position.y = 0.94; tc.add(top);
    const tb = box(0.42, 0.16, 0.22, M.plasticRed); tb.position.set(-0.2, 1.04, 0.02); tc.add(edgeOf(tb, 28)); const tbh = box(0.14, 0.03, 0.04, M.steel); tbh.position.set(-0.2, 1.13, 0.02); tc.add(tbh);
    const oc1 = cyl(0.06, 0.06, 0.16, 12, M.plasticYellow); oc1.position.set(0.24, 1.04, 0.06); tc.add(oc1); const sp1 = cone(0.05, 0.1, 10, M.plasticYellow); sp1.position.set(0.24, 1.16, 0.06); tc.add(sp1);
    const wr = box(0.26, 0.03, 0.04, M.steel); wr.position.set(0.16, 0.985, -0.14); wr.rotation.y = 0.4; tc.add(wr);
    D.add(tc);
  }
  { const wb = cyl(0.14, 0.11, 0.3, 14, M.plasticBlue); wb.position.set(-2.2, 0.15, 2.9); D.add(wb); const r1 = torus(0.145, 0.015, M.darkSteel, 6, 16); r1.rotation.x = Math.PI / 2; r1.position.set(-2.2, 0.26, 2.9); D.add(r1); }

  // ---- overhead: purlins, cable trays, ducts, extra lamp cables, hanging chains ----
  for (const z of [-4.4, -3.2, -0.1, 1.3, 3.8]) I.add(M.darkSteel, 'box', 0, 8.95, z, 25, 0.14, 0.12);
  for (const x of [-9.4, -7.2, -4.8, -2.4, 0.2, 2.6, 5.2, 7.6, 9.6]) I.add(M.metal, 'box', x, 9.12, 0, 0.14, 0.2, 15.6);
  { const dt = grp();
    const duct = box(24, 0.5, 0.6, M.steel); duct.position.set(0, 8.62, -4.2); dt.add(edgeOf(duct, 28));
    for (let k = 0; k < 16; k++) { const jn = box(0.07, 0.56, 0.68, M.darkSteel); jn.position.set(-11.2 + k * 1.5, 8.62, -4.2); dt.add(jn); }
    for (let k = 0; k < 12; k++) { const gr = box(0.9, 0.04, 0.44, M.blackMatte); gr.position.set(-10 + k * 1.8, 8.35, -4.2); dt.add(gr); for (let j = 0; j < 5; j++) { const sl = box(0.8, 0.02, 0.04, M.metal); sl.position.set(-10 + k * 1.8, 8.33, -4.36 + j * 0.08); sl.rotation.z = 0.4; dt.add(sl); } }
    D.add(dt);
  }
  for (let k = 0; k < 5; k++) { const x = -8.5 + k * 4.2; D.add(STR(0.02)([x, 9.4, -1.2], [x, 8.25, -1.2], M.darkSteel, 0.02)); }
  { // chain hoist hook over the conveyor (static, clearly readable)
    const hx = -3.0, hz = -1.3; D.add(STR(0.05)([hx, 8.3, hz], [hx, 5.6, hz], M.steel, 0.05));
    const blk = box(0.34, 0.4, 0.3, M.plasticYellow); blk.position.set(hx, 5.4, hz); D.add(edgeOf(blk, 28));
    D.add(STR(0.035)([hx, 5.2, hz], [hx, 4.2, hz], M.steel, 0.035));
    const hk = torus(0.16, 0.05, M.steel, 8, 18, Math.PI * 1.4); hk.position.set(hx, 4.02, hz); hk.rotation.z = 0.7; D.add(hk);
  }

  // ---- floor safety lines, oil stains (matte discs) and bolts ----
  for (const [x, z, rad] of [[-1.4, 2.6, 0.5], [2.2, 1.2, 0.36], [-4.8, 2.2, 0.42], [4.4, 3.2, 0.3]]) {
    const st = new THREE.Mesh(new THREE.CircleGeometry(rad, 16), new THREE.MeshStandardMaterial({ color: '#12131c', roughness: 0.35, metalness: 0.2 })); st.rotation.x = -Math.PI / 2; st.position.set(x, 0.006, z); st.scale.set(1.5, 1, 1); D.add(st);
  }
  for (const z of [1.6, -2.6]) { I.row(M.steel, 'sph', -9, 0.015, z, 9, 0.015, z, 25, 0.045, 0.02, 0.045); }
  // extra crates on the far floor
  for (const [x, z, ry] of [[-8.4, 1.8, 0.3], [8.6, 1.6, -0.2], [-8.8, -2.4, -0.3], [9.0, -2.2, 0.4]]) {
    const cr = mkCrateSimple(M, 0.7, 0.42, 0.5, x, 0.21, z, ry); D.add(cr);
  }

  I.build(D); g.add(D);
  return D;
}
function mkCrateSimple(M, w, h, d, x, y, z, ry) {
  const g = grp(); g.position.set(x, y, z); g.rotation.y = ry;
  const b = box(w, h, d, M.cardboard); g.add(edgeOf(b, 28));
  const tp = box(w * 0.2, 0.02, d + 0.02, M.plasticYellow); tp.position.y = h / 2 + 0.01; g.add(tp);
  for (const s of [-1, 1]) { const st = box(w * 0.6, h * 0.24, 0.02, M.paper); st.position.set(0, 0, s * (d / 2 + 0.01)); g.add(st); }
  return g;
}

// =====================================================================
// TOP TERRACE — golden layer 1 dressing
// =====================================================================
export function detailTop(g, M, G) {
  const I = new Inst();
  const r = rng(7771);
  const D = grp();

  // ---- column fluting + capitals + plinth steps ----
  for (const [x, z] of [[-3.7, -2.3], [3.7, -2.3], [-3.7, 2.2], [3.7, 2.2]]) {
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; I.add(k % 2 ? M.gold : M.brass, 'box', x + Math.cos(a) * 0.315, 3.1, z + Math.sin(a) * 0.315, 0.05, 5.9, 0.04, 0, -a + Math.PI / 2, 0); }
    for (const [w, h, y] of [[1.0, 0.14, 0.07], [0.86, 0.14, 0.2], [0.72, 0.12, 0.32]]) { I.add(M.gold, 'box', x, y, z, w, h, w); I.add(M.brass, 'box', x, y + 0.08, z, w * 0.9, 0.03, w * 0.9); }
    I.add(M.gold, 'box', x, 6.06, z, 0.92, 0.14, 0.92); I.add(M.brass, 'box', x, 5.95, z, 0.74, 0.1, 0.74);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { I.add(M.gold, 'ring', x + Math.cos(a) * 0.34, 6.36, z + Math.sin(a) * 0.34, 0.26, 0.26, 0.26, Math.PI / 2, 0, 0); I.add(M.gold, 'sph', x + Math.cos(a) * 0.42, 6.36, z + Math.sin(a) * 0.42, 0.14); }
    for (const y of [1.1, 2.15, 4.25, 5.3]) { I.add(M.gold, 'ring', x, y, z, 0.68, 0.68, 0.68, Math.PI / 2, 0, 0); }
  }
  // ---- ceiling beams between columns + rosettes ----
  for (const z of [-2.3, 0, 2.2]) I.add(M.gold, 'box', 0, 6.43, z, 7.4, 0.16, 0.22);
  for (let k = 0; k < 6; k++) for (const z of [-1.2, 0.9]) I.add(M.brass, 'cyl12', -3.0 + k * 1.2, 6.35, z, 0.2, 0.06, 0.2);

  // ---- chandelier over the terrace ----
  { const ch = grp(); ch.position.set(0, 0, 0.4);
    const midRing = torus(1.05, 0.05, M.gold, 10, 40); midRing.rotation.x = Math.PI / 2; midRing.position.y = 3.15; ch.add(midRing);
    const topRing = torus(0.62, 0.045, M.gold, 8, 32); topRing.rotation.x = Math.PI / 2; topRing.position.y = 5.15; ch.add(topRing);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ch.add(STR(0.018)([Math.cos(a) * 0.62, 5.15, Math.sin(a) * 0.62], [Math.cos(a) * 1.05, 3.15, Math.sin(a) * 1.05], M.gold, 0.018)); ch.add(STR(0.018)([Math.cos(a) * 0.62, 5.15, Math.sin(a) * 0.62], [0, 6.38, Math.sin(a) * 0.5], M.gold, 0.018)); }
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, rr = 1.05; const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      I.add(M.gold, 'cyl8', x, 3.28, z, 0.09, 0.2, 0.09); I.add(G.windowWarm, 'sph', x, 3.46, z, 0.13);
      I.add(M.brass, 'box', x * 0.92, 3.02, z * 0.92, 0.03, 0.3, 0.03);
      I.add(k % 2 ? G.neonYellow : G.neonCyan, 'sph', x * 0.98, 2.84, z * 0.98, 0.07);
    }
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.26; I.add(M.gold, 'cyl8', Math.cos(a) * 0.62, 5.24, 0.0 + Math.sin(a) * 0.62, 0.07, 0.16, 0.07); I.add(G.windowWarm, 'sph', Math.cos(a) * 0.62, 5.38, Math.sin(a) * 0.62, 0.1); }
    D.add(ch);
  }

  // ---- gold planters with greenery along the balustrade ----
  const leafM = new THREE.MeshStandardMaterial({ color: '#2f8a4a', roughness: 0.85 });
  const leafM2 = new THREE.MeshStandardMaterial({ color: '#3fa85a', roughness: 0.85 });
  const flowerA = new THREE.MeshStandardMaterial({ color: '#ff7ab0', roughness: 0.7 });
  const flowerB = new THREE.MeshStandardMaterial({ color: '#fff3d6', roughness: 0.7 });
  for (const [x, z] of [[-4.2, 2.65], [-1.5, 2.7], [1.5, 2.7], [4.2, 2.65], [-4.6, -1.2], [4.6, -1.2]]) {
    I.add(M.gold, 'box', x, 0.34, z, 0.86, 0.68, 0.56);
    I.add(M.brass, 'box', x, 0.7, z, 0.94, 0.08, 0.64);
    I.add(M.dark, 'box', x, 0.69, z, 0.76, 0.03, 0.46);
    for (let k = 0; k < 9; k++) {
      const ox = (r() - 0.5) * 0.64, oz = (r() - 0.5) * 0.36, oy = 0.82 + r() * 0.34;
      I.add(k % 2 ? leafM : leafM2, 'sph', x + ox, oy, z + oz, 0.26 + r() * 0.16);
      if (k % 2 === 0) I.add(k % 4 ? flowerA : flowerB, 'sph', x + ox + 0.04, oy + 0.13, z + oz + 0.08, 0.09);
    }
  }

  // ---- extra champagne tables + golden urns ----
  const setTable = (x, z) => {
    const t = grp(); t.position.set(x, 0, z);
    const tt = cyl(0.42, 0.42, 0.045, 22, M.chrome); tt.position.y = 0.94; t.add(tt);
    const rim = torus(0.42, 0.025, M.gold, 6, 26); rim.rotation.x = Math.PI / 2; rim.position.y = 0.94; t.add(rim);
    const tp = cyl(0.045, 0.065, 0.9, 12, M.gold); tp.position.y = 0.46; t.add(tp);
    const tb = cyl(0.26, 0.3, 0.05, 18, M.gold); tb.position.y = 0.025; t.add(tb);
    const bucket = cyl(0.14, 0.1, 0.22, 16, M.chrome); bucket.position.set(0.1, 1.08, -0.04); t.add(bucket);
    const btl = cyl(0.045, 0.05, 0.24, 12, M.glassJar); btl.rotation.z = 0.5; btl.position.set(0.14, 1.14, -0.02); t.add(btl);
    for (const [gx, gz] of [[-0.16, 0.12], [-0.05, -0.18], [-0.22, -0.1]]) { const gl = cyl(0.005, 0.005, 0.12, 6, M.chrome); gl.position.set(gx, 1.03, gz); t.add(gl); const bw = cyl(0.04, 0.018, 0.1, 12, M.glass); bw.position.set(gx, 1.12, gz); t.add(bw); }
    D.add(t); edgeOf(t, 32);
  };
  setTable(-2.15, -1.15); setTable(1.55, -1.3);
  for (const [x, z, s] of [[-4.75, 0.9, 1], [4.75, 0.9, 1]]) {
    const u = grp(); u.position.set(x, 0, z); u.scale.setScalar(s);
    const base = cyl(0.24, 0.3, 0.08, 18, M.gold); base.position.y = 0.04; u.add(base);
    const stem = cyl(0.07, 0.11, 0.26, 14, M.gold); stem.position.y = 0.22; u.add(stem);
    const body = sph(0.3, 18, 12, M.gold); body.scale.set(1, 0.86, 1); body.position.y = 0.62; u.add(body);
    const neck = cyl(0.2, 0.14, 0.14, 18, M.gold); neck.position.y = 0.92; u.add(neck);
    const lip = torus(0.21, 0.03, M.brass, 6, 22); lip.rotation.x = Math.PI / 2; lip.position.y = 0.98; u.add(lip);
    for (const sd of [-1, 1]) { const hd = torus(0.15, 0.028, M.gold, 6, 18, Math.PI * 1.25); hd.rotation.y = Math.PI / 2; hd.position.set(sd * 0.3, 0.72, 0); hd.rotation.z = sd * 0.6; u.add(hd); }
    D.add(u); edgeOf(u, 32);
  }

  // ---- holo mast base, cable runs, emitter fins ----
  I.add(M.darkSteel, 'box', 0.02, 0.1, -4.05, 0.9, 0.2, 0.9);
  I.add(M.gold, 'box', 0.02, 0.24, -4.05, 0.6, 0.1, 0.6);
  for (let k = 0; k < 6; k++) { const y = 1.0 + k * 0.42; I.add(M.darkSteel, 'ring', 0.02, y, -4.05, 0.22, 0.22, 0.22, Math.PI / 2, 0, 0); }
  for (const sx of [-0.16, 0.16]) for (const sz of [-0.12, 0.12]) { I.add(M.steel, 'box', 0.02 + sx, 3.42, -4.05 + sz, 0.03, 0.22, 0.03, sx * 3.2, 0, -sz * 3.2); }
  D.add(tube([[0.1, 3.34, -3.98], [0.6, 3.1, -3.7], [0.9, 0.05, -3.4], [0.5, 0.04, -2.8]], 0.03, M.rubber, 22));
  D.add(tube([[-0.06, 3.34, -3.98], [-0.7, 3.0, -3.6], [-1.0, 0.05, -3.2], [-0.6, 0.04, -2.6]], 0.03, M.copper, 22));

  // ---- golden dust motes (static instanced) + floor studs + pedestal medallion ----
  for (let k = 0; k < 150; k++) I.add(k % 3 ? G.windowWarm : G.neonYellow, 'sph', (r() - 0.5) * 10, 0.5 + r() * 5.4, -2.6 + r() * 5.2, 0.05 + r() * 0.06);
  for (let k = 0; k < 24; k++) { I.add(M.gold, 'sph', -5.05 + k * 0.44, 0.02, 1.5, 0.08); I.add(M.gold, 'sph', -5.05 + k * 0.44, 0.02, -1.5, 0.08); }
  { const med = cyl(1.05, 1.05, 0.02, 36, M.gold); med.position.set(0, 0.012, -0.9); D.add(med); const mr = torus(1.05, 0.035, M.gold, 8, 40); mr.rotation.x = Math.PI / 2; mr.position.set(0, 0.03, -0.9); D.add(mr); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; I.add(M.brass, 'box', Math.cos(a) * 0.82, 0.025, -0.9 + Math.sin(a) * 0.82, 0.05, 0.02, 0.22, 0, -a, 0); } }
  // carpet fringe tassels
  for (let k = 0; k < 12; k++) { I.add(M.gold, 'cyl8', -0.52 + k * 0.095, 0.03, 2.22, 0.03, 0.07, 0.03); I.add(M.gold, 'cyl8', -0.52 + k * 0.095, 0.03, -1.03, 0.03, 0.07, 0.03); }
  // glass balustrade mid-rail clamps
  for (let k = 0; k < 9; k++) { I.add(M.gold, 'box', -5.3 + k * 1.32, 0.5, 3.03, 0.12, 0.12, 0.07); I.add(M.gold, 'sph', -5.3 + k * 1.32, 1.06, 3.03, 0.09); }
  for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { I.add(M.gold, 'box', sx * 5.33, 0.5, -2.8 + k * 1.4, 0.07, 0.12, 0.12); I.add(M.gold, 'sph', sx * 5.33, 1.06, -2.8 + k * 1.4, 0.09); }

  // ---- penthouse portico behind the lintel ----
  for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) { I.add(M.gold, 'box', x, 7.3, -4.3, 0.26, 1.0, 0.26); I.add(M.brass, 'box', x, 7.82, -4.3, 0.38, 0.08, 0.38); }
  for (const x of [-2.4, -0.8, 0.8, 2.4]) { I.add(G.windowWarm, 'box', x, 7.35, -4.78, 1.1, 0.86, 0.03); }
  // far tower crowns + antennas
  for (const [x, y, z, h] of [[-7.5, -3, -16, 22], [7.6, -4, -18, 25], [-1.2, -2, -24, 34], [13, -2, -26, 30], [-15, -2, -22, 26], [2.5, -1, -12, 14]]) {
    D.add(STR(0.06)([x, y + h, z], [x, y + h + 2.6, z], M.darkSteel, 0.06));
    const b = sph(0.16, 8, 6, G.neonRed); b.position.set(x, y + h + 2.7, z); D.add(b);
    for (let k = 0; k < 3; k++) { const led = box(2.2, 0.1, 0.2, M.gold); led.position.set(x, y + h * (0.45 + k * 0.16), z + 2.6); D.add(led); }
  }
  // extra far clouds & wisps (low, warm)
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffe9e2', roughness: 1, metalness: 0, emissive: '#3a1e30', emissiveIntensity: 0.35 });
  for (let i = 0; i < 16; i++) { const c = sph(1, 14, 10, cloudMat); const s = 1.2 + r() * 2.2; c.scale.set(s * 1.6, s * 0.6, s * 1.15); c.position.set(-15 + r() * 30, -3.4 + r() * 1.2, -16 + r() * 10); c.rotation.y = r() * 3; D.add(c); }
  for (let i = 0; i < 8; i++) { const c = sph(1, 12, 8, cloudMat); const s = 0.5 + r() * 0.6; c.scale.set(s * 1.8, s * 0.55, s); c.position.set(i % 2 ? 7.2 + r() * 2.4 : -7.2 - r() * 2.4, -1.4 + r() * 0.7, 2.6 + r() * 2.6); D.add(c); }

  I.build(D); g.add(D);
  return D;
}

// =====================================================================
// ACCOUNTING HALL — Служба учёта dressing
// =====================================================================
export function detailAccounting(g, M, G) {
  const I = new Inst();
  const r = rng(4041);
  const D = grp();

  // ---- conveyor: rollers, rail bolts, side guides, sensor posts ----
  for (let k = 0; k < 38; k++) { const x = -5.85 + k * 0.3; I.add(M.steel, 'cyl12', x, 0.84, -0.3, 0.18, 0.88, 0.18, Math.PI / 2, 0, 0); }
  I.row(M.steel, 'sph', -5.8, 1.0, 0.25, 5.0, 1.0, 0.25, 25, 0.035);
  I.row(M.steel, 'sph', -5.8, 1.0, -0.85, 5.0, 1.0, -0.85, 25, 0.035);
  for (let k = 0; k < 9; k++) { const x = -5.2 + k * 1.3; I.add(M.darkSteel, 'box', x, 0.46, 0.22, 0.1, 0.88, 0.1); I.add(M.darkSteel, 'box', x, 0.46, -0.82, 0.1, 0.88, 0.1); I.add(M.hazard, 'box', x, 0.86, 0.22, 0.14, 0.1, 0.14); }
  for (const [x, col] of [[-3.9, G.neonGreen], [-1.0, G.neonRed], [1.9, G.neonGreen], [3.9, G.neonRed]]) {
    I.add(M.darkSteel, 'box', x, 1.12, 0.3, 0.08, 0.3, 0.08); I.add(col, 'sph', x, 1.3, 0.3, 0.09);
    I.add(M.darkSteel, 'box', x, 1.1, 0.24, 0.14, 0.12, 0.06);
  }
  // safety bollards in front of the conveyor + floor bolts
  for (let k = 0; k < 10; k++) {
    const x = -5.5 + k * 1.2;
    I.add(M.plasticYellow, 'cyl12', x, 0.42, 0.62, 0.1, 0.84, 0.1);
    I.add(M.blackMatte, 'cyl12', x, 0.6, 0.62, 0.104, 0.14, 0.104);
    I.add(M.darkSteel, 'box', x, 0.025, 0.62, 0.28, 0.05, 0.28);
  }

  // ---- scanner arch bolts, beacon, cables ----
  for (const s of [-1, 1]) {
    I.row(M.steel, 'sph', -2.3, 0.25, -0.3 + s * 0.71, -2.3, 1.55, -0.3 + s * 0.71, 9, 0.035);
    I.add(M.darkSteel, 'box', -2.3, 0.06, -0.3 + s * 0.62, 0.34, 0.12, 0.34);
    I.add(M.darkSteel, 'box', -2.42, 1.25, -0.3 + s * 0.5, 0.06, 0.2, 0.28);
  }
  for (let k = 0; k < 6; k++) I.add(M.steel, 'sph', -2.3, 1.9, -0.95 + k * 0.26, 0.035);
  const beacon = sph(0.08, 10, 8, G.neonRed); beacon.position.set(-2.3, 2.02, -0.3); D.add(beacon);
  D.add(tube([[-2.3, 2.02, -0.35], [-2.55, 1.95, -0.5], [-2.6, 1.0, -0.75], [-2.5, 0.05, -0.8]], 0.022, M.rubber, 18));
  D.add(tube([[-2.36, 1.7, 0.25], [-2.7, 1.5, 0.35], [-2.8, 0.6, 0.3], [-2.62, 0.04, 0.25]], 0.02, M.copper, 18));

  // ---- stamp press: hoses, hazard face, bolts, base ----
  { const px = 0.3, pz = -0.3;
    I.add(M.darkSteel, 'box', px + 0.3, 0.04, pz, 0.9, 0.08, 1.6);
    for (const s of [-1, 1]) { I.row(M.steel, 'sph', px + 0.52, 0.2, pz + s * 0.62, px + 0.52, 2.4, pz + s * 0.62, 10, 0.04); I.add(M.darkSteel, 'box', px + 0.52, 0.08, pz + s * 0.66, 0.4, 0.1, 0.1); }
    D.add(tube([[px + 0.65, 2.45, pz + 0.1], [px + 0.9, 2.2, pz + 0.25], [px + 0.95, 1.4, pz + 0.4], [px + 0.8, 0.7, pz + 0.5], [px + 0.7, 0.06, pz + 0.55]], 0.025, M.rubber, 20));
    D.add(tube([[px + 0.65, 2.45, pz - 0.1], [px + 0.9, 2.1, pz - 0.25], [px + 0.9, 1.2, pz - 0.35], [px + 0.76, 0.5, pz - 0.2], [px + 0.74, 0.06, pz - 0.1]], 0.025, M.copper, 20));
    I.add(M.hazard, 'box', px + 0.1, 1.58, pz + 0.3, 0.3, 0.08, 0.03);
    // control box with 3 buttons on the right post
    I.add(M.darkSteel, 'box', px + 0.68, 1.5, pz + 0.5, 0.1, 0.3, 0.2); I.add(G.neonGreen, 'sph', px + 0.74, 1.58, pz + 0.56, 0.05); I.add(G.neonRed, 'sph', px + 0.74, 1.46, pz + 0.56, 0.06); I.add(G.amber, 'sph', px + 0.74, 1.5, pz + 0.46, 0.045);
  }

  // ---- catwalk: stairs at the right end + rail bolts + hanging sign ----
  { const sx = 3.85, sz = -2.05;
    D.add(STR(0.05)([sx - 0.1, 0.1, sz + 0.9], [sx - 0.1, 2.1, sz - 0.35], M.darkSteel, 0.05), STR(0.05)([sx + 0.5, 0.1, sz + 0.9], [sx + 0.5, 2.1, sz - 0.35], M.darkSteel, 0.05));
    for (let k = 0; k < 7; k++) { const t = k / 7; I.add(k % 2 ? M.darkSteel : M.steel, 'box', sx + 0.2, 0.2 + t * 1.8, sz + 0.8 - t * 1.1, 0.72, 0.05, 0.24); }
    for (const dx of [-0.02, 0.42]) { D.add(STR(0.03)([sx + dx, 0.85, sz + 0.85], [sx + dx, 2.95, sz - 0.5], M.steel, 0.03)); for (let k = 0; k < 5; k++) { const t = k / 5; I.add(M.darkSteel, 'box', sx + dx, 0.62 + t * 1.9, sz + 0.78 - t * 1.12, 0.04, 0.4, 0.04); } }
    for (const x of [-3.4, -2.3, -1.2, -0.1, 1.0, 2.1, 3.2]) { I.add(M.steel, 'box', x, 3.06, cwZf(), 0.05, 1.05, 0.05); }
    // hanging archive plate under the catwalk lip
    const hn = box(0.06, 0.5, 0.06, M.darkSteel); hn.position.set(-2.6, 1.72, -2.2); D.add(hn);
    const hp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.38), glowMatLocal(labelCanvas2('ЗОНА СОРТИРОВКИ', '#ffd45c', '#160c0a', '#ffb03a'))); hp.position.set(-2.6, 1.45, -2.16); D.add(hp);
    const hp2 = hp.clone(); hp2.rotation.y = Math.PI; hp2.position.z = -2.24; D.add(hp2);
  }

  // ---- scattered papers + archive boxes + extra cabinets ----
  for (let k = 0; k < 44; k++) {
    const x = -5.8 + r() * 11.6, z = -1.6 + r() * 4.6;
    if (Math.abs(x - 0.85) < 1.0 && Math.abs(z - 1.95) < 1.2) continue; // easel
    if (Math.abs(x + 2.35) < 1.0 && Math.abs(z - 1.25) < 0.7) continue; // desk
    I.add(k % 3 ? M.paper : M.cardboard, 'box', x, 0.012 + (k % 4) * 0.002, z, 0.22 + r() * 0.1, 0.006, 0.3 + r() * 0.08, 0, r() * 3, 0);
  }
  for (const [x, z, ry, n] of [[-4.4, -3.2, 0.2, 4], [4.6, -3.0, -0.25, 5], [-6.4, 0.4, 0.4, 3], [6.6, 1.9, -0.3, 3]]) {
    for (let k = 0; k < n; k++) {
      const col = k % 2 ? M.cardboard : M.paper;
      I.add(col, 'box', x + (k % 2) * 0.1, 0.18 + Math.floor(k / 3) * 0.36, z + (k % 3) * 0.08 - 0.06, 0.62, 0.34, 0.46, 0, ry + k * 0.06, 0);
      I.add(M.plasticYellow, 'box', x + (k % 2) * 0.1, 0.36 + Math.floor(k / 3) * 0.36, z + (k % 3) * 0.08 - 0.06, 0.1, 0.02, 0.48, 0, ry + k * 0.06, 0);
    }
  }
  for (const [x, z, ry] of [[-6.5, 2.6, 0.15], [6.5, 3.0, -0.2]]) {
    const cg = grp(); cg.position.set(x, 0, z); cg.rotation.y = ry;
    for (let k = 0; k < 3; k++) {
      const cab = box(0.9, 1.75, 0.62, k % 2 ? M.metal : M.darkSteel); cab.position.set((k - 1) * 0.94, 0.875, 0); cg.add(edgeOf(cab, 28));
      for (let j = 0; j < 5; j++) { const dr = box(0.78, 0.28, 0.04, M.darkSteel); dr.position.set((k - 1) * 0.94, 0.22 + j * 0.34, 0.33); cg.add(dr); const hd = box(0.36, 0.035, 0.05, M.brass); hd.position.set((k - 1) * 0.94, 0.26 + j * 0.34, 0.36); cg.add(hd); const lb = box(0.26, 0.1, 0.02, M.plasticWhite); lb.position.set((k - 1) * 0.94, 0.34 + j * 0.34, 0.36); cg.add(lb); }
    }
    D.add(cg);
  }

  // ---- desks: phone, trays, waste bin, drawers ----
  const dressDesk = (dx, dz, ry) => {
    const G0 = grp(); G0.position.set(dx, 0, dz); G0.rotation.y = ry;
    const ph = grp(); ph.position.set(0.52, 0.9, 0.16); const pb = box(0.22, 0.07, 0.2, M.blackMatte); pb.position.y = 0.04; ph.add(edgeOf(pb, 28)); const hs = box(0.24, 0.05, 0.06, M.blackMatte); hs.position.y = 0.1; ph.add(hs); const rc = box(0.08, 0.03, 0.16, M.blackMatte); rc.position.y = 0.14; rc.rotation.x = 0.3; ph.add(rc); G0.add(ph);
    for (let k = 0; k < 2; k++) { const tr = box(0.34, 0.03, 0.26, k ? M.darkSteel : M.brass); tr.position.set(-0.42, 0.915 + k * 0.045, 0.22); G0.add(tr); for (let j = 0; j < 3; j++) { const pp = box(0.3, 0.008, 0.22, M.paper); pp.position.set(-0.42, 0.935 + k * 0.045, 0.22); pp.rotation.y = j * 0.06 - 0.06; G0.add(pp); } }
    const wb = cyl(0.16, 0.13, 0.34, 14, M.darkSteel); wb.position.set(0.92, 0.17, 0.1); G0.add(edgeOf(wb, 28)); const cr = sph(0.07, 8, 6, M.paper); cr.position.set(0.9, 0.32, 0.08); G0.add(cr);
    D.add(G0);
  };
  dressDesk(-2.6, 1.65, 0.2); dressDesk(2.9, 1.1, -0.45);

  // ---- server racks: dense LED rows & vent slats ----
  for (let i = 0; i < 3; i++) {
    const x = -6.4 + i * 1.25;
    for (let k = 0; k < 6; k++) {
      for (let j = 0; j < 4; j++) I.add((j + k) % 5 === 0 ? G.neonGreen : (k % 3 ? G.neonRed : G.amber), 'sph', x - 0.3 + j * 0.2, 0.52 + k * 0.36, -3.46, 0.045);
      I.add(M.blackMatte, 'box', x, 0.5 + k * 0.36, -3.44, 0.9, 0.14, 0.02);
      for (let j = 0; j < 5; j++) I.add(M.metal, 'box', x - 0.3 + j * 0.15, 0.32 + k * 0.36, -3.43, 0.1, 0.02, 0.02);
    }
    I.add(G.neonCyan, 'box', x, 3.02, -3.45, 0.7, 0.05, 0.03);
  }
  // cable tray over the racks with thick cable bundles
  D.add(STR(0.07)([-7.4, 3.2, -3.9], [-3.2, 3.2, -3.9], M.rubber, 0.07), STR(0.05)([-7.4, 3.18, -3.82], [-3.2, 3.18, -3.82], M.copper, 0.05), STR(0.05)([-7.4, 3.2, -3.98], [-3.2, 3.2, -3.98], M.plasticBlue, 0.05));
  for (let k = 0; k < 7; k++) I.add(M.darkSteel, 'box', -7.1 + k * 0.65, 3.28, -3.9, 0.06, 0.16, 0.34);

  // ---- wall panels, frames, column details, wall lamps ----
  for (let k = 0; k < 12; k++) { const x = -8.25 + k * 1.5; I.add(M.darkSteel, 'box', x, 6.0, -4.47, 0.08, 12, 0.06); I.row(M.steel, 'sph', x - 0.07, 1.0, -4.42, x - 0.07, 11.0, -4.42, 12, 0.04); I.row(M.steel, 'sph', x + 0.07, 1.0, -4.42, x + 0.07, 11.0, -4.42, 12, 0.04); }
  for (const [x, y, w, h] of [[-4.35, 4.2, 0.9, 1.2], [-6.6, 4.2, 0.9, 1.2], [6.6, 4.2, 0.9, 1.2], [4.2, 4.2, 0.9, 1.2]]) {
    I.add(M.wood, 'box', x, y, -4.44, w + 0.1, h + 0.1, 0.08); I.add(M.paper, 'box', x, y, -4.39, w - 0.1, h - 0.1, 0.02);
    for (let j = 0; j < 5; j++) I.add(M.blackMatte, 'box', x, y + 0.34 - j * 0.17, -4.37, w * 0.66, 0.035, 0.01);
    I.add(M.plasticRed, 'sph', x + w * 0.22, y + h * 0.38, -4.37, 0.06);
  }
  for (const [x, z] of [[-4.6, 2.2], [4.6, 2.2], [-4.6, -1.8], [4.6, -1.8]]) {
    I.row(M.steel, 'sph', x - 0.2, 0.4, z + 0.215, x - 0.2, 8.0, z + 0.215, 12, 0.045); I.row(M.steel, 'sph', x + 0.2, 0.4, z + 0.215, x + 0.2, 8.0, z + 0.215, 12, 0.045);
    for (const y of [1.0, 3.0, 5.0, 7.0]) { I.add(M.darkSteel, 'box', x, y, z, 0.5, 0.1, 0.5); const lp = box(0.26, 0.14, 0.26, M.darkSteel); lp.position.set(x, y + 0.3, z + 0.36); D.add(lp); const gl = box(0.2, 0.1, 0.03, G.windowWarm); gl.position.set(x, y + 0.28, z + 0.5); D.add(gl); }
  }
  // ceiling extra: longitudinal beams, sprinkler mains, union joints
  for (const x of [-5.6, -1.9, 1.9, 5.6]) I.add(M.metal, 'box', x, 8.3, 1.2, 0.2, 0.2, 12.4);
  for (const z of [-3.0, -1.0, 1.0, 3.2, 5.4]) { I.add(M.darkSteel, 'box', 0, 8.4, z, 19.2, 0.24, 0.24); for (let k = -4; k <= 4; k++) { I.add(M.darkSteel, 'box', k * 2.0, 8.4, z, 0.09, 0.8, 0.09, 0, 0, 0.72); I.add(M.darkSteel, 'box', k * 2.0, 8.4, z, 0.09, 0.8, 0.09, 0, 0, -0.72); } }
  for (const x of [-7.5, -3.8, 0, 3.8, 7.5]) for (let k = 0; k < 5; k++) I.add(M.brass, 'ring', x, 7.74, -2.2 + k * 1.3, 0.24, 0.24, 0.24, Math.PI / 2, 0, 0);

  I.build(D); g.add(D);
  return D;
}
function cwZf() { return -2.3; }
function glowMatLocal(canvas) { return new THREE.MeshBasicMaterial({ map: mkTexLocal(canvas), toneMapped: false }); }
function mkTexLocal(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function labelCanvas2(txt, fg, bg, border) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 148; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 148); x.strokeStyle = border; x.lineWidth = 10; x.strokeRect(6, 6, 500, 136);
  x.fillStyle = fg; x.font = FONT(64, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 78);
  return c;
}
