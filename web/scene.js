// «2196: три слоя, ларёк и пистолет» — 2D doodle cast in detailed 3D sets, 1080×1920 @ 60 fps.
// Crisp render: MSAA only, no grain / SSAO / DOF / bloom / haze / FXAA. One fixed framing per
// plan (slow continuous dolly inside a plan, cuts only at plan boundaries). Sound: voice + SFX.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, clamp, smooth, lerp, FONT, drawFitted, wrapFitted, fitText, grp, box, cyl, sph } from './base2196.js';
import * as ART from './art2196.js';
import { makeMats, mkPistol } from './props2196.js';
import { makeKiosk, makeKioskExt, makeTower } from './sets2196.js';
import { makeCity, makePits } from './worldA2196.js';
import { makeFactory, makeTop, makeAccounting } from './worldB2196.js';
import { drawCast, POSE, EXPR } from './cast2196.js';
import { talkShape } from './lipsync.js';
import { buildEnvs, tuneEnvIntensity } from './env2196.js';
import { cloudSkyTexture, nightSkyTexture } from './sky2196.js';
const blinkAt = (f, seed) => ((f + seed * 97) % 211) < 6;
import { CAPS } from './captions.js';
import { WORDS } from './words.js';
import { makeRig } from './cinema.js';
import { SHOTS, FPS, TOTAL, CHOICE_START, TALK_LINES } from './shots2196.js';

