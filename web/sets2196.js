// «2196» kiosk sets: interior (hero set) + exterior street, with shared texture helpers.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted } from './base2196.js';
import * as ART from './art2196.js';
import { makeMats, mkBottle, mkCan, mkTapeRoll, mkBoot, mkCarton, mkCardboardBox, mkCrate, mkJar, mkPistol, mkBundle, mkCart, mkCableBundle } from './props2196.js';
import { detailKiosk, detailKioskExt } from './detail2196.js';
import { splatMat, SPLAT_PAINT } from './splat2196.js';
import { grammarTower } from './grammar2196.js';

const clone = (o) => o.clone(true);
export function gplane(w, h, canvas, opt = {}) {
  const m = glowMat(canvas, { transparent: !!opt.transparent });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  if (opt.rotY) p.rotation.y = opt.rotY;
  return p;
}
export function meshPlane(w, h, canvas, opt = {}) {
  const m = new THREE.MeshStandardMaterial({ map: mkTex(canvas, { repeat: false }), roughness: opt.rough ?? 0.85, metalness: opt.metal ?? 0, side: opt.side || THREE.FrontSide, transparent: !!opt.transparent });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

// ---------- procedural skyline / window textures ----------
const _bldTex = new Map();
export function buildingCanvas(seed, cols, rows, opt = {}) {
  const key = `${seed}_${cols}_${rows}_${opt.style || 'n'}`;
  if (_bldTex.has(key)) return _bldTex.get(key);
  const W = 256, H = 512; const [c, g] = cvs(W, H); const r = rng(seed);
  g.fillStyle = opt.base || '#131a2e'; g.fillRect(0, 0, W, H);
  const cw = W / cols, ch = H / rows;
  const pal = opt.pal || ['#ffd27a', '#ffbe5a', '#ffe7b0', '#7fe6ff', '#ff8fc0', '#ffb060'];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = i * cw + cw * 0.18, y = j * ch + ch * 0.2, w = cw * 0.64, h = ch * 0.56;
    const lit = r() < (opt.lit ?? 0.5);
    g.fillStyle = lit ? pal[Math.floor(r() * pal.length)] : (r() > 0.5 ? '#0c1220' : '#1a2438');
    g.globalAlpha = lit ? 0.65 + r() * 0.35 : 0.9;
    g.fillRect(x, y, w, h);
    if (lit && r() > 0.6) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y + h * 0.45, w, h * 0.16); }
  }
  g.globalAlpha = 1;
  // vertical frame bands
  g.fillStyle = 'rgba(6,8,16,0.65)';
  for (let i = 0; i <= cols; i++) g.fillRect(i * cw - 1.5, 0, 3, H);
  g.fillStyle = opt.trim || 'rgba(90,110,160,0.5)'; g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8);
  _bldTex.set(key, c);
  return c;
}
export function makeTower(w, h, d, seed, opt = {}) {
  const g = grp();
  const tex = buildingCanvas(seed, opt.cols || 6, opt.rows || 16, opt);
  const mat = new THREE.MeshBasicMaterial({ map: mkTex(tex, { repeat: !!opt.rep, rx: opt.rx || 1, ry: opt.ry || 1 }) });
  const side = new THREE.MeshStandardMaterial({ color: opt.side || '#1a2236', roughness: 0.85 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat, mat, side, side, mat, mat]);
  m.position.y = h / 2; g.add(m);
  // roof cap + antenna
  const cap = box(w * 1.04, 0.3, d * 1.04, MBsafe(opt.side || '#1a2236')); cap.position.y = h + 0.15; g.add(cap);
  if (opt.spire) { const sp = cyl(0.06, 0.12, opt.spire, 8, new THREE.MeshBasicMaterial({ color: opt.spireCol || '#ff6a5a' })); sp.position.y = h + 0.3 + opt.spire / 2; g.add(sp); }
  return g;
}
const _matsCache = {};
function MBsafe(col) { return _matsCache[col] || (_matsCache[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })); }

