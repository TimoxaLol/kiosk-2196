// «2196» 2D doodle cast (billboard cards, 900×1000): round white head, thick ink outline,
// capsule body, layered clothes, layer-mark badge, props gripped in the hand ink circle.
// Mouth: only the Stranger has voiced lines (o.talk 0..1); others open the mouth only on
// emotional expressions (shock / doubt / laugh).
import { clamp, lerp, FONT } from './base2196.js';

const INK = '#15121c', WHITE = '#fffdf7';
export const CAST = {
  seller:   { skin: '#fffdf7', cap: '#3b2c22', jacket: '#8a5a2e', jacket2: '#6d4522', shirt: '#2d3548', apron: '#3a2a22', mark: '#ff8a2a', markText: '0', gloves: '#2a2c36', awning: '#c9342c' },
  stranger: { skin: '#fffdf7', cap: '#565b6b', jacket: '#6d7382', jacket2: '#525767', shirt: '#2b2e38', apron: '#6d7382', mark: null, gloves: null, hood: '#5f6575' },
  scrapper: { skin: '#fffdf7', cap: '#e0b21e', jacket: '#c96a22', jacket2: '#a1501a', shirt: '#3a2e26', apron: '#5a4632', mark: '#ff8a2a', markText: '0', gloves: '#3a2e26', helmet: true },
  worker:   { skin: '#fffdf7', cap: '#1f8a96', jacket: '#27bfd0', jacket2: '#188b98', shirt: '#173a44', apron: '#0f5e68', mark: '#3fe6ef', markText: '2', gloves: '#e6e2d8' },
  boss:     { skin: '#fffdf7', cap: '#3a2410', jacket: '#f0b93c', jacket2: '#c98f1e', shirt: '#3a2208', apron: '#f0b93c', mark: '#ffe27a', markText: '1', gloves: '#f6e7c0', visor: true, chain: true },
};
export const EXPR = {
  neutral: { mouth: 0, brow: 0, eye: 1 },
  wary:    { mouth: 0, brow: -0.5, eye: 0.86, browTilt: 1 },
  shock:   { mouth: 0.72, brow: 1.0, eye: 1.22, browTilt: -1 },
  doubt:   { mouth: 0.08, brow: -0.7, eye: 0.9, browTilt: 0.8 },
  scared:  { mouth: 0.42, brow: 0.8, eye: 1.28, browTilt: -0.8, drop: 0.25 },
  angry:   { mouth: 0.2, brow: 1.0, eye: 0.95, browTilt: 1.1 },
  talkCalm:{ mouth: 0.12, brow: 0.0, eye: 1.0 },
  smirk:   { mouth: 0.3, brow: 0.3, eye: 0.92, browTilt: 0.5, smile: 1 },
  sad:     { mouth: 0.06, brow: -0.4, eye: 0.92, browTilt: -0.7, smile: -1 },
  tired:   { mouth: 0.04, brow: -0.3, eye: 0.72, smile: -0.6 },
};

// hand anchor positions per pose (canvas 900×1000; y down)
const POSE = {
  hang:  { R: [598, 640], L: [302, 640] },
  hold:  { R: [560, 650], L: [340, 650] },
  holdL: { R: [540, 660], L: [330, 560] },
  holdR: { R: [610, 520], L: [360, 655] },
  point: { R: [716, 470], L: [322, 648] },
  pointL:{ R: [580, 648], L: [184, 470] },
  open:  { R: [706, 520], L: [194, 520] },
  up:    { R: [670, 300], L: [300, 640] },
  table: { R: [566, 720], L: [334, 720] },
  give:  { R: [576, 610], L: [324, 610] },
  chest: { R: [472, 520], L: [330, 640] },
  pocket:{ R: [600, 700], L: [300, 700] },
  lean:  { R: [640, 690], L: [300, 690] },
};
const SHOULDER_R = [598, 452], SHOULDER_L = [302, 452];

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ink(g, w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; }

