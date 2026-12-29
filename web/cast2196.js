// «2196» 2D doodle cast (billboard cards, 900×1000) — Ricks-Clips style with a 3D clay/toon look:
// big round white head with thick ink outline (NO ears, no nose) shaded like a lit sphere, large
// round white eyes with big black pupils, capsule body with volume shading, SHORT articulated arms
// (shoulder → elbow → wrist inside a jacket sleeve + cuff, mitten hand with thumb) and short
// trouser legs with cuffs + rounded boots. Bold ink contour on every part (the "line art" trick).
// Mouth rules (user requirements): the mouth opens ONLY while the character really speaks
// (o.talk driven by the voiced word timings) or on a genuine open-mouth emotion (shock, fear, laugh,
// yell) AND it always stays inside the face contour (clamped to the head circle, anchored at a fixed
// centre so it never slides down past the chin). All other expressions keep the mouth closed.
import { clamp, lerp, FONT } from './base2196.js';

const INK = '#15121c', WHITE = '#fffdf7';
export const CAST = {
  seller:   { skin: '#fffdf7', cap: '#3b2c22', jacket: '#8a5a2e', jacket2: '#6d4522', shirt: '#2d3548', apron: '#3a2a22', mark: '#ff8a2a', markText: '0', gloves: '#2a2c36', pants: '#2c2f3c', boots: '#2a1d14' },
  stranger: { skin: '#fffdf7', cap: '#565b6b', jacket: '#6d7382', jacket2: '#525767', shirt: '#2b2e38', apron: '#6d7382', mark: null, gloves: null, hood: '#5f6575', pants: '#3a3e4c', boots: '#1f1b24' },
  scrapper: { skin: '#fffdf7', cap: '#e0b21e', jacket: '#c96a22', jacket2: '#a1501a', shirt: '#3a2e26', apron: '#5a4632', mark: '#ff8a2a', markText: '0', gloves: '#3a2e26', helmet: true, pants: '#3a2f24', boots: '#241a12' },
  worker:   { skin: '#fffdf7', cap: '#1f8a96', jacket: '#27bfd0', jacket2: '#188b98', shirt: '#173a44', apron: '#0f5e68', mark: '#3fe6ef', markText: '2', gloves: '#e6e2d8', pants: '#1b3a48', boots: '#1e2a30' },
  boss:     { skin: '#fffdf7', cap: '#3a2410', jacket: '#f0b93c', jacket2: '#c98f1e', shirt: '#3a2208', apron: '#f0b93c', mark: '#ffe27a', markText: '1', gloves: '#f6e7c0', visor: true, chain: true, pants: '#3a2410', boots: '#20140c' },
  accountant: { skin: '#fffdf7', cap: '#8f1d28', jacket: '#a32632', jacket2: '#76161f', shirt: '#f0e6d0', apron: '#7c1822', mark: '#ffd9c8', markText: 'У', gloves: '#20222c', pants: '#2a2028', boots: '#18141c' },
};

// Expression presets. `open` = genuine open-mouth emotion (mouth opens without speech).
// brow: raise (+ up), tilt: inner-end down (+) / up (-), eye: lid opening, pupil: pupil scale,
// smile: -1 frown .. +1 smile (closed), squint: lower-lid raise, browAsym: one brow higher,
// sweat: temple drop, blush: cheeks, mouth/openW/openH: open-mouth emotion shape.
export const EXPR = {
  neutral:  { brow: 0.10, tilt: 0.00, eye: 1.00, pupil: 1.00, smile: 0.15, mouth: 0 },
  talkCalm: { brow: 0.12, tilt: 0.10, eye: 0.96, pupil: 1.00, smile: 0.08, mouth: 0 },
  wary:     { brow: -0.25, tilt: 0.60, eye: 0.92, pupil: 0.94, smile: -0.18, mouth: 0, squint: 0.28, lookY: 0.05 },
  suspicious:{ brow: -0.45, tilt: 0.95, eye: 0.86, pupil: 0.84, smile: -0.30, mouth: 0, squint: 0.45, browAsym: 0.35 },
  doubt:    { brow: 0.22, tilt: 0.55, eye: 0.96, pupil: 0.92, smile: -0.42, mouth: 0, browAsym: 0.85, lookY: -0.1 },
  think:    { brow: 0.18, tilt: 0.35, eye: 0.90, pupil: 0.88, smile: -0.05, mouth: 0, browAsym: 0.7, lookY: -0.35 },
  shock:    { brow: 1.00, tilt: -0.25, eye: 1.24, pupil: 0.64, smile: 0, mouth: 0.66, open: true, openW: 0.84, openH: 1.00, openArc: 0, sweat: 0.35 },
  scared:   { brow: 0.85, tilt: -0.65, eye: 1.26, pupil: 0.60, smile: -0.4, mouth: 0.46, open: true, openW: 0.86, openH: 0.80, openArc: -0.5, sweat: 0.9, shake: 1 },
  angry:    { brow: -0.30, tilt: -1.00, eye: 0.94, pupil: 0.92, smile: -0.55, mouth: 0, squint: 0.35, blush: 0.35 },
  yell:     { brow: -0.35, tilt: -1.00, eye: 1.04, pupil: 0.98, smile: -0.3, mouth: 0.62, open: true, openW: 1.10, openH: 0.95, openArc: -0.15, teeth: 1 },
  laugh:    { brow: 0.55, tilt: -0.15, eye: 0.80, pupil: 1.00, smile: 1.00, mouth: 0.50, open: true, openW: 1.25, openH: 0.86, openArc: 1, teeth: 1, squint: 0.35 },
  grin:     { brow: 0.45, tilt: 0.05, eye: 1.00, pupil: 1.00, smile: 1.00, mouth: 0.34, open: true, openW: 1.30, openH: 0.60, openArc: 1, teeth: 1.25 },
  smirk:    { brow: 0.35, tilt: 0.25, eye: 0.94, pupil: 1.00, smile: 0.85, mouth: 0, browAsym: 0.75, smirk: 0.8 },
  smile:    { brow: 0.40, tilt: -0.05, eye: 1.02, pupil: 1.00, smile: 0.90, mouth: 0, blush: 0.25 },
  sad:      { brow: 0.10, tilt: 0.95, eye: 0.90, pupil: 0.98, smile: -0.85, mouth: 0, lookY: 0.25 },
  tired:    { brow: -0.20, tilt: 0.45, eye: 0.66, pupil: 0.94, smile: -0.28, mouth: 0, squint: 0.2 },
  cold:     { brow: -0.18, tilt: 0.28, eye: 0.84, pupil: 0.86, smile: -0.12, mouth: 0, squint: 0.42 },
  uneasy:   { brow: 0.42, tilt: 0.70, eye: 1.04, pupil: 0.80, smile: -0.35, mouth: 0, lookY: -0.05, sweat: 0.45 },
  determined:{ brow: -0.15, tilt: -0.55, eye: 0.98, pupil: 0.98, smile: -0.10, mouth: 0, squint: 0.22 },
};

