// «2196» world sets B: factory hall (layer 2), top-layer terrace (layer 1), Служба учёта hall.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted } from './base2196.js';
import * as ART from './art2196.js';
import { mkRobotArm, mkCardboardBox, mkCrate, mkCan, mkBottle } from './props2196.js';
import { gplane, meshPlane, buildingCanvas, makeTower } from './sets2196.js';

const clone = (o) => o.clone(true);

// =====================================================================
// FACTORY — layer 2 machine hall
// =====================================================================
export function makeFactory(M, G) {
  const g = grp();
  const r = rng(1200);
  // shell
  const floor = plane(30, 22, canvasMat('factoryFloor', 512, 512, (x) => {
    x.fillStyle = '#3a4152'; x.fillRect(0, 0, 512, 512);
    const rr = rng(52); for (let i = 0; i < 26; i++) { const xx = rr() * 512, yy = rr() * 512, rad = 40 + rr() * 120; const gr = x.createRadialGradient(xx, yy, 0, xx, yy, rad); gr.addColorStop(0, `rgba(${rr() > 0.5 ? '15,18,30' : '120,140,170'},${0.14 + rr() * 0.12})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(xx - rad, yy - rad, rad * 2, rad * 2); }
    x.strokeStyle = 'rgba(12,14,24,0.5)'; x.lineWidth = 3; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, k * 128); x.lineTo(512, k * 128); x.stroke(); }
  }, { repeat: true, rx: 7, ry: 5, roughness: 0.55, metalness: 0.25 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1); g.add(floor);
  // safety lines on the floor
  for (const z of [0.9, -2.6]) { const ln = box(18, 0.015, 0.12, M.hazard); ln.position.set(0, 0.012, z); g.add(ln); }
  // back wall with tall factory windows
  const wallMat = canvasMat('factoryWall', 512, 512, (x) => { x.fillStyle = '#2c3850'; x.fillRect(0, 0, 512, 512); const rr = rng(73); for (let i = 0; i < 20; i++) { const xx = rr() * 512, yy = rr() * 512, rad = 50 + rr() * 140; const gr = x.createRadialGradient(xx, yy, 0, xx, yy, rad); gr.addColorStop(0, `rgba(10,16,30,${0.15 + rr() * 0.2})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(xx - rad, yy - rad, rad * 2, rad * 2); } x.fillStyle = 'rgba(15,20,34,0.55)'; for (let k = 0; k < 6; k++) x.fillRect(0, k * 86, 512, 8); }, { repeat: true, rx: 3, ry: 2, roughness: 0.9 });
  const back = box(26, 9, 0.2, wallMat); back.position.set(0, 4.5, -6.2); g.add(back);
  const winMat = new THREE.MeshBasicMaterial({ map: mkTex(buildingCanvas(500, 6, 2, { base: '#0c2030', pal: ['#7fe6ff', '#5ff2ff', '#ffd27a', '#3fd0e0'], trim: 'rgba(100,220,240,0.8)' }), { repeat: true, rx: 3, ry: 1 }) });
  for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2), winMat); w.position.set(-8 + i * 8, 7.1, -6.08); g.add(w); }
  // ceiling with trusses + hanging lamps
  const ceil = box(26, 0.2, 16, new THREE.MeshStandardMaterial({ color: '#1b2232', roughness: 0.95 })); ceil.position.set(0, 9.6, 0); g.add(ceil);
  const pipe = STR(0.05);
  for (const z of [-5, -2.4, 0.2, 2.8]) { const tr = box(22, 0.22, 0.22, M.darkSteel); tr.position.set(0, 8.3, z); g.add(tr); for (let k = -5; k <= 5; k++) { const dg = box(0.1, 1.6, 0.1, M.darkSteel); dg.position.set(k * 1.9, 8.3, z); dg.rotation.z = 0.75; g.add(dg); const dg2 = dg.clone(); dg2.rotation.z = -0.75; g.add(dg2); } }
  g.add(pipe([-11, 8.9, -1.2], [11, 8.9, -1.2], M.copper, 0.09), pipe([-11, 9.0, -1.5], [11, 9.0, -1.5], M.steel, 0.06), pipe([-11, 8.8, 1.4], [11, 8.8, 1.4], M.plasticYellow, 0.05));
  for (const [x, z, col] of [[-5.2, -1.6, '#ffd48a'], [-1.6, -1.6, '#ffd48a'], [1.9, -1.6, '#ffd48a'], [5.4, -1.6, '#ffd48a'], [-3.4, 2.0, '#8fe6ff'], [3.4, 2.0, '#8fe6ff']]) {
    const cd = cyl(0.02, 0.02, 1.1, 6, M.blackMatte); cd.position.set(x, 8.75, z); g.add(cd);
    const sh = cone(0.55, 0.34, 20, M.darkSteel, true); sh.position.set(x, 8.1, z); g.add(sh);
    const bl = cyl(0.5, 0.5, 0.03, 20, new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); bl.position.set(x, 7.93, z); g.add(bl);
  }
  // ---- line of big machines (midground, z=-3.6) ----
  const machines = [];
  [-5.4, -2.7, 0, 2.7, 5.4].forEach((x, i) => {
    const mg = grp(); mg.position.set(x, 0, -3.7);
    const base = box(2.1, 1.5, 1.3, M.metal); base.position.y = 0.75; mg.add(base);
    const top = box(1.7, 1.0, 1.0, M.darkSteel); top.position.y = 2.0; mg.add(top);
    const front = box(0.9, 0.5, 0.06, M.darkSteel); front.position.set(-0.4, 1.2, 0.66); mg.add(front);
    // machine screen with scrolling code
    const cv = ART.codeCanvas(10 + i);
    const scr = new THREE.MeshBasicMaterial({ map: mkTex(cv, { repeat: false }) });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), scr); sp.position.set(0.46, 1.95, 0.51); mg.add(sp);
    // indicator lights
    for (let k = 0; k < 3; k++) { const lt = sph(0.06, 8, 6, k === 0 ? G.neonGreen : (k === 1 ? G.amber : G.neonRed)); lt.position.set(-0.68 + k * 0.2, 1.86, 0.68); mg.add(lt); }
    // funnel + pipe to ceiling
    const fun = cyl(0.22, 0.5, 0.5, 14, M.metal); fun.position.y = 2.75; mg.add(fun);
    mg.add(pipe([0, 3.0, 0], [0, 8.3, 0], M.steel, 0.14));
    const band = box(2.14, 0.16, 1.34, M.hazard); band.position.y = 0.22; mg.add(band);
    // rotating gear wheel on side
    const gw = torus(0.36, 0.08, M.brass, 8, 14); gw.position.set(-1.12, 1.15, 0.2); gw.rotation.y = Math.PI / 2; mg.add(gw);
    // arm feed chute
    const chute = box(0.5, 0.16, 0.9, M.steel); chute.position.set(0.1, 1.02, 0.85); chute.rotation.x = 0.35; mg.add(chute);
    g.add(mg); machines.push({ mg, gw, scr: cv });
  });
  // far machines row (cooler, smaller) behind machines
  for (let i = 0; i < 9; i++) {
    const m = box(1.5, 2.6, 1.2, i % 2 ? M.metal : M.darkSteel); m.position.set(-10.4 + i * 2.6, 1.3, -8.6); g.add(m);
    const lt = sph(0.07, 6, 5, i % 3 ? G.neonGreen : G.neonCyan); lt.position.set(-10.4 + i * 2.6 + 0.4, 2.2, -7.95); g.add(lt);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: mkTex(ART.codeCanvas(30 + i), { repeat: false }) })); scr.position.set(-10.4 + i * 2.6, 1.6, -7.98); g.add(scr);
  }
  // ---- conveyor belt (z=-1.4) with moving crates + robot arms behind ----
  const belt = box(15, 0.12, 0.95, M.rubber); belt.position.set(0, 0.86, -1.3); g.add(belt);
  const railF = box(15.1, 0.14, 0.07, M.steel); railF.position.set(0, 0.9, -0.8); g.add(railF);
  const railB = railF.clone(); railB.position.z = -1.8; g.add(railB);
  for (let k = -5; k <= 5; k++) { const leg = box(0.1, 0.82, 0.08, M.darkSteel); leg.position.set(k * 1.45, 0.41, -0.83); g.add(leg); const leg2 = leg.clone(); leg2.position.z = -1.77; g.add(leg2); const cross = box(0.08, 0.08, 0.94, M.darkSteel); cross.position.set(k * 1.45, 0.35, -1.3); g.add(cross); if (k < 5) { const rl = cyl(0.075, 0.075, 0.9, 10, M.steel); rl.rotation.x = Math.PI / 2; rl.position.set(k * 1.45 + 0.725, 0.93, -1.3); g.add(rl); } }
  const beltItems = [];
  for (let i = 0; i < 7; i++) { const b = mkCardboardBox(M, 0.42, 0.28, 0.3, i % 2 ? '№ ' + (100 + i) : '2196', { bg: i % 2 ? '#6a4520' : '#24507a', fg: '#f3e2c2' }); b.position.set(-6.5 + i * 2.1, 0.92, -1.3); g.add(b); beltItems.push(b); }
  // robot arms on pedestals
  const arms = [];
  for (const x of [-3.9, -0.2, 3.5]) { const ped = cyl(0.5, 0.6, 0.5, 16, M.darkSteel); ped.position.set(x, 0.25, -2.55); g.add(ped); const arm = mkRobotArm(M, G); arm.group.position.set(x, 0.45, -2.55); g.add(arm.group); arms.push(arm); }
  // big code board + hall sign
  const boardBack = box(5.6, 2.9, 0.14, M.darkSteel); boardBack.position.set(0, 5.75, -6.05); g.add(boardBack);
  const codeCv = ART.codeCanvas(21); const codeTex = mkTex(codeCv, { repeat: false });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 2.6), new THREE.MeshBasicMaterial({ map: codeTex })); board.position.set(0, 5.75, -5.96); g.add(board);
  const boardFrameT = box(5.8, 0.1, 0.2, G.neonCyan); boardFrameT.position.set(0, 7.24, -5.95); g.add(boardFrameT);
  const boardFrameB = boardFrameT.clone(); boardFrameB.position.y = 4.26; g.add(boardFrameB);
  const sign = gplane(6.2, 0.8, ART.neonCanvas('МНОГОРАБОЧИЕ • 100 МАШИН', '#5ff2ff', { bg: '#07131c', border: '#5ff2ff', w: 1024, h: 140, px: 78, pad: 0.92 })); sign.position.set(0, 8.55, -3.2); g.add(sign);
  // coolant barrels + crates near camera right
  for (const [x, z, c] of [[5.6, 0.9, 'blue'], [6.2, 0.6, 'red'], [-5.8, 1.0, 'yellow']]) { const cr = mkCrate(M, 0.62, 0.36, 0.46, c); cr.position.set(x, 0, z); cr.rotation.y = (x % 2) * 0.4; g.add(cr); }
  for (const [x, z] of [[-6.4, 0.2], [6.6, 1.4]]) { const dr = cyl(0.34, 0.34, 0.95, 16, M.plasticBlue); dr.position.set(x, 0.475, z); g.add(dr); const ring = torus(0.345, 0.03, M.steel, 6, 18); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.7, z); g.add(ring); }

  return {
    group: g,
    update(sec) {
      arms.forEach((a, i) => { const ph = sec * 1.15 + i * 2.1; a.setPose(Math.sin(ph) * 0.42 + 0.2, -0.85 + Math.sin(ph * 0.83 + 1) * 0.38, Math.sin(ph * 1.7) * 0.5); a.spark.visible = Math.sin(ph * 2.3) > 0.55; });
      beltItems.forEach((b, i) => { const x = ((b.position.x + (sec * 0.32) + 8.2) % 16.4) - 8.2; b.position.x = x; });
      codeTex.offset.y = (sec * 0.045) % 1;
      machines.forEach((m, i) => { m.gw.rotation.x = sec * (1.2 + i * 0.15); });
    },
  };
}