const W = 1080, H = 1920;
const QA = new URLSearchParams(location.search).has('qa');
const GW = QA ? 540 : W, GH = QA ? 960 : H;
const glCanvas = document.getElementById('gl');
glCanvas.width = GW; glCanvas.height = GH;
const outCanvas = document.getElementById('c');
const outG = outCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(GW, GH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;

const scene = new THREE.Scene();
scene.fog = null;
const camera = new THREE.PerspectiveCamera(56, W / H, 0.05, 500);

// ---- lights: one shadow-casting key + hemisphere + rim fill + 3 practicals (per-set presets) ----
const hemi = new THREE.HemisphereLight('#cfe2f4', '#6a5a7a', 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe2b8', 2.4);
key.castShadow = true;
key.shadow.mapSize.set(QA ? 1024 : 2048, QA ? 1024 : 2048);
key.shadow.camera.near = 0.5; key.shadow.camera.far = 60;
key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 1.2;
scene.add(key, key.target);
const rimL = new THREE.DirectionalLight('#9a7cff', 1.0); scene.add(rimL, rimL.target);
const pA = new THREE.PointLight('#ffb35a', 0, 12, 1.7); scene.add(pA);
const pB = new THREE.PointLight('#ff8a4a', 0, 14, 1.7); scene.add(pB);
const pC = new THREE.PointLight('#5ff2ff', 0, 16, 1.7); scene.add(pC);

// ---- build the world once ----
const { M, G } = makeMats();
const sets = {
  kiosk: makeKiosk(M, G),
  kioskExt: makeKioskExt(M, G, makeTower),
  city: makeCity(M, G),
  pits: makePits(M, G),
  factory: makeFactory(M, G),
  top: makeTop(M, G),
  accounting: makeAccounting(M, G),
};
for (const s of Object.values(sets)) scene.add(s.group);
function showOnly(name) { for (const n in sets) sets[n].group.visible = (n === name); }
// PMREM image-based lighting per set (built once): metals, glass and wet surfaces pick up the
// set's practical lights as coloured reflections; matte materials only get a quiet fill.
const ENVS = buildEnvs(renderer);
for (const s of Object.values(sets)) tuneEnvIntensity(s.group);

// ---- gradient backgrounds (crisp painterly skies, no textures fetching) ----
function gradBg(stops) {
  const [c, g] = cvs(64, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  for (const [p, col] of stops) gr.addColorStop(p, col);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  return mkTex(c, { repeat: false });
}
const BG = {
  kiosk: new THREE.Color('#171226'),
  kioskExt: nightSkyTexture({ mode: 'street', glowAz: -0.9 }), // baked starfield + milky way + lit cloud banks
  city: nightSkyTexture({ mode: 'city', glowAz: -1.2 }),      // + horizon porthole band of the megastructure
  pits: gradBg([[0, '#0c0812'], [0.35, '#2a1010'], [0.62, '#5a1e0c'], [0.85, '#c2491a'], [1, '#ff8a2a']]),
  factory: gradBg([[0, '#0a1622'], [0.5, '#173244'], [1, '#0c1a26']]),
  top: cloudSkyTexture(), // ray-marched volumetric golden-hour sky (baked once on CPU)
  accounting: gradBg([[0, '#0c0c14'], [0.5, '#1c1420'], [1, '#120c12']]),
};

function applyLight(shot) {
  const set = shot.set, look = shot.look;
  const fx = look[0], fy = look[1], fz = look[2];
  scene.background = BG[set] || BG.kiosk;
  scene.environment = ENVS[set] || null;
  pA.intensity = 0; pB.intensity = 0; pC.intensity = 0;
  rimL.color.set('#9a7cff'); rimL.intensity = 0.7;
  let ext = 6;
  if (set === 'kiosk') {
    hemi.color.set('#ffe0cc'); hemi.groundColor.set('#5a4a80'); hemi.intensity = 0.55;
    key.color.set('#ffe4c0'); key.intensity = 2.3;
    key.position.set(fx - 3.2, fy + 5.2, fz + 5.8); key.target.position.set(fx, fy - 0.1, fz); key.target.updateMatrixWorld();
    rimL.color.set('#8f7cff'); rimL.intensity = 1.15;
    rimL.position.set(fx + 4.2, fy + 3.4, fz - 4.6); rimL.target.position.set(fx, fy, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ffb35a'); pA.position.set(0.25, 2.12, 0.62); pA.intensity = 14; pA.distance = 9; pA.decay = 1.6;
    pB.color.set('#5ff2ff'); pB.position.set(-1.2, 2.5, -1.55); pB.intensity = 4.5; pB.distance = 6; pB.decay = 1.8;
    ext = 4.2;
  } else if (set === 'kioskExt') {
    hemi.color.set('#5a66b8'); hemi.groundColor.set('#2a1a3a'); hemi.intensity = 0.62;
    key.color.set('#ffb070'); key.intensity = 1.5;
    key.position.set(fx - 4, fy + 7, fz + 7); key.target.position.set(fx, 1.6, fz); key.target.updateMatrixWorld();
    rimL.color.set('#6a7cff'); rimL.intensity = 0.5;
    rimL.position.set(fx + 5, fy + 6, fz - 8); rimL.target.position.set(fx, 1.5, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ffcf7a'); pA.position.set(0, 1.7, 1.9); pA.intensity = 26; pA.distance = 9; pA.decay = 1.7;
    pB.color.set('#ff4f9a'); pB.position.set(0, 3.6, 1.0); pB.intensity = 9; pB.distance = 8; pB.decay = 1.8;
    ext = 9;
  } else if (set === 'city') {
    hemi.color.set('#6a5ab8'); hemi.groundColor.set('#3a1a2a'); hemi.intensity = 0.75;
    key.color.set('#ffd0a0'); key.intensity = 1.5;
    key.position.set(fx - 6, fy + 9, fz + 12); key.target.position.set(fx, fy, fz); key.target.updateMatrixWorld();
    rimL.color.set('#ff7a4a'); rimL.intensity = 0.55;
    pA.color.set('#5ff2ff'); pA.position.set(0, 9, -1.2); pA.intensity = 12; pA.distance = 12; pA.decay = 1.6;
    pB.color.set('#ff8a2a'); pB.position.set(0, -6, -1.0); pB.intensity = 30; pB.distance = 14; pB.decay = 1.6;
    ext = 16;
  } else if (set === 'pits') {
    hemi.color.set('#8a5a6a'); hemi.groundColor.set('#5a2410'); hemi.intensity = 0.6;
    key.color.set('#ffb070'); key.intensity = 2.2;
    key.position.set(fx - 3, fy + 6, fz + 6); key.target.position.set(fx, fy, fz); key.target.updateMatrixWorld();
    rimL.color.set('#ff5a2a'); rimL.intensity = 1.4;
    rimL.position.set(fx + 4, fy + 2, fz - 6); rimL.target.position.set(fx, fy, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ff7a2a'); pA.position.set(0.2, 0.6, -2.2); pA.intensity = 16; pA.distance = 9; pA.decay = 1.6;
    ext = 7;
  } else if (set === 'factory') {
    hemi.color.set('#a8d8f0'); hemi.groundColor.set('#3a4a5a'); hemi.intensity = 0.62;
    key.color.set('#ffe8cc'); key.intensity = 2.0;
    key.position.set(fx - 3, fy + 6, fz + 7); key.target.position.set(fx, fy - 0.2, fz); key.target.updateMatrixWorld();
    rimL.color.set('#4fd8ff'); rimL.intensity = 1.3;
    rimL.position.set(fx + 5, fy + 4, fz - 5); rimL.target.position.set(fx, fy, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ffd48a'); pA.position.set(0, 6.4, -1.4); pA.intensity = 22; pA.distance = 12; pA.decay = 1.6;
    pC.color.set('#4fd8ff'); pC.position.set(0, 4.6, -5.2); pC.intensity = 20; pC.distance = 12; pC.decay = 1.6;
    ext = 8;
  } else if (set === 'top') {
    hemi.color.set('#ffe0d0'); hemi.groundColor.set('#6a4a8a'); hemi.intensity = 0.85;
    key.color.set('#ffd89a'); key.intensity = 2.6;
    key.position.set(fx - 5, fy + 7, fz + 6); key.target.position.set(fx, fy, fz - 0.5); key.target.updateMatrixWorld();
    rimL.color.set('#ff9a6a'); rimL.intensity = 1.5;
    rimL.position.set(fx + 4, fy + 3, fz - 6); rimL.target.position.set(fx, fy, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ffcf6a'); pA.position.set(0, 2.6, -1.2); pA.intensity = 16; pA.distance = 10; pA.decay = 1.6;
    ext = 8;
  } else if (set === 'accounting') {
    hemi.color.set('#c8b8d8'); hemi.groundColor.set('#3a2a3a'); hemi.intensity = 0.55;
    key.color.set('#ffe4d0'); key.intensity = 2.1;
    key.position.set(fx - 3, fy + 6, fz + 6); key.target.position.set(fx, fy, fz); key.target.updateMatrixWorld();
    rimL.color.set('#ff4a4a'); rimL.intensity = 1.3;
    rimL.position.set(fx + 4, fy + 4, fz - 5); rimL.target.position.set(fx, fy, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ff5040'); pA.position.set(-2.3, 1.8, -0.3); pA.intensity = 12; pA.distance = 7; pA.decay = 1.6;
    pC.color.set('#ffd9a0'); pC.position.set(0, 6.2, -0.6); pC.intensity = 26; pC.distance = 12; pC.decay = 1.6;
    ext = 7;
  }
  const sc = key.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.5; sc.far = 40;
  sc.updateProjectionMatrix();
}

// ---- 2D actor cards ----
const ACTOR_H = 1.95, ACTOR_W = 1.95 * 0.9;
const ACTOR_PLANE_GEO = new THREE.PlaneGeometry(ACTOR_W, ACTOR_H);
const SHADOW_GEO = new THREE.CircleGeometry(0.36, 20);
const SHADOW_MAT = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false });
const cardCache = new Map();
function actorCard(key) {
  if (!cardCache.has(key)) {
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 1000;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, depthWrite: true });
    cardCache.set(key, { cv, g: cv.getContext('2d'), tex, mat });
  }
  return cardCache.get(key);
}
let AUDIT_FAST = false;
function mkActorCard(who, state, f, slot) {
  const card = actorCard(who + slot);
  if (!AUDIT_FAST) {
    card.g.setTransform(1, 0, 0, 1, 0, 0);
    card.g.clearRect(0, 0, 900, 1000);
    drawCast(card.g, who, state, f);
    card.tex.needsUpdate = true;
  }
  const g = new THREE.Group();
  const plane = new THREE.Mesh(ACTOR_PLANE_GEO, card.mat);
  plane.position.y = ACTOR_H / 2; g.add(plane);
  const sh = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
  return g;
}
const pool = new Map();
function getActor(key) { if (!pool.has(key)) { const g = new THREE.Group(); g.userData.isActor = true; scene.add(g); pool.set(key, g); } return pool.get(key); }
const tmpV = new THREE.Vector3();

// Acting helpers: pose / expression / look keys are blended over a short ease window so hands,
// held props and faces never teleport between keys (syllable lip-sync lives in lipsync.js).
function poseAt(keys, sec, fallbackName, win = 0.28) {
  if (!Array.isArray(keys) || !keys.length) { const p = POSE[fallbackName] || POSE.hang; return { name: fallbackName, R: p.R, L: p.L }; }
  let idx = -1; for (let i = 0; i < keys.length; i++) if (sec >= keys[i][0]) idx = i;
  if (idx < 0) { const n = keys[0][1]; const p = POSE[n] || POSE.hang; return { name: n, R: p.R, L: p.L }; }
  const n = keys[idx][1], p = POSE[n] || POSE.hang;
  if (idx === 0) return { name: n, R: p.R, L: p.L };
  const pn = keys[idx - 1][1], pp = POSE[pn] || POSE.hang, t = keys[idx][0];
  const k = smooth(clamp((sec - t) / win));
  if (k >= 1) return { name: n, R: p.R, L: p.L };
  const mix = (A, B) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
  return { name: n, R: mix(pp.R, p.R), L: mix(pp.L, p.L) };
}
function exprAt(keys, sec, fallback, win = 0.26) {
  if (!Array.isArray(keys) || !keys.length) return EXPR[fallback] || EXPR.neutral;
  let idx = -1; for (let i = 0; i < keys.length; i++) if (sec >= keys[i][0]) idx = i;
  if (idx <= 0) return EXPR[idx < 0 ? keys[0][1] : keys[0][1]] || EXPR.neutral;
  const cur = EXPR[keys[idx][1]] || EXPR.neutral, prev = EXPR[keys[idx - 1][1]] || EXPR.neutral, t = keys[idx][0];
  const k = smooth(clamp((sec - t) / win));
  if (k >= 1) return cur;
  const out = { ...prev };
  for (const key of new Set([...Object.keys(prev), ...Object.keys(cur)])) {
    const a = prev[key], b = cur[key];
    if (typeof b === 'number') out[key] = lerp(typeof a === 'number' ? a : b, b, k);
    else out[key] = k >= 0.5 ? b : a;
  }
  return out;
}
function numAt(keys, sec, fallback, win = 0.24) {
  if (!Array.isArray(keys) || !keys.length) return fallback;
  let idx = -1; for (let i = 0; i < keys.length; i++) if (sec >= keys[i][0]) idx = i;
  if (idx <= 0) return idx < 0 ? keys[0][1] : keys[0][1];
  const cur = keys[idx][1], prev = keys[idx - 1][1], t = keys[idx][0];
  if (sec - t >= win) return cur;
  return lerp(prev, cur, smooth((sec - t) / win));
}
function resolvePose(p) { if (typeof p === 'string') return { pose: p, R: p, L: p }; return p || { pose: 'hang', R: 'hang', L: 'hang' }; }

function placeActors(shot, sec, f, camPos) {
  for (const g of pool.values()) { g.visible = false; g.clear(); }
  const sc = shot.actorScale || 1;
  (shot.cast || []).forEach((c, i) => {
    const ps = poseAt(c.poseKeys, sec, c.pose || 'hang');
    const exprObj = exprAt(c.exprKeys, sec, c.expr || 'neutral');
    const look = numAt(c.lookKeys, sec, c.look || 0);
    // prop is held ONLY while the script says so: propKeys [[t, 'pistol'], [t2, null]] overrides c.prop
    let prop = c.prop || null, propSide = c.propSide || 'R';
    if (Array.isArray(c.propKeys)) prop = pickKeys(c.propKeys, sec, prop);
    if (Array.isArray(c.propSideKeys)) propSide = pickKeys(c.propSideKeys, sec, propSide);
    const tk = talkShape(c.who, sec);
    const st = {
      pose: ps.name, poseR: ps.R, poseL: ps.L, exprObj, look, prop, propSide,
      talk: tk.open, talkW: tk.wide, talkTeeth: tk.teeth,
      blink: !!blinkAt(f, (c.who.charCodeAt(0) + c.who.length + i * 7) % 19),
      lean: (c.lean || 0) + Math.sin(sec * 1.4 + i * 1.7) * 0.016,
      tilt: Math.sin(sec * 0.95 + i * 0.8) * 0.01,
    };
    const actor = getActor(c.who + i);
    actor.add(mkActorCard(c.who, st, f, i));
    actor.position.set(c.pos[0], c.pos[1] + (c.y || 0), c.pos[2]);
    actor.scale.setScalar((c.scale || 1) * sc);
    actor.updateMatrixWorld(true);
    actor.getWorldPosition(tmpV);
    actor.rotation.y = Math.atan2(camPos.x - tmpV.x, camPos.z - tmpV.z);
    actor.updateMatrixWorld(true);
    actor.visible = true;
  });
}

// ---- bundle choreography (rag → envelope → list) ----
function pickKeys(keys, sec, fallback) {
  if (keys === undefined) return fallback;
  if (typeof keys === 'number') return keys;
  let v = keys[0][1];
  for (const [t, k] of keys) if (sec >= t) v = k;
  return v;
}
function updateSet(shot, sec) {
  const s = sets[shot.set];
  if (s && s.update) s.update(sec);
  if (shot.set === 'kiosk') {
    const k = sets.kiosk;
    k.pistol.visible = !!shot.pistol;
    k.bundle.root.parent.visible = !!shot.bundle;
    if (shot.bundle) {
      const b = shot.bundle;
      k.bundle.set(pickKeys(b.k, sec, 0), pickKeys(b.list, sec, 0), {
        put: pickKeys(b.put, sec, 1), sag: pickKeys(b.sag, sec, 0), tilt: pickKeys(b.tilt, sec, 0), lift: pickKeys(b.lift, sec, 0),
      });
      k.bundle.root.position.x = b.dx || 0;
    }
    // coin jar (the "three years of saving" line): the jar rattles with the coins
    if (k.jar) {
      const baseY = k.jar.userData.baseY === undefined ? (k.jar.userData.baseY = k.jar.position.y) : k.jar.userData.baseY;
      const env = sec > 38.3 && sec < 41.3 ? Math.max(0, 1 - Math.abs(sec - 39.8) / 1.5) : 0;
      const jig = Math.sin((sec - 38.3) * 24) * env;
      k.jar.rotation.z = jig * 0.06; k.jar.position.y = baseY + Math.abs(jig) * 0.014;
    }
  }
}

// ---- shots: fixed lens per plan (zoom creep = 0) ----
for (const s of SHOTS) s.zoom = { start: 1, creep: 0 };
const rig = makeRig(camera, SHOTS);

// ---- Ricks-Clips word-synced captions: Montserrat Black 88 px, thick ink outline, active word yellow ----
function findCaption(f) {
  let lo = 0, hi = CAPS.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (f < CAPS[m].start) hi = m - 1; else if (f >= CAPS[m].end) lo = m + 1; else return CAPS[m]; }
  return null;
}
const CAP_SIZE = 88, CAP_STROKE = CAP_SIZE * 0.175;
const CAP_FONT = FONT(CAP_SIZE, 900);
const CAP_Y = 1590;
function drawCaption(f) {
  const cap = findCaption(f);
  if (!cap) return;
  const sec = f / FPS;
  const tokens0 = cap.text.split(' ');
  if (tokens0.length !== cap.wi.length) return;
  const maxW = W * 0.9;
  outG.font = CAP_FONT;
  const tokObjs = tokens0.map((t, i) => ({ t, wi: cap.wi[i] }));
  const lines = [[]];
  for (const tok of tokObjs) {
    const line = lines[lines.length - 1], trial = line.concat(tok);
    if (line.length && outG.measureText(trial.map(x => x.t).join(' ')).width > maxW) lines.push([tok]); else lines[lines.length - 1] = trial;
  }
  const lw = (line) => outG.measureText(line.map(x => x.t).join(' ')).width;
  const fit = Math.min(1, maxW / Math.max(...lines.map(lw)));
  outG.save();
  outG.translate(W / 2, CAP_Y); outG.scale(fit, fit);
  outG.textAlign = 'left'; outG.textBaseline = 'middle'; outG.lineJoin = 'round'; outG.miterLimit = 2;
  const step = CAP_SIZE * 1.16, y0 = -(lines.length - 1) * step * 0.5;
  outG.lineWidth = CAP_STROKE; outG.strokeStyle = '#0d0b12';
  lines.forEach((line, li) => {
    const yy = y0 + li * step;
    const widths = line.map(x => outG.measureText(x.t).width), gap = outG.measureText(' ').width;
    let x = -(widths.reduce((a, b) => a + b, 0) + gap * (line.length - 1)) / 2;
    line.forEach((tok, ti) => {
      const w = WORDS[tok.wi];
      const active = sec >= w.s - 0.02 && sec <= w.e + 0.03;
      outG.strokeText(tok.t, x, yy);
      outG.fillStyle = active ? '#ffd43a' : '#fffdf6';
      outG.fillText(tok.t, x, yy);
      x += widths[ti] + gap;
    });
  });
  outG.restore();
}

// ---- crisp 2D paper inserts (p37/p38): the list of names, full-width, readable ----
let _listCv = null;
function drawListUI(s, f) {
  if (!_listCv) _listCv = ART.listCanvas();
  const k = clamp((f - s.s) / Math.max(1, s.e - s.s));
  // desk under the sheet: dark steel/wood with seams and a warm pool of light
  const bg = outG.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#14111a'); bg.addColorStop(0.55, '#1a1520'); bg.addColorStop(1, '#0e0c13');
  outG.fillStyle = bg; outG.fillRect(0, 0, W, H);
  outG.strokeStyle = 'rgba(255,220,170,0.045)'; outG.lineWidth = 3;
  for (let x = -200; x < W + 200; x += 96) { outG.beginPath(); outG.moveTo(x, 0); outG.lineTo(x + 240, H); outG.stroke(); }
  const pool = outG.createRadialGradient(W / 2, 760, 60, W / 2, 800, 760);
  pool.addColorStop(0, 'rgba(255,214,150,0.20)'); pool.addColorStop(0.6, 'rgba(255,200,130,0.07)'); pool.addColorStop(1, 'rgba(0,0,0,0)');
  outG.fillStyle = pool; outG.fillRect(0, 0, W, H);

  const dw = 984, dh = dw * 1280 / 900, dx = (W - dw) / 2;
  const top = s.uiShot === 'listTop';
  // source crop window (sheet pixels): top part = header + rows 1..6; bottom = rows 4..8 + date/arrow/signature
  const srcH = top ? 724 : 710;
  const pan = top ? (k - 0.5) * 22 : -(k - 0.5) * 14;
  const srcY = top ? clamp(pan, 0, 22) : clamp(562 + pan, 556, 570);
  const visH = srcH * (dh / 1280);
  const dy = top ? 300 : 330;
  // crisp paper drop shadow (two hard offset layers, no blur)
  outG.fillStyle = 'rgba(0,0,0,0.42)'; outG.fillRect(dx + 14, dy + 20, dw, visH);
  outG.fillStyle = 'rgba(0,0,0,0.32)'; outG.fillRect(dx + 7, dy + 10, dw, visH);
  outG.fillStyle = '#d8cfb8'; outG.fillRect(dx, dy, dw, visH);
  // clip the visible paper strip, then draw the list canvas scaled so the crop shows through
  outG.save();
  outG.beginPath(); outG.rect(dx, dy, dw, visH); outG.clip();
  outG.imageSmoothingEnabled = true; outG.imageSmoothingQuality = 'high';
  outG.drawImage(_listCv, 0, 0, 900, 1280, dx, dy - srcY * (dh / 1280), dw, dh);
  // edge shading on the paper (keeps the insert clean, no blur/filter)
  const sh = outG.createLinearGradient(0, dy, 0, dy + visH);
  sh.addColorStop(0, 'rgba(30,20,10,0.20)'); sh.addColorStop(0.06, 'rgba(30,20,10,0)'); sh.addColorStop(0.94, 'rgba(30,20,10,0)'); sh.addColorStop(1, 'rgba(30,20,10,0.24)');
  outG.fillStyle = sh; outG.fillRect(dx, dy, dw, visH);
  outG.restore();
  // neat paper edge frame
  outG.strokeStyle = 'rgba(35,26,18,0.85)'; outG.lineWidth = 5; outG.strokeRect(dx, dy, dw, visH);
  outG.strokeStyle = 'rgba(255,246,225,0.16)'; outG.lineWidth = 2; outG.strokeRect(dx + 5, dy + 5, dw - 10, visH - 10);
  // masking-tape corners at the top of the sheet
  outG.save(); outG.translate(dx + 34, dy + 12); outG.rotate(-0.5); outG.fillStyle = 'rgba(236,220,178,0.72)'; outG.fillRect(-52, -16, 104, 32); outG.restore();
  outG.save(); outG.translate(dx + dw - 34, dy + 12); outG.rotate(0.5); outG.fillStyle = 'rgba(236,220,178,0.72)'; outG.fillRect(-52, -16, 104, 32); outG.restore();
  // small caption tag on the desk, clear of the caption band
  outG.fillStyle = 'rgba(255,253,246,0.5)'; outG.font = '700 30px Montserrat, sans-serif'; outG.textAlign = 'center'; outG.textBaseline = 'middle';
  outG.fillText(top ? 'СПИСОК ИМЁН • ЛИСТ 1' : 'СПИСОК ИМЁН • ЛИСТ 2', W / 2, top ? 250 : 280);
}

// ---- final choice screen (black, crisp 2D) ----
function drawPistol(g, cx, cy, s, col) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.roundRect(-72, -40, 128, 34, 7); g.fill();
  g.fillRect(-84, -28, 16, 20);
  g.beginPath(); g.moveTo(22, -10); g.lineTo(66, -10); g.lineTo(84, 58); g.lineTo(42, 58); g.closePath(); g.fill();
  g.lineWidth = 11; g.beginPath(); g.moveTo(-12, -6); g.quadraticCurveTo(-20, 26, 18, 28); g.lineTo(42, 28); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(4, -6); g.quadraticCurveTo(-3, 8, 12, 15); g.stroke();
  g.fillRect(34, -50, 16, 12); g.fillRect(-66, -50, 12, 12);
  // grip tape stripes
  g.strokeStyle = 'rgba(10,10,16,0.55)'; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30 + i * 11, 6 + i * 15); g.lineTo(68 + i * 8, 10 + i * 15); g.stroke(); }
  g.restore();
}
function drawArrowUp(g, cx, cy, w, h, fill, stroke, lw) {
  g.save(); g.fillStyle = fill; g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx, cy - h / 2); g.lineTo(cx + w / 2, cy - h / 2 + w * 0.56); g.lineTo(cx + w * 0.2, cy - h / 2 + w * 0.56); g.lineTo(cx + w * 0.2, cy + h / 2); g.lineTo(cx - w * 0.2, cy + h / 2); g.lineTo(cx - w * 0.2, cy - h / 2 + w * 0.56); g.lineTo(cx - w / 2, cy - h / 2 + w * 0.56); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
function drawChoice(f) {
  const t0 = CHOICE_START / FPS, k = clamp((f / FPS - t0) / 0.45);
  outG.save();
  outG.fillStyle = '#000'; outG.fillRect(0, 0, W, H);
  outG.globalAlpha = smooth(k);
  // title
  drawFitted(outG, 'ЧТО ДЕЛАЕШЬ?', W / 2, 300, W * 0.86, 150, { color: '#fffdf6' });
  outG.fillStyle = 'rgba(255,255,255,0.16)'; outG.fillRect(110, 392, W - 220, 5);
  // option card 1
  const card = (y0, h) => { outG.fillStyle = '#13131c'; outG.strokeStyle = '#3a3a4e'; outG.lineWidth = 5; outG.beginPath(); outG.roundRect(60, y0, W - 120, h, 34); outG.fill(); outG.stroke(); };
  card(462, 470);
  drawFitted(outG, '1', 128, 540, 70, 74, { color: '#ffd43a' });
  drawFitted(outG, 'КУПИТЬ', 160, 548, 560, 108, { color: '#fffdf6', align: 'left' });
  const wl1 = wrapFitted(outG, 'и стать первым за сто лет, у кого есть чем возразить', 600, 44, { maxLines: 3, weight: 800 });
  let yy = 666;
  for (const ln of wl1.lines) { drawFitted(outG, ln, 160, yy, 600, wl1.px, { color: '#c8c8d8', align: 'left', weight: 800 }); yy += wl1.px * 1.24; }
  // icon 1: pistol to the right of the text
  drawPistol(outG, 902, 760, 1.25, '#fffdf6');
  // option card 2
  card(990, 470);
  drawFitted(outG, '2', 128, 1070, 70, 74, { color: '#3de06a' });
  drawFitted(outG, 'СДАТЬ', 160, 1078, 560, 108, { color: '#fffdf6', align: 'left' });
  const wl2 = wrapFitted(outG, 'в Службу учёта — она пересортировывает', 600, 44, { maxLines: 3, weight: 800 });
  yy = 1196;
  for (const ln of wl2.lines) { drawFitted(outG, ln, 160, yy, 600, wl2.px, { color: '#c8c8d8', align: 'left', weight: 800 }); yy += wl2.px * 1.24; }
  // icon 2: green up arrow in a frame
  outG.strokeStyle = '#3de06a'; outG.lineWidth = 10; outG.beginPath(); outG.roundRect(814, 1126, 176, 176, 26); outG.stroke();
  drawArrowUp(outG, 902, 1214, 86, 116, '#3de06a', '#0c3a1c', 8);
  // bottom hint
  drawFitted(outG, 'ВЫБОР ЗА ТОБОЙ', W / 2, 1600, W * 0.8, 52, { color: 'rgba(255,255,255,0.5)' });
  outG.restore();
}

// ---- deterministic audit ----
const VIS_HALF_W = 0.62, VIS_TOP = 1.66, VIS_BOT = 0.02;
function audit(shot, sec, f) {
  const issues = [];
  const camPos = camera.position;
  if (f > shot.s && f < TOTAL) {
    const prev = rig.shotFor(f - 1);
    if (prev === shot) {
      rig.apply(f - 1);
      const px = camera.position.x, py = camera.position.y, pz = camera.position.z;
      rig.apply(f);
      const d = Math.hypot(camera.position.x - px, camera.position.y - py, camera.position.z - pz);
      if (d > 0.08) issues.push(`camera-jump ${d.toFixed(3)}`);
    }
  }
  if (shot.bounds) {
    const [x0, x1, y0, y1, z0, z1] = shot.bounds;
    if (camPos.x < x0 - 0.01 || camPos.x > x1 + 0.01 || camPos.y < y0 - 0.01 || camPos.y > y1 + 0.01 || camPos.z < z0 - 0.01 || camPos.z > z1 + 0.01) issues.push('camera-out-of-bounds');
  }
  if (shot.cast && shot.cast.length && !shot.cropOk) {
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
    for (const c of shot.cast) {
      const g = pool.get(c.who + (shot.cast.indexOf(c)));
      if (!g || !g.visible) continue;
      const tmpC = new THREE.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, behind = false;
      const sc = (c.scale || 1) * (shot.actorScale || 1);
      for (const [dx, dy] of [[-VIS_HALF_W, VIS_BOT], [VIS_HALF_W, VIS_BOT], [-VIS_HALF_W, VIS_TOP], [VIS_HALF_W, VIS_TOP]]) {
        tmpC.set(dx * sc, dy * sc, 0); g.localToWorld(tmpC);
        if (tmpC.clone().sub(camPos).dot(fwd) < 0.15) behind = true;
        tmpC.project(camera);
        const px = (tmpC.x + 1) * 0.5 * W, py = (1 - tmpC.y) * 0.5 * H;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      // captions must never cover the character's head / face (caption band y 1460..1720).
      // The head zone is the top band of the card (y 1.14..1.66 m of the 1.95 m card); the
      // lower body may run behind the lower-third captions in medium shots, as in the reference.
      let hy0 = 1e9, hy1 = -1e9, hbehind = false;
      for (const [dx, dy] of [[-0.46, 1.14], [0.46, 1.14], [-0.46, VIS_TOP], [0.46, VIS_TOP]]) {
        tmpC.set(dx * sc, dy * sc, 0); g.localToWorld(tmpC);
        if (tmpC.clone().sub(camPos).dot(fwd) < 0.15) hbehind = true;
        tmpC.project(camera);
        const py = (1 - tmpC.y) * 0.5 * H;
        hy0 = Math.min(hy0, py); hy1 = Math.max(hy1, py);
      }
      const bandTop = 1460, bandBot = 1720;
      if (!hbehind && hy1 > bandTop && hy0 < bandBot) issues.push(`caption-band ${c.who} head y=${hy0.toFixed(0)}..${hy1.toFixed(0)}`);
      if (!hbehind && hy0 >= bandBot) issues.push(`caption-hidden ${c.who} head top=${hy0.toFixed(0)}`);
      if (!hbehind && hy0 > H - 20) issues.push(`head-offscreen ${c.who} head y=${hy0.toFixed(0)}..${hy1.toFixed(0)}`);
      if (!behind && y0 < 760 && y1 < 1100) issues.push(`actor-too-high/tiny ${c.who} y=${y0.toFixed(0)}..${y1.toFixed(0)}`);
    }
  }
  return issues;
}

let _vignette = null;
let frameNo = 0;
function drawFrame(f, skipRender = false) {
  frameNo = Math.max(0, Math.min(TOTAL - 1, Math.round(f)));
  const sec = frameNo / FPS;
  const { s } = rig.apply(frameNo);
  if (s.choice || frameNo >= CHOICE_START) {
    if (!skipRender) drawChoice(frameNo);
    return frameNo;
  }
  if (s.uiShot) {
    if (!skipRender) { drawListUI(s, frameNo); drawCaption(frameNo); }
    return frameNo;
  }
  camera.fov = s.fov; camera.updateProjectionMatrix();
  applyLight(s);
  showOnly(s.set);
  updateSet(s, sec);
  placeActors(s, sec, frameNo, camera.position);
  if (!skipRender) {
    renderer.setRenderTarget(null); renderer.clear(true, true, true);
    renderer.render(scene, camera);
    outG.save();
    outG.filter = 'saturate(1.1) contrast(1.05) brightness(1.02)';
    outG.drawImage(glCanvas, 0, 0, W, H);
    outG.restore();
    if (!_vignette) {
      const vc = document.createElement('canvas'); vc.width = W; vc.height = H; const vg = vc.getContext('2d');
      const gr = vg.createRadialGradient(W * 0.5, H * 0.46, H * 0.3, W * 0.5, H * 0.48, H * 0.74);
      gr.addColorStop(0, 'rgba(10,8,24,0)'); gr.addColorStop(0.62, 'rgba(10,8,24,0)'); gr.addColorStop(1, 'rgba(10,8,28,0.26)');
      vg.fillStyle = gr; vg.fillRect(0, 0, W, H); _vignette = vc;
    }
    outG.drawImage(_vignette, 0, 0, W, H);
    drawCaption(frameNo);
  }
  return frameNo;
}

window.renderFrame = async function (f) { return drawFrame(f); };
window.TOTAL_FRAMES = TOTAL;
window.__AUDIT__ = (f) => { const s = rig.shotFor(f); AUDIT_FAST = true; try { drawFrame(f, true); } finally { AUDIT_FAST = false; } return { shot: s.set, plan: s.id, frame: f, sec: f / FPS, issues: audit(s, f / FPS, f) }; };
window.__DBG__ = { scene, renderer, camera, sets, SHOTS, rig, CAPS, WORDS, FPS, TOTAL, CHOICE_START, CAP_SIZE, CAP_STROKE, TOTAL_FRAMES,
  capsFit: () => { outG.font = CAP_FONT; return CAPS.map(c => { const maxW = W * 0.9, toks = c.text.split(' '); const lines = [[]]; for (const t of toks) { const l = lines[lines.length - 1], tr = l.concat(t); if (l.length && outG.measureText(tr.join(' ')).width > maxW) lines.push([t]); else lines[lines.length - 1] = tr; } const w = Math.max(...lines.map(l => outG.measureText(l.join(' ')).width)); return { text: c.text, lines: lines.length, fit: Math.min(1, maxW / w) }; }); },
  captionAt: (f) => { const c = findCaption(f); return c ? c.text : null; },
  fontLoaded: () => document.fonts.check(`900 ${CAP_SIZE}px Montserrat`, 'Что делаешь? Служба учёта'),
};
Promise.all([
  document.fonts.load(`900 ${CAP_SIZE}px Montserrat`, 'Что делаешь? Служба учёта пересортировывает'),
  document.fonts.ready,
]).then(() => { window.__READY__ = true; });