function arm(g, S, H, bend, sleeve, cuff, C, handKind = 'glove', raised = false) {
  // upper+forearm as one bent capsule, thick ink outline
  const mx = (S[0] + H[0]) / 2, my = (S[1] + H[1]) / 2;
  const dx = H[0] - S[0], dy = H[1] - S[1], len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const cx = mx + nx * bend, cy = my + ny * bend;
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 82;
  g.beginPath(); g.moveTo(S[0], S[1]); g.quadraticCurveTo(cx, cy, H[0], H[1]); g.stroke();
  g.strokeStyle = sleeve; g.lineWidth = 60;
  g.beginPath(); g.moveTo(S[0], S[1]); g.quadraticCurveTo(cx, cy, H[0], H[1]); g.stroke();
  // sleeve highlight
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 16;
  g.beginPath(); g.moveTo(S[0] - 8, S[1] - 4); g.quadraticCurveTo(cx - 8, cy - 4, H[0] - 8, H[1] - 12); g.stroke();
  // cuff
  const cxx = lerp(cx, H[0], 0.82), cyy = lerp(cy, H[1], 0.82);
  const ang = Math.atan2(H[1] - cyy, H[0] - cxx);
  g.save(); g.translate(cxx, cyy); g.rotate(ang);
  g.fillStyle = cuff; g.strokeStyle = INK; g.lineWidth = 9;
  rr(g, -16, -38, 30, 76, 12); g.fill(); g.stroke(); g.restore();
  // hand (glove or bare)
  g.fillStyle = handKind === 'glove' ? C.gloves : C.skin; g.strokeStyle = INK; g.lineWidth = 11;
  g.beginPath(); g.arc(H[0], H[1], 36, 0, 7); g.fill(); g.stroke();
  if (handKind === 'glove') { // knuckle line
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 5; g.beginPath(); g.arc(H[0], H[1], 22, -0.4, 1.4); g.stroke();
  } else { // bare clean hand: little finger lines
    g.strokeStyle = 'rgba(20,16,28,0.45)'; g.lineWidth = 4;
    for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(H[0] + i * 12, H[1] + 4, 9, 0.2, 1.1); g.stroke(); }
  }
  return H;
}