// =====================================================================
// TOP — layer 1 terrace above the clouds
// =====================================================================
export function makeTop(M, G) {
  const g = grp();
  const r = rng(777);
  const floorMat = canvasMat('topFloor', 512, 512, (x) => { x.fillStyle = '#3a2a4a'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = 46 + ((i * 7 + j * 13) % 5) * 9; x.fillStyle = `rgb(${v + 26},${v},${v + 42})`; x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); x.strokeStyle = 'rgba(255,214,120,0.5)'; x.lineWidth = 3; x.strokeRect(i * 128 + 3, j * 128 + 3, 122, 122); } const rr = rng(3); for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(255,230,170,0.16)'; x.lineWidth = 2 + rr() * 3; x.beginPath(); x.moveTo(rr() * 512, rr() * 512); x.quadraticCurveTo(rr() * 512, rr() * 512, rr() * 512, rr() * 512); x.stroke(); } }, { repeat: true, rx: 3, ry: 2, roughness: 0.22, metalness: 0.35 });
  const floor = plane(11, 6.2, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); g.add(floor);
  const slabEdge = box(11.2, 0.34, 6.4, M.gold); slabEdge.position.set(0, -0.18, 0); g.add(slabEdge);
  // gold inlay strips
  for (const z of [1.5, -1.5]) { const st = box(10.4, 0.012, 0.08, G.neonYellow); st.position.set(0, 0.008, z); g.add(st); }
  // glass balustrade (front and sides)
  const glassMat = new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.3, side: THREE.DoubleSide });
  const mkRail = (x, z, w, ry = 0) => { const gg = grp(); gg.position.set(x, 0, z); gg.rotation.y = ry; const gl = box(w, 0.85, 0.03, glassMat); gl.position.y = 0.55; gg.add(gl); const top = box(w + 0.05, 0.06, 0.08, M.gold); top.position.y = 1.0; gg.add(top); const n = Math.max(2, Math.round(w / 1.4)); for (let i = 0; i <= n; i++) { const p = box(0.07, 1.02, 0.07, M.gold); p.position.set(-w / 2 + i * w / n, 0.51, 0); gg.add(p); } g.add(gg); };
  mkRail(0, 3.05, 10.6); mkRail(-5.35, 0, 6.2, Math.PI / 2); mkRail(5.35, 0, 6.2, Math.PI / 2);
  // grand columns (gold) with capitals
  for (const [x, z] of [[-3.7, -2.3], [3.7, -2.3], [-3.7, 2.2], [3.7, 2.2]]) {
    const col = cyl(0.3, 0.34, 6.2, 20, M.gold); col.position.set(x, 3.1, z); g.add(col);
    for (const y of [0.25, 3.2, 6.05]) { const ring = torus(0.36, 0.07, M.gold, 8, 24); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); g.add(ring); }
    const base = box(0.9, 0.3, 0.9, M.darkSteel); base.position.set(x, 0.15, z); g.add(base);
    const cap = box(1.0, 0.3, 1.0, M.gold); cap.position.set(x, 6.2, z); g.add(cap);
    const lamp = sph(0.14, 12, 8, G.windowWarm); lamp.position.set(x, 5.6, z + 0.42); g.add(lamp);
    const lampArm = box(0.06, 0.06, 0.3, M.gold); lampArm.position.set(x, 5.68, z + 0.2); g.add(lampArm);
  }
  // architrave across the columns
  const lintel = box(8.6, 0.42, 0.7, M.gold); lintel.position.set(0, 6.6, -2.3); g.add(lintel);
  const lintel2 = box(8.6, 0.12, 0.74, G.neonYellow); lintel2.position.set(0, 6.38, -2.3); g.add(lintel2);
  // penthouse behind
  const ph = box(9.2, 0.5, 3.6, M.darkSteel); ph.position.set(0, 6.95, -3.0); g.add(ph);

  // golden sky towers in the distance (above clouds)
  for (const [x, y, z, w, h, d, seed] of [[-7.5, -3, -16, 5, 22, 5, 61], [7.6, -4, -18, 6, 25, 5, 62], [-1.2, -2, -24, 7, 34, 6, 63], [13, -2, -26, 6, 30, 6, 64], [-15, -2, -22, 6, 26, 6, 65], [2.5, -1, -12, 3.2, 14, 3, 66]]) {
    const t = makeTower(w, h, d, seed, { lit: 0.55, cols: 6, rows: 18, base: '#3a2208', pal: ['#ffe27a', '#ffd45c', '#fff0b8', '#ffb43c'], trim: 'rgba(255,225,140,0.85)', side: '#4a3210', spire: 2.2, spireCol: '#ffe27a' }); t.position.set(x, y, z); g.add(t);
  }
  // cloud sea (soft warm-white puffs, soft matte)
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffe9e2', roughness: 1, metalness: 0, emissive: '#3a1e30', emissiveIntensity: 0.35 });
  for (let i = 0; i < 22; i++) { const c = sph(1, 14, 10, cloudMat); const s = 1.4 + r() * 2.4; c.scale.set(s * 1.5, s * 0.62, s * 1.15); c.position.set(-13 + r() * 26, -3.2 + r() * 0.9, -12 + r() * 12); c.rotation.y = r() * 3; g.add(c); }
  // front clouds covering the terrace foot
  for (let i = 0; i < 9; i++) { const c = sph(1, 14, 10, cloudMat); const s = 1.0 + r() * 1.3; c.scale.set(s * 1.6, s * 0.6, s * 1.2); c.position.set(-7 + i * 1.75, -0.75 + r() * 0.25, 3.6 + r() * 1.6); g.add(c); }

  // pedestal for the entrepreneur
  const ped = box(1.1, 0.2, 0.9, M.darkSteel); ped.position.set(0, 0.1, -0.9); g.add(ped);
  const pedTop = box(1.16, 0.05, 0.96, M.gold); pedTop.position.set(0, 0.215, -0.9); g.add(pedTop);
  const pedGlow = box(1.2, 0.03, 1.0, G.neonYellow); pedGlow.position.set(0, 0.02, -0.9); g.add(pedGlow);

  // giant hologram: "КТО ТЫ?" ring + panel
  const holoG = grp(); holoG.position.set(0.02, 4.15, -4.05);
  const holoCv = (() => { const [c, x] = cvs(1024, 512); x.clearRect(0, 0, 1024, 512); const gr = x.createRadialGradient(512, 256, 30, 512, 256, 420); gr.addColorStop(0, 'rgba(255,220,120,0.34)'); gr.addColorStop(0.7, 'rgba(255,180,80,0.12)'); gr.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 512); x.strokeStyle = 'rgba(255,226,122,0.9)'; x.lineWidth = 10; x.beginPath(); x.ellipse(512, 256, 440, 190, 0, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.ellipse(512, 256, 400, 160, 0, 0, 7); x.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.fillStyle = i % 3 ? 'rgba(255,226,122,0.85)' : 'rgba(95,242,255,0.9)'; x.fillRect(512 + Math.cos(a) * 420 - 8, 256 + Math.sin(a) * 180 - 8, 16, 16); } drawFitted(x, 'КТО ТЫ?', 512, 236, 720, 150, { color: '#fff3c4' }); drawFitted(x, 'РЕШАЕМ МЫ • СЛОЙ 1', 512, 350, 680, 46, { color: '#5ff2ff', weight: 800 }); return c; })();
  const holo = gplane(2.5, 1.25, holoCv, { transparent: true }); holoG.add(holo);
  // hologram frame: a thin cyan projector frame with corner brackets (keeps it clearly a screen, not a sky overlay)
  const holoFrame = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.4), new THREE.MeshBasicMaterial({ map: mkTex((() => { const [c, x] = cvs(512, 256); x.clearRect(0, 0, 512, 256); x.strokeStyle = 'rgba(95,242,255,0.85)'; x.lineWidth = 7; const L = 44; for (const [cx, cy, sx, sy] of [[10, 10, 1, 1], [502, 10, -1, 1], [10, 246, 1, -1], [502, 246, -1, -1]]) { x.beginPath(); x.moveTo(cx + sx * L, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + sy * L); x.stroke(); } return c; })(), { repeat: false }), transparent: true, depthWrite: false })); holoFrame.position.z = -0.01; holoG.add(holoFrame);
  const holoRing = torus(0.62, 0.026, G.neonYellow, 8, 40); holoRing.position.set(0, 0, 0.06); holoG.add(holoRing);
  const holoRing2 = torus(0.37, 0.02, G.neonCyan, 8, 36); holoRing2.position.set(0, 0, 0.07); holoG.add(holoRing2);
  // projector mast + emitter head under the hologram
  const holoMast = cyl(0.035, 0.05, 3.3, 10, M.darkSteel); holoMast.position.set(0.02, 1.65, -4.05); g.add(holoMast);
  const holoEmit = box(0.42, 0.1, 0.3, M.darkSteel); holoEmit.position.set(0.02, 3.36, -4.05); g.add(holoEmit);
  const holoLens = cyl(0.07, 0.07, 0.02, 14, G.neonCyan); holoLens.position.set(0.02, 3.42, -4.05); g.add(holoLens);
  g.add(holoG);

  // luxury props: champagne table with ice bucket + bottle + glasses (right), golden globe (left)
  const tbl = grp(); tbl.position.set(2.55, 0, -0.2);
  const tt = cyl(0.5, 0.5, 0.05, 24, M.chrome); tt.position.y = 0.95; tbl.add(tt);
  const tp = cyl(0.05, 0.07, 0.92, 12, M.gold); tp.position.y = 0.47; tbl.add(tp); const tb = cyl(0.3, 0.34, 0.05, 20, M.gold); tb.position.y = 0.025; tbl.add(tb);
  const bucket = cyl(0.16, 0.11, 0.26, 16, M.chrome); bucket.position.set(-0.1, 1.1, 0); tbl.add(bucket);
  const btl = mkBottle(M); btl.scale.setScalar(1.2); btl.rotation.z = 0.5; btl.position.set(-0.05, 1.14, 0.02); tbl.add(btl);
  for (const [x, z] of [[0.2, 0.12], [0.28, -0.08]]) { const gl = cyl(0.006, 0.006, 0.14, 6, M.chrome); gl.position.set(x, 1.04, z); tbl.add(gl); const bowl = cyl(0.045, 0.02, 0.11, 12, M.glass); bowl.position.set(x, 1.14, z); tbl.add(bowl); }
  g.add(tbl);
  const globe = grp(); globe.position.set(-2.65, 0, -0.2);
  const gb = cyl(0.32, 0.38, 0.08, 20, M.gold); gb.position.y = 0.04; globe.add(gb);
  const gp = cyl(0.05, 0.07, 0.7, 12, M.gold); gp.position.y = 0.42; globe.add(gp);
  const gs = sph(0.3, 20, 14, M.gold); gs.position.y = 1.05; globe.add(gs);
  const gr2 = torus(0.36, 0.02, M.chrome, 6, 28); gr2.position.y = 1.05; gr2.rotation.x = 1.2; globe.add(gr2);
  g.add(globe);

  // gold confetti/light motes floating (tiny spheres)
  const motes = [];
  for (let i = 0; i < 26; i++) { const m = sph(0.035 + r() * 0.03, 6, 5, i % 3 ? G.windowWarm : G.neonYellow); m.position.set((r() - 0.5) * 9, 0.6 + r() * 5.2, -1.8 + r() * 3.4); g.add(m); motes.push({ m, ph: r() * 6, sp: 0.3 + r() * 0.5, y0: m.position.y }); }
  // steps / carpet toward pedestal
  const carpet = box(1.2, 0.03, 3.2, new THREE.MeshStandardMaterial({ color: '#7a1a34', roughness: 0.9 })); carpet.position.set(0, 0.02, 0.6); g.add(carpet);
  const carpetTrimL = box(0.06, 0.035, 3.2, M.gold); carpetTrimL.position.set(-0.6, 0.022, 0.6); g.add(carpetTrimL); const ctr = carpetTrimL.clone(); ctr.position.x = 0.6; g.add(ctr);

  return {
    group: g,
    update(sec) {
      holoG.position.y = 4.15 + Math.sin(sec * 0.9) * 0.035;
      holoRing.rotation.z = sec * 0.5; holoRing2.rotation.z = -sec * 0.8;
      motes.forEach(o => { o.m.position.y = o.y0 + Math.sin(sec * o.sp + o.ph) * 0.25; o.m.position.x += Math.sin(sec * 0.3 + o.ph) * 0.0006; });
      globe.rotation.y = sec * 0.4;
    },
  };
}

