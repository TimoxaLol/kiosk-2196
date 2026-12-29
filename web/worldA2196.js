// «2196» world sets A: vertical megacity cutaway + the pits (scrap canyon with the weighing station).
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted } from './base2196.js';
import * as ART from './art2196.js';
import { mkScale, mkCart, mkCableBundle, mkCardboardBox, mkCrate, mkJar } from './props2196.js';
import { gplane, meshPlane, buildingCanvas, makeTower } from './sets2196.js';
import { detailCity, detailPits } from './detail2196.js';

const clone = (o) => o.clone(true);

function moltenCanvas() {
  const [c, g] = cvs(512, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffb03a'); gr.addColorStop(0.4, '#ff6a1e'); gr.addColorStop(1, '#8a1e0a');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  const r = rng(77);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 256, rad = 20 + r() * 70; const q = g.createRadialGradient(x, y, 0, x, y, rad); q.addColorStop(0, r() > 0.5 ? 'rgba(255,240,170,0.9)' : 'rgba(60,10,4,0.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  return c;
}

// =====================================================================
// CITY — vertical cross-section of the 2196 megacity (three layers stacked)
// =====================================================================
export function makeCity(M, G) {
  const g = grp();
  const r = rng(2196);
  // structural slab behind everything
  const slab = box(15, 26, 0.8, M.concrete); slab.position.set(0, 3.4, -3.3); g.add(slab);
  // vertical service pipes / columns
  const pipe = STR(0.06);
  for (const x of [-5.6, 5.6]) g.add(pipe([x, -8.5, -2.6], [x, 14.5, -2.6], M.darkSteel, 0.16));
  for (const x of [-4.8, 4.8]) g.add(pipe([x, -8.5, -2.7], [x, 14.5, -2.7], M.rust, 0.07));

  // ---------- TOP TIER: golden layer 1 (y 6.2 .. 12.6) ----------
  const topG = grp();
  const topBase = box(13.4, 0.34, 1.9, M.gold); topBase.position.set(0, 6.1, -2.4); topG.add(topBase);
  const topLip = box(13.6, 0.1, 2.05, M.plasticYellow); topLip.position.set(0, 6.3, -2.35); topG.add(topLip);
  const towerX = [-5.0, -2.9, -0.6, 1.8, 4.9];
  towerX.forEach((x, i) => {
    const w = 1.5 + (i % 2) * 0.3, h = 3.3 + (i % 3) * 0.85;
    const tex = buildingCanvas(200 + i, 7, 12, { base: '#3a2508', pal: ['#ffe27a', '#ffd45c', '#fff0b8', '#ffb43c'], trim: 'rgba(255,225,140,0.85)' });
    const m = new THREE.MeshBasicMaterial({ map: mkTex(tex, { repeat: false }) });
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.0), [m, m, M.gold, M.gold, m, m]); t.position.set(x, 6.3 + h / 2, -2.7); topG.add(t);
    // golden crown
    const crown = cone(w * 0.5, 0.7 + (i % 2) * 0.35, 4, M.gold); crown.rotation.y = Math.PI / 4; crown.position.set(x, 6.3 + h + 0.35 + (i % 2) * 0.17, -2.7); topG.add(crown);
    const spire = cyl(0.025, 0.04, 0.9, 6, G.amber); spire.position.set(x, 6.3 + h + 1.1 + (i % 2) * 0.3, -2.7); topG.add(spire);
    const ring = torus(w * 0.62, 0.035, G.neonYellow, 8, 28); ring.position.set(x, 6.3 + h * 0.72, -2.1); topG.add(ring);
  });
  // sky bridge between top towers
  const bridge = box(9.4, 0.16, 0.4, M.gold); bridge.position.set(-0.1, 8.5, -2.25); topG.add(bridge);
  const bridgeRail = box(9.4, 0.05, 0.05, G.neonYellow); bridgeRail.position.set(-0.1, 8.66, -2.05); topG.add(bridgeRail);
  g.add(topG);
  // layer 1 label
  const lab1 = gplane(5.4, 0.9, ART.neonCanvas('СЛОЙ 1 • ВЕРХ', '#ffd45c', { bg: '#1c1206', border: '#ffd45c', w: 1024, h: 180, px: 104, pad: 0.9 })); lab1.position.set(0, 12.05, -2.02); g.add(lab1);

  // ---------- MIDDLE TIER: teal labour layer 2 (y -0.6 .. 6.1) ----------
  const midG = grp();
  const midBase = box(13.4, 0.34, 1.9, M.darkSteel); midBase.position.set(0, -0.7, -2.4); midG.add(midBase);
  const midLip = box(13.6, 0.12, 2.0, M.hazard); midLip.position.set(0, -0.5, -2.35); midG.add(midLip);
  // factory blocks with saw-tooth roofs and teal windows
  [-4.9, -2.2, 0.6, 3.4, 5.0].forEach((x, i) => {
    const w = i === 2 ? 2.6 : 2.1, h = 2.5 + (i % 2) * 0.6;
    const tex = buildingCanvas(300 + i, 8, 8, { base: '#08222c', pal: ['#5ff2ff', '#7fe6ff', '#3fd0e0', '#b8f6ff', '#ffd27a'], trim: 'rgba(120,230,245,0.8)' });
    const m = new THREE.MeshBasicMaterial({ map: mkTex(tex, { repeat: false }) });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.0), [m, m, M.metal, M.metal, m, m]); b.position.set(x, -0.5 + h / 2, -2.7); midG.add(b);
    // saw-tooth roof: 2 teeth
    for (const s of [-1, 1]) { const tooth = cone(0.46, 0.55, 4, M.rust); tooth.rotation.y = Math.PI / 4; tooth.position.set(x + s * w * 0.25, -0.5 + h + 0.26, -2.7); midG.add(tooth); }
    const stk = cyl(0.14, 0.18, 1.5, 10, M.smokeStack); stk.position.set(x + (i % 2 ? 0.7 : -0.7), -0.5 + h + 0.75, -3.0); midG.add(stk);
    const stkRing = cyl(0.19, 0.19, 0.1, 10, M.plasticOrange); stkRing.position.set(x + (i % 2 ? 0.7 : -0.7), -0.5 + h + 1.3, -3.0); midG.add(stkRing);
  });
  // conveyor line + gear wheels across mid tier
  const belt = box(12.6, 0.12, 0.25, M.darkSteel); belt.position.set(0, 1.3, -2.0); midG.add(belt);
  const gears = [];
  for (let i = 0; i < 5; i++) { const gh = torus(0.42, 0.09, M.steel, 8, 12); gh.position.set(-4.6 + i * 2.3, 2.6 + (i % 2) * 0.7, -2.0); midG.add(gh); gears.push(gh); for (let k = 0; k < 6; k++) { const tooth = box(0.14, 0.14, 0.16, M.steel); const a = k / 6 * Math.PI * 2; tooth.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0); gh.add(tooth); } }
  g.add(midG);
  const lab2 = gplane(5.2, 0.86, ART.neonCanvas('СЛОЙ 2 • ТРУД', '#5ff2ff', { bg: '#06161d', border: '#5ff2ff', w: 1024, h: 176, px: 104, pad: 0.9 })); lab2.position.set(0, 5.62, -2.02); g.add(lab2);

  // ---------- BOTTOM TIER: pits layer 0 (y -8.2 .. -0.6) ----------
  const pitG = grp();
  // molten glow floor
  const molten = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 5.4), glowMat(moltenCanvas())); molten.rotation.x = -Math.PI / 2; molten.position.set(0, -8.1, -0.9); pitG.add(molten);
  // broken pit blocks with orange windows
  [-5.2, -3.2, -1.0, 1.2, 3.0, 5.2].forEach((x, i) => {
    const w = 1.8 + (i % 2) * 0.4, h = 3.2 + (i % 3) * 0.9;
    const tex = buildingCanvas(400 + i, 6, 8, { base: '#2a1208', pal: ['#ff8a2a', '#ffb03a', '#ff5a1e', '#ffcf5a'], trim: 'rgba(255,140,60,0.6)' });
    const m = new THREE.MeshBasicMaterial({ map: mkTex(tex, { repeat: false }) });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.0), [m, m, M.rust, M.rust, m, m]); b.position.set(x, -8.0 + h / 2, -2.75); b.rotation.z = (i % 2 ? 1 : -1) * 0.035; pitG.add(b);
    // broken top slab chunks
    const chunk = box(w * 0.6, 0.2, 1.1, M.concrete); chunk.position.set(x + (i % 2 ? 0.3 : -0.3), -8.0 + h + 0.12, -2.7); chunk.rotation.z = (i % 2 ? -1 : 1) * 0.22; pitG.add(chunk);
  });
  // horizontal pipes & cable arcs in the pits
  for (const [y, mat, rad] of [[-1.6, M.rust, 0.13], [-3.4, M.copper, 0.09], [-5.2, M.darkSteel, 0.14]]) {
    g.add(pipe([-6.6, y, -1.75], [6.6, y, -1.75], mat, rad));
  }
  g.add(pipe([-4.0, -1.9, -1.6], [-4.0, -8.0, -1.6], M.rust, 0.1), pipe([2.6, -1.9, -1.6], [2.6, -8.0, -1.6], M.copper, 0.08));
  for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push([-5.5 + i * 3.4 + t * 1.4, -5.6 + Math.sin(t * Math.PI) * 0.7, -1.55]); } pitG.add(tube(pts, 0.03, [M.rubber, M.copper, M.rubber, M.plasticRed][i], 16)); }
  g.add(pitG);
  const lab0 = gplane(4.6, 0.86, ART.neonCanvas('ЯМЫ • СЛОЙ 0', '#ff8a3a', { bg: '#1c0904', border: '#ff8a3a', w: 1024, h: 190, px: 108, pad: 0.9 })); lab0.position.set(0, -1.05, -1.62); g.add(lab0);

  // elevator shaft with moving car (centre-left)
  const shaftX = -6.4;
  for (const s of [-0.28, 0.28]) g.add(pipe([shaftX + s, -8.2, -1.5], [shaftX + s, 13, -1.5], G.neonCyan, 0.035));
  const car = box(0.62, 0.9, 0.5, M.darkSteel); car.position.set(shaftX, 2, -1.5); g.add(car);
  const carWin = box(0.46, 0.34, 0.03, G.windowWarm); carWin.position.set(0, 0.12, 0.26); car.add(carWin);
  const carLight = box(0.5, 0.06, 0.5, G.neonCyan); carLight.position.set(0, -0.5, 0); car.add(carLight);

  // big glowing "2196" on the slab
  const big = gplane(3.4, 1.3, ART.neonCanvas('2196', '#ff4f9a', { bg: 'rgba(10,8,20,0)', w: 640, h: 256, px: 190, pad: 0.96, transparent: true })); big.position.set(0, 13.6, -2.88); g.add(big);
  // arrows: up in gold, down in orange-red (drawn canvases)
  const arrowUp = (() => { const [c, x] = cvs(256, 512); x.clearRect(0, 0, 256, 512); x.fillStyle = '#ffd45c'; x.strokeStyle = '#3a2200'; x.lineWidth = 14; x.lineJoin = 'round'; x.beginPath(); x.moveTo(128, 20); x.lineTo(236, 190); x.lineTo(170, 190); x.lineTo(170, 492); x.lineTo(86, 492); x.lineTo(86, 190); x.lineTo(20, 190); x.closePath(); x.fill(); x.stroke(); return c; })();
  const arrowDown = (() => { const [c, x] = cvs(256, 512); x.clearRect(0, 0, 256, 512); x.fillStyle = '#ff7a2a'; x.strokeStyle = '#3a1000'; x.lineWidth = 14; x.lineJoin = 'round'; x.beginPath(); x.moveTo(128, 492); x.lineTo(236, 322); x.lineTo(170, 322); x.lineTo(170, 20); x.lineTo(86, 20); x.lineTo(86, 322); x.lineTo(20, 322); x.closePath(); x.fill(); x.stroke(); return c; })();
  const aUp = gplane(0.9, 1.8, arrowUp, { transparent: true }); aUp.position.set(-6.4, 11.4, -2.1); g.add(aUp);
  const aDn = gplane(0.9, 1.8, arrowDown, { transparent: true }); aDn.position.set(6.4, -2.6, -1.9); g.add(aDn);
  for (let i = 0; i < 3; i++) { const a2 = gplane(0.55, 1.1, arrowDown, { transparent: true }); a2.position.set(5.6, -4.6 - i * 1.3, -1.85); g.add(a2); }

  // floating dust/drone lights (tiny emissive spheres, static)
  for (let i = 0; i < 26; i++) { const d = sph(0.05 + r() * 0.04, 6, 5, i % 3 ? G.neonCyan : G.windowWarm); d.position.set((r() - 0.5) * 12, -7 + r() * 19, -1.2 + r() * 1.0); g.add(d); }

  detailCity(g, M, G);
  return {
    group: g,
    update(sec) {
      // elevator cycles up/down smoothly across the whole cutaway
      const u = 0.5 - 0.5 * Math.cos(sec * 0.55);
      car.position.y = -7.2 + u * 19.2;
      gears.forEach((gh, i) => { gh.rotation.z = sec * (i % 2 ? -0.8 : 0.8); });
      big.position.y = 13.6 + Math.sin(sec * 1.3) * 0.06;
    },
  };
}

