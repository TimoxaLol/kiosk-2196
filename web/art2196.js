// «2196» canvas artwork: every sign, poster, label, screen, the hero envelope (with the pistol
// drawn on it), the rag, the list of names, and the choice-screen icons. All text goes through
// drawFitted/wrapFitted so nothing can clip or overflow its plate.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, fitText, drawFitted, wrapFitted, FONT, rng, canvasMat, glowMat } from './base2196.js';

const INK = '#15121c';
function rr(g, x, y, w, h, r, fill, stroke, lw = 4) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function grain(g, w, h, seed, n = 900, a = 0.05) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const s = 1 + r() * 3;
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * r() * 1.4})`;
    g.fillRect(r() * w, r() * h, s * (1 + r() * 3), s);
  }
}
function scratches(g, w, h, seed, n = 30, col = 'rgba(255,255,255,0.12)') {
  const r = rng(seed); g.save(); g.strokeStyle = col; g.lineWidth = 1.2;
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 60, a = r() * Math.PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.restore();
}
function grid(g, x, y, w, h, n, col, lw = 1) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw;
  for (let i = 0; i <= n; i++) { const xx = x + w * i / n, yy = y + h * i / n; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  g.restore();
}
function lampGlow(g, x, y, r, col, a = 0.55) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}

// Hand-drawn-style pistol stencil (black slide, taped brown grip) pointing left.
// (x,y) = top-left of a 420x260 design box scaled by k.
function drawPistolStencil(g, x, y, k = 1, col = '#191521', opt = {}) {
  g.save(); g.translate(x, y); g.scale(k, k);
  const slideCol = opt.slide || col, gripCol = opt.grip || col, tape = opt.tape || null, line = opt.line || col;
  g.lineJoin = 'round'; g.lineCap = 'round';
  // barrel + slide
  g.fillStyle = slideCol;
  g.beginPath(); g.moveTo(20, 52); g.lineTo(330, 52); g.lineTo(330, 52); g.lineTo(346, 66); g.lineTo(352, 104); g.lineTo(352, 132); g.lineTo(20, 132); g.closePath(); g.fill();
  // muzzle
  g.fillRect(2, 66, 26, 44);
  // barrel hole
  g.fillStyle = opt.hole || 'rgba(0,0,0,0.75)'; g.beginPath(); g.ellipse(6, 88, 7, 15, 0, 0, 7); g.fill();
  // slide serrations
  g.strokeStyle = line; g.lineWidth = 5;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(292 + i * 9, 62); g.lineTo(284 + i * 9, 122); g.stroke(); }
  // ejection port
  g.fillStyle = opt.port || 'rgba(0,0,0,0.55)'; g.fillRect(176, 62, 64, 26);
  // rear sight + front sight
  g.fillStyle = slideCol; g.fillRect(326, 40, 26, 14); g.fillRect(36, 42, 18, 12);
  // trigger guard
  g.strokeStyle = slideCol; g.lineWidth = 13;
  g.beginPath(); g.moveTo(150, 130); g.quadraticCurveTo(140, 196, 206, 198); g.lineTo(252, 196); g.stroke();
  // trigger
  g.lineWidth = 9; g.beginPath(); g.moveTo(186, 134); g.quadraticCurveTo(176, 164, 196, 180); g.stroke();
  // grip
  g.fillStyle = gripCol;
  g.beginPath(); g.moveTo(248, 128); g.lineTo(352, 128); g.lineTo(392, 246); g.quadraticCurveTo(394, 262, 372, 262); g.lineTo(286, 262); g.quadraticCurveTo(270, 260, 266, 244); g.closePath(); g.fill();
  if (opt.gripTexture) {
    g.save(); g.clip(); g.strokeStyle = opt.gripTexture; g.lineWidth = 4;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(250 + i * 12, 128); g.lineTo(290 + i * 12, 266); g.stroke(); }
    g.restore();
  }
  // duct tape wraps on the grip
  if (tape) {
    g.save(); g.beginPath(); g.moveTo(248, 128); g.lineTo(352, 128); g.lineTo(392, 246); g.quadraticCurveTo(394, 262, 372, 262); g.lineTo(286, 262); g.quadraticCurveTo(270, 260, 266, 244); g.closePath(); g.clip();
    for (const [yy, hh, rot] of [[176, 30, -0.16], [214, 30, -0.16], [244, 24, -0.16]]) {
      g.save(); g.translate(318, yy + hh / 2); g.rotate(rot); g.fillStyle = tape; g.fillRect(-90, -hh / 2, 180, hh);
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; for (let s = -84; s < 80; s += 12) { g.beginPath(); g.moveTo(s, -hh / 2 + 3); g.lineTo(s + 10, hh / 2 - 3); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.strokeRect(-90, -hh / 2, 180, hh);
      g.restore();
    }
    g.restore();
  }
  // serial plate
  if (opt.serialPlate !== false) { g.fillStyle = opt.plate || 'rgba(255,255,255,0.75)'; g.fillRect(56, 104, 96, 18); }
  g.restore();
}
function drawArrowDown(g, cx, cy, w, h, col, lw) {
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx, cy - h / 2); g.lineTo(cx, cy + h / 2); g.stroke();
  g.beginPath(); g.moveTo(cx - w / 2, cy + h / 2 - w * 0.62); g.lineTo(cx, cy + h / 2); g.lineTo(cx + w / 2, cy + h / 2 - w * 0.62); g.stroke();
  g.restore();
}
function drawArrowUp(g, cx, cy, w, h, fill, stroke, lw = 10) {
  g.save(); g.fillStyle = fill; g.strokeStyle = stroke || fill; g.lineWidth = lw; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(cx, cy - h / 2); g.lineTo(cx + w / 2, cy - h / 2 + w * 0.56); g.lineTo(cx + w * 0.2, cy - h / 2 + w * 0.56);
  g.lineTo(cx + w * 0.2, cy + h / 2); g.lineTo(cx - w * 0.2, cy + h / 2); g.lineTo(cx - w * 0.2, cy - h / 2 + w * 0.56);
  g.lineTo(cx - w / 2, cy - h / 2 + w * 0.56); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
function drawPistolIcon(g, cx, cy, s, col) {
  // compact side-view icon: muzzle left, taped grip
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.roundRect(-58, -30, 104, 26, 5); g.fill();
  g.fillRect(-66, -20, 10, 15);
  g.beginPath(); g.moveTo(20, -8); g.lineTo(62, -8); g.lineTo(72, 44); g.roundRect; // grip
  g.beginPath(); g.moveTo(18, -8); g.lineTo(54, -8); g.lineTo(70, 46); g.lineTo(38, 46); g.closePath(); g.fill();
  g.lineWidth = 7; g.beginPath(); g.moveTo(-8, -4); g.quadraticCurveTo(-14, 21, 16, 22); g.lineTo(32, 22); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(6, -4); g.quadraticCurveTo(0, 8, 10, 14); g.stroke();
  g.restore();
}

// sheet of "paper" with fold creases and oil stains
function paperBase(g, w, h, base = '#c9a56f', seed = 7) {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { // blotchy tone
    const x = r() * w, y = r() * h, rad = 60 + r() * 180, a = 0.04 + r() * 0.08;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() > 0.5 ? `rgba(90,60,25,${a})` : `rgba(255,235,190,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  grain(g, w, h, seed + 3, Math.round(w * h / 900), 0.07);
  // fibres
  g.strokeStyle = 'rgba(70,45,20,0.10)'; g.lineWidth = 1;
  for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h, a = r() * Math.PI, l = 4 + r() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  // fold creases (thirds)
  for (const fx of [0.5]) {
    const gr = g.createLinearGradient(w * fx - 8, 0, w * fx + 8, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(40,25,10,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(w * fx - 8, 0, 16, h);
    const gr2 = g.createLinearGradient(w * fx + 6, 0, w * fx + 14, 0); gr2.addColorStop(0, 'rgba(255,240,210,0.20)'); gr2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr2; g.fillRect(w * fx + 6, 0, 8, h);
  }
  for (const fy of [0.34, 0.67]) {
    const gr = g.createLinearGradient(0, h * fy - 7, 0, h * fy + 7); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(40,25,10,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, h * fy - 7, w, 14);
  }
}

// ---- hero envelope (front): large paper envelope, pistol drawn on it, taped grip, erased serial
export function envelopeCanvas(opt = {}) {
  const W = 900, H = 1280; const [c, g] = cvs(W, H);
  paperBase(g, W, H, '#c8a06a', 41);
  // oil stains from the rag
  for (const [x, y, rx, ry, a] of [[150, 1050, 170, 110, 0.34], [760, 220, 130, 160, 0.28], [640, 1120, 150, 90, 0.26], [120, 180, 110, 90, 0.22]]) {
    const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); gr.addColorStop(0, `rgba(38,26,12,${a})`); gr.addColorStop(0.7, `rgba(50,34,16,${a * 0.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(rx, ry) * 1.25, 0, 7); g.fill(); g.restore();
  }
  // darker border (edges of the envelope)
  g.strokeStyle = 'rgba(60,38,16,0.55)'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  // envelope flap line: diagonal V from top corners to centre
  g.strokeStyle = 'rgba(75,48,20,0.55)'; g.lineWidth = 7; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(8, 8); g.lineTo(W / 2, 360); g.lineTo(W - 8, 8); g.stroke();
  g.strokeStyle = 'rgba(255,235,200,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 14); g.lineTo(W / 2, 366); g.lineTo(W - 10, 14); g.stroke();
  // red wax/ink stamp bottom-left: СЛУЖБА УЧЁТА
  g.save(); g.translate(140, 1150); g.rotate(-0.16);
  g.strokeStyle = 'rgba(158,30,30,0.8)'; g.lineWidth = 8; rr(g, -112, -52, 224, 104, 12, null, 'rgba(158,30,30,0.8)', 8);
  drawFitted(g, 'СЛУЖБА', 0, -18, 192, 44, { color: 'rgba(158,30,30,0.85)' });
  drawFitted(g, 'УЧЁТА', 0, 22, 192, 44, { color: 'rgba(158,30,30,0.85)' });
  g.restore();
  // top-left form stamp box
  g.strokeStyle = INK; g.lineWidth = 5; rr(g, 44, 48, 300, 70, 8, null, INK, 5);
  drawFitted(g, 'ИЗЪЯТО • 2196', 194, 83, 270, 36, { color: INK });
  // top-right number
  drawFitted(g, '№ 0471', W - 150, 86, 200, 52, { color: INK });
  // title
  drawFitted(g, 'ПИСТОЛЕТ', W / 2, 468, 760, 104, { color: '#17121c' });
  g.fillStyle = 'rgba(23,18,28,0.85)'; g.fillRect(120, 528, 660, 8);
  drawFitted(g, '1 ШТ. • СИСТЕМА «ВОЗРАЖЕНИЕ»', W / 2, 566, 740, 38, { color: '#2a1d16' });
  // big pistol drawing (black slide, grip with silver tape)
  drawPistolStencil(g, 150, 640, 1.42, '#181420', { grip: '#6d4a2c', gripTexture: 'rgba(20,14,10,0.35)', tape: '#c9cdd2', plate: 'rgba(245,240,225,0.92)', hole: '#0b0910', port: '#0d0a12' });
  // serial plate: partly erased -> scratched out + handwritten
  g.save(); g.translate(392, 792);
  g.fillStyle = 'rgba(60,40,20,0.55)'; rr(g, -58, -16, 150, 34, 4, 'rgba(60,40,20,0.55)', null);
  g.strokeStyle = 'rgba(210,180,130,0.9)'; g.lineWidth = 4;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-52 + i * 16, -12 + (i % 3) * 6); g.lineTo(-30 + i * 16, 14 - (i % 2) * 6); g.stroke(); }
  g.restore();
  // leader line + callout "СТЁРТЫЙ НОМЕР"
  g.strokeStyle = '#8c1f1f'; g.lineWidth = 4; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(470, 812); g.lineTo(640, 852); g.lineTo(700, 852); g.stroke(); g.setLineDash([]);
  drawFitted(g, 'НОМЕР СТЁРТ', 668, 890, 300, 42, { color: '#7c1c1c' });
  // callout "РУКОЯТЬ В ИЗОЛЕНТЕ" pointing at the taped grip
  g.strokeStyle = '#7c1c1c'; g.lineWidth = 4; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(600, 1010); g.lineTo(540, 1010); g.stroke(); g.setLineDash([]);
  drawFitted(g, 'РУКОЯТЬ В ИЗОЛЕНТЕ', 520, 1074, 640, 46, { color: '#7c1c1c' });
  // small tape-roll doodle next to grip text
  g.save(); g.translate(812, 1070); g.strokeStyle = '#7c1c1c'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 11, 0, 7); g.stroke(); g.restore();
  // bottom line
  drawFitted(g, 'ВСКРЫТЬ: ЯМЫ • СЛОЙ 0', W / 2, 1222, 800, 40, { color: 'rgba(35,24,14,0.82)' });
  grain(g, W, H, 77, 700, 0.06);
  return c;
}

// ---- oily rag
export function ragCanvas() {
  const W = 1024, H = 1024; const [c, g] = cvs(W, H); const r = rng(91);
  g.fillStyle = '#4b4338'; g.fillRect(0, 0, W, H);
  // woven weave
  for (let y = 0; y < H; y += 6) { g.fillStyle = (y / 6) % 2 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)'; g.fillRect(0, y, W, 3); }
  for (let x = 0; x < W; x += 6) { g.fillStyle = (x / 6) % 2 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.04)'; g.fillRect(x, 0, 3, H); }
  // folds
  for (let i = 0; i < 14; i++) {
    const x0 = r() * W, y0 = r() * H, a = r() * Math.PI, l = 300 + r() * 500;
    const gr = g.createLinearGradient(x0, y0, x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60);
    g.save(); g.strokeStyle = i % 2 ? 'rgba(0,0,0,0.28)' : 'rgba(190,170,140,0.16)'; g.lineWidth = 10 + r() * 26; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5 + (r() - 0.5) * 140, y0 + Math.sin(a) * l * 0.5 + (r() - 0.5) * 140, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); g.stroke(); g.restore();
  }
  // oil stains + sheen
  for (let i = 0; i < 18; i++) {
    const x = r() * W, y = r() * H, rad = 40 + r() * 150;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(18,12,6,0.55)'); gr.addColorStop(0.6, 'rgba(30,20,8,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * H; lampGlow(g, x, y, 60 + r() * 60, 'rgba(255,225,180,0.5)', 0.22); }
  grain(g, W, H, 13, 2000, 0.08);
  // frayed border
  g.strokeStyle = 'rgba(20,14,8,0.55)'; g.lineWidth = 26; g.strokeRect(8, 8, W - 16, H - 16);
  return c;
}

// ---- list of names sheet
export function listCanvas() {
  const W = 900, H = 1280; const [c, g] = cvs(W, H);
  paperBase(g, W, H, '#d8cfb8', 61);
  g.strokeStyle = 'rgba(30,25,35,0.85)'; g.lineWidth = 6; g.strokeRect(34, 34, W - 68, H - 68);
  drawFitted(g, 'СПИСОК ИМЁН', W / 2, 112, 760, 92, { color: '#17121c' });
  drawFitted(g, 'ЛАРЬКИ • СЛОЙ 0 • НОЧНАЯ СМЕНА', W / 2, 178, 760, 32, { color: '#4a3a2a' });
  g.fillStyle = '#17121c'; g.fillRect(70, 208, W - 140, 6);
  const rows = [
    ['1', 'ЛАРЁК «СЕВЕР»', '04:30'],
    ['2', 'ЛАРЁК «МОСТ»', '04:30'],
    ['3', 'ЛАРЁК «ВОДА»', '04:30'],
    ['4', 'ЛАРЁК 24 — МОЁ', '04:30'],
    ['5', 'ЛАРЁК «ТРУБЫ»', '04:30'],
    ['6', 'ЛАРЁК «СВЕТ»', '04:30'],
    ['7', 'ЛАРЁК «ХЛЕБ»', '04:30'],
    ['8', 'ЛАРЁК «КРАЙ»', '04:30'],
  ];
  rows.forEach((rw, i) => {
    const y = 236 + i * 84; const mine = i === 3;
    if (mine) {
      rr(g, 58, y - 6, W - 116, 74, 10, 'rgba(178,28,36,0.92)', '#5e0c12', 6);
      g.save(); g.strokeStyle = 'rgba(255,220,210,0.85)'; g.lineWidth = 7; g.beginPath(); g.ellipse(440, y + 31, 306, 33, -0.012, 0.15, Math.PI * 2 - 0.1); g.stroke(); g.restore();
    }
    const col = mine ? '#fff6ea' : '#1b1620';
    drawFitted(g, rw[0] + '.', 96, y + 32, 56, 54, { color: col, align: 'center' });
    drawFitted(g, rw[1], 388, y + 32, 480, 50, { color: col, align: 'center' });
    drawFitted(g, rw[2], 796, y + 32, 120, 38, { color: mine ? '#ffe1b0' : '#3c3040', align: 'center' });
    if (i < 7) { g.fillStyle = 'rgba(30,25,35,0.28)'; g.fillRect(76, y + 70, W - 152, 2); }
  });
  // right column boxes: date
  g.fillStyle = 'rgba(30,25,35,0.85)'; g.fillRect(70, 950, W - 140, 4);
  rr(g, 70, 978, 380, 100, 8, 'rgba(255,250,235,0.35)', '#17121c', 5);
  drawFitted(g, 'ДАТА:', 260, 1012, 340, 36, { color: '#4a3a2a' });
  drawFitted(g, 'ЗАВТРА', 260, 1050, 340, 48, { color: '#17121c' });
  // down arrow badge
  rr(g, 486, 966, 344, 196, 14, 'rgba(178,28,36,0.95)', '#5e0c12', 7);
  drawFitted(g, 'СТРЕЛКА', 658, 1002, 300, 40, { color: '#fff3df' });
  drawArrowDown(g, 658, 1080, 66, 86, '#fff3df', 18);
  // signature + small print
  drawFitted(g, 'СОГЛАСОВАНО: СЛУЖБА УЧЁТА', W / 2, 1206, 760, 30, { color: 'rgba(40,30,25,0.8)' });
  g.strokeStyle = 'rgba(40,30,25,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(110, 1168); g.bezierCurveTo(190, 1120, 250, 1200, 330, 1160); g.stroke();
  return c;
}

// ---- Служба учёта re-sorting leaflet: the kiosk is re-sorted UP, with a signature
export function resortLeafletCanvas() {
  const W = 900, H = 1200; const [c, g] = cvs(W, H);
  paperBase(g, W, H, '#efe6d0', 73);
  g.strokeStyle = 'rgba(30,25,35,0.9)'; g.lineWidth = 8; g.strokeRect(26, 26, W - 52, H - 52);
  // red official header band
  rr(g, 40, 40, W - 80, 128, 6, '#a8202a', '#5e0c12', 6);
  drawFitted(g, 'СЛУЖБА УЧЁТА', W / 2, 92, 760, 82, { color: '#fff3df' });
  drawFitted(g, 'ЛИСТ ПЕРЕСОРТИРОВКИ • № 042', W / 2, 142, 700, 30, { color: '#ffd9b0' });
  // the kiosk line
  drawFitted(g, 'ЛАРЁК 24 — МОЁ', W / 2, 250, 800, 104, { color: '#15121c' });
  g.fillStyle = '#15121c'; g.fillRect(70, 308, W - 140, 6);
  // old placement, crossed out
  drawFitted(g, 'БЫЛО: СЛОЙ 0 • В ЯМАХ', W / 2, 360, 720, 44, { color: '#5a4a4e' });
  g.strokeStyle = '#a8202a'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(104, 368); g.lineTo(W - 100, 352); g.stroke();
  g.beginPath(); g.moveTo(110, 348); g.lineTo(W - 110, 372); g.stroke();
  // new placement frame with the green UP arrow
  rr(g, 62, 418, W - 124, 330, 18, 'rgba(210,240,214,0.55)', '#1f8a3a', 8);
  drawArrowUp(g, 196, 584, 150, 236, '#2ec45a', '#0f4a22', 12);
  drawFitted(g, 'ПЕРЕСОРТИРОВКА', 590, 486, 540, 56, { color: '#0f4a22' });
  drawFitted(g, 'ВВЕРХ', 590, 562, 540, 104, { color: '#17822f' });
  drawFitted(g, 'НОВОЕ МЕСТО: СЛОЙ 3 • ВЕРХ', 590, 662, 540, 34, { color: '#1f5a2a' });
  drawFitted(g, 'ЯВКА: ЗАВТРА 04:30', 590, 708, 540, 34, { color: '#1f5a2a' });
  // signature block (mid-lower so captions never cover it)
  g.fillStyle = 'rgba(30,25,35,0.85)'; g.fillRect(70, 790, W - 140, 5);
  drawFitted(g, 'СОГЛАСОВАНО:', 88, 846, 380, 42, { color: '#15121c', align: 'left' });
  drawFitted(g, 'ИНСПЕКТОР УЧЁТА', 88, 892, 380, 30, { color: '#5a4a4e', align: 'left' });
  // handwritten signature (blue ink squiggle) on the line
  g.strokeStyle = '#1a3a8c'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(470, 880); g.bezierCurveTo(510, 800, 548, 898, 584, 842); g.bezierCurveTo(606, 808, 620, 890, 660, 858); g.bezierCurveTo(690, 832, 704, 880, 748, 846); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(486, 862); g.quadraticCurveTo(590, 880, 742, 862); g.stroke();
  g.fillStyle = '#15121c'; g.fillRect(466, 902, 300, 4);
  drawFitted(g, '(П. СКРИПКА)', 616, 934, 300, 32, { color: '#3a2e32' });
  // round red stamp over the signature corner
  g.save(); g.translate(770, 812); g.rotate(-0.22);
  g.strokeStyle = 'rgba(178,28,36,0.88)'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 74, 0, 7); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.stroke();
  drawFitted(g, 'УЧТЕНО', 0, -8, 100, 28, { color: 'rgba(178,28,36,0.92)' });
  drawFitted(g, 'СЛУЖБА', 0, 24, 100, 22, { color: 'rgba(178,28,36,0.92)' });
  g.restore();
  // footer
  g.fillStyle = '#15121c'; g.fillRect(70, 996, W - 140, 5);
  drawFitted(g, 'ПЕРЕСОРТИРОВКА — ЭТО НЕ НАКАЗАНИЕ', W / 2, 1050, 760, 34, { color: '#3a2e32' });
  drawFitted(g, 'ЭТО УЧЁТ', W / 2, 1106, 760, 54, { color: '#a8202a' });
  return c;
}

// ---- old world photo
export function oldWorldCanvas() {
  const W = 512, H = 620; const [c, g] = cvs(W, H);
  g.fillStyle = '#f2e8d4'; g.fillRect(0, 0, W, H);
  const x0 = 26, y0 = 26, w = W - 52, h = 470;
  const sky = g.createLinearGradient(0, y0, 0, y0 + h * 0.62); sky.addColorStop(0, '#63b8f2'); sky.addColorStop(1, '#cdeeff');
  g.fillStyle = sky; g.fillRect(x0, y0, w, h);
  // sun
  lampGlow(g, x0 + w * 0.78, y0 + 90, 120, '#fff3a8', 0.95); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(x0 + w * 0.78, y0 + 90, 38, 0, 7); g.fill();
  // hills
  g.fillStyle = '#6fbf5a'; g.beginPath(); g.moveTo(x0, y0 + h * 0.52); g.quadraticCurveTo(x0 + w * 0.3, y0 + h * 0.38, x0 + w * 0.62, y0 + h * 0.5); g.quadraticCurveTo(x0 + w * 0.85, y0 + h * 0.44, x0 + w, y0 + h * 0.5); g.lineTo(x0 + w, y0 + h); g.lineTo(x0, y0 + h); g.closePath(); g.fill();
  g.fillStyle = '#4aa04a'; g.beginPath(); g.moveTo(x0, y0 + h * 0.66); g.quadraticCurveTo(x0 + w * 0.45, y0 + h * 0.56, x0 + w, y0 + h * 0.64); g.lineTo(x0 + w, y0 + h); g.lineTo(x0, y0 + h); g.closePath(); g.fill();
  // old town skyline (clean white/gold houses with red roofs)
  const hx = x0 + 60;
  for (let i = 0; i < 5; i++) {
    const bw = 46 + (i % 2) * 14, bh = 80 + (i % 3) * 26, bx = hx + i * 62, by = y0 + h * 0.62 - bh;
    g.fillStyle = '#f7edd8'; g.fillRect(bx, by, bw, bh + 40);
    g.fillStyle = i % 2 ? '#c2473a' : '#a83a30'; g.beginPath(); g.moveTo(bx - 5, by); g.lineTo(bx + bw / 2, by - 30); g.lineTo(bx + bw + 5, by); g.closePath(); g.fill();
    g.fillStyle = '#3b6f9c'; for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) g.fillRect(bx + 8 + k * (bw / 2 - 2), by + 14 + j * 28, 10, 14);
  }
  // trees
  for (const [tx, ty, s] of [[x0 + 48, y0 + h * 0.63, 1.0], [x0 + 348, y0 + h * 0.58, 1.25], [x0 + 430, y0 + h * 0.66, 0.9]]) {
    g.fillStyle = '#6a4326'; g.fillRect(tx - 5 * s, ty, 10 * s, 54 * s);
    g.fillStyle = '#2f8a3e'; g.beginPath(); g.arc(tx, ty - 12 * s, 30 * s, 0, 7); g.arc(tx - 24 * s, ty + 4 * s, 22 * s, 0, 7); g.arc(tx + 24 * s, ty + 4 * s, 22 * s, 0, 7); g.fill();
  }
  // road
  g.fillStyle = '#d9cfb8'; g.beginPath(); g.moveTo(x0 + w * 0.42, y0 + h); g.lineTo(x0 + w * 0.58, y0 + h); g.lineTo(x0 + w * 0.52, y0 + h * 0.72); g.lineTo(x0 + w * 0.48, y0 + h * 0.72); g.closePath(); g.fill();
  // frame vignette
  g.strokeStyle = 'rgba(40,30,20,0.35)'; g.lineWidth = 3; g.strokeRect(x0, y0, w, h);
  drawFitted(g, 'СТАРЫЙ МИР', W / 2, 548, 420, 56, { color: '#4a3323' });
  grain(g, W, H, 5, 400, 0.06);
  return c;
}

// ---- shelves / goods labels
export function labelCanvas(text, opt = {}) {
  const W = opt.w || 512, H = opt.h || 256; const [c, g] = cvs(W, H);
  g.fillStyle = opt.bg || '#1b1b24'; g.fillRect(0, 0, W, H);
  if (opt.stripes) { g.save(); g.fillStyle = opt.stripes; for (let x = -H; x < W + H; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 22, 0); g.lineTo(x + 22 - H * 0.5, H); g.lineTo(x - H * 0.5, H); g.closePath(); g.fill(); } g.restore(); }
  if (opt.border) { g.strokeStyle = opt.border; g.lineWidth = opt.bw || 10; g.strokeRect(opt.bw ? opt.bw * 0.5 : 5, opt.bw ? opt.bw * 0.5 : 5, W - (opt.bw || 10), H - (opt.bw || 10)); }
  if (opt.draw) opt.draw(g, W, H);
  drawFitted(g, text, W / 2 + (opt.dx || 0), H / 2 + (opt.dy || 0), W * (opt.pad ?? 0.86), opt.px || Math.round(H * 0.56), { color: opt.fg || '#fff', weight: opt.weight || 900, stroke: opt.outline, strokeColor: opt.outlineCol || '#000' });
  if (opt.grain !== false) grain(g, W, H, opt.seed || 3, 160, 0.05);
  return c;
}

// ---- neon sign canvas (dark panel or transparent)
export function neonCanvas(text, col, opt = {}) {
  const W = opt.w || 1024, H = opt.h || 320; const [c, g] = cvs(W, H);
  if (opt.bg) { g.fillStyle = opt.bg; g.fillRect(0, 0, W, H); if (opt.border) { g.strokeStyle = opt.border; g.lineWidth = opt.bw || 12; rr(g, 8, 8, W - 16, H - 16, opt.r ?? 26, null, opt.border, opt.bw || 12); } }
  if (opt.draw) opt.draw(g, W, H);
  const px = opt.px || Math.round(H * 0.56);
  // outer glow passes (local, crisp core kept)
  for (const [lw, al] of [[px * 0.34, 0.16], [px * 0.2, 0.28], [px * 0.1, 0.5]]) {
    g.save(); g.filter = 'blur(1px)'; g.lineJoin = 'round'; g.strokeStyle = col; g.globalAlpha = al; g.lineWidth = lw;
    g.font = FONT(fitText(g, text, W * (opt.pad ?? 0.84), px, {}), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(text, W / 2, H / 2 + (opt.dy || 0)); g.restore();
  }
  const used = fitText(g, text, W * (opt.pad ?? 0.84), px, {});
  g.font = FONT(used, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = opt.core || '#ffffff'; g.lineWidth = Math.max(3, used * 0.06); g.strokeText(text, W / 2, H / 2 + (opt.dy || 0));
  g.fillStyle = col; g.fillText(text, W / 2, H / 2 + (opt.dy || 0));
  // inner white-hot core
  g.save(); g.globalAlpha = 0.6; g.fillStyle = '#ffffff'; g.font = FONT(used * 0.985, 900); g.fillText(text, W / 2, H / 2 + (opt.dy || 0)); g.restore();
  return c;
}

export function posterLayerCanvas() {
  const W = 640, H = 900; const [c, g] = cvs(W, H);
  g.fillStyle = '#18213a'; g.fillRect(0, 0, W, H);
  // three layer diagram: top golden, middle teal, bottom orange/red pits
  const bx = 70, bw = W - 140;
  rr(g, bx, 120, bw, 130, 16, '#ffcf5a', '#2b1c08', 8); drawFitted(g, 'СЛОЙ 1', W / 2, 186, bw - 40, 76, { color: '#2b1c08' });
  rr(g, bx, 280, bw, 150, 16, '#2fc7d8', '#082a33', 8); drawFitted(g, 'СЛОЙ 2', W / 2, 330, bw - 40, 76, { color: '#06222b' }); drawFitted(g, 'ТРУД', W / 2, 392, bw - 40, 42, { color: '#0b3440' });
  rr(g, bx, 460, bw, 170, 16, '#e8702a', '#3a1406', 8); drawFitted(g, 'ЯМЫ', W / 2, 520, bw - 40, 86, { color: '#240a02' }); drawFitted(g, 'СЛОЙ 0', W / 2, 596, bw - 40, 40, { color: '#3a1406' });
  drawFitted(g, 'МЕТКА СЛОЯ —', W / 2, 52, W - 80, 58, { color: '#fff3d6' });
  // arrow down on the left
  drawArrowDown(g, 44, 380, 28, 320, '#ff5a4a', 12);
  drawFitted(g, 'ЗАКОН 2196', W / 2, 700, W - 80, 62, { color: '#ffe7a8' });
  drawFitted(g, 'НЕТ МЕТКИ — НЕТ ЧЕЛОВЕКА', W / 2, 770, W - 60, 40, { color: '#ff9d7a' });
  drawFitted(g, 'СЛУЖБА УЧЁТА', W / 2, 840, W - 120, 36, { color: '#9fb4d8' });
  g.strokeStyle = '#ffd76a'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
  grain(g, W, H, 21, 500, 0.07); scratches(g, W, H, 22, 20, 'rgba(255,255,255,0.15)');
  return c;
}
export function posterTopCanvas() {
  const W = 640, H = 860; const [c, g] = cvs(W, H);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd66b'); gr.addColorStop(0.55, '#ff9a3d'); gr.addColorStop(1, '#7a2d5e');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // tower silhouette in clouds
  lampGlow(g, W / 2, 280, 260, '#fff6c8', 0.75);
  g.fillStyle = '#2a1338';
  for (let i = 0; i < 7; i++) { const w = 210 - i * 24, y = 560 - i * 46; g.fillRect(W / 2 - w / 2, y, w, 52); for (let k = 0; k < 4; k++) { g.fillStyle = '#ffe28a'; g.fillRect(W / 2 - w / 2 + 14 + k * (w - 28) / 4, y + 14, 10, 18); g.fillStyle = '#2a1338'; } }
  g.fillStyle = '#2a1338'; g.beginPath(); g.moveTo(W / 2, 180); g.lineTo(W / 2 + 14, 230); g.lineTo(W / 2 - 14, 230); g.closePath(); g.fill();
  // clouds
  for (const [x, y, r] of [[120, 640, 90], [250, 680, 110], [420, 660, 120], [560, 690, 80], [80, 740, 100], [330, 760, 130], [560, 770, 100]]) { g.fillStyle = 'rgba(255,225,205,0.75)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  drawFitted(g, 'МЕСТО', W / 2, 92, W - 80, 120, { color: '#2a1338' });
  drawFitted(g, 'НАВЕРХУ', W / 2, 200, W - 80, 104, { color: '#2a1338' });
  g.fillStyle = 'rgba(42,19,56,0.9)'; g.fillRect(100, 270, W - 200, 8);
  drawFitted(g, 'СЛОЙ 1 • СВЕТ • ТИШИНА', W / 2, 318, W - 120, 38, { color: '#3a1750' });
  drawFitted(g, 'ЦЕНА: 3 ГОДА КОПИЛКИ', W / 2, 812, W - 80, 46, { color: '#2a1338' });
  g.strokeStyle = '#2a1338'; g.lineWidth = 12; g.strokeRect(14, 14, W - 28, H - 28);
  grain(g, W, H, 23, 500, 0.08); scratches(g, W, H, 24, 26, 'rgba(255,255,255,0.22)');
  return c;
}
export function postedCanvas(text, sub, bg, fg, opt = {}) {
  const W = 640, H = 820; const [c, g] = cvs(W, H);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (opt.draw) opt.draw(g, W, H);
  const wl = wrapFitted(g, text, W - 96, opt.px || 120, { maxLines: 3, weight: 900 });
  let y = H * 0.34;
  for (const ln of wl.lines) { drawFitted(g, ln, W / 2, y, W - 80, wl.px, { color: fg, stroke: opt.stroke, strokeColor: opt.strokeCol || '#000' }); y += wl.px * 1.08; }
  if (sub) {
    const sl = wrapFitted(g, sub, W - 110, opt.subPx || 46, { maxLines: 3, weight: 800 });
    let sy = Math.max(y + 30, H * 0.62);
    for (const ln of sl.lines) { drawFitted(g, ln, W / 2, sy, W - 100, sl.px, { color: opt.subFg || fg, weight: 800 }); sy += sl.px * 1.16; }
  }
  g.strokeStyle = opt.border || 'rgba(0,0,0,0.5)'; g.lineWidth = 12; g.strokeRect(10, 10, W - 20, H - 20);
  grain(g, W, H, 31, 400, 0.08); scratches(g, W, H, 33, 18, 'rgba(255,255,255,0.15)');
  return c;
}
export function photoTapeCanvas() {
  const W = 512, H = 512; const [c, g] = cvs(W, H);
  g.fillStyle = '#e0d6c2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,100,70,${0.05 + Math.random() * 0.05})`; g.fillRect(Math.random() * W, Math.random() * H, 3, 3); }
  return c;
}

// code screen texture (scrollable via texture.offset.y)
export function codeCanvas(seed = 5) {
  const W = 512, H = 1024; const [c, g] = cvs(W, H); const r = rng(seed);
  g.fillStyle = '#06131f'; g.fillRect(0, 0, W, H);
  const cols = ['#4ff0ff', '#7dff8a', '#ffd86b', '#ff7ab8', '#b79bff', '#ffffff'];
  for (let y = 6; y < H; y += 22) {
    const ind = Math.floor(r() * 4) * 22; let x = 16 + ind;
    const parts = 2 + Math.floor(r() * 4);
    for (let p = 0; p < parts && x < W - 30; p++) {
      const len = 14 + Math.floor(r() * 14) * 9;
      g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.55 + r() * 0.4;
      g.fillRect(x, y, Math.min(len, W - 16 - x), 11);
      x += len + 12;
    }
  }
  g.globalAlpha = 1;
  return c;
}
// LED digital clock, update(canvas, text) draws time
export function clockCanvas() {
  const W = 512, H = 192; const [c, g] = cvs(W, H);
  const draw = (txt = '19:00', col = '#ff5a3c') => {
    g.fillStyle = '#120a08'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#3a2620'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    // dim ghost segments
    g.font = FONT(128, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,90,60,0.10)'; g.fillText('88:88', W / 2, H / 2 + 6);
    g.fillStyle = col; g.fillText(txt, W / 2, H / 2 + 6);
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 8; y < H; y += 6) g.fillRect(0, y, W, 2);
  };
  draw(); return { canvas: c, draw };
}

// sign canvases for the kiosk & sets
export function kioskAwningCanvas() {
  const W = 1536, H = 300; const [c, g] = cvs(W, H);
  g.fillStyle = '#15111c'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffcf5a'; g.lineWidth = 12; g.strokeRect(8, 8, W - 16, H - 16);
  // marquee bulbs
  for (let x = 36; x < W - 20; x += 64) { for (const y of [30, H - 30]) { lampGlow(g, x, y, 20, '#ffe6a0', 0.9); g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } }
  drawFitted(g, 'ЛАРЁК 24', W / 2, 112, W - 260, 130, { color: '#ffd45c', stroke: '#3a1500', strokeColor: '#3a1500' });
  drawFitted(g, 'ВОДА • ЕДА • ИЗОЛЕНТА • БОТИНКИ', W / 2, 218, W - 180, 54, { color: '#5ff2ff', weight: 800 });
  return c;
}
export function shopWindowDecalCanvas() {
  const W = 1024, H = 200; const [c, g] = cvs(W, H);
  g.clearRect(0, 0, W, H);
  // open sign: bright panel
  rr(g, 40, 30, 420, 140, 18, 'rgba(255,60,90,0.92)', '#ffd0da', 8);
  drawFitted(g, 'ОТКРЫТО', 250, 102, 360, 84, { color: '#fff5ea' });
  rr(g, 520, 30, 460, 140, 18, 'rgba(20,26,46,0.85)', '#5ff2ff', 8);
  drawFitted(g, '24 ЧАСА', 750, 102, 380, 84, { color: '#5ff2ff' });
  return c;
}
export function skuTagCanvas(text, price, col = '#ffd45c') {
  const W = 256, H = 160; const [c, g] = cvs(W, H);
  rr(g, 4, 4, W - 8, H - 8, 10, '#f4ecd8', '#2a2018', 6);
  drawFitted(g, text, W / 2, 52, W - 36, 52, { color: '#241a12' });
  drawFitted(g, price, W / 2, 112, W - 40, 56, { color: '#a3221c' });
  return c;
}

// ---- choice screen icon canvases (drawn crisp by 2D overlay; these are for reuse in world)
export function pistolIconCanvas(col = '#ffffff', bg = null) {
  const S = 256; const [c, g] = cvs(S, S);
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, S, S); }
  g.save(); g.translate(S / 2 + 2, S / 2 + 14); g.scale(1.85, 1.85);
  g.fillStyle = col; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.roundRect(-58, -34, 106, 26, 5); g.fill();
  g.fillRect(-68, -24, 12, 16);
  g.beginPath(); g.moveTo(18, -10); g.lineTo(54, -10); g.lineTo(70, 46); g.lineTo(36, 46); g.closePath(); g.fill();
  g.lineWidth = 8; g.beginPath(); g.moveTo(-10, -6); g.quadraticCurveTo(-16, 20, 16, 21); g.lineTo(34, 21); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(4, -6); g.quadraticCurveTo(-2, 6, 10, 12); g.stroke();
  g.fillRect(30, -40, 12, 8); g.fillRect(-56, -40, 9, 8);
  g.restore(); return c;
}
export function greenArrowUpCanvas() {
  const S = 256; const [c, g] = cvs(S, S);
  drawArrowUp(g, S / 2, S / 2, 150, 190, '#3de06a', '#0c3a1c', 12);
  return c;
}