// ----- 2D props drawn at the hand anchor -----
function propPistolSmall(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 4); g.scale(s, s); g.rotate(-0.12);
  g.fillStyle = '#20232e'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
  rr(g, -78, -34, 156, 34, 8); g.fill(); g.stroke();
  g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(26, -2); g.lineTo(72, -2); g.lineTo(86, 60); g.lineTo(44, 60); g.closePath(); g.fill(); g.stroke();
  // tape
  g.strokeStyle = '#c3c8cf'; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30 + i * 10, 10 + i * 15); g.lineTo(78 + i * 7, 14 + i * 15); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-22, 30, 10, 30); g.lineTo(28, 30); g.stroke();
  g.restore();
}
function propBundle(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 10); g.scale(s, s);
  g.fillStyle = '#5a4a38'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-96, -58); g.lineTo(88, -74); g.lineTo(104, 44); g.lineTo(-84, 66); g.closePath(); g.fill(); g.stroke();
  // cloth folds
  g.strokeStyle = 'rgba(30,20,10,0.55)'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-40, -60); g.quadraticCurveTo(-10, -4, -24, 58); g.stroke();
  g.beginPath(); g.moveTo(40, -66); g.quadraticCurveTo(20, -10, 48, 54); g.stroke();
  g.strokeStyle = 'rgba(214,186,140,0.5)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-10, -40); g.quadraticCurveTo(20, 0, 6, 40); g.stroke();
  // twine cross + knot
  g.strokeStyle = '#efe6d2'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(-92, -6); g.lineTo(98, -14); g.stroke();
  g.beginPath(); g.moveTo(-6, -62); g.lineTo(10, 58); g.stroke();
  g.fillStyle = '#efe6d2'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(2, -10, 20, 0, 7); g.fill(); g.stroke();
  // oil drip
  g.fillStyle = 'rgba(20,12,4,0.7)'; g.beginPath(); g.ellipse(-30, 30, 22, 12, 0.4, 0, 7); g.fill();
  g.restore();
}
function propEnvelope(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 6); g.scale(s, s); g.rotate(0.05);
  g.fillStyle = '#c8a06a'; g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round';
  rr(g, -92, -120, 184, 240, 8); g.fill(); g.stroke();
  // flap
  g.strokeStyle = 'rgba(70,45,20,0.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-88, -116); g.lineTo(0, -36); g.lineTo(88, -116); g.stroke();
  // pistol drawing
  g.fillStyle = '#1b1722'; rr(g, -66, -24, 112, 26, 6); g.fill();
  g.beginPath(); g.moveTo(26, -2); g.lineTo(64, -2); g.lineTo(78, 74); g.lineTo(40, 74); g.closePath(); g.fill();
  g.strokeStyle = '#c3c8cf'; g.lineWidth = 8; g.beginPath(); g.moveTo(32, 16); g.lineTo(68, 16); g.moveTo(38, 40); g.lineTo(74, 40); g.stroke();
  g.fillStyle = 'rgba(160,28,28,0.85)'; rr(g, -74, 36, 92, 40, 6); g.fill();
  g.fillStyle = '#fff3df'; g.font = FONT(20, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ПИСТОЛЕТ', -28, 57);
  g.restore();
}
function propList(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 4); g.scale(s, s); g.rotate(-0.04);
  g.fillStyle = '#e7e0cc'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  rr(g, -78, -108, 156, 216, 6); g.fill(); g.stroke();
  g.fillStyle = '#17121c'; g.font = FONT(19, 900); g.textAlign = 'center'; g.fillText('СПИСОК ИМЁН', 0, -80);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i === 3 ? '#c2232b' : 'rgba(25,20,28,0.55)';
    rr(g, -60, -62 + i * 26, 120, 15, 4); g.fill();
    if (i === 3) { g.fillStyle = '#fff'; g.font = FONT(11, 900); g.fillText('4. ЛАРЁК 24 — МОЁ', 0, -50); }
  }
  g.fillStyle = '#c2232b'; rr(g, -60, 72, 120, 26, 5); g.fill();
  g.fillStyle = '#fff'; g.font = FONT(15, 900); g.fillText('ЗАВТРА ↓', 0, 87);
  g.restore();
}
function propCables(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1]); g.scale(s, s);
  const cols = ['#c9342c', '#2a6fd6', '#e8b62a', '#2f9e57', '#b86a3c'];
  for (let i = 0; i < 5; i++) { g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(-70, -20 + i * 8); g.bezierCurveTo(-20, -80 - i * 6, 30, 60 + i * 4, 90, -20 + i * 10); g.stroke(); g.strokeStyle = cols[i]; g.lineWidth = 13; g.beginPath(); g.moveTo(-70, -20 + i * 8); g.bezierCurveTo(-20, -80 - i * 6, 30, 60 + i * 4, 90, -20 + i * 10); g.stroke(); }
  g.fillStyle = '#b86a3c'; g.strokeStyle = INK; g.lineWidth = 7; for (const [x, y] of [[-72, -20], [92, -18]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
function propBoard(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 2); g.scale(s, s); g.rotate(0.14);
  g.fillStyle = '#1d6b3f'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round'; rr(g, -70, -50, 140, 100, 8); g.fill(); g.stroke();
  g.fillStyle = '#15161c'; for (const [x, y, w, h] of [[-44, -28, 44, 34], [14, -30, 30, 22], [-10, 12, 54, 24]]) { g.fillRect(x, y, w, h); }
  g.fillStyle = '#e8b62a'; for (let i = 0; i < 8; i++) { g.fillRect(-62 + i * 17, -48, 6, 10); g.fillRect(-62 + i * 17, 38, 6, 10); }
  g.strokeStyle = '#e8b62a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -16); g.lineTo(-20, 0); g.lineTo(-6, -22); g.stroke();
  g.restore();
}
function propTablet(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 2); g.scale(s, s); g.rotate(-0.10);
  g.fillStyle = '#161c28'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round'; rr(g, -64, -86, 128, 172, 12); g.fill(); g.stroke();
  g.fillStyle = '#06131f'; rr(g, -52, -72, 104, 132, 5); g.fill();
  const cols = ['#4ff0ff', '#7dff8a', '#ffd86b', '#ff7ab8', '#b79bff'];
  for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 5]; g.globalAlpha = 0.9; g.fillRect(-44 + (i % 3) * 12, -62 + i * 14, 30 + (i * 13) % 46, 6); }
  g.globalAlpha = 1; g.fillStyle = '#5ff2ff'; g.beginPath(); g.arc(0, 78, 7, 0, 7); g.fill();
  g.restore();
}
function propHolo(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 30); g.scale(s, s);
  g.strokeStyle = 'rgba(255,226,122,0.9)'; g.lineWidth = 6; g.setLineDash([12, 9]);
  g.fillStyle = 'rgba(255,200,80,0.22)'; g.beginPath(); g.ellipse(0, -40, 110, 74, 0, 0, 7); g.fill(); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff3c4'; g.font = FONT(34, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('КТО ТЫ?', 0, -48);
  g.fillStyle = '#ffe27a'; g.font = FONT(22, 900); g.fillText('РЕШЕНО', 0, -12);
  g.restore();
}
const PROPS = { pistol: propPistolSmall, bundle: propBundle, envelope: propEnvelope, list: propList, cables: propCables, board: propBoard, tablet: propTablet, holo: propHolo };