// =====================================================================
// ACCOUNTING — Служба учёта sorting hall
// =====================================================================
export function makeAccounting(M, G) {
  const g = grp();
  const r = rng(404);
  const floor = plane(20, 14, canvasMat('accFloor', 512, 512, (x) => {
    x.fillStyle = '#353c4c'; x.fillRect(0, 0, 512, 512);
    const rr = rng(64); for (let i = 0; i < 24; i++) { const xx = rr() * 512, yy = rr() * 512, rad = 40 + rr() * 130; const gr = x.createRadialGradient(xx, yy, 0, xx, yy, rad); gr.addColorStop(0, `rgba(${rr() > 0.5 ? '20,10,14' : '120,130,150'},${0.14 + rr() * 0.12})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(xx - rad, yy - rad, rad * 2, rad * 2); }
    x.strokeStyle = 'rgba(120,30,30,0.55)'; x.lineWidth = 10; x.strokeRect(20, 20, 472, 472); x.lineWidth = 3; x.strokeStyle = 'rgba(12,14,24,0.5)'; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, k * 128); x.lineTo(512, k * 128); x.stroke(); }
  }, { repeat: true, rx: 5, ry: 4, roughness: 0.5, metalness: 0.25 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.4); g.add(floor);
  // back wall
  const wallMat = canvasMat('accWall', 512, 512, (x) => { x.fillStyle = '#2b3142'; x.fillRect(0, 0, 512, 512); x.fillStyle = 'rgba(10,12,22,0.5)'; for (let k = 0; k < 8; k++) x.fillRect(0, k * 64, 512, 5); const rr = rng(66); for (let i = 0; i < 16; i++) { const xx = rr() * 512, yy = rr() * 512, rad = 50 + rr() * 120; const gr = x.createRadialGradient(xx, yy, 0, xx, yy, rad); gr.addColorStop(0, `rgba(10,10,20,${0.18 + rr() * 0.16})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(xx - rad, yy - rad, rad * 2, rad * 2); } }, { repeat: true, rx: 3, ry: 1.5, roughness: 0.9 });
  const back = box(16, 9, 0.2, wallMat); back.position.set(0, 4.5, -4.6); g.add(back);
  const ceil = box(16, 0.2, 11, new THREE.MeshStandardMaterial({ color: '#191d2c', roughness: 0.95 })); ceil.position.set(0, 8.4, 0.2); g.add(ceil);
  const pipe = STR(0.05);
  // overhead duct + rails + red alarm lamps
  g.add(pipe([-7.5, 7.7, -1.4], [7.5, 7.7, -1.4], M.steel, 0.34), pipe([-7.5, 7.6, -2.2], [7.5, 7.6, -2.2], M.rust, 0.2), pipe([-7.5, 7.5, 0.6], [7.5, 7.5, 0.6], M.darkSteel, 0.1));
  for (const x of [-4.3, 0, 4.3]) { const c = cyl(0.02, 0.02, 1.2, 6, M.blackMatte); c.position.set(x, 7.3, -0.6); g.add(c); const sh = cone(0.5, 0.3, 18, M.darkSteel, true); sh.position.set(x, 6.72, -0.6); g.add(sh); const bl = cyl(0.42, 0.42, 0.03, 18, new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); bl.position.set(x, 6.56, -0.6); g.add(bl); }
  // big neon sign + tally board
  const sign = gplane(5.6, 0.78, ART.neonCanvas('СЛУЖБА УЧЁТА', '#ff4a3a', { bg: '#150608', border: '#ff4a3a', w: 1024, h: 140, px: 112, pad: 0.9 })); sign.position.set(0, 6.55, -4.45); g.add(sign);
  const tally = (() => { const [c, x] = cvs(1024, 256); x.fillStyle = '#0c0608'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = '#5a1a18'; x.lineWidth = 12; x.strokeRect(6, 6, 1012, 244); drawFitted(x, 'УЧТЕНО СЕГОДНЯ', 512, 66, 860, 64, { color: '#ff8a6a' }); drawFitted(x, '1 042 887', 512, 164, 880, 120, { color: '#ff4a3a' }); drawFitted(x, '+ 1', 900, 214, 160, 40, { color: '#7dff6a' }); return c; })();
  const tallyP = gplane(4.8, 1.2, tally); tallyP.position.set(0, 4.95, -4.45); g.add(tallyP);
  const wallPosterL = meshPlane(0.9, 1.2, ART.posterLayerCanvas()); wallPosterL.position.set(-5.6, 2.4, -4.48); g.add(wallPosterL);
  const wallPosterR = meshPlane(0.9, 1.2, ART.postedCanvas('ПЕРЕСОРТИРОВКА', 'ЭТО НЕ НАКАЗАНИЕ', '#e6d8be', '#7a1a1a', { px: 84, subPx: 44 })); wallPosterR.position.set(5.6, 2.4, -4.48); g.add(wallPosterR);

  // ---- conveyor (z=-0.3) with white-head "people" tokens moving through the scanner ----
  const belt = box(11, 0.12, 0.95, M.rubber); belt.position.set(-0.4, 0.92, -0.3); g.add(belt);
  const railF = box(11.1, 0.14, 0.07, M.steel); railF.position.set(-0.4, 0.96, 0.2); g.add(railF); const railB = railF.clone(); railB.position.z = -0.8; g.add(railB);
  for (let k = 0; k < 8; k++) { const leg = box(0.1, 0.88, 0.08, M.darkSteel); leg.position.set(-5.2 + k * 1.45, 0.44, 0.17); g.add(leg); const leg2 = leg.clone(); leg2.position.z = -0.77; g.add(leg2); }
  const ppl = [];
  const headMat = new THREE.MeshStandardMaterial({ color: '#fffdf7', roughness: 0.6 });
  for (let i = 0; i < 6; i++) {
    const p = grp();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 6, 12), new THREE.MeshStandardMaterial({ color: ['#3a8a96', '#c96a22', '#7a6a9a', '#4a7a3a', '#8a4a3a', '#3a5a8a'][i], roughness: 0.7 })); body.position.y = 0.24; p.add(body);
    const hd = sph(0.105, 14, 10, headMat); hd.position.y = 0.52; p.add(hd);
    p.position.set(-5.8 + i * 1.6, 0.98, -0.3); g.add(p); ppl.push(p);
  }
  // ---- scanner arch (x=-2.3) ----
  const scan = grp(); scan.position.set(-2.3, 0, -0.3);
  for (const s of [-1, 1]) { const post = box(0.16, 1.7, 0.16, M.darkSteel); post.position.set(0, 0.85, s * 0.62); scan.add(post); const strip = box(0.05, 1.4, 0.04, G.neonRed); strip.position.set(0, 0.95, s * 0.53); scan.add(strip); }
  const bar = box(0.22, 0.2, 1.42, M.darkSteel); bar.position.y = 1.78; scan.add(bar);
  const barGlow = box(0.06, 0.05, 1.1, G.neonRed); barGlow.position.set(0, 1.67, 0); scan.add(barGlow);
  const scanSign = gplane(0.9, 0.26, ART.labelCanvas('СКАН', { bg: '#1a0606', fg: '#ff5a4a', w: 512, h: 148, border: '#ff5a4a', bw: 10, px: 84 })); scanSign.position.set(0, 2.02, 0); scan.add(scanSign);
  g.add(scan);
  const scanBeam = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1.05), new THREE.MeshBasicMaterial({ color: '#ff4a3a', transparent: true, opacity: 0.35, side: THREE.DoubleSide, toneMapped: false })); scanBeam.rotation.y = Math.PI / 2; scanBeam.rotation.z = 0.25; scanBeam.position.set(-2.3, 1.5, -0.3); g.add(scanBeam);

  // ---- stamp press (x=0.3): stamps "В ЯМЫ" on each token passing ----
  const press = grp(); press.position.set(0.3, 0, -0.3);
  for (const s of [-1, 1]) { const post = box(0.22, 2.5, 0.22, M.rust); post.position.set(0.52, 1.25, s * 0.62); press.add(post); }
  const ptop = box(0.3, 0.3, 1.6, M.rust); ptop.position.set(0.52, 2.55, 0); press.add(ptop);
  const piston = grp(); piston.position.set(0.1, 0, 0);
  const rod = cyl(0.07, 0.07, 1.2, 12, M.steel); rod.position.y = 2.15; piston.add(rod);
  const head = box(0.5, 0.34, 0.72, M.darkSteel); head.position.y = 1.42; piston.add(head);
  const face = box(0.52, 0.05, 0.74, M.plasticRed); face.position.y = 1.24; piston.add(face);
  const faceTxt = gplane(0.66, 0.2, ART.labelCanvas('В ЯМЫ', { bg: '#c2232b', fg: '#fff3df', w: 512, h: 148, px: 96 })); faceTxt.rotation.x = Math.PI / 2; faceTxt.rotation.z = Math.PI; faceTxt.position.set(0, 1.21, 0.0); faceTxt.scale.set(1, 0.3, 1); piston.add(faceTxt);
  press.add(piston); g.add(press);
  // stack of stamped cards beside the press
  for (let i = 0; i < 7; i++) { const cd = box(0.34, 0.03, 0.5, i % 2 ? M.paper : new THREE.MeshStandardMaterial({ color: '#e8dcc6', roughness: 0.9 })); cd.position.set(-0.5 + (i % 2) * 0.03, 0.03 + i * 0.032, 0.55); cd.rotation.y = (i % 3) * 0.12 - 0.1; g.add(cd); }

  // ---- sorting chutes with bins (right, x 2.2..6.4) ----
  const binsSpec = [['ЯМЫ', '#ff7a2a', 2.4, 0.35, 'down'], ['СЛОЙ 2', '#3fd0e0', 3.7, 0.15, 'flat'], ['ВЕРХ', '#ffd45c', 5.0, 0.2, 'up']];
  binsSpec.forEach(([txt, col, x, , dir], i) => {
    const chute = box(0.7, 0.08, 2.3, M.steel); chute.position.set(x, 1.55 - i * 0.02, -1.1); chute.rotation.x = 0.42; g.add(chute);
    const chR = box(0.06, 0.24, 2.3, M.darkSteel); chR.position.set(x - 0.36, 1.62, -1.1); chR.rotation.x = 0.42; g.add(chR); const chL = chR.clone(); chL.position.x = x + 0.36; g.add(chL);
    const binB = box(0.8, 0.7, 0.72, M.darkSteel); binB.position.set(x, 0.35, -2.05); g.add(binB);
    const binIn = box(0.66, 0.06, 0.58, new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); binIn.position.set(x, 0.72, -2.05); g.add(binIn);
    const lbl = gplane(0.72, 0.26, ART.labelCanvas(txt, { bg: '#12131c', fg: col, w: 512, h: 176, border: col, bw: 10, px: 86 })); lbl.position.set(x, 0.4, -1.68); g.add(lbl);
    const arrowCv = (() => { const [c, z] = cvs(128, 256); z.clearRect(0, 0, 128, 256); z.fillStyle = col; z.strokeStyle = '#12131c'; z.lineWidth = 8; z.lineJoin = 'round'; z.save(); z.translate(64, 128); if (dir === 'up') z.rotate(Math.PI); if (dir === 'flat') z.rotate(-Math.PI / 2); z.beginPath(); z.moveTo(0, 100); z.lineTo(52, 20); z.lineTo(20, 20); z.lineTo(20, -100); z.lineTo(-20, -100); z.lineTo(-20, 20); z.lineTo(-52, 20); z.closePath(); z.fill(); z.stroke(); z.restore(); return c; })();
    const ar = gplane(0.3, 0.6, arrowCv, { transparent: true }); ar.position.set(x, 2.0, -2.3); g.add(ar);
  });
  // sorting robot arm
  const arm = mkRobotArm(M, G); arm.group.position.set(1.75, 0, -1.5); arm.group.scale.setScalar(0.82); g.add(arm.group);

  // side furnaces / server racks with red lights (left background)
  for (let i = 0; i < 4; i++) { const rk = box(1.1, 3.0, 1.0, M.darkSteel); rk.position.set(-6.4 + i * 1.25, 1.5, -3.7); g.add(rk); for (let k = 0; k < 6; k++) { const lt = box(0.8, 0.04, 0.03, k % 3 ? G.neonRed : G.neonGreen); lt.position.set(-6.4 + i * 1.25, 0.6 + k * 0.36, -3.19); g.add(lt); } }

  // hazard floor marks in front of bins
  for (const x of [2.4, 3.7, 5.0]) { const m = box(0.84, 0.014, 0.5, M.hazard); m.position.set(x, 0.012, -0.9); g.add(m); }

  // ---- official notice easel with the re-sorting leaflet «ЛАРЁК 24 — МОЁ» (green UP arrow + signature) ----
  const leafG = grp(); leafG.position.set(0.85, 0, 1.95);
  const easelWood = new THREE.MeshStandardMaterial({ color: '#6b4a2a', roughness: 0.7 });
  const lLegL = box(0.07, 2.95, 0.07, easelWood); lLegL.position.set(-0.56, 1.42, -0.22); lLegL.rotation.z = -0.15; lLegL.rotation.x = 0.12; leafG.add(lLegL);
  const lLegR = lLegL.clone(); lLegR.position.x = 0.56; lLegR.rotation.z = 0.15; leafG.add(lLegR);
  const lLegB = box(0.07, 2.7, 0.07, easelWood); lLegB.position.set(0, 1.3, 0.42); lLegB.rotation.x = -0.32; leafG.add(lLegB);
  const lShelf = box(1.42, 0.06, 0.16, M.brass); lShelf.position.set(0, 1.05, 0.02); leafG.add(lShelf);
  const lBoard = box(1.5, 2.0, 0.05, new THREE.MeshStandardMaterial({ color: '#2a2230', roughness: 0.6, metalness: 0.3 })); lBoard.position.set(0, 1.95, -0.045); lBoard.rotation.x = -0.07; leafG.add(lBoard);
  const lLeaf = gplane(1.38, 1.84, ART.resortLeafletCanvas()); lLeaf.position.set(0, 1.95, -0.012); lLeaf.rotation.x = -0.07; leafG.add(lLeaf);
  // glass clips holding the sheet
  for (const sx of [-0.55, 0.55]) { const clip = box(0.1, 0.05, 0.04, M.steel); clip.position.set(sx, 2.86, -0.16); clip.rotation.x = -0.07; leafG.add(clip); }
  // little green up-arrow lamp above the leaflet
  const lArrow = gplane(0.36, 0.42, ART.labelCanvas('↑', { bg: 'rgba(0,0,0,0)', fg: '#2ec45a', w: 128, h: 160, px: 120, outline: '#0f4a22', outlineCol: '#0f4a22' }), { transparent: true }); lArrow.position.set(0, 3.06, -0.2); leafG.add(lArrow);
  g.add(leafG);

  // ---- clerks' desk (left foreground) with stacks of stamped cards, stamp, lamp ----
  const desk = grp(); desk.position.set(-2.35, 0, 1.25);
  const dTop = box(1.7, 0.08, 0.8, new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.6 })); dTop.position.y = 0.86; desk.add(dTop);
  for (const sx of [-0.72, 0.72]) for (const sz of [-0.3, 0.3]) { const dl = box(0.08, 0.84, 0.08, M.darkSteel); dl.position.set(sx, 0.42, sz); desk.add(dl); }
  const dPad = box(1.5, 0.05, 0.6, M.darkSteel); dPad.position.set(0, 0.6, 0); desk.add(dPad);
  for (let i = 0; i < 3; i++) { for (let k = 0; k < 5 + i * 2; k++) { const cd = box(0.3, 0.02, 0.42, k % 2 ? M.paper : new THREE.MeshStandardMaterial({ color: '#e8dcc6', roughness: 0.9 })); cd.position.set(-0.52 + i * 0.44 + (k % 2) * 0.015, 0.91 + k * 0.021, -0.12 + (k % 3) * 0.02); cd.rotation.y = (k % 4) * 0.08 - 0.12; desk.add(cd); } }
  const dStamp = grp(); dStamp.position.set(0.55, 0.9, 0.12); { const hd = cyl(0.045, 0.055, 0.14, 12, M.wood); hd.position.y = 0.1; dStamp.add(hd); const bs = cyl(0.085, 0.085, 0.035, 14, M.darkSteel); bs.position.y = 0.015; dStamp.add(bs); const kn = sph(0.045, 10, 8, M.wood); kn.position.y = 0.19; dStamp.add(kn); } desk.add(dStamp);
  const dInk = box(0.16, 0.04, 0.12, M.plasticRed); dInk.position.set(0.3, 0.92, 0.2); desk.add(dInk);
  const dLampPole = cyl(0.02, 0.02, 0.5, 8, M.brass); dLampPole.position.set(-0.72, 1.15, 0.25); desk.add(dLampPole);
  const dLampShade = cone(0.17, 0.16, 16, new THREE.MeshStandardMaterial({ color: '#1f6b4a', roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }), true); dLampShade.position.set(-0.72, 1.42, 0.25); desk.add(dLampShade);
  const dLampBulb = sph(0.045, 10, 8, G.warm); dLampBulb.position.set(-0.72, 1.36, 0.25); desk.add(dLampBulb);
  const dTray = box(0.42, 0.03, 0.3, M.brass); dTray.position.set(0.0, 0.9, 0.2); desk.add(dTray);
  g.add(desk);

  // ---- wall details: clock, framed rules, red lamps on the side columns, floor guide lines, extra racks ----
  const clk2 = ART.clockCanvas(); const clkA = gplane(0.64, 0.26, (clk2.draw('7:00'), clk2.canvas)); clkA.position.set(-2.7, 5.0, -4.48); g.add(clkA);
  const ruleP = meshPlane(1.0, 1.3, ART.postedCanvas('ПРАВИЛА УЧЁТА', '1. НЕ ЛОВИТЬ  2. УЧИТЫВАТЬ  3. ПЕРЕСОРТИРОВЫВАТЬ', '#e6d8be', '#7a1a1a', { px: 72, subPx: 40 })); ruleP.position.set(3.0, 3.3, -4.48); g.add(ruleP);
  for (const sx of [-7.6, 7.6]) { for (let k = 0; k < 5; k++) { const rack = box(1.4, 1.9, 0.8, k % 2 ? M.darkSteel : M.metal); rack.position.set(sx, 1.0 + k * 0.0, -2.0 + k * 1.2); g.add(rack); for (let j = 0; j < 4; j++) { const bx = box(0.3, 0.24, 0.3, j % 2 ? M.cardboard : M.paper); bx.position.set(sx + (j - 1.5) * 0.32, 2.05, -2.0 + k * 1.2); bx.rotation.y = (j * 0.2); g.add(bx); } } }
  for (const [x, z] of [[-4.6, 2.2], [4.6, 2.2], [-4.6, -1.8], [4.6, -1.8]]) { const col = box(0.42, 8.4, 0.42, new THREE.MeshStandardMaterial({ color: '#3a4152', roughness: 0.8 })); col.position.set(x, 4.2, z); g.add(col); const stripe = box(0.46, 0.7, 0.46, M.hazard); stripe.position.set(x, 1.6, z); g.add(stripe); }
  for (const z of [0.6, 1.9]) { const gl = box(14, 0.012, 0.08, M.hazard); gl.position.set(0, 0.01, z); g.add(gl); }

  return {
    group: g,
    update(sec) {
      // tokens travel left → right, pause under the stamp press (x=0.3), then continue into the bins
      ppl.forEach((p, i) => {
        const T = 16, ph = ((sec + i * T / ppl.length) % T) / T;
        let x;
        if (ph < 0.45) x = -6 + (ph / 0.45) * 6.35;          // to stamp
        else if (ph < 0.56) x = 0.35 + Math.sin((ph - 0.45) * 28) * 0.02; // stamped in place
        else x = 0.35 + ((ph - 0.56) / 0.44) * 6.4;           // to the chute
        p.position.x = x;
        // bob slightly on the belt
        p.position.y = 0.98 + Math.abs(Math.sin(sec * 7 + i)) * 0.012;
        p.visible = x < 6.4;
        // near the end, flip into the chute
        if (x > 4.2) p.rotation.z = -(x - 4.2) * 0.75; else p.rotation.z = 0;
      });
      // stamp press: slams down when a token is under it
      const slam = Math.max(0, Math.pow(Math.max(0, Math.sin(sec * 1.925 + 0.4)), 8));
      piston.position.y = -0.42 * slam;
      scanBeam.material.opacity = 0.22 + 0.28 * Math.abs(Math.sin(sec * 5.5));
      arm.setPose(Math.sin(sec * 1.3) * 0.5 + 0.25, -0.9 + Math.sin(sec * 0.9 + 1) * 0.3, Math.sin(sec * 2.1) * 0.55);
      arm.spark.visible = Math.sin(sec * 3.1) > 0.6;
    },
  };
}