// ------------------------------------------------------------------ colour + shape helpers
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (k >= 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  else { const t = 1 + k; r *= t; g *= t; b *= t; }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ink(g, w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; }

// convex hull of two circles = tapered capsule (limb segment / finger / thumb)
function capsule(g, A, B, rA, rB) {
  const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 0.001;
  const ang = Math.atan2(dy, dx);
  const k = clamp((rA - rB) / d, -1, 1), ph = Math.acos(k);
  g.beginPath();
  g.arc(A[0], A[1], rA, ang + ph, ang - ph + Math.PI * 2, false);
  g.arc(B[0], B[1], rB, ang - ph, ang + ph, false);
  g.closePath();
}

// volume-shaded limb segment: ink silhouette → lit gradient fill → highlight strip → core shadow
function seg(g, A, B, rA, rB, col, inkW = 10) {
  g.fillStyle = INK; capsule(g, A, B, rA + inkW, rB + inkW); g.fill();
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L;
  if (nx * -0.55 + ny * -0.835 < 0) { nx = -nx; ny = -ny; } // normal points to the light (upper-left)
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, r = (rA + rB) / 2;
  const gr = g.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r);
  gr.addColorStop(0, shade(col, 0.40)); gr.addColorStop(0.40, col); gr.addColorStop(0.82, shade(col, -0.26)); gr.addColorStop(1, shade(col, -0.42));
  g.fillStyle = gr; capsule(g, A, B, rA, rB); g.fill();
  g.save(); capsule(g, A, B, rA, rB); g.clip();
  // soft highlight strip on the lit side
  g.strokeStyle = 'rgba(255,255,255,0.30)'; g.lineWidth = Math.max(5, r * 0.36); g.lineCap = 'round';
  g.beginPath(); g.moveTo(A[0] + nx * r * 0.52 + dx * 0.16, A[1] + ny * r * 0.52 + dy * 0.16); g.lineTo(B[0] + nx * r * 0.52 - dx * 0.16, B[1] + ny * r * 0.52 - dy * 0.16); g.stroke();
  // core shadow strip on the far side
  g.strokeStyle = 'rgba(0,0,0,0.20)'; g.lineWidth = Math.max(6, r * 0.40);
  g.beginPath(); g.moveTo(A[0] - nx * r * 0.58, A[1] - ny * r * 0.58); g.lineTo(B[0] - nx * r * 0.58, B[1] - ny * r * 0.58); g.stroke();
  g.restore();
}

// 2-bone IK: shoulder S, hand centre H → elbow E, wrist W, clamped hand centre
function ikArm(S, H, a, b, handOff, eb) {
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1;
  const maxHand = a + b + handOff - 2;
  let hx = H[0], hy = H[1];
  if (d > maxHand) { hx = S[0] + (dx / d) * maxHand; hy = S[1] + (dy / d) * maxHand; }
  d = Math.hypot(hx - S[0], hy - S[1]) || 1;
  const ux = (hx - S[0]) / d, uy = (hy - S[1]) / d;
  const W = [hx - ux * handOff, hy - uy * handOff];
  const dw = Math.hypot(W[0] - S[0], W[1] - S[1]) || 1;
  const wx = (W[0] - S[0]) / dw, wy = (W[1] - S[1]) / dw;
  const dd = Math.min(dw, a + b - 1);
  const along = (a * a - b * b + dd * dd) / (2 * dd);
  const hh = Math.sqrt(Math.max(0, a * a - along * along));
  const px = S[0] + wx * along, py = S[1] + wy * along;
  const nx = -wy, ny = wx;
  const c1 = [px + nx * hh, py + ny * hh], c2 = [px - nx * hh, py - ny * hh];
  const raised = hy < S[1] - 24 || eb === 'up';
  // elbow bias: 'out' = elbow sticks out to the side (shrug), 'low' = elbow drops (open palms),
  // 'up' = raised arm (elbow out & low), default = outward + slightly down
  const score = eb === 'out' ? (c) => Math.abs(c[0] - 450) * 1.6 + c[1] * 1.0
    : eb === 'low' ? (c) => Math.abs(c[0] - 450) * 0.5 + c[1] * 1.6
    : raised ? (c) => Math.abs(c[0] - 450) - c[1] * 1.0
    : (c) => Math.abs(c[0] - 450) + c[1] * 1.2;
  const E = score(c1) >= score(c2) ? c1 : c2;
  return { E, W, H: [hx, hy] };
}

// hand anchor positions per pose (canvas 900×1000; y down). Shoulders at y = 470, reach ≤ 202 px:
// arms are SHORT — hand anchors never pull them into long noodles.
const SHOULDER_R = [598, 472], SHOULDER_L = [302, 472];
const ELBOW = { open: 'low', palm: 'low', shrug: 'out', up: 'up', point: 'out', pointL: 'out' };
export const POSE = {
  hang:  { R: [612, 652], L: [288, 652] },
  hold:  { R: [546, 606], L: [354, 606] },
  holdL: { R: [580, 648], L: [330, 572] },
  holdR: { R: [614, 524], L: [328, 648] },
  point: { R: [716, 482], L: [314, 650] },
  pointL:{ R: [586, 650], L: [184, 482] },
  open:  { R: [700, 556], L: [200, 556] },
  up:    { R: [656, 336], L: [300, 652] },
  table: { R: [560, 668], L: [340, 668] },
  give:  { R: [536, 590], L: [364, 590] },
  chest: { R: [486, 562], L: [356, 610] },
  pocket:{ R: [608, 662], L: [292, 662] },
  lean:  { R: [630, 654], L: [300, 654] },
  shrug: { R: [676, 540], L: [224, 540] },
  palm:  { R: [706, 492], L: [194, 492] },
  side:  { R: [668, 618], L: [316, 648] },
};

// mitten hand with a thumb (draw in the forearm frame: +x points away from the elbow)
function drawMitten(g, x, y, ang, col, thumbSide) {
  g.save(); g.translate(x, y); g.rotate(ang);
  // thumb behind the palm
  g.save(); g.rotate(thumbSide * 0.80);
  g.fillStyle = INK; capsule(g, [2, 0], [23, 0], 15, 13.5); g.fill();
  const tg = g.createLinearGradient(0, -13, 0, 13); tg.addColorStop(0, shade(col, 0.34)); tg.addColorStop(0.5, col); tg.addColorStop(1, shade(col, -0.32));
  g.fillStyle = tg; capsule(g, [3, 0], [22, 0], 10.4, 9.2); g.fill();
  g.restore();
  // palm
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 32, 29.5, 0, 0, 7); g.fill();
  const pg = g.createRadialGradient(-8, -9, 2, 0, 0, 36);
  pg.addColorStop(0, shade(col, 0.46)); pg.addColorStop(0.48, col); pg.addColorStop(1, shade(col, -0.36));
  g.fillStyle = pg; g.beginPath(); g.ellipse(0, 0, 25, 22.5, 0, 0, 7); g.fill();
  // finger grooves + gloss
  g.strokeStyle = 'rgba(21,18,28,0.42)'; g.lineWidth = 4.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(9, -8); g.lineTo(20, -7); g.stroke();
  g.beginPath(); g.moveTo(10, 2); g.lineTo(21, 2); g.stroke();
  g.beginPath(); g.moveTo(8, 11); g.lineTo(17, 11); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.34)'; g.beginPath(); g.ellipse(-9, -10, 9, 4.6, -0.5, 0, 7); g.fill();
  g.restore();
}