// ----- main card renderer -----
export function drawCast(g, who, o = {}, f = 0) {
  const C = CAST[who] || CAST.stranger;
  const E = EXPR[o.expr || 'neutral'] || EXPR.neutral;
  g.clearRect(0, 0, 900, 1000);
  g.save();
  const breathe = Math.sin(f / 17 + (who.charCodeAt(0) % 5)) * 0.006;
  const shake = E.shake ? Math.sin(f * 0.9) * 0.012 : 0;
  const lean = clamp(o.lean || 0, -0.3, 0.3) + shake;
  const tilt = clamp(o.tilt || 0, -0.3, 0.3) + Math.sin(f / 29 + who.length) * 0.008;
  const bob = Math.sin(f / 21 + who.length) * 3 + (E.drop || 0) * (o.expr === 'scared' ? 14 : 0);
  g.translate(450, 980 + bob); g.rotate(lean * 0.35 + tilt * 0.4); g.scale(1 + breathe, 1 - breathe * 0.6); g.translate(-450, -980);

  const pose = POSE[o.pose || 'hang'] || POSE.hang;
  const R = pose.R.slice(), L = pose.L.slice();
  const holdProp = o.prop && PROPS[o.prop];

  // ---- legs & boots (mostly hidden behind the counter in kiosk shots) ----
  for (const s of [-1, 1]) {
    g.strokeStyle = INK; g.lineWidth = 96; g.lineCap = 'round'; g.beginPath(); g.moveTo(450 + s * 62, 830); g.lineTo(450 + s * 66, 952); g.stroke();
    g.strokeStyle = C.apron === C.jacket ? C.jacket2 : '#2c2f3c'; g.lineWidth = 72; g.beginPath(); g.moveTo(450 + s * 62, 830); g.lineTo(450 + s * 66, 952); g.stroke();
    g.fillStyle = '#2a1d14'; g.strokeStyle = INK; g.lineWidth = 12; rr(g, 450 + s * 66 - 62, 936, 118 + s * 16, 44, 16); g.fill(); g.stroke();
  }

  // ---- body capsule ----
  const bodyTop = 356, bodyBot = 902, bodyHalfW = 176;
  g.fillStyle = C.jacket; g.strokeStyle = INK; g.lineWidth = 16; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(450 - bodyHalfW, 470); g.quadraticCurveTo(450 - bodyHalfW, bodyTop, 450, bodyTop); g.quadraticCurveTo(450 + bodyHalfW, bodyTop, 450 + bodyHalfW, 470);
  g.lineTo(450 + bodyHalfW - 6, 800); g.quadraticCurveTo(450 + bodyHalfW - 10, bodyBot, 450, bodyBot); g.quadraticCurveTo(450 - bodyHalfW + 10, bodyBot, 450 - bodyHalfW + 6, 800); g.closePath(); g.fill(); g.stroke();
  // layered clothing: inner shirt (v-neck), lapels, apron, pockets, layer seams
  g.save(); g.beginPath(); g.moveTo(450 - bodyHalfW + 10, 470); g.quadraticCurveTo(450 - bodyHalfW, bodyTop + 2, 450, bodyTop + 2); g.quadraticCurveTo(450 + bodyHalfW, bodyTop + 2, 450 + bodyHalfW - 10, 470); g.lineTo(450 + bodyHalfW - 16, 792); g.quadraticCurveTo(450 + bodyHalfW - 20, bodyBot - 8, 450, bodyBot - 8); g.quadraticCurveTo(450 - bodyHalfW + 20, bodyBot - 8, 450 - bodyHalfW + 16, 792); g.closePath(); g.clip();
  // shirt
  g.fillStyle = C.shirt; g.beginPath(); g.moveTo(390, 360); g.lineTo(510, 360); g.lineTo(450, 520); g.closePath(); g.fill();
  // jacket side panels + shading
  g.fillStyle = C.jacket2; g.fillRect(250, 360, 72, 580); g.fillRect(578, 360, 72, 580);
  g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 8; g.beginPath(); g.moveTo(322, 372); g.lineTo(326, 880); g.stroke(); g.beginPath(); g.moveTo(578, 372); g.lineTo(574, 880); g.stroke();
  // lapels
  g.fillStyle = C.jacket2; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(390, 360); g.lineTo(438, 500); g.lineTo(402, 520); g.lineTo(368, 384); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(510, 360); g.lineTo(462, 500); g.lineTo(498, 520); g.lineTo(532, 384); g.closePath(); g.fill(); g.stroke();
  // apron (seller / scrapper / worker) or golden coat (boss)
  if (who !== 'stranger' && who !== 'boss') {
    g.fillStyle = C.apron; g.strokeStyle = INK; g.lineWidth = 11;
    g.beginPath(); g.moveTo(356, 520); g.lineTo(544, 520); g.lineTo(562, 906); g.lineTo(338, 906); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 6; g.beginPath(); g.moveTo(372, 540); g.lineTo(362, 890); g.stroke();
    // apron pocket with tools (seller: tape roll & rag corner)
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.strokeStyle = INK; g.lineWidth = 7; rr(g, 388, 700, 124, 92, 10); g.fill(); g.stroke();
    if (who === 'seller') { // roll of tape peeking + pen
      g.fillStyle = '#e8b62a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(426, 700, 28, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2a2c36'; g.beginPath(); g.arc(426, 700, 12, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = '#c9342c'; g.strokeStyle = INK; g.lineWidth = 5; rr(g, 470, 662, 12, 58, 4); g.fill(); g.stroke();
    } else if (who === 'worker') { // wrench in pocket
      g.fillStyle = '#aab4c4'; g.strokeStyle = INK; g.lineWidth = 6; g.save(); g.translate(450, 676); g.rotate(0.2); rr(g, -12, -58, 24, 70, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -58, 24, 0.5, Math.PI * 2 - 0.5); g.stroke(); g.restore();
    }
    // apron straps
    g.strokeStyle = C.apron; g.lineWidth = 16; g.beginPath(); g.moveTo(372, 522); g.lineTo(398, 372); g.stroke(); g.beginPath(); g.moveTo(528, 522); g.lineTo(502, 372); g.stroke();
  }
  if (who === 'stranger') {
    // grey coat: clean double seam, silver zipper, high collar; no apron, no layer mark
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(450, 500); g.lineTo(450, 892); g.stroke();
    g.strokeStyle = '#c9ced8'; g.lineWidth = 6; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(430, 520); g.lineTo(430, 880); g.stroke(); g.setLineDash([]);
    g.fillStyle = C.hood; g.strokeStyle = INK; g.lineWidth = 11;
    g.beginPath(); g.moveTo(316, 420); g.quadraticCurveTo(450, 520, 584, 420); g.quadraticCurveTo(560, 480, 450, 506); g.quadraticCurveTo(340, 480, 316, 420); g.closePath(); g.fill(); g.stroke();
  }
  if (who === 'boss') {
    // golden coat, fur collar, gold chain, lapel pin
    g.fillStyle = '#ffe9a8'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(450, 520); g.lineTo(450, 900); g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = '#e0a92a'; g.beginPath(); g.arc(450 + s * 56, 470, 16, 0, 7); g.fill(); g.stroke(); }
    g.strokeStyle = '#ffe27a'; g.lineWidth = 10; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(350, 430); g.quadraticCurveTo(450, 560, 550, 430); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#3a2410'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(450, 540, 22, 16, 0, 0, 7); g.fill(); g.stroke();
  }
  g.restore();

  // ---- layer badge (glowing mark on the chest, all except the Stranger) ----
  if (C.mark) {
    const bx = 450, by = 606;
    g.save();
    const gr = g.createRadialGradient(bx, by, 4, bx, by, 58); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.45, C.mark + 'aa'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 58, 0, 7); g.fill();
    g.fillStyle = '#14121a'; g.strokeStyle = C.mark; g.lineWidth = 8; g.beginPath(); g.arc(bx, by, 34, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C.mark; g.font = FONT(42, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(C.markText, bx, by + 2);
    g.restore();
  } else if (who === 'stranger') {
    // pale rim light where the mark should be: an empty dashed ring
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; g.setLineDash([9, 10]); g.beginPath(); g.arc(450, 606, 32, 0, 7); g.stroke(); g.restore();
  }

  // ---- arms (drawn behind head if raised) ----
  const raised = R[1] < 430 || L[1] < 430;
  const drawArms = () => {
    arm(g, SHOULDER_R, R, 26, C.jacket, C.jacket2, C, C.gloves ? 'glove' : 'bare');
    arm(g, SHOULDER_L, L, -26, C.jacket, C.jacket2, C, C.gloves ? 'glove' : 'bare');
  };
  if (raised) drawArms();

  // ---- head ----
  const HX = 450, HY = 216, HR = 108;
  g.save(); g.translate(HX, HY); g.rotate(tilt * 0.55); g.translate(-HX, -HY);
  // hood behind head for stranger
  if (who === 'stranger') {
    g.fillStyle = C.hood; g.strokeStyle = INK; g.lineWidth = 16;
    g.beginPath(); g.ellipse(HX, HY - 8, HR + 42, HR + 46, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(HX, HY - 8, HR + 12, HR + 14, 0, 0, 7); g.fill();
  }
  // ears
  for (const s of [-1, 1]) { g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(HX + s * (HR - 4), HY + 14, 20, 0, 7); g.fill(); g.stroke(); }
  // face
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.arc(HX, HY, HR, 0, 7); g.fill(); g.stroke();
  // cheek shading & soft warm bounce
  g.save(); g.beginPath(); g.arc(HX, HY, HR - 6, 0, 7); g.clip();
  g.fillStyle = 'rgba(255,170,120,0.20)'; g.beginPath(); g.arc(HX + 58, HY + 50, 56, 0, 7); g.fill(); g.beginPath(); g.arc(HX - 58, HY + 50, 56, 0, 7); g.fill();
  g.fillStyle = 'rgba(40,30,80,0.12)'; g.beginPath(); g.ellipse(HX - 30, HY - 70, 110, 50, 0.3, 0, 7); g.fill();
  g.restore();
  // eyes
  const lookX = clamp(o.look || 0, -1, 1) * 12;
  const eyeH = 30 * E.eye * (o.blink ? 0.12 : 1);
  for (const s of [-1, 1]) {
    g.fillStyle = INK; g.beginPath(); g.ellipse(HX + s * 38 + lookX, HY + 2, 13, Math.max(3, eyeH * 0.5), 0, 0, 7); g.fill();
    if (!o.blink) { g.fillStyle = '#fff'; g.beginPath(); g.arc(HX + s * 38 + lookX - 4, HY - 6, 4.5, 0, 7); g.fill(); }
  }
  // visor (boss)
  if (C.visor) {
    g.fillStyle = 'rgba(40,20,60,0.9)'; g.strokeStyle = '#ffe27a'; g.lineWidth = 7; g.beginPath(); g.roundRect(HX - 78, HY - 22, 156, 42, 12); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,230,150,0.85)'; g.beginPath(); g.roundRect(HX - 62, HY - 14, 54, 10, 5); g.fill();
  }
  // brows
  g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round';
  const bY = HY - 34 - E.brow * 10, bt = (E.browTilt || 0) * 10;
  g.beginPath(); g.moveTo(HX - 62, bY + bt + 4); g.lineTo(HX - 20, bY - bt - 2); g.stroke();
  g.beginPath(); g.moveTo(HX + 62, bY + bt + 4); g.lineTo(HX + 20, bY - bt - 2); g.stroke();
  // mouth: talk opens the jaw on voiced syllables; expressions shape otherwise
  const talk = clamp(o.talk || 0, 0, 1);
  const mo = Math.max(E.mouth, talk) * 46;
  const smile = (E.smile || 0) * 14;
  g.strokeStyle = INK; g.fillStyle = '#3a1820'; g.lineWidth = 11;
  if (mo > 5) {
    g.beginPath(); g.ellipse(HX + lookX * 0.5, HY + 56 + mo * 0.18, 26 + talk * 8, mo * 0.5 + 4, 0, 0, 7); g.fill(); g.stroke();
    if (talk > 0.45) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(HX + lookX * 0.5 - 16, HY + 56 + mo * 0.18 - mo * 0.42, 32, 9, 3); g.fill(); }
  } else {
    g.beginPath(); g.moveTo(HX - 30, HY + 58); g.quadraticCurveTo(HX, HY + 58 + 18 + smile * 2, HX + 30, HY + 58 - smile); g.stroke();
  }
  // nose
  g.strokeStyle = 'rgba(20,16,28,0.5)'; g.lineWidth = 7; g.beginPath(); g.arc(HX + lookX * 0.6, HY + 26, 13, 0.25, 1.7); g.stroke();
  g.restore();

  // ---- headwear ----
  g.save(); g.translate(HX, HY); g.rotate(tilt * 0.55); g.translate(-HX, -HY);
  if (who === 'seller') { // flat cap
    g.fillStyle = C.cap; g.strokeStyle = INK; g.lineWidth = 14; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(HX - 112, HY - 44); g.quadraticCurveTo(HX - 96, HY - 142, HX + 12, HY - 130); g.quadraticCurveTo(HX + 96, HY - 124, HX + 108, HY - 46); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(HX - 110, HY - 48); g.quadraticCurveTo(HX - 150, HY - 34, HX - 158, HY - 18); g.quadraticCurveTo(HX - 96, HY - 40, HX - 20, HY - 44); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c9342c'; g.beginPath(); g.arc(HX + 4, HY - 130, 10, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX - 60, HY - 104); g.quadraticCurveTo(HX, HY - 118, HX + 60, HY - 100); g.stroke();
  } else if (who === 'scrapper') { // hard hat + headlamp
    g.fillStyle = C.cap; g.strokeStyle = INK; g.lineWidth = 14;
    g.beginPath(); g.arc(HX, HY - 28, 112, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.cap; rr(g, HX - 124, HY - 42, 248, 22, 10); g.fill(); g.stroke();
    // lamp
    g.fillStyle = '#2e3442'; g.strokeStyle = INK; g.lineWidth = 10; rr(g, HX - 34, HY - 116, 68, 40, 12); g.fill(); g.stroke();
    const gr = g.createRadialGradient(HX, HY - 96, 2, HX, HY - 96, 46); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.4, 'rgba(255,240,160,0.8)'); gr.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(HX, HY - 96, 46, 0, 7); g.fill();
    // soot smudges
    g.strokeStyle = 'rgba(20,16,28,0.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX - 70, HY + 20); g.lineTo(HX - 50, HY + 34); g.stroke(); g.beginPath(); g.moveTo(HX + 66, HY + 44); g.lineTo(HX + 48, HY + 56); g.stroke();
  } else if (who === 'worker') { // hard hat teal + goggles on forehead
    g.fillStyle = C.cap; g.strokeStyle = INK; g.lineWidth = 14;
    g.beginPath(); g.arc(HX, HY - 30, 110, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.cap; rr(g, HX - 126, HY - 44, 252, 22, 10); g.fill(); g.stroke();
    g.fillStyle = '#e6e2d8'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(HX - 74, HY - 92, 64, 38, 14); g.fill(); g.stroke(); g.beginPath(); g.roundRect(HX + 10, HY - 92, 64, 38, 14); g.fill(); g.stroke();
    g.fillStyle = '#2a6fd6'; g.beginPath(); g.roundRect(HX - 64, HY - 84, 44, 22, 8); g.fill(); g.beginPath(); g.roundRect(HX + 20, HY - 84, 44, 22, 8); g.fill();
  } else if (who === 'boss') { // slick hair + tiny gold crown-ish comb
    g.fillStyle = C.cap; g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(HX - 104, HY - 40); g.quadraticCurveTo(HX - 86, HY - 132, HX + 10, HY - 118); g.quadraticCurveTo(HX + 90, HY - 112, HX + 104, HY - 42); g.quadraticCurveTo(HX, HY - 78, HX - 104, HY - 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(HX - 34, HY - 122); g.lineTo(HX - 26, HY - 154); g.lineTo(HX - 6, HY - 132); g.lineTo(HX + 12, HY - 160); g.lineTo(HX + 30, HY - 130); g.lineTo(HX + 50, HY - 150); g.lineTo(HX + 52, HY - 116); g.closePath(); g.fill(); g.stroke();
  }
  g.restore();

  if (!raised) drawArms();
  // ---- prop in hands ----
  if (holdProp) {
    const side = o.propSide || 'R';
    const H = side === 'R' ? R : L;
    const sc = o.propScale || 1.0;
    // draw prop at the hand, scaled to the card space
    PROPS[o.prop](g, H, sc);
  }
  g.restore();
  // hands are recorded in the card's focal space (450, 980); scene converts to world via card mapping
  return { R: [R[0], R[1]], L: [L[0], L[1]] };
}