// =====================================================================
// KIOSK INTERIOR
// =====================================================================
export function makeKiosk(M, G) {
  const g = grp();
  const r = rng(2196);
  // ---- shell ----
  const floorMat = new THREE.MeshStandardMaterial({ map: mkTex((() => { const [c, x] = cvs(512, 512); x.fillStyle = '#3a3440'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#463f4e' : '#312c3a'; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); if (r() > 0.7) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(i * 64 + 8, j * 64 + 8, 20 + r() * 20, 6); } } return c; })(), { repeat: true, rx: 5, ry: 4 }), roughness: 0.6, metalness: 0.08 });
  const floor = plane(7.6, 7.2, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.9); g.add(floor);
  // walls
  const wallMat = canvasMat('kioskWall', 512, 512, (x) => { x.fillStyle = '#4d5568'; x.fillRect(0, 0, 512, 512); const rr = rng(88); for (let i = 0; i < 22; i++) { const xx = rr() * 512, yy = rr() * 512, rad = 60 + rr() * 150; const gr = x.createRadialGradient(xx, yy, 0, xx, yy, rad); gr.addColorStop(0, `rgba(${rr() > 0.5 ? '25,28,44' : '150,160,190'},${0.12 + rr() * 0.16})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(xx - rad, yy - rad, rad * 2, rad * 2); } x.strokeStyle = 'rgba(10,10,18,0.5)'; x.lineWidth = 4; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, 512); x.stroke(); } x.fillStyle = 'rgba(20,20,32,0.35)'; x.fillRect(0, 430, 512, 82); }, { repeat: true, rx: 3, ry: 1.6, roughness: 0.9 });
  const backWall = box(6.6, 3.3, 0.12, wallMat); backWall.position.set(0, 1.65, -2.26); g.add(backWall);
  const ceil = plane(6.6, 6, new THREE.MeshStandardMaterial({ color: '#2b2f42', roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.24, 0.9); g.add(ceil);
  for (const sx of [-1, 1]) { const sw = box(0.12, 3.3, 6.2, wallMat); sw.position.set(sx * 3.36, 1.65, 0.9); g.add(sw); }
  // ceiling beams + pipes
  const pipe = STR(0.03);
  for (const z of [-1.4, -0.3, 0.8, 1.9]) { const bm = box(6.6, 0.12, 0.14, M.darkSteel); bm.position.set(0, 3.12, z); g.add(bm); }
  g.add(pipe([-3.2, 3.02, -1.9], [3.2, 3.02, -1.9], M.copper, 0.035), pipe([-3.2, 2.92, -1.75], [3.2, 2.92, -1.75], M.steel, 0.028));

  // ---- left doorway with strip curtain + ОТКРЫТО sign ----
  const doorX = -2.62, doorZ = -2.19;
  const doorFrame = grp();
  const dfMat = M.rust;
  for (const s of [-1, 1]) { const p = box(0.1, 2.25, 0.14, dfMat); p.position.set(doorX + s * 0.48, 1.12, doorZ + 0.02); doorFrame.add(p); }
  const dtop = box(1.06, 0.1, 0.14, dfMat); dtop.position.set(doorX, 2.24, doorZ + 0.02); doorFrame.add(dtop);
  const doorDark = plane(0.86, 2.14, new THREE.MeshBasicMaterial({ color: '#0a0d18' })); doorDark.position.set(doorX, 1.07, doorZ - 0.03); doorFrame.add(doorDark);
  // strip curtain (plastic strips) pushed to the sides
  const stripMat = new THREE.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.42, roughness: 0.2, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const st = box(0.075, 1.95 - i * 0.05, 0.012, stripMat); st.position.set(doorX + s * (0.36 - i * 0.084), 1.02 - i * 0.03, doorZ + 0.05 + i * 0.012); doorFrame.add(st); }
  const openSign = gplane(0.9, 0.26, ART.neonCanvas('ОТКРЫТО', '#ff4f7e', { bg: '#160b16', border: '#ff8fb0', w: 512, h: 160, px: 84 }));
  openSign.position.set(doorX, 2.46, doorZ + 0.09); doorFrame.add(openSign);
  g.add(doorFrame);

  // ---- back wall shelves with full stock ----
  const shelfZ = -2.02, shelfX0 = -2.05, shelfX1 = 2.05;
  const shelfYs = [1.08, 1.55, 2.02, 2.49];
  for (const y of shelfYs) {
    const pl = box(shelfX1 - shelfX0 + 0.2, 0.05, 0.34, M.metal); pl.position.set((shelfX0 + shelfX1) / 2, y, shelfZ); g.add(pl);
    const lip = box(shelfX1 - shelfX0 + 0.2, 0.07, 0.025, M.plasticYellow); lip.position.set((shelfX0 + shelfX1) / 2, y - 0.01, shelfZ + 0.17); g.add(lip);
  }
  // shelf uprights
  for (let i = 0; i <= 6; i++) { const x = shelfX0 - 0.08 + i * (shelfX1 - shelfX0 + 0.16) / 6; const up = box(0.05, 1.75, 0.05, M.darkSteel); up.position.set(x, 1.82, shelfZ - 0.16); g.add(up); }
  // stock prototypes
  const proto = {
    bottle: [mkBottle(M, null), mkBottle(M, null)],
    can: [mkCan(M, 'ЕДА', '#b8322a'), mkCan(M, 'ТУШЁНКА', '#2a6b3a'), mkCan(M, 'СУП', '#c98a1e')],
    tape: mkTapeRoll(M),
    boot: mkBoot(M, 1),
    carton: [mkCarton(M, 'ЛАПША', '#d9a322', '#401a08'), mkCarton(M, 'ЧАЙ', '#2a8a6a', '#fff3d6'), mkCarton(M, 'САХАР', '#8a5a9a', '#fff')],
  };
  proto.bootR = mkBoot(M, -1);
  const put = (obj, x, y, z, ry = 0, s = 1) => { obj.position.set(x, y, z); obj.rotation.y = ry; obj.scale.setScalar(s); g.add(obj); };
  // row fillers per shelf
  const rowsSpec = [
    { y: 1.08, items: ['can', 'can', 'bottle', 'bottle', 'bottle', 'carton', 'can', 'can', 'bottle', 'bottle', 'can', 'carton', 'can'] },
    { y: 1.55, items: ['bottle', 'bottle', 'can', 'can', 'tape', 'tape', 'bottle', 'can', 'carton', 'carton', 'bottle', 'bottle', 'can'] },
    { y: 2.02, items: ['carton', 'can', 'bottle', 'bottle', 'bottle', 'can', 'can', 'tape', 'bottle', 'bottle', 'carton', 'can', 'can'] },
    { y: 2.49, items: ['can', 'carton', 'carton', 'bottle', 'bottle', 'bottle', 'can', 'can', 'bottle', 'bottle', 'bottle', 'carton', 'can'] },
  ];
  rowsSpec.forEach((row, ri) => {
    const n = row.items.length; const x0 = shelfX0 + 0.16, dx = (shelfX1 - shelfX0 - 0.32) / (n - 1);
    row.items.forEach((it, i) => {
      const x = x0 + i * dx + (r() - 0.5) * 0.04;
      if (it === 'bottle') put(clone(proto.bottle[i % 2]), x, row.y + 0.03, shelfZ + 0.05, r() * 6, 1);
      else if (it === 'can') { const c = clone(proto.can[i % 3]); put(c, x, row.y + 0.03, shelfZ + 0.04, r() * 6); if (r() > 0.45) put(clone(c), x + 0.01, row.y + 0.14, shelfZ + 0.04, r() * 6); }
      else if (it === 'tape') { put(clone(proto.tape), x, row.y + 0.03, shelfZ + 0.04, r() * 6); put(clone(proto.tape), x + 0.01, row.y + 0.085, shelfZ + 0.04, r() * 6); }
      else { const c = clone(proto.carton[i % 3]); put(c, x, row.y + 0.03, shelfZ + 0.02, (r() - 0.5) * 0.4, 0.82); }
    });
  });
  // boots on 2nd shelf, a jar + a shoe box on top
  put(clone(proto.boot), shelfX0 + 0.48, 1.58, shelfZ + 0.06, 0.25, 0.95); put(clone(proto.bootR), shelfX0 + 0.62, 1.58, shelfZ + 0.06, -0.2, 0.95);
  put(clone(proto.boot), 1.45, 2.52, shelfZ + 0.04, 0.1, 0.9);
  // price tags on shelf lips
  const tags = [['ВОДА 5', -1.75, 0.95], ['ЕДА 12', -0.55, 1.42], ['ИЗОЛЕНТА 8', 0.55, 1.42], ['БОТИНКИ 40', 1.45, 1.95], ['ЧАЙ 9', -1.2, 2.36], ['СУП 14', 0.9, 2.36]];
  for (const [t, x, y] of tags) { const p = gplane(0.34, 0.13, ART.labelCanvas(t, { w: 512, h: 192, bg: '#f4ecd8', fg: '#241a12', border: '#241a12', bw: 10, px: 78 })); p.position.set(x, y, shelfZ + 0.185); g.add(p); }

  // ---- LEDs / clock / posters on right pillar & wall ----
  const clk = ART.clockCanvas(); clk.draw('19:00');
  const clkP = gplane(0.62, 0.24, clk.canvas); clkP.position.set(2.74, 2.72, -2.19); g.add(clkP);
  const post1 = meshPlane(0.56, 0.78, ART.posterLayerCanvas()); post1.position.set(2.72, 1.95, -2.185); g.add(post1);
  const post2 = meshPlane(0.52, 0.66, ART.postedCanvas('БУМАГИ НЕТ', 'И НЕ БУДЕТ • 2196', '#e9dcc0', '#8f1d1d', { px: 104, subPx: 40, draw: (x, W, H) => { x.fillStyle = 'rgba(143,29,29,0.9)'; x.save(); x.translate(W / 2, 250); x.rotate(-0.12); x.fillRect(-W * 0.42, -12, W * 0.84, 24); x.restore(); } })); post2.position.set(2.72, 1.2, -2.185); g.add(post2);
  // left wall small posters above door
  const post3 = meshPlane(0.6, 0.8, ART.posterTopCanvas()); post3.position.set(-2.55, 1.98, -2.18); g.add(post3);

  // ---- hanging lamp above counter ----
  const lampG = grp();
  const cord = cyl(0.012, 0.012, 0.85, 8, M.blackMatte); cord.position.set(0.25, 2.78, 0.55); lampG.add(cord);
  const shade = cone(0.42, 0.3, 28, M.plasticRed, true); shade.material = new THREE.MeshStandardMaterial({ color: '#b3302a', roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide }); shade.position.set(0.25, 2.36, 0.55); lampG.add(shade);
  const shadeRim = torus(0.42, 0.022, M.brass, 8, 32); shadeRim.rotation.x = Math.PI / 2; shadeRim.position.set(0.25, 2.21, 0.55); lampG.add(shadeRim);
  const bulb = sph(0.075, 14, 10, G.warm); bulb.position.set(0.25, 2.26, 0.55); lampG.add(bulb);
  const shadeTop = cyl(0.06, 0.08, 0.1, 12, M.darkSteel); shadeTop.position.set(0.25, 2.5, 0.55); lampG.add(shadeTop);
  g.add(lampG);
  // second small strip light over shelves
  const strip = box(2.6, 0.04, 0.07, G.warm); strip.position.set(0, 2.86, -1.92); g.add(strip);
  const stripH = box(2.7, 0.06, 0.14, M.darkSteel); stripH.position.set(0, 2.9, -1.92); g.add(stripH);

  // ---- counter ----
  const cw = 3.5, ch = 1.0, cd = 0.62, cz = 0.86;
  const body = box(cw, ch, cd, M.metal); body.position.set(0, ch / 2, cz); g.add(body);
  const topSlab = box(cw + 0.16, 0.075, cd + 0.2, M.wood); topSlab.position.set(0, ch + 0.037, cz + 0.02); g.add(topSlab);
  const topTrim = box(cw + 0.2, 0.035, 0.05, M.brass); topTrim.position.set(0, ch + 0.012, cz + cd / 2 + 0.125); g.add(topTrim);
  // hazard kick strip + rubber mat
  const kick = box(cw, 0.12, 0.02, M.hazard); kick.position.set(0, 0.06, cz + cd / 2 + 0.012); g.add(kick);
  // counter front stays calm and dark (the lower-third captions sit here); detail is low-contrast:
  // panel seams, a small louvered vent and a recessed handle on the right side.
  for (const sx of [-0.72, 0.72]) { const seam = box(0.014, 0.86, 0.008, M.blackMatte); seam.position.set(sx, 0.55, cz + cd / 2 + 0.004); g.add(seam); }
  for (let i = 0; i < 5; i++) { const slat = box(0.46, 0.018, 0.012, M.darkSteel); slat.position.set(0.36, 0.70 + i * 0.032, cz + cd / 2 + 0.006); g.add(slat); }
  const ventFrame = box(0.52, 0.2, 0.006, M.blackMatte); ventFrame.position.set(0.36, 0.766, cz + cd / 2 + 0.002); g.add(ventFrame);
  const handle = box(0.34, 0.035, 0.03, M.brass); handle.position.set(1.02, 0.82, cz + cd / 2 + 0.02); g.add(handle);
  for (const hx of [0.87, 1.17]) { const hb = box(0.03, 0.08, 0.03, M.brass); hb.position.set(hx, 0.84, cz + cd / 2 + 0.012); g.add(hb); }
  // thin brass trim line + emergency stop button + rivet row on the counter front
  const frontTrim = box(cw, 0.022, 0.02, M.brass); frontTrim.position.set(0, 0.95, cz + cd / 2 + 0.01); g.add(frontTrim);
  for (let i = 0; i < 12; i++) { const rv = sph(0.014, 6, 5, M.steel); rv.position.set(-1.65 + i * 0.3, 0.9, cz + cd / 2 + 0.014); g.add(rv); }
  const estop = cyl(0.045, 0.05, 0.03, 14, M.plasticRed, false); estop.rotation.x = Math.PI / 2; estop.position.set(-1.0, 0.22, cz + cd / 2 + 0.02); g.add(estop);
  const estopRing = torus(0.06, 0.012, M.brass, 6, 18); estopRing.rotation.x = 0; estopRing.position.set(-1.0, 0.22, cz + cd / 2 + 0.014); g.add(estopRing);
  // side panel stickers & scuffs on counter front
  const sticker = gplane(0.5, 0.5, ART.labelCanvas('24', { w: 256, h: 256, bg: '#c9342c', fg: '#fff3df', border: '#fff3df', bw: 12, px: 150 })); sticker.position.set(1.36, 0.34, cz + cd / 2 + 0.014); g.add(sticker);
  const sticker2 = gplane(0.44, 0.24, ART.labelCanvas('ОПЛАТА: МЕТКА', { w: 512, h: 256, bg: '#1c5e8a', fg: '#e8f6ff', px: 64 })); sticker2.position.set(-1.42, 0.36, cz + cd / 2 + 0.014); g.add(sticker2);
  // under-counter open shelf on the right end (visible from camera): inset dark box + clutter
  const cubby = box(0.86, 0.62, 0.02, M.dark); cubby.position.set(2.02, 0.34, cz + cd / 2 + 0.011); g.add(cubby);
  const cubbyFrame = box(0.94, 0.68, 0.04, M.darkSteel); cubbyFrame.position.set(2.02, 0.34, cz + cd / 2 + 0.002); g.add(cubbyFrame);
  // clutter on cubby shelf: 2 cardboard boxes, coils, bottles lying
  const cub = grp(); cub.position.set(2.02, 0.12, cz + cd / 2 + 0.06);
  const cb1 = box(0.3, 0.22, 0.14, M.cardboard); cb1.position.set(-0.24, 0.12, 0); cub.add(cb1);
  const cb2 = box(0.26, 0.16, 0.13, M.cardboard); cb2.position.set(0.08, 0.09, 0.01); cb2.rotation.y = 0.15; cub.add(cb2);
  const roll = torus(0.07, 0.035, M.rubber, 8, 16); roll.position.set(0.3, 0.2, 0.02); cub.add(roll);
  const botL = mkBottle(M); botL.rotation.z = Math.PI / 2; botL.position.set(0.02, 0.03, 0.05); botL.scale.setScalar(0.9); cub.add(botL);
  g.add(cub);

  // ---- counter top props ----
  // register (left)
  const reg = grp(); reg.position.set(-1.18, ch + 0.075, 0.82);
  const rb = box(0.46, 0.26, 0.36, M.darkSteel, 0.03); rb.position.y = 0.13; reg.add(rb);
  const rs = box(0.3, 0.2, 0.04, M.blackMatte); rs.position.set(0, 0.24, -0.12); rs.rotation.x = -0.35; reg.add(rs);
  const scr = gplane(0.26, 0.16, ART.labelCanvas('5.00', { w: 256, h: 160, bg: '#04140c', fg: '#7dff8a', px: 96, border: '#0f3a22', bw: 10 })); scr.position.set(0, 0.245, -0.098); scr.rotation.x = -0.35; reg.add(scr);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const k = box(0.05, 0.03, 0.05, [M.plasticRed, M.plasticYellow, M.plasticWhite, M.plasticBlue][(i + j) % 4]); k.position.set(-0.12 + i * 0.08, 0.275, 0.06 + j * 0.065); reg.add(k); }
  const drawer = box(0.36, 0.05, 0.03, M.brass); drawer.position.set(0, 0.08, 0.185); reg.add(drawer);
  g.add(reg);
  // coin jar
  const jar = mkJar(M); jar.position.set(0.78, ch + 0.075, 0.74); jar.scale.setScalar(1.05); g.add(jar);
  // tape rolls stack
  const tr = grp(); tr.position.set(1.16, ch + 0.075, 0.7);
  for (let i = 0; i < 3; i++) { const t = mkTapeRoll(M); t.position.set((i % 2) * 0.04, i * 0.05, (i % 2) * 0.03); t.rotation.y = i * 0.7; tr.add(t); }
  g.add(tr);
  // bottles (3 standing) right back + tins
  for (const [x, z, s] of [[1.42, 0.86, 1.0], [1.54, 0.76, 0.95], [1.36, 0.98, 0.9]]) { const b = mkBottle(M); b.position.set(x, ch + 0.075, z); b.scale.setScalar(s); g.add(b); }
  // cartons stack on the right-front corner
  const ct1 = mkCarton(M, 'ЛАПША', '#d9a322', '#401a08'); ct1.position.set(1.52, ch + 0.075, 0.55); ct1.rotation.y = -0.25; g.add(ct1);
  const ct2 = mkCarton(M, 'ЧАЙ', '#2a8a6a', '#fff3d6'); ct2.position.set(1.53, ch + 0.075 + 0.2, 0.55); ct2.rotation.y = 0.2; g.add(ct2);
  // boots pair (left-front) — hero goods for the "ботинки" line: back on counter left-of-centre
  const bL = mkBoot(M, 1); bL.position.set(-0.62, ch + 0.075, 0.72); bL.rotation.y = 0.15; g.add(bL);
  const bR = mkBoot(M, -1); bR.position.set(-0.44, ch + 0.075, 0.78); bR.rotation.y = 0.36; g.add(bR);
  // a tin can + opened can on the far left
  const can1 = mkCan(M, 'ТУШЁНКА', '#2a6b3a'); can1.position.set(-0.82, ch + 0.075, 0.66); g.add(can1);
  const can2 = mkCan(M, 'СУП', '#c98a1e'); can2.position.set(-0.9, ch + 0.075 + 0.108, 0.68); can2.rotation.y = 0.4; g.add(can2);
  // oil rag + wrench on counter
  const rag2 = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshStandardMaterial({ map: mkTex((() => { const [c, x] = cvs(128, 128); x.fillStyle = '#4b4338'; x.fillRect(0, 0, 128, 128); const rr = rng(5); for (let i = 0; i < 40; i++) { x.strokeStyle = i % 2 ? 'rgba(0,0,0,0.3)' : 'rgba(200,180,150,0.15)'; x.lineWidth = 2 + rr() * 4; x.beginPath(); x.moveTo(rr() * 128, rr() * 128); x.lineTo(rr() * 128, rr() * 128); x.stroke(); } return c; })()), roughness: 0.9 })); rag2.rotation.x = -Math.PI / 2; rag2.rotation.z = 0.4; rag2.position.set(-0.98, ch + 0.08, 0.96); g.add(rag2);
  // hero pistol lying FLAT on its side on the counter, silhouette readable from the front
  const pistol = grp();
  const pistolModel = mkPistol(M); pistolModel.rotation.x = -Math.PI / 2; pistol.add(pistolModel);
  pistol.position.set(0.30, ch + 0.075 + 0.032, 1.02); pistol.rotation.y = -0.24; pistol.scale.setScalar(1.45); g.add(pistol);
  // hero bundle (rag -> envelope -> list)
  const bundle = mkBundle(M, ART.envelopeCanvas(), ART.ragCanvas(), ART.listCanvas());
  // lie flat on the counter: rotate so the envelope front (+z) faces up toward camera-ish
  const bundleRoot = grp(); bundleRoot.position.set(-0.02, ch + 0.08, 0.84); bundleRoot.add(bundle.root);
  bundle.root.rotation.x = -Math.PI / 2 + 0.42; bundle.root.scale.setScalar(0.62); bundle.root.position.y = 0;
  g.add(bundleRoot);

  // ---- floor clutter beside the counter: crates, boxes, bucket, mop ----
  const crate1 = mkCrate(M, 0.52, 0.3, 0.36, 'red'); crate1.position.set(2.12, 0, 0.55); crate1.rotation.y = -0.15; g.add(crate1);
  const crate2 = mkCrate(M, 0.52, 0.3, 0.36, 'yellow'); crate2.position.set(2.14, 0.32, 0.55); crate2.rotation.y = 0.1; g.add(crate2);
  for (let i = 0; i < 3; i++) { const b = mkBottle(M); b.position.set(2.04 + i * 0.075, 0.345, 0.5 + (i % 2) * 0.06); b.rotation.z = 0.05 * i; g.add(b); }
  const boxA = mkCardboardBox(M, 0.44, 0.34, 0.36, '2196', { bg: '#6a4520', fg: '#f3e2c2' }); boxA.position.set(-2.2, 0, 0.42); boxA.rotation.y = 0.25; g.add(boxA);
  const boxB = mkCardboardBox(M, 0.38, 0.28, 0.3, 'ВОДА 24', { bg: '#165a9a', fg: '#fff' }); boxB.position.set(-2.22, 0.345, 0.4); boxB.rotation.y = -0.18; g.add(boxB);
  const crate3 = mkCrate(M, 0.46, 0.26, 0.32, 'blue'); crate3.position.set(-2.62, 0, -0.2); crate3.rotation.y = 0.42; g.add(crate3);
  // bucket + mop
  const bucket = cyl(0.15, 0.12, 0.28, 16, M.plasticBlue); bucket.position.set(2.72, 0.14, 0.05); g.add(bucket);
  const mop = grp(); mop.position.set(2.84, 0, -0.12); mop.rotation.z = -0.22;
  const mopPole = cyl(0.016, 0.016, 1.5, 8, M.wood); mopPole.position.y = 0.78; mop.add(mopPole);
  const mopHead = box(0.26, 0.1, 0.14, M.paper); mopHead.position.y = 0.06; mop.add(mopHead); g.add(mop);

  // a cat bowl? a small radio on shelf left
  const radio = box(0.3, 0.2, 0.14, M.plasticRed); radio.position.set(-1.95, 2.49 + 0.13, shelfZ + 0.02); g.add(radio);
  const ant = cyl(0.008, 0.008, 0.3, 6, M.steel); ant.position.set(-1.82, 2.49 + 0.3, shelfZ); ant.rotation.z = -0.4; g.add(ant);

  // rain-streaked front glass? (subtle vertical glass strip on right edge)
  detailKiosk(g, M, G);
  return { group: g, bundle, pistol, jar, clock: clk };
}

// =====================================================================
// KIOSK EXTERIOR (street level of layer 0)
// =====================================================================
export function makeKioskExt(M, G, makeTower) {
  const g = grp();
  const r = rng(4242);
  // ground: wet asphalt street + puddles
  // wet asphalt via splatting: aggregate asphalt + mirror puddle pools + scuffed paint/grime
  const streetMask = (gg, w, h) => {
    gg.fillStyle = 'rgb(255,0,0)'; gg.fillRect(0, 0, w, h);
    const rr = rng(9090);
    for (let k = 0; k < 26; k++) {
      const cx = rr() * w, cy = h * (0.42 + rr() * 0.36), rx = 18 + rr() * 70, ry = 8 + rr() * 34;
      const gr = gg.createRadialGradient(cx, cy, 0, cx, cy, rx);
      gr.addColorStop(0, 'rgba(0,255,0,0.95)'); gr.addColorStop(0.55, 'rgba(0,255,0,0.55)'); gr.addColorStop(1, 'rgba(0,255,0,0)');
      gg.fillStyle = gr; gg.save(); gg.translate(cx, cy); gg.scale(1, ry / rx); gg.beginPath(); gg.arc(0, 0, rx, 0, 6.3); gg.fill(); gg.restore();
    }
    for (let k = 0; k < 16; k++) { // scuffed paint / kerb grime (blue)
      const cx = rr() * w, cy = h * (0.3 + rr() * 0.5), rx = 14 + rr() * 46, ry = 4 + rr() * 12;
      const gr = gg.createRadialGradient(cx, cy, 0, cx, cy, rx);
      gr.addColorStop(0, 'rgba(0,0,255,0.7)'); gr.addColorStop(1, 'rgba(0,0,255,0)');
      gg.fillStyle = gr; gg.save(); gg.translate(cx, cy); gg.scale(1, ry / rx); gg.beginPath(); gg.arc(0, 0, rx, 0, 6.3); gg.fill(); gg.restore();
    }
  };
  const streetMat = splatMat('extStreet', {
    layers: [
      { painter: SPLAT_PAINT.asphalt, normalStrength: 2.2, scale: 22 },
      { painter: SPLAT_PAINT.puddle, normalStrength: 0.5, scale: 9 },
      { painter: SPLAT_PAINT.wornPaint, normalStrength: 1.8, scale: 13 },
    ],
    mask: streetMask, rough: [0.72, 0.06, 0.8], metalness: 0.0, normalScale: 0.7, tint: '#d8d4e4', env: 0.7,
  });
  const street = plane(60, 60, streetMat); street.rotation.x = -Math.PI / 2; street.position.y = 0; g.add(street);
  // puddles: glossy rain pools that catch the neon instead of black holes
  const puddleMat = new THREE.MeshStandardMaterial({ color: '#33456e', roughness: 0.08, metalness: 0.45, emissive: '#101a2e', emissiveIntensity: 0.6 });
  for (const [x, z, w, d, rot] of [[0.6, 3.4, 2.6, 1.1, 0.2], [-2.4, 4.6, 1.8, 0.7, -0.3], [2.4, 2.2, 1.3, 0.6, 0.6], [0.2, 6.2, 2.2, 0.8, 0.05]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(1, 28), puddleMat); p.rotation.x = -Math.PI / 2; p.rotation.z = rot; p.scale.set(w / 2, d / 2, 1); p.position.set(x, 0.014, z); g.add(p); }
  // kiosk building body: front at z=0.9, back at z=-1.6, width 4.4, height 3.0
  const K = grp(); K.position.set(0, 0, -0.5);
  const kBody = box(4.4, 3.0, 2.6, M.metal); kBody.position.y = 1.5; K.add(kBody);
  const kRoof = box(4.7, 0.16, 2.9, M.darkSteel); kRoof.position.y = 3.08; K.add(kRoof);
  // serving window: warm diorama of the shop interior (shelves, stock rows, price tags, hanging lamp)
  const winW = 3.3, winY0 = 1.045, winH = 1.15, winZ = 1.302;
  const winBg = (() => { const [c, x] = cvs(768, 288); const gr = x.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#f0b055'); gr.addColorStop(0.45, '#c0742f'); gr.addColorStop(1, '#6e3c18'); x.fillStyle = gr; x.fillRect(0, 0, 768, 288);
    x.fillStyle = 'rgba(70,34,10,0.4)'; for (let i = 1; i < 5; i++) x.fillRect(i * 154 - 3, 0, 6, 288); x.fillRect(0, 0, 768, 14); x.fillRect(0, 270, 768, 18);
    const rr = rng(818); for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(255,225,160,${0.05 + rr() * 0.08})`; x.fillRect(rr() * 768, rr() * 288, 30 + rr() * 60, 4); } return c; })();
  const winBack = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: mkTex(winBg, { repeat: false }) })); winBack.position.set(0, winY0 + winH / 2, winZ); K.add(winBack);
  // two timber shelves with real stock in front of the glowing back panel
  const winStock = [];
  for (const sy of [1.50, 1.84]) { const sh = box(winW - 0.08, 0.03, 0.085, M.wood); sh.position.set(0, sy - 0.015, winZ + 0.05); K.add(sh); const lip = box(winW - 0.08, 0.05, 0.012, M.plasticYellow); lip.position.set(0, sy - 0.02, winZ + 0.095); K.add(lip); }
  const wBottle = () => mkBottle(M), wCan = (t, c) => mkCan(M, t, c), wCarton = (t, bg, fg) => mkCarton(M, t, bg, fg), wTape = () => mkTapeRoll(M);
  const winRows = [
    { y: 1.50, items: [[wCarton, 'ЛАПША', '#d9a322', '#401a08'], [wBottle], [wBottle], [wCan, 'ЕДА', '#b8322a'], [wBottle], [wTape], [wCarton, 'ЧАЙ', '#2a8a6a', '#fff3d6'], [wBottle], [wBottle], [wCan, 'СУП', '#c98a1e'], [wBottle], [wCan, 'ТУШЁНКА', '#2a6b3a'], [wCarton, 'САХАР', '#8a5a9a', '#fff']] },
    { y: 1.84, items: [[wCan, 'СУП', '#c98a1e'], [wBottle], [wCan, 'ЕДА', '#b8322a'], [wCarton, 'ЧАЙ', '#2a8a6a', '#fff3d6'], [wBottle], [wBottle], [wTape], [wCarton, 'ЛАПША', '#d9a322', '#401a08'], [wBottle], [wCan, 'ТУШЁНКА', '#2a6b3a'], [wBottle], [wBottle], [wCan, 'ЕДА', '#b8322a']] },
  ];
  const wr = rng(6161);
  for (const row of winRows) {
    const n = row.items.length, x0 = -winW / 2 + 0.12, dx = (winW - 0.24) / (n - 1);
    row.items.forEach((it, i) => {
      const [fn, ...a] = it; const o = fn(...a);
      o.position.set(x0 + i * dx + (wr() - 0.5) * 0.03, row.y, winZ + 0.075 + (i % 2) * 0.012); o.rotation.y = (wr() - 0.5) * 0.9; o.scale.setScalar(0.86); K.add(o); winStock.push(o);
    });
  }
  // tiny price tags on the shelf lips
  for (const [t, x, y] of [['ВОДА 5', -1.05, 1.445], ['ЕДА 12', -0.05, 1.445], ['ИЗОЛЕНТА 8', 0.55, 1.445], ['БОТИНКИ 40', 1.1, 1.785], ['ЧАЙ 9', -0.45, 1.785]]) {
    const tg = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.085), new THREE.MeshBasicMaterial({ map: mkTex(ART.labelCanvas(t, { w: 512, h: 144, bg: '#f4ecd8', fg: '#241a12', border: '#241a12', bw: 10, px: 78 }), { repeat: false }) })); tg.position.set(x, y, winZ + 0.103); K.add(tg);
  }
  // warm strip lamp under the window head + window frame
  const winLamp = box(2.6, 0.035, 0.05, G.warm); winLamp.position.set(0, 2.16, winZ + 0.1); K.add(winLamp);
  const winLampH = box(2.7, 0.06, 0.1, M.darkSteel); winLampH.position.set(0, 2.195, winZ + 0.09); K.add(winLampH);
  const winFrameT = box(3.5, 0.1, 0.14, M.darkSteel); winFrameT.position.set(0, 2.24, 1.32); K.add(winFrameT);
  const winFrameB = box(3.5, 0.3, 0.2, M.wood); winFrameB.position.set(0, 1.0, 1.38); K.add(winFrameB);
  for (const s of [-1, 1]) { const fp = box(0.12, 1.5, 0.16, M.darkSteel); fp.position.set(s * 1.72, 1.55, 1.32); K.add(fp); }
  // a mullion in the middle of the window + rivets on the frame
  const mull = box(0.06, 1.12, 0.05, M.darkSteel); mull.position.set(-0.5, 1.62, winZ + 0.1); K.add(mull);
  for (let i = 0; i < 7; i++) { const rv = sph(0.016, 6, 5, M.steel); rv.position.set(-1.5 + i * 0.5, 2.24, 1.395); K.add(rv); }
  // goods on the outside ledge (jar of coins, cans, a folded rag)
  const lJar = mkJar(M); lJar.position.set(0.92, 1.06, 1.5); lJar.scale.setScalar(0.9); K.add(lJar);
  for (const [x, t, c] of [[0.48, 'СУП', '#c98a1e'], [0.33, 'ЕДА', '#b8322a']]) { const cn = mkCan(M, t, c); cn.position.set(x, 1.06, 1.52); K.add(cn); }
  const lTape = mkTapeRoll(M); lTape.position.set(-1.25, 1.06, 1.5); K.add(lTape); const lTape2 = mkTapeRoll(M); lTape2.position.set(-1.23, 1.11, 1.515); K.add(lTape2);
  // counter ledge outside
  const ledge = box(3.4, 0.08, 0.34, M.wood); ledge.position.set(0, 1.02, 1.52); K.add(ledge);
  // awning (striped, sloped) + huge sign
  const awnCanvas = (() => { const [c, x] = cvs(512, 128); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#c9342c' : '#f2ead8'; x.fillRect(i * 32, 0, 32, 128); } x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 104, 512, 24); return c; })();
  const awnMat = new THREE.MeshStandardMaterial({ map: mkTex(awnCanvas, { repeat: true, rx: 2, ry: 1 }), roughness: 0.85 });
  const awning = box(4.5, 0.07, 0.95, awnMat); awning.position.set(0, 2.42, 1.72); awning.rotation.x = 0.32; K.add(awning);
  const awnFront = box(4.5, 0.3, 0.05, awnMat); awnFront.position.set(0, 2.22, 2.14); K.add(awnFront);
  // neon sign on roof "ЛАРЁК 24"
  const signBack = box(4.3, 1.12, 0.14, M.darkSteel); signBack.position.set(0, 3.72, 0.9); K.add(signBack);
  for (const s of [-1.6, 1.6]) { const post = box(0.08, 0.3, 0.08, M.darkSteel); post.position.set(s, 3.2, 0.9); K.add(post); }
  const signFace = gplane(4.0, 0.78, ART.neonCanvas('ЛАРЁК 24', '#ffd45c', { bg: '#120d18', border: '#ffcf5a', w: 1024, h: 200, px: 150, pad: 0.9 })); signFace.position.set(0, 3.82, 0.98); K.add(signFace);
  const signSub = gplane(3.7, 0.22, ART.neonCanvas('ВОДА • ЕДА • ИЗОЛЕНТА • БОТИНКИ', '#5ff2ff', { bg: '#0c0a14', w: 1024, h: 64, px: 52 })); signSub.position.set(0, 3.3, 0.985); K.add(signSub);
  // small roofline details: gutter, corner brackets, cable from the sign down the wall
  const gutter = box(4.5, 0.07, 0.09, M.rust); gutter.position.set(0, 3.12, 1.42); K.add(gutter);
  for (const s of [-1.9, 1.9]) { const gl = box(0.12, 0.2, 0.12, M.rust); gl.position.set(s, 3.2, 1.36); K.add(gl); }
  g.add(tube([[-1.7, 3.98, 0.9], [-2.02, 3.9, 1.1], [-2.16, 3.2, 1.38], [-2.12, 2.5, 1.42]], 0.025, M.rubber, 14));
  // side decal + pipes + AC unit + satellite dish
  const p1 = meshPlane(0.6, 0.85, ART.posterLayerCanvas()); p1.position.set(2.206, 1.9, 0.3); p1.rotation.y = Math.PI / 2; K.add(p1);
  const p2 = meshPlane(0.6, 0.8, ART.posterTopCanvas()); p2.position.set(-2.206, 1.9, 0.2); p2.rotation.y = -Math.PI / 2; K.add(p2);
  const pipe = STR(0.05);
  K.add(pipe([2.15, 0, 0.6], [2.15, 3.06, 0.6], M.rust, 0.055), pipe([2.05, 0, 0.8], [2.05, 3.06, 0.8], M.copper, 0.035));
  const ac = box(0.6, 0.42, 0.3, M.plasticWhite); ac.position.set(-1.5, 3.38, 0.2); K.add(ac);
  const dish = sph(0.32, 14, 8, M.plasticWhite); dish.scale.set(1, 0.35, 1); dish.position.set(1.3, 3.42, -0.4); dish.rotation.x = -0.6; K.add(dish);
  g.add(K);
  // street furniture: lamp posts, bins, crates, pipes
  for (const [x, z] of [[-3.2, 2.2], [3.4, 3.4]]) {
    const pole = cyl(0.06, 0.09, 4.6, 10, M.darkSteel); pole.position.set(x, 2.3, z); g.add(pole);
    const arm = box(0.9, 0.06, 0.06, M.darkSteel); arm.position.set(x + (x < 0 ? 0.4 : -0.4), 4.55, z); g.add(arm);
    const head = box(0.34, 0.08, 0.18, M.darkSteel); head.position.set(x + (x < 0 ? 0.82 : -0.82), 4.5, z); g.add(head);
    const glow = box(0.28, 0.03, 0.14, G.warm); glow.position.set(x + (x < 0 ? 0.82 : -0.82), 4.45, z); g.add(glow);
  }
  const bin = cyl(0.28, 0.24, 0.8, 14, M.rust); bin.position.set(-2.9, 0.4, 1.4); g.add(bin);
  const binLid = cyl(0.3, 0.3, 0.06, 14, M.darkSteel); binLid.position.set(-2.9, 0.83, 1.4); binLid.rotation.z = 0.2; g.add(binLid);
  // overhead cables
  const cab = (a, b, sag, mat) => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * sag, lerp(a[2], b[2], t)]); } g.add(tube(pts, 0.025, mat, 24)); };
  cab([-6, 5.2, -2], [6, 5.6, -3], 0.9, M.rubber); cab([-5, 6.0, 1], [5.5, 5.4, -1], 0.7, M.rubber); cab([-3.2, 4.6, 2.2], [3.4, 4.6, 3.4], 0.5, M.copper);
  // distant towers (far layer, cooler) + mid buildings
  // shape-grammar skyline: every distant tower is built from setback tiers, cornice slabs, corner
  // pilasters, roof tanks / AC boxes / crowns, spires and service pipes — with per-tier facade
  // canvases (window rhythm, lit/unlit variation, sills, string courses, silhouettes inside windows).
  const nightPal = ['#ffd27a', '#ffbe5a', '#ffe7b0', '#7fe6ff', '#ff8fc0'];
  for (const [x, z, w, h, d, seed, opt] of [[-8, -9, 6, 26, 6, 11, { lit: 0.45 }], [7, -12, 7, 34, 7, 12, { lit: 0.5 }], [-2, -18, 8, 44, 8, 13, { lit: 0.4, pal: ['#ffd27a', '#ffbe5a', '#7fe6ff'] }], [14, -20, 9, 52, 8, 14, { lit: 0.45 }], [-15, -16, 9, 38, 8, 15, { lit: 0.4 }], [1, -30, 12, 70, 10, 16, { lit: 0.35 }], [-24, -6, 7, 22, 8, 17, { lit: 0.4 }], [24, -5, 8, 24, 8, 18, { lit: 0.4 }]]) {
    const t = grammarTower({ w, h, d, seed, style: 'ext', detail: 'far', lit: opt.lit ?? 0.42, pal: opt.pal || nightPal,
      base: '#131a2e', top: '#1a2440', bottom: '#0c1220', side: '#161d30', trim: '#3a4a6a', trimCss: 'rgba(120,160,220,0.55)', frame: 'rgba(6,8,16,0.8)',
      cols: 1.35, rows: 1.05, spire: 1.8 + (seed % 3), spireCol: seed % 2 ? '#ff6a5a' : '#5ff2ff', sign: true, signMat: seed % 2 ? G.neonCyan : G.neonPink, balconies: false });
    t.position.set(x, 0, z); g.add(t);
  }
  // mid building flank left with big neon vertical sign
  const bL = makeTower(5, 13, 5, 31, { lit: 0.45, cols: 5, rows: 14 }); bL.position.set(-7.5, 0, 1.5); g.add(bL);
  const bR = makeTower(5, 11, 5, 32, { lit: 0.5, cols: 5, rows: 12 }); bR.position.set(7.6, 0, 2.4); g.add(bR);
  const n1 = gplane(1.1, 3.2, ART.neonCanvas('МЕСТО', '#ffcf5a', { bg: '#170f1c', border: '#ffcf5a', w: 320, h: 1024, px: 150, pad: 0.9 })); n1.position.set(-4.96, 6.4, 2.2); n1.rotation.y = Math.PI / 2 - 0.15; g.add(n1);
  const n2 = gplane(1.0, 3.0, ART.neonCanvas('УЧЁТ', '#5ff2ff', { bg: '#0c1420', border: '#5ff2ff', w: 320, h: 1024, px: 150, pad: 0.9 })); n2.position.set(5.06, 5.6, 3.0); n2.rotation.y = -Math.PI / 2 + 0.15; g.add(n2);
  // giant vertical neon in the distance "2196"
  const n3 = gplane(2.2, 7.5, ART.neonCanvas('2196', '#ff4f9a', { bg: 'rgba(8,6,16,0.0)', w: 384, h: 1024, px: 210, pad: 0.96, transparent: true })); n3.position.set(1.5, 17, -13.8); g.add(n3);
  detailKioskExt(g, M, G);
  return { group: g };
}