// one full arm: shoulder ball → upper sleeve → elbow → forearm → cuff band → mitten
function drawArm(g, S, H, C, side, opt = {}) {
  const a = 88, b = 88, handOff = 24;
  const { E, W, H: Hc } = ikArm(S, H, a, b, handOff, opt.eb);
  const sleeve = opt.sleeve || C.jacket, cuff = C.jacket2;
  const col = C.gloves ? C.gloves : C.skin;
  // upper arm + forearm
  seg(g, S, E, 31, 27, sleeve, 10);
  seg(g, E, W, 27, 24, sleeve, 10);
  // cloth tailoring (clipped to the sleeve): elbow wear patch + elbow crease folds, outer seam
  // with stitch dashes, and a fine twill weave so the sleeves read as fabric, not plastic tubes
  g.save(); capsule(g, S, E, 31, 27); g.clip();
  const ep = g.createRadialGradient(E[0] - 6, E[1] - 6, 2, E[0], E[1], 30);
  ep.addColorStop(0, 'rgba(255,255,255,0.16)'); ep.addColorStop(0.55, 'rgba(255,255,255,0.04)'); ep.addColorStop(1, 'rgba(0,0,0,0.14)');
  g.fillStyle = ep; g.beginPath(); g.ellipse(E[0], E[1], 30, 27, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(21,18,28,0.26)'; g.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const t = i / 9; g.beginPath(); g.moveTo(S[0] + (E[0] - S[0]) * t - 20, S[1] + (E[1] - S[1]) * t - 16); g.lineTo(S[0] + (E[0] - S[0]) * t + 24, S[1] + (E[1] - S[1]) * t + 20); g.stroke(); }
  const sdx = E[0] - S[0], sdy = E[1] - S[1], sl = Math.hypot(sdx, sdy) || 1;
  const snx = -sdy / sl, sny = sdx / sl;
  const sside = (snx * 0.55 + sny * 0.83) > 0 ? 1 : -1; // seam on the shadow side
  g.strokeStyle = 'rgba(21,18,28,0.34)'; g.lineWidth = 4; g.setLineDash([8, 7]);
  g.beginPath(); g.moveTo(S[0] + snx * 19 * sside, S[1] + sny * 19 * sside); g.lineTo(E[0] + snx * 17 * sside, E[1] + sny * 17 * sside); g.stroke(); g.setLineDash([]);
  g.restore();
  g.save(); capsule(g, E, W, 27, 24); g.clip();
  for (const t of [0.18, 0.42, 0.66]) { g.strokeStyle = 'rgba(21,18,28,0.20)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(E[0] + (W[0] - E[0]) * t - 16 * sny, E[1] + (W[1] - E[1]) * t + 16 * snx); g.quadraticCurveTo(E[0] + (W[0] - E[0]) * (t + 0.06), E[1] + (W[1] - E[1]) * (t + 0.06), E[0] + (W[0] - E[0]) * (t + 0.04) + 16 * sny, E[1] + (W[1] - E[1]) * (t + 0.04) - 16 * snx); g.stroke(); }
  g.strokeStyle = 'rgba(21,18,28,0.30)'; g.lineWidth = 4; g.setLineDash([8, 7]);
  g.beginPath(); g.moveTo(E[0] + snx * 16 * sside, E[1] + sny * 16 * sside); g.lineTo(W[0] + snx * 14 * sside, W[1] + sny * 14 * sside); g.stroke(); g.setLineDash([]);
  g.restore();
  // inner elbow crease (short ink line on the body side of the elbow)
  const ex = E[0], ey = E[1];
  const bx = E[0] - (W[0] - E[0]) * 0.30 + (E[0] - S[0]) * 0.10, by = E[1] - (W[1] - E[1]) * 0.30 + (E[1] - S[1]) * 0.10;
  g.strokeStyle = 'rgba(21,18,28,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(ex + (bx - ex) * 0.2, ey + (by - ey) * 0.2); g.lineTo(ex + (bx - ex), ey + (by - ey)); g.stroke();
  // cuff band across the wrist
  const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
  g.save(); g.translate(W[0] - Math.cos(ang) * 4, W[1] - Math.sin(ang) * 4); g.rotate(ang);
  g.fillStyle = INK; rr(g, -14, -35, 28, 70, 12); g.fill();
  const cg = g.createLinearGradient(0, -30, 0, 30); cg.addColorStop(0, shade(cuff, 0.40)); cg.addColorStop(0.5, cuff); cg.addColorStop(1, shade(cuff, -0.34));
  g.fillStyle = cg; rr(g, -8.5, -29, 17, 58, 8); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-3, -22); g.lineTo(-3, 22); g.stroke();
  g.strokeStyle = 'rgba(21,18,28,0.42)'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(5, -25); g.lineTo(5, 25); g.stroke(); g.setLineDash([]);
  g.restore();
  // mitten hand
  drawMitten(g, Hc[0], Hc[1], ang, col, side === 'R' ? 1 : -1);
  return Hc;
}

// short trouser leg + cuff + rounded boot (ground at y = 974)
function drawLeg(g, cx, s, C) {
  const pants = C.pants || '#2c2f3c', boot = C.boots || '#2a1d14';
  // trouser leg (starts hidden under the coat hem)
  seg(g, [cx - s * 2, 800], [cx + s * 3, 906], 39, 34, pants, 11);
  // knee wear patch (soft lighter oval) + side seam stitching
  g.save(); capsule(g, [cx - s * 2, 800], [cx + s * 3, 906], 39, 34); g.clip();
  const kw = g.createRadialGradient(cx - 8, 842, 2, cx - 4, 848, 36); kw.addColorStop(0, 'rgba(255,255,255,0.16)'); kw.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = kw; g.beginPath(); g.ellipse(cx - 4, 848, 34, 26, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.20)'; g.lineWidth = 3.4;
  for (const yy of [822, 846, 870]) { g.beginPath(); g.moveTo(cx - 30 + s * 3, yy); g.quadraticCurveTo(cx + s * 2, yy + 9, cx + 30 + s * 3, yy); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(cx - 26, 806); g.lineTo(cx - 24 + s * 5, 900); g.stroke(); g.setLineDash([]);
  g.restore();
  // trouser crease
  g.strokeStyle = 'rgba(0,0,0,0.26)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx + s * 2, 830); g.lineTo(cx + s * 6, 896); g.stroke();
  // cuff band
  g.save(); g.translate(cx + s * 4, 904);
  g.fillStyle = INK; rr(g, -42, -14, 84, 32, 11); g.fill();
  const cg = g.createLinearGradient(-38, 0, 38, 0); cg.addColorStop(0, shade(pants, 0.32)); cg.addColorStop(0.5, pants); cg.addColorStop(1, shade(pants, -0.32));
  g.fillStyle = cg; rr(g, -36, -9, 72, 22, 8); g.fill();
  g.restore();
  // boot: chunky rounded silhouette with toe toward the outside, sole, toe cap, laces
  const bw = 52, top = 914, bot = 972, ox = s * 10;
  const bootPath = (grow = 0) => {
    const x0 = cx - bw - grow + ox * 0.3, x1 = cx + bw + grow + ox, y0 = top - grow, y1 = bot + grow;
    g.beginPath();
    g.moveTo(x0 + 14, y0 + 22);
    g.quadraticCurveTo(x0 + 16, y0, x0 + 42, y0);
    g.lineTo(x1 - 40, y0);
    g.quadraticCurveTo(x1 - 10, y0 + 2, x1 - 4, y0 + 24);
    g.lineTo(x1, y1 - 16);
    g.quadraticCurveTo(x1, y1, x1 - 18, y1);
    g.lineTo(x0 + 16, y1);
    g.quadraticCurveTo(x0, y1, x0, y1 - 18);
    g.closePath();
  };
  g.save();
  g.fillStyle = INK; bootPath(11); g.fill();
  bootPath(0); g.save(); g.clip();
  const bgd = g.createLinearGradient(x0d(cx, bw), top, x1d(cx, bw, ox), bot);
  bgd.addColorStop(0, shade(boot, 0.42)); bgd.addColorStop(0.45, shade(boot, 0.10)); bgd.addColorStop(1, shade(boot, -0.25));
  g.fillStyle = bgd; g.fillRect(cx - bw - 30, top - 10, bw * 2 + 70, bot - top + 30);
  // sole
  g.fillStyle = shade(boot, -0.55); g.fillRect(cx - bw - 20, bot - 15, bw * 2 + 80, 24);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(cx - bw - 20, bot - 17, bw * 2 + 80, 4);
  // toe cap seam
  g.strokeStyle = 'rgba(21,18,28,0.55)'; g.lineWidth = 5;
  const tx = cx + ox * 0.75;
  g.beginPath(); g.moveTo(tx, top + 18); g.quadraticCurveTo(tx + s * 14, bot - 24, tx - s * 4, bot - 14); g.stroke();
  // gloss
  g.fillStyle = 'rgba(255,255,255,0.26)'; g.beginPath(); g.ellipse(cx - 18 + ox * 0.4, top + 18, 16, 6, -0.25, 0, 7); g.fill();
  // scuffs + dust kicked up on the toe and heel
  let ds = (cx * 13 + 7) | 0; const dr = () => ((ds = (ds * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${150 + dr() * 60},${130 + dr() * 50},${100 + dr() * 40},${0.10 + dr() * 0.16})`; const dxp = cx + (dr() - 0.5) * bw * 1.7 + ox * 0.6, dyp = bot - 6 - dr() * 22; g.beginPath(); g.ellipse(dxp, dyp, 3 + dr() * 7, 1.4 + dr() * 2.4, dr() * 1.2, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(225,215,200,0.30)'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const x0 = cx - 30 + dr() * 40, y0 = top + 26 + dr() * 22; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 10 + dr() * 12, y0 + 5); g.stroke(); }
  g.restore();
  // laces
  g.strokeStyle = 'rgba(255,253,247,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx - 22 + i * 14, top + 2); g.lineTo(cx - 12 + i * 14, top + 12); g.stroke(); }
  g.restore();
}
function x0d(cx, bw) { return cx - bw; }
function x1d(cx, bw, ox) { return cx + bw + ox; }

// ----- 2D props drawn at the hand anchor -----
function propPistolSmall(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 4); g.scale(s, s); g.rotate(-0.12);
  g.fillStyle = '#20232e'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
  rr(g, -78, -34, 156, 34, 8); g.fill(); g.stroke();
  g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(26, -2); g.lineTo(72, -2); g.lineTo(86, 60); g.lineTo(44, 60); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#c3c8cf'; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30 + i * 10, 10 + i * 15); g.lineTo(78 + i * 7, 14 + i * 15); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-22, 30, 10, 30); g.lineTo(28, 30); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-68, -26); g.lineTo(60, -26); g.stroke();
  g.restore();
}
function propBundle(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 10); g.scale(s, s);
  g.fillStyle = '#5a4a38'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-96, -58); g.lineTo(88, -74); g.lineTo(104, 44); g.lineTo(-84, 66); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(30,20,10,0.55)'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-40, -60); g.quadraticCurveTo(-10, -4, -24, 58); g.stroke();
  g.beginPath(); g.moveTo(40, -66); g.quadraticCurveTo(20, -10, 48, 54); g.stroke();
  g.strokeStyle = 'rgba(214,186,140,0.5)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-10, -40); g.quadraticCurveTo(20, 0, 6, 40); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-84, -48); g.lineTo(80, -62); g.stroke();
  g.strokeStyle = '#efe6d2'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(-92, -6); g.lineTo(98, -14); g.stroke();
  g.beginPath(); g.moveTo(-6, -62); g.lineTo(10, 58); g.stroke();
  g.fillStyle = '#efe6d2'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(2, -10, 20, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(20,12,4,0.7)'; g.beginPath(); g.ellipse(-30, 30, 22, 12, 0.4, 0, 7); g.fill();
  g.restore();
}
function propEnvelope(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 6); g.scale(s, s); g.rotate(0.05);
  g.fillStyle = '#c8a06a'; g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round';
  rr(g, -92, -120, 184, 240, 8); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(70,45,20,0.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-88, -116); g.lineTo(0, -36); g.lineTo(88, -116); g.stroke();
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

// ----- mouth shapes (always clamped inside the face circle) -----
// Local head frame: centre (450,216), radius 108. The mouth centre is fixed at (450,283) in the
// mid-lower face: opening grows up/down from that anchor, never slides toward the chin, and the
// radii are capped so even the ink edge stays >= 14 px inside the head contour.
const MOUTH_Y = 283, MOUTH_MAX_RX = 54, MOUTH_MAX_RY = 20;

function drawOpenMouth(g, cx, cy, rx, ry, teeth, arc) {
  // dark interior; arc>0 lifts corners (grin), arc<0 drops them (fear/yell)
  const corner = arc * Math.min(9, ry * 0.5);
  g.save();
  g.beginPath();
  g.moveTo(cx - rx, cy - ry * 0.30 + corner);
  g.quadraticCurveTo(cx - rx * 0.72, cy - ry * 1.04, cx, cy - ry * 0.90);
  g.quadraticCurveTo(cx + rx * 0.72, cy - ry * 1.04, cx + rx, cy - ry * 0.30 + corner);
  g.quadraticCurveTo(cx + rx * 0.86, cy + ry * 0.98, cx, cy + ry);
  g.quadraticCurveTo(cx - rx * 0.86, cy + ry * 0.98, cx - rx, cy - ry * 0.30 + corner);
  g.closePath();
  g.fillStyle = '#3a121c'; g.fill();
  g.save(); g.clip();
  const ig = g.createLinearGradient(0, cy - ry, 0, cy + ry); ig.addColorStop(0, 'rgba(0,0,0,0.34)'); ig.addColorStop(1, 'rgba(255,120,90,0.16)');
  g.fillStyle = ig; g.fillRect(cx - rx - 4, cy - ry - 6, rx * 2 + 8, ry * 2 + 12);
  // tongue
  g.fillStyle = '#c2525c'; g.beginPath(); g.ellipse(cx, cy + ry * 0.86, rx * 0.60, ry * 0.48, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,150,150,0.45)'; g.beginPath(); g.ellipse(cx - rx * 0.14, cy + ry * 0.76, rx * 0.22, ry * 0.15, -0.2, 0, 7); g.fill();
  // upper teeth row
  if (teeth > 0.05) {
    const th = ry * 0.46 * clamp(teeth, 0.3, 1.3);
    g.fillStyle = '#fffdf7'; g.fillRect(cx - rx * 1.05, cy - ry * 1.2, rx * 2.1, ry * 0.55 + th);
    g.strokeStyle = 'rgba(21,18,28,0.55)'; g.lineWidth = Math.max(2, rx * 0.055);
    const n = Math.max(3, Math.round(rx / 8));
    for (let i = 1; i < n; i++) { const x = cx - rx + (i * 2 * rx) / n; g.beginPath(); g.moveTo(x, cy - ry * 0.6); g.lineTo(x, cy - ry * 0.65 + ry * 0.55 + th); g.stroke(); }
    g.beginPath(); g.moveTo(cx - rx * 1.05, cy - ry * 0.65 + ry * 0.55 + th); g.lineTo(cx + rx * 1.05, cy - ry * 0.65 + ry * 0.55 + th); g.stroke();
  }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round'; g.stroke();
  g.restore();
}

// ----- torso silhouette (capsule coat) -----
const BODY = { top: 388, bot: 840, hw: 157 };
function bodyPath(g, grow = 0) {
  const t = BODY.top - grow, b = BODY.bot + grow, w = BODY.hw + grow, cx = 450;
  g.beginPath();
  g.moveTo(cx - w + 20, b);
  g.bezierCurveTo(cx - w - 8, b - 56, cx - w - 10, t + 128, cx - w + 8, t + 50);
  g.quadraticCurveTo(cx - w + 24, t, cx, t);
  g.quadraticCurveTo(cx + w - 24, t, cx + w - 8, t + 50);
  g.bezierCurveTo(cx + w + 10, t + 128, cx + w + 8, b - 56, cx + w - 20, b);
  g.quadraticCurveTo(cx + w - 34, b + 28, cx, b + 28);
  g.quadraticCurveTo(cx - w + 34, b + 28, cx - w + 20, b);
  g.closePath();
}
function gfill(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  return gr;
}

// ----- main card renderer -----
export function drawCast(g, who, o = {}, f = 0) {
  const C = CAST[who] || CAST.stranger;
  const E = o.exprObj || EXPR[o.expr || 'neutral'] || EXPR.neutral;
  g.clearRect(0, 0, 900, 1000);
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  const breathe = Math.sin(f / 17 + (who.charCodeAt(0) % 5)) * 0.006;
  const shake = E.shake ? Math.sin(f * 1.35) * 0.014 : 0;
  const lean = clamp(o.lean || 0, -0.3, 0.3) + shake;
  const tilt = clamp(o.tilt || 0, -0.3, 0.3) + Math.sin(f / 29 + who.length) * 0.01;
  const bob = Math.sin(f / 21 + who.length) * 3 + (E.drop || 0) * (o.expr === 'scared' ? 14 : 0) + (E.shake ? Math.sin(f * 1.7) * 2.2 : 0);
  g.translate(450, 980 + bob); g.rotate(lean * 0.35 + tilt * 0.4); g.scale(1 + breathe, 1 - breathe * 0.6); g.translate(-450, -980);

  const poseName = o.pose || 'hang';
  const pose = POSE[poseName] || POSE.hang;
  const eb = ELBOW[poseName];
  const R = (o.poseR || pose.R).slice(), L = (o.poseL || pose.L).slice();
  const holdProp = o.prop && PROPS[o.prop];

  // ---- short trouser legs + cuffs + chunky boots ----
  drawLeg(g, 450 - 62, -1, C);
  drawLeg(g, 450 + 62, 1, C);

  // ---- raised arms go behind the torso/head ----
  const raisedR = R[1] < 440, raisedL = L[1] < 440;
  let HRp = R, HLp = L;
  if (raisedR) HRp = drawArm(g, SHOULDER_R, R, C, 'R', { eb });
  if (raisedL) HLp = drawArm(g, SHOULDER_L, L, C, 'L', { eb });

  // ---- neck ----
  seg(g, [450, 350], [450, 406], 37, 39, C.skin, 9);

  // ---- torso: capsule coat with volume shading (lit upper-left, shadow right + hem) ----
  g.fillStyle = INK; bodyPath(g, 7); g.fill();
  bodyPath(g, 0); g.fillStyle = C.jacket; g.fill();
  g.save(); bodyPath(g, 0); g.clip();
  g.fillStyle = gfill(g, 290, 430, 632, 800, [[0, shade(C.jacket, 0.28)], [0.40, C.jacket], [0.80, shade(C.jacket, -0.26)], [1, shade(C.jacket, -0.44)]]);
  g.fillRect(240, 370, 420, 530);
  const bhl = g.createRadialGradient(360, 468, 6, 360, 468, 200);
  bhl.addColorStop(0, 'rgba(255,255,255,0.24)'); bhl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = bhl; g.fillRect(240, 370, 420, 300);
  g.fillStyle = gfill(g, 0, 730, 0, 880, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.32)']]);
  g.fillRect(240, 720, 420, 170);
  // side panels + fold shading
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(276, 376, 78, 510); g.fillRect(546, 376, 78, 510);
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(282, 376, 16, 510);
  // inner shirt (V-neck) with its own volume shading
  g.beginPath(); g.moveTo(386, 382); g.lineTo(514, 382); g.lineTo(450, 548); g.closePath();
  g.fillStyle = gfill(g, 400, 390, 500, 540, [[0, shade(C.shirt, 0.22)], [0.5, C.shirt], [1, shade(C.shirt, -0.30)]]); g.fill();
  // fold seams
  g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(358, 392); g.quadraticCurveTo(344, 620, 352, 876); g.stroke();
  g.beginPath(); g.moveTo(542, 392); g.quadraticCurveTo(556, 620, 548, 876); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(368, 400); g.quadraticCurveTo(354, 620, 362, 870); g.stroke();
  // woven cloth: fine diagonal twill hatch (two interleaved passes), side wear, hem stitching
  for (let k = 0; k < 44; k++) {
    const x = 286 + k * 7.6;
    g.strokeStyle = 'rgba(255,255,255,0.050)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, 384); g.lineTo(x + 24, 872); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.085)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + 11, 384); g.lineTo(x + 35, 872); g.stroke();
  }
  // brushed wear where sleeves rub the coat sides
  for (const s of [-1, 1]) { const wg = g.createRadialGradient(450 + s * 140, 610, 4, 450 + s * 140, 610, 90); wg.addColorStop(0, 'rgba(255,255,255,0.10)'); wg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = wg; g.fillRect(450 + s * 140 - 90, 520, 180, 180); }
  // hem double-stitch (dashed) following the bottom curve
  g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 3; g.setLineDash([9, 7]);
  g.beginPath(); g.moveTo(300, 818); g.quadraticCurveTo(450, 852, 600, 818); g.stroke(); g.setLineDash([]);
  // V-neck edge + collar wings
  ink(g, 7); g.beginPath(); g.moveTo(386, 382); g.lineTo(450, 548); g.lineTo(514, 382); g.stroke();
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(450 + s * 6, 386); g.lineTo(450 + s * 64, 380); g.lineTo(450 + s * 42, 450); g.closePath();
    g.fillStyle = s < 0 ? shade(C.jacket2, 0.18) : shade(C.jacket2, -0.08); g.fill(); ink(g, 7); g.stroke();
  }
  // lapels
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(450 + s * 62, 384); g.lineTo(450 + s * 12, 510); g.lineTo(450 + s * 44, 532); g.lineTo(450 + s * 82, 402); g.closePath();
    g.fillStyle = s < 0 ? shade(C.jacket2, 0.22) : shade(C.jacket2, -0.12); g.fill(); ink(g, 7); g.stroke();
  }
  // buttons on the coat front
  for (const y of [556, 634, 712]) { g.fillStyle = '#e0b45a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(582, y, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(580, y - 3, 2.6, 0, 7); g.fill(); }

  // ----- apron (seller / scrapper / worker / accountant) -----
  if (who !== 'stranger' && who !== 'boss') {
    for (const s of [-1, 1]) {
      g.strokeStyle = INK; g.lineWidth = 27; g.beginPath(); g.moveTo(450 + s * 68, 532); g.lineTo(450 + s * 50, 394); g.stroke();
      g.strokeStyle = s < 0 ? shade(C.apron, 0.24) : shade(C.apron, -0.08); g.lineWidth = 15; g.beginPath(); g.moveTo(450 + s * 68, 532); g.lineTo(450 + s * 50, 394); g.stroke();
    }
    const apronPath = () => { g.beginPath(); g.moveTo(360, 520); g.lineTo(540, 520); g.lineTo(566, 900); g.lineTo(334, 900); g.closePath(); };
    apronPath(); g.fillStyle = gfill(g, 340, 560, 560, 800, [[0, shade(C.apron, 0.32)], [0.42, C.apron], [0.85, shade(C.apron, -0.24)], [1, shade(C.apron, -0.40)]]); g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(382, 524, 16, 380);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(524, 524, 44, 380);
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(356, 542); g.lineTo(544, 542); g.stroke(); g.setLineDash([]);
    // hem double-stitch, stitched patch, and a few work stains (deterministic per character)
    g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 3; g.setLineDash([8, 6]);
    g.beginPath(); g.moveTo(342, 884); g.lineTo(558, 884); g.stroke(); g.setLineDash([]);
    const ap = who === 'worker' ? [430, 610] : who === 'accountant' ? [512, 800] : [380, 640];
    g.save(); g.translate(ap[0], ap[1]); g.rotate(who === 'accountant' ? -0.08 : 0.06);
    g.fillStyle = 'rgba(255,255,255,0.10)'; rr(g, -30, -24, 60, 48, 6); g.fill();
    g.strokeStyle = 'rgba(21,18,28,0.42)'; g.lineWidth = 3.4; g.setLineDash([6, 5]); rr(g, -30, -24, 60, 48, 6); g.stroke(); g.setLineDash([]); g.restore();
    let stn = (who.length * 977 + 31) | 0; const sr = () => ((stn = (stn * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 7; i++) { const sx = 352 + sr() * 196, sy = 556 + sr() * 300, rr2 = 8 + sr() * 20; const sg2 = g.createRadialGradient(sx, sy, 0, sx, sy, rr2); sg2.addColorStop(0, `rgba(20,12,8,${0.14 + sr() * 0.10})`); sg2.addColorStop(1, 'rgba(20,12,8,0)'); g.fillStyle = sg2; g.beginPath(); g.ellipse(sx, sy, rr2, rr2 * (0.5 + sr() * 0.4), sr() * 3, 0, 7); g.fill(); }
    // weave hatch on the apron too
    for (let k = 0; k < 26; k++) { const x = 336 + k * 8.6; g.strokeStyle = 'rgba(255,255,255,0.045)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 524); g.lineTo(x + 18, 900); g.stroke(); }
    g.restore();
    apronPath(); ink(g, 11); g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = '#d9c07a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(450 + s * 82, 533, 8, 0, 7); g.fill(); g.stroke(); }
    // pocket + tools
    rr(g, 388, 704, 124, 92, 12); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); ink(g, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(396, 714); g.lineTo(504, 714); g.stroke();
    if (who === 'seller') {
      g.fillStyle = '#e8b62a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(426, 704, 28, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2a2c36'; g.beginPath(); g.arc(426, 704, 12, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = '#c9342c'; g.strokeStyle = INK; g.lineWidth = 5; rr(g, 470, 664, 12, 60, 4); g.fill(); g.stroke();
    } else if (who === 'worker') {
      g.fillStyle = '#aab4c4'; g.strokeStyle = INK; g.lineWidth = 6; g.save(); g.translate(450, 680); g.rotate(0.2); rr(g, -12, -58, 24, 70, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -58, 24, 0.5, Math.PI * 2 - 0.5); g.stroke(); g.restore();
    } else if (who === 'accountant') {
      g.fillStyle = '#f0e6d0'; g.strokeStyle = INK; g.lineWidth = 5; g.save(); g.translate(438, 696); g.rotate(-0.18); rr(g, -18, -34, 36, 58, 5); g.fill(); g.stroke(); g.restore();
    }
  }
  if (who === 'stranger') {
    // steel-grey coat: zipper, storm flap, snaps, high collar
    ink(g, 8); g.beginPath(); g.moveTo(450, 540); g.lineTo(450, 890); g.stroke();
    g.strokeStyle = '#c9ced8'; g.lineWidth = 6; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(430, 556); g.lineTo(430, 880); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(0,0,0,0.20)'; g.beginPath(); g.moveTo(462, 552); g.lineTo(560, 552); g.lineTo(560, 868); g.lineTo(462, 884); g.closePath(); g.fill();
    ink(g, 6); g.beginPath(); g.moveTo(462, 552); g.lineTo(560, 552); g.stroke();
    for (const y of [592, 670, 748, 826]) { g.fillStyle = '#d5dae4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(516, y, 8, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(316, 420); g.quadraticCurveTo(450, 520, 584, 420); g.quadraticCurveTo(560, 482, 450, 508); g.quadraticCurveTo(340, 482, 316, 420); g.closePath();
    g.fillStyle = gfill(g, 340, 430, 570, 500, [[0, shade(C.hood, 0.28)], [0.5, C.hood], [1, shade(C.hood, -0.30)]]); g.fill(); ink(g, 10); g.stroke();
  }
  if (who === 'boss') {
    // golden coat: centre seam, fur collar, gold chain + medallion, gold buttons
    ink(g, 8); g.beginPath(); g.moveTo(450, 548); g.lineTo(450, 890); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(462, 560); g.lineTo(462, 878); g.stroke();
    for (const y of [592, 674, 756, 838]) { g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(506, y, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(503, y - 3, 3.4, 0, 7); g.fill(); }
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(450 + s * 66, 438, 50, 27, s * 0.42, 0, 7);
      g.fillStyle = gfill(g, 450 + s * 66 - 48, 416, 450 + s * 66 + 48, 474, [[0, '#fff3cf'], [0.5, '#e7c27a'], [1, '#a97c2a']]); g.fill(); ink(g, 10); g.stroke();
      g.strokeStyle = 'rgba(90,56,10,0.45)'; g.lineWidth = 5;
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(450 + s * (70 + i * 22) - 8, 436 + i * 6); g.quadraticCurveTo(450 + s * (70 + i * 22), 452 + i * 6, 450 + s * (70 + i * 22) + 10, 440 + i * 6); g.stroke(); }
    }
    g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(356, 446); g.quadraticCurveTo(450, 584, 544, 446); g.stroke();
    g.strokeStyle = '#ffe27a'; g.lineWidth = 8; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(356, 446); g.quadraticCurveTo(450, 584, 544, 446); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(450, 592, 24, 18, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(444, 587, 7, 3.4, -0.4, 0, 7); g.fill();
  }
  g.restore();
  ink(g, 12); bodyPath(g, 0); g.stroke();

  // ---- layer badge (glowing mark on the chest, all except the Stranger) ----
  if (C.mark) {
    const bx = 450, by = 606;
    g.save();
    const gr = g.createRadialGradient(bx, by, 4, bx, by, 60); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.45, C.mark + 'aa'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 60, 0, 7); g.fill();
    g.fillStyle = '#1b1720'; g.strokeStyle = C.mark; g.lineWidth = 8; g.beginPath(); g.arc(bx, by, 35, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 35, -2.5, -1.2); g.stroke();
    g.fillStyle = C.mark; g.font = FONT(42, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(C.markText, bx, by + 2);
    g.restore();
  } else if (who === 'stranger') {
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; g.setLineDash([9, 10]); g.beginPath(); g.arc(450, 606, 32, 0, 7); g.stroke(); g.restore();
  }

  // ---- hanging arms (in front of the torso, behind the head) ----
  if (!raisedR) HRp = drawArm(g, SHOULDER_R, R, C, 'R', { eb });
  if (!raisedL) HLp = drawArm(g, SHOULDER_L, L, C, 'L', { eb });

  // ---- head (local frame: centre 450,216 radius 108 → scaled to HR = 124 at global y = 232) ----
  const HYc = 236, HR = 128, HS = HR / 108;
  g.save(); g.translate(450, HYc); g.rotate(tilt * 0.9); g.scale(HS, HS); g.translate(-450, -216);
  const HX = 450, HY = 216, HRr = 108;
  // hood behind the head for the stranger (with volume shading)
  if (who === 'stranger') {
    g.fillStyle = INK; g.beginPath(); g.ellipse(HX, HY - 6, HRr + 46, HRr + 50, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(HX, HY - 6, HRr + 36, HRr + 40, 0, 0, 7);
    g.fillStyle = gfill(g, HX - 120, HY - 130, HX + 130, HY + 130, [[0, shade(C.hood, 0.34)], [0.45, C.hood], [1, shade(C.hood, -0.40)]]); g.fill();
    g.beginPath(); g.ellipse(HX, HY - 4, HRr + 10, HRr + 13, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,0.30)'; g.fill();
  }
  // face sphere: lit from the upper-left with a warm terminator at the lower-right
  g.beginPath(); g.arc(HX, HY, HRr + 7, 0, 7); g.fillStyle = INK; g.fill();
  g.beginPath(); g.arc(HX, HY, HRr, 0, 7);
  const fg = g.createRadialGradient(HX - 46, HY - 48, 8, HX - 10, HY - 6, HRr * 1.5);
  fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.42, '#fffaf0'); fg.addColorStop(0.76, '#f1e2d0'); fg.addColorStop(1, '#cfb6a6');
  g.fillStyle = fg; g.fill();
  // rim light arc (upper-left) + bounce arc (lower-right), clipped to the face
  g.save(); g.beginPath(); g.arc(HX, HY, HRr - 7, 0, 7); g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(HX, HY, HRr - 12, Math.PI * 1.06, Math.PI * 1.42); g.stroke();
  g.strokeStyle = 'rgba(214,170,190,0.45)'; g.lineWidth = 8; g.beginPath(); g.arc(HX + 8, HY + 10, HRr - 16, Math.PI * 0.30, Math.PI * 0.66); g.stroke();
  if (E.blush) {
    g.fillStyle = `rgba(255,120,110,${0.30 * E.blush})`;
    g.beginPath(); g.ellipse(HX - 66, HY + 56, 26, 16, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(HX + 66, HY + 56, 26, 16, 0, 0, 7); g.fill();
  } else {
    g.fillStyle = 'rgba(255,170,120,0.13)'; g.beginPath(); g.arc(HX + 62, HY + 60, 50, 0, 7); g.fill(); g.beginPath(); g.arc(HX - 62, HY + 60, 50, 0, 7); g.fill();
  }
  g.restore();

  // eyes: large round white eyes with black outline and big black pupils
  const lookX = clamp(o.look || 0, -1, 1), lookY = clamp(E.lookY || 0, -1, 1);
  const ER = 37, EY = HY + 6, EXO = 49;
  const lid = (E.eye ?? 1) * (o.blink ? 0.08 : 1);
  const jitter = E.shake ? [(Math.sin(f * 2.3) * 3) * E.shake, (Math.cos(f * 2.9) * 2) * E.shake] : [0, 0];
  for (const s of [-1, 1]) {
    const ex = HX + s * EXO, ey = EY;
    if (o.blink || lid < 0.2) {
      g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - ER + 4, ey + 2); g.quadraticCurveTo(ex, ey + 14, ex + ER - 4, ey + 2); g.stroke();
      continue;
    }
    const rx = ER * (0.86 + 0.14 * lid), ry = ER * lid;
    // soft socket shadow under the eye
    g.fillStyle = 'rgba(90,60,80,0.10)'; g.beginPath(); g.ellipse(ex, ey + 5, rx + 5, ry + 5, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 11;
    g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, 7); g.fill(); g.stroke();
    // pupil
    g.save(); g.beginPath(); g.ellipse(ex, ey, rx - 5, ry - 5, 0, 0, 7); g.clip();
    const pr = 21.5 * (E.pupil ?? 1);
    const px = ex + lookX * 15 + jitter[0], py = ey + lookY * 11 + jitter[1];
    g.fillStyle = INK; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * 0.34, py - pr * 0.36, pr * 0.30, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(px + pr * 0.30, py + pr * 0.34, pr * 0.13, 0, 7); g.fill();
    // upper-lid shadow inside the eye
    g.fillStyle = 'rgba(40,30,50,0.10)'; g.fillRect(ex - rx - 4, ey - ry - 2, rx * 2 + 8, ry * 0.55);
    // squint: lower lid rises
    if (E.squint) {
      const cov = clamp(E.squint, 0, 1) * ry * 1.05;
      g.fillStyle = '#f6ebdd'; g.fillRect(ex - rx - 4, ey + ry - cov, rx * 2 + 8, cov + 8);
      g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(ex - rx + 2, ey + ry - cov); g.lineTo(ex + rx - 2, ey + ry - cov); g.stroke();
    }
    g.restore();
  }
  // visor (boss) — smart glasses with a transparent slit
  if (C.visor) {
    g.save(); g.globalAlpha = 0.92;
    g.fillStyle = 'rgba(40,20,60,0.55)'; g.strokeStyle = '#ffe27a'; g.lineWidth = 7; g.beginPath(); g.roundRect(HX - 96, EY - 26, 192, 50, 16); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,230,150,0.9)'; g.beginPath(); g.roundRect(HX - 80, EY - 16, 56, 10, 5); g.fill();
    g.restore();
  }
  // brows: thick expressive strokes
  g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round';
  const br = (E.brow ?? 0), tl = (E.tilt ?? 0), asym = E.browAsym || 0;
  const bBaseY = HY - 30 - br * 12;
  for (const s of [-1, 1]) {
    const inner = [HX + s * 20, 0], outer = [HX + s * 78, 0];
    const raiseS = (s === 1 ? 1 + asym * 0.9 : 1 - asym * 0.35);
    const y0 = bBaseY - (br * 5) * raiseS + tl * 10 * s * -1;
    const y1 = bBaseY - (br * 5) * raiseS - tl * 6 * s * -1;
    g.beginPath(); g.moveTo(inner[0], y0); g.quadraticCurveTo(HX + s * 48, (y0 + y1) / 2 - 6, outer[0], y1); g.stroke();
  }
  // temple sweat drop
  if (E.sweat) {
    const dx = HX + HRr * 0.70, dy = HY - HRr * 0.36 + Math.sin(f * 0.22 + 1) * 4;
    g.save(); g.translate(dx, dy); g.rotate(0.35);
    g.fillStyle = '#8fdcff'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(17, 2, 0, 17); g.quadraticCurveTo(-17, 2, 0, -24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(-5, 2, 4, 6, 0.3, 0, 7); g.fill();
    g.restore();
  }
  // mouth — fixed anchor, clamped radii (always inside the face contour)
  const MX = HX, MY = MOUTH_Y;
  const talk = clamp(o.talk || 0, 0, 1), talkW = o.talkW === undefined ? 0.55 : clamp(o.talkW, 0, 1);
  if (talk > 0.035) {
    // syllable articulation: round vowels (о/у) → narrow tall opening, wide vowels (и/э/а) → spread
    const rx = Math.min(MOUTH_MAX_RX, lerp(18, 50, talkW) * (0.86 + 0.14 * talk));
    const ry = Math.min(MOUTH_MAX_RY, 3.2 + 16.8 * talk * (0.88 + 0.12 * (1 - talkW)));
    const teeth = clamp(o.talkTeeth === undefined ? 0.55 : o.talkTeeth, 0, 1);
    drawOpenMouth(g, MX, MY, rx, ry, teeth, lerp(0.02, 0.12, talkW));
  } else if (E.open) {
    const rx = Math.min(MOUTH_MAX_RX, 26 * (E.openW ?? 1));
    const ry = Math.min(MOUTH_MAX_RY, 20 * (E.openH ?? 1) * (0.9 + 0.1 * clamp(E.mouth ?? 0.5, 0, 1)));
    drawOpenMouth(g, MX, MY, rx, ry, E.teeth || 0, E.openArc || 0);
  } else {
    const sm = (E.smile ?? 0.1);
    const hw = 28 + Math.abs(sm) * 6;
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round';
    if (E.smirk) {
      g.beginPath(); g.moveTo(MX - hw, MY + 4); g.quadraticCurveTo(MX - 4, MY + 10, MX + hw, MY - 9); g.stroke();
      g.lineWidth = 7; g.beginPath(); g.moveTo(MX + hw - 2, MY - 9); g.lineTo(MX + hw + 8, MY - 17); g.stroke();
    } else {
      g.beginPath(); g.moveTo(MX - hw, MY - 2 - sm * 5); g.quadraticCurveTo(MX, MY + sm * 15, MX + hw, MY - 2 - sm * 5); g.stroke();
    }
  }
  // headwear
  if (who === 'seller') { // flat cap
    g.fillStyle = INK; g.beginPath(); g.moveTo(HX - 118, HY - 40); g.quadraticCurveTo(HX - 104, HY - 150, HX + 12, HY - 138); g.quadraticCurveTo(HX + 102, HY - 130, HX + 116, HY - 42); g.closePath(); g.fill();
    g.fillStyle = C.cap; g.beginPath(); g.moveTo(HX - 110, HY - 46); g.quadraticCurveTo(HX - 96, HY - 142, HX + 12, HY - 130); g.quadraticCurveTo(HX + 96, HY - 124, HX + 108, HY - 48); g.closePath(); g.fill();
    g.save(); g.clip(); const cg = gfill(g, HX - 100, HY - 140, HX + 100, HY - 50, [[0, shade(C.cap, 0.32)], [0.5, C.cap], [1, shade(C.cap, -0.35)]]); g.fillStyle = cg; g.fillRect(HX - 120, HY - 150, 240, 120); g.restore();
    g.strokeStyle = INK; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); g.moveTo(HX - 110, HY - 46); g.quadraticCurveTo(HX - 96, HY - 142, HX + 12, HY - 130); g.quadraticCurveTo(HX + 96, HY - 124, HX + 108, HY - 48); g.stroke();
    // brim
    g.fillStyle = shade(C.cap, -0.2); g.strokeStyle = INK; g.lineWidth = 13;
    g.beginPath(); g.moveTo(HX - 108, HY - 50); g.quadraticCurveTo(HX - 156, HY - 36, HX - 164, HY - 18); g.quadraticCurveTo(HX - 96, HY - 40, HX - 20, HY - 46); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c9342c'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(HX + 4, HY - 130, 10, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(HX - 62, HY - 100); g.quadraticCurveTo(HX - 4, HY - 116, HX + 54, HY - 100); g.stroke();
  } else if (who === 'scrapper') { // hard hat + headlamp
    g.fillStyle = INK; g.beginPath(); g.arc(HX, HY - 30, 120, Math.PI, 0); g.closePath(); g.fill(); rr(g, HX - 132, HY - 54, 264, 34, 12); g.fill();
    g.beginPath(); g.arc(HX, HY - 30, 112, Math.PI, 0); g.closePath(); g.fillStyle = gfill(g, HX - 110, HY - 140, HX + 110, HY - 30, [[0, shade(C.cap, 0.36)], [0.5, C.cap], [1, shade(C.cap, -0.32)]]); g.fill();
    g.fillStyle = shade(C.cap, -0.1); rr(g, HX - 124, HY - 44, 248, 22, 10); g.fill();
    g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(HX, HY - 30, 112, Math.PI, 0); g.closePath(); g.stroke(); rr(g, HX - 124, HY - 44, 248, 22, 10); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX, HY - 30, 98, Math.PI * 1.12, Math.PI * 1.38); g.stroke();
    // ridge
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX, HY - 140); g.lineTo(HX, HY - 48); g.stroke();
    // lamp
    g.fillStyle = '#2e3442'; g.strokeStyle = INK; g.lineWidth = 10; rr(g, HX - 34, HY - 124, 68, 34, 12); g.fill(); g.stroke();
    const gr = g.createRadialGradient(HX, HY - 106, 2, HX, HY - 106, 40); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.4, 'rgba(255,240,160,0.8)'); gr.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(HX, HY - 106, 40, 0, 7); g.fill();
    g.strokeStyle = 'rgba(20,16,28,0.32)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX - 82, HY + 14); g.lineTo(HX - 64, HY + 26); g.stroke(); g.beginPath(); g.moveTo(HX + 78, HY + 44); g.lineTo(HX + 62, HY + 54); g.stroke();
  } else if (who === 'worker') { // hard hat teal + goggles on the brim
    g.fillStyle = INK; g.beginPath(); g.arc(HX, HY - 32, 118, Math.PI, 0); g.closePath(); g.fill(); rr(g, HX - 134, HY - 58, 268, 34, 12); g.fill();
    g.beginPath(); g.arc(HX, HY - 32, 110, Math.PI, 0); g.closePath(); g.fillStyle = gfill(g, HX - 108, HY - 142, HX + 108, HY - 32, [[0, shade(C.cap, 0.38)], [0.5, C.cap], [1, shade(C.cap, -0.32)]]); g.fill();
    g.fillStyle = shade(C.cap, -0.1); rr(g, HX - 126, HY - 48, 252, 22, 10); g.fill();
    g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(HX, HY - 32, 110, Math.PI, 0); g.closePath(); g.stroke(); rr(g, HX - 126, HY - 48, 252, 22, 10); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX, HY - 32, 96, Math.PI * 1.12, Math.PI * 1.38); g.stroke();
    g.fillStyle = '#e6e2d8'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(HX - 74, HY - 100, 64, 34, 14); g.fill(); g.stroke(); g.beginPath(); g.roundRect(HX + 10, HY - 100, 64, 34, 14); g.fill(); g.stroke();
    g.fillStyle = '#2a6fd6'; g.beginPath(); g.roundRect(HX - 64, HY - 93, 44, 20, 8); g.fill(); g.beginPath(); g.roundRect(HX + 20, HY - 93, 44, 20, 8); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.roundRect(HX - 58, HY - 90, 14, 5, 3); g.fill(); g.beginPath(); g.roundRect(HX + 26, HY - 90, 14, 5, 3); g.fill();
  } else if (who === 'boss') { // slick hair + tiny gold crown
    g.fillStyle = INK; g.beginPath(); g.moveTo(HX - 112, HY - 36); g.quadraticCurveTo(HX - 94, HY - 140, HX + 10, HY - 126); g.quadraticCurveTo(HX + 96, HY - 118, HX + 112, HY - 38); g.quadraticCurveTo(HX, HY - 80, HX - 112, HY - 36); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(HX - 104, HY - 42); g.quadraticCurveTo(HX - 86, HY - 132, HX + 10, HY - 118); g.quadraticCurveTo(HX + 90, HY - 112, HX + 104, HY - 44); g.quadraticCurveTo(HX, HY - 80, HX - 104, HY - 42); g.closePath();
    g.fillStyle = gfill(g, HX - 100, HY - 130, HX + 100, HY - 50, [[0, shade(C.cap, 0.45)], [0.45, C.cap], [1, shade(C.cap, -0.3)]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX - 76, HY - 82); g.quadraticCurveTo(HX - 40, HY - 108, HX + 10, HY - 102); g.stroke();
    g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(HX - 34, HY - 122); g.lineTo(HX - 26, HY - 154); g.lineTo(HX - 6, HY - 132); g.lineTo(HX + 12, HY - 160); g.lineTo(HX + 30, HY - 130); g.lineTo(HX + 50, HY - 150); g.lineTo(HX + 52, HY - 116); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.arc(HX + 9, HY - 142, 4, 0, 7); g.fill();
  } else if (who === 'accountant') { // Служба учёта peaked cap + red band + gold badge
    g.fillStyle = INK; g.beginPath(); g.moveTo(HX - 120, HY - 48); g.quadraticCurveTo(HX - 104, HY - 154, HX + 8, HY - 142); g.quadraticCurveTo(HX + 106, HY - 134, HX + 120, HY - 48); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(HX - 112, HY - 52); g.quadraticCurveTo(HX - 96, HY - 146, HX + 8, HY - 134); g.quadraticCurveTo(HX + 98, HY - 126, HX + 112, HY - 52); g.closePath();
    g.fillStyle = gfill(g, HX - 110, HY - 140, HX + 110, HY - 50, [[0, shade(C.cap, 0.34)], [0.5, C.cap], [1, shade(C.cap, -0.34)]]); g.fill();
    // band + visor
    g.fillStyle = '#1d1a22'; g.strokeStyle = INK; g.lineWidth = 12;
    g.beginPath(); g.moveTo(HX - 118, HY - 52); g.quadraticCurveTo(HX - 20, HY - 22, HX + 122, HY - 52); g.quadraticCurveTo(HX + 40, HY - 72, HX - 118, HY - 52); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#8f1d28'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); g.moveTo(HX - 110, HY - 52); g.quadraticCurveTo(HX - 96, HY - 146, HX + 8, HY - 134); g.quadraticCurveTo(HX + 98, HY - 126, HX + 112, HY - 52); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 5; g.beginPath(); g.moveTo(HX - 70, HY - 116); g.quadraticCurveTo(HX - 24, HY - 142, HX + 24, HY - 134); g.stroke();
    g.fillStyle = '#ffd45c'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(HX, HY - 106, 15, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(HX - 4, HY - 110, 4, 0, 7); g.fill();
  }
  g.restore();

  // ---- prop in hands (drawn at the actual hand centre) ----
  if (holdProp) {
    const side = o.propSide || 'R';
    const H = side === 'R' ? HRp : HLp;
    const sc = (o.propScale || 1.0) * (o.propK === undefined ? 1 : o.propK);
    PROPS[o.prop](g, H, sc);
  }
  g.restore();
  return { R: [HRp[0], HRp[1]], L: [HLp[0], HLp[1]] };
}