// =====================================================================
// PITS — scrap canyon, ledge with the weighing station
// =====================================================================
export function makePits(M, G) {
  const g = grp();
  const r = rng(909);
  // ledge floor where the scrapper stands
  const ledge = box(10, 0.5, 5.2, M.concrete); ledge.position.set(0, -0.25, 0.7); g.add(ledge);
  const edge = box(10, 0.16, 0.16, M.hazard); edge.position.set(0, 0.02, 3.28); g.add(edge);
  // molten glow below the ledge (visible beyond the edge? place behind as canyon floor)
  const glowFloor = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), glowMat(moltenCanvas())); glowFloor.rotation.x = -Math.PI / 2; glowFloor.position.set(0, -4.6, -6); g.add(glowFloor);
  // canyon back wall: junk cliff built from many rusted boxes & slabs
  for (let i = 0; i < 46; i++) {
    const w = 1.0 + r() * 2.2, h = 0.8 + r() * 1.8, d = 0.6 + r() * 0.8;
    const mat = [M.rust, M.concrete, M.metal, M.darkSteel][i % 4];
    const b = box(w, h, d, mat); b.position.set((r() - 0.5) * 22, -4.4 + r() * 11, -5.4 - r() * 2.4); b.rotation.set((r() - 0.5) * 0.2, r() * 1.6, (r() - 0.5) * 0.35); g.add(b);
    // scattered lit windows on junk blocks
    if (r() > 0.45) { const win = box(0.3 + r() * 0.3, 0.2 + r() * 0.3, 0.05, r() > 0.6 ? G.windowWarm : G.neonRed); win.position.set(b.position.x + (r() - 0.5) * w * 0.5, b.position.y + (r() - 0.5) * h * 0.4, b.position.z + d / 2 + 0.05); g.add(win); }
  }
  // huge pipes crossing the canyon
  const pipe = STR(0.1);
  g.add(pipe([-11, 3.4, -4.2], [11, 2.6, -4.6], M.rust, 0.42), pipe([-11, 3.9, -4.4], [11, 3.1, -4.8], M.copper, 0.2));
  g.add(pipe([-3.6, -3.5, -3.6], [-3.2, 7.5, -4.2], M.rust, 0.36), pipe([4.4, -3.5, -3.8], [4.0, 7.5, -4.4], M.darkSteel, 0.3));
  for (const x of [-8, -5.4, -2.2, 1.2, 5.8, 8.4]) g.add(pipe([x, -3.2, -3.4], [x + (r() - 0.5), 6.8, -4.0], [M.rust, M.copper, M.darkSteel][Math.abs(Math.round(x)) % 3], 0.07 + r() * 0.07));
  // hanging cables from above (sagging tubes)
  for (let i = 0; i < 9; i++) {
    const x0 = -7 + i * 1.75, x1 = x0 + 1.2 + r() * 1.6, y0 = 6.5 + r() * 1.2, sag = 1.2 + r() * 2.2;
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([lerp(x0, x1, t), y0 - Math.sin(t * Math.PI) * sag, -2.2 - r() * 0.1]); }
    g.add(tube(pts, 0.035 + r() * 0.02, [M.rubber, M.copper, M.rubber, M.plasticRed][i % 4], 20));
  }
  // glowing pit windows on near side columns
  for (const s of [-1, 1]) { const col = box(1.0, 12, 5, M.rust); col.position.set(s * 6.4, 1.4, 0.6); g.add(col); for (let k = 0; k < 5; k++) { const w = box(0.06, 0.5, 0.7, k % 2 ? G.windowWarm : G.neonRed); w.position.set(s * 5.88, -2.4 + k * 1.6, 1.2 + (k % 2) * 0.5); g.add(w); } }

  // neon sign of the receiving station
  const sign = gplane(4.9, 0.9, ART.neonCanvas('ПРИЁМ • 40 ЗА КГ', '#ffd45c', { bg: '#140d08', border: '#ffb03a', w: 1024, h: 190, px: 120, pad: 0.9 })); sign.position.set(0.2, 4.15, -3.3); g.add(sign);
  const signPostL = box(0.12, 1.0, 0.12, M.darkSteel); signPostL.position.set(-2.2, 4.9, -3.35); g.add(signPostL);
  const signPostR = signPostL.clone(); signPostR.position.x = 2.6; g.add(signPostR);

  // the weighing station
  const scale = mkScale(M, G); scale.position.set(0.35, 0, -1.2); g.add(scale);
  // cart with junk (left)
  const cart = mkCart(M, G); cart.position.set(-1.75, 0, 0.1); cart.rotation.y = 0.42; g.add(cart);
  // loose junk on the ledge
  for (let i = 0; i < 16; i++) {
    const kind = i % 4; let o;
    if (kind === 0) o = box(0.3 + r() * 0.3, 0.06 + r() * 0.12, 0.2 + r() * 0.2, [M.rust, M.metal, M.darkSteel][i % 3]);
    else if (kind === 1) o = cyl(0.06, 0.06, 0.3 + r() * 0.4, 10, [M.copper, M.steel, M.rust][i % 3]);
    else if (kind === 2) o = torus(0.1 + r() * 0.08, 0.03, [M.rubber, M.copper][i % 2], 6, 14);
    else o = box(0.34, 0.02, 0.24, M.plasticGreen);
    o.position.set(-3.6 + r() * 8, 0.06 + r() * 0.06, -1.6 + r() * 3.4); o.rotation.set(r() * 0.6, r() * 3, r() * 0.5); g.add(o);
  }
  // dangling hook chain + cable bundle coils
  const chain = tube([[2.9, 7.0, -1.0], [2.85, 5.4, -1.0], [2.9, 4.2, -1.02]], 0.035, M.darkSteel, 12); g.add(chain);
  const hook = torus(0.14, 0.045, M.steel, 8, 16, Math.PI * 1.35); hook.position.set(2.9, 4.05, -1.0); g.add(hook);
  const coil = mkCableBundle(M, G, 'red', 1.4); coil.position.set(-0.9, 0.07, -0.1); coil.rotation.y = 0.5; g.add(coil);
  const coil2 = mkCableBundle(M, G, 'blue', 1.2); coil2.position.set(2.3, 0.1, 0.3); coil2.rotation.y = -0.7; g.add(coil2);

  detailPits(g, M, G);
  return { group: g, update(sec) { scale.userData.tray.rotation.y = 0; } };
}
