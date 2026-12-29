// Shape-grammar skyline: towers are generated from a compact rule set (stacked tiers with
// setbacks, cornice slabs, corner pilasters, balconies, roof clutter, antennas) instead of a
// single textured box. Facade textures are painted per tier with window rhythm, lit/unlit
// variation, sills, string courses and service pipes.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, grp, box, cyl, cone, sph, torus } from './base2196.js';

const _facadeCache = new Map();
export function facadeCanvas(seed, cols, rows, opt = {}) {
  const key = `${seed}|${cols}|${rows}|${opt.style || 'n'}|${opt.lit ?? 0.5}`;
  if (_facadeCache.has(key)) return _facadeCache.get(key);
  const W = 256, H = 512;
  const [c, g] = cvs(W, H);
  const r = rng(seed);
  const base = opt.base || '#101a2e';
  const pal = opt.pal || ['#ffd27a', '#ffbe5a', '#ffe7b0', '#7fe6ff', '#ff8fc0'];
  // wall: vertical gradient + subtle weathering streaks
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, opt.top || base); gr.addColorStop(1, opt.bottom || base);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cw = W / cols, ch = H / rows;
  // horizontal string courses every 4 floors
  for (let j = 0; j < rows; j++) {
    if (j % 4 === 0 && j > 0) { g.fillStyle = opt.trim || 'rgba(255,225,140,0.5)'; g.fillRect(0, j * ch - 1.5, W, 3); }
  }
  // corner pilasters + central mullion strips
  g.fillStyle = opt.pilaster || 'rgba(255,255,255,0.10)';
  g.fillRect(0, 0, 7, H); g.fillRect(W - 7, 0, 7, H);
  if (opt.rib) g.fillRect(W / 2 - 3, 0, 6, H);
  // windows
  const lit = opt.lit ?? 0.5;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = i * cw + cw * 0.2, y = j * ch + ch * 0.22, w = cw * 0.6, h = ch * 0.54;
    const isLit = r() < lit;
    if (isLit) {
      const col = pal[Math.floor(r() * pal.length)];
      const wg = g.createLinearGradient(0, y, 0, y + h);
      wg.addColorStop(0, col); wg.addColorStop(1, opt.dim || 'rgba(60,30,10,0.75)');
      g.fillStyle = wg; g.globalAlpha = 0.72 + r() * 0.28;
      g.fillRect(x, y, w, h);
      // silhouette (person / blind / shelf) inside some lit windows
      if (r() > 0.7) { g.fillStyle = 'rgba(10,8,14,0.5)'; g.fillRect(x + w * (0.15 + r() * 0.4), y + h * 0.35, w * 0.22, h * 0.65); }
      if (r() > 0.75) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y, w, h * 0.16); }
    } else {
      g.fillStyle = r() > 0.5 ? '#0a101c' : '#16223a'; g.globalAlpha = 0.95;
      g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(120,170,220,0.10)'; g.fillRect(x, y, w * 0.36, h);
    }
    g.globalAlpha = 1;
    // frame + sill
    g.strokeStyle = opt.frame || 'rgba(8,10,18,0.75)'; g.lineWidth = 1.6; g.strokeRect(x, y, w, h);
    g.fillStyle = opt.trim || 'rgba(255,225,140,0.5)'; g.fillRect(x - 1.5, y + h, w + 3, 2.2);
    if (r() > 0.86) { // tiny balcony rail drawn under the window
      g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(x - 2, y + h + 2.5, w + 4, 2);
    }
  }
  // service pipe running down one side
  g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(W - 13, 0, 3, H);
  g.fillStyle = opt.trim || 'rgba(255,225,140,0.35)'; g.fillRect(W - 13, 0, 1, H);
  // grime at the top / bottom
  const sg = g.createLinearGradient(0, 0, 0, 26); sg.addColorStop(0, 'rgba(0,0,0,0.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sg; g.fillRect(0, 0, W, 26);
  _facadeCache.set(key, c);
  return c;
}

function ziggurat(g, M, w, d, h, steps, mat, y0 = 0) {
  for (let i = 0; i < steps; i++) {
    const k = 1 - i / (steps + 0.6);
    const s = box(w * k, h / steps, d * k, mat);
    s.position.y = y0 + (i + 0.5) * (h / steps); g.add(s);
  }
}

// Build one grammar tower standing on y=0 (base centre). Returns a THREE.Group.
export function grammarTower(opt = {}) {
  const g = grp();
  const seed = opt.seed || 1;
  const rich = opt.detail !== 'far';
  const r = rng(seed * 7919 + 13);
  const w = opt.w || 4, d = opt.d || w * 0.8, h = opt.h || 20;
  const style = opt.style || 'gold';
  const pal = opt.pal || ['#ffe27a', '#ffd45c', '#fff0b8', '#ffb43c'];
  const trim = opt.trim || '#c9962e';
  const wallCol = opt.side || '#3a2a12';
  const F = opt.trimMat || new THREE.MeshStandardMaterial({ color: trim, metalness: 0.75, roughness: 0.34 });
  const Wm = opt.wallMat || new THREE.MeshStandardMaterial({ color: wallCol, metalness: 0.25, roughness: 0.7 });
  // tier layout: 2-3 setback tiers (grammar rule: base 0.5-0.6 of height, then narrower crown)
  const nT = 2 + (r() > 0.45 ? 1 : 0);
  const fr = nT === 2 ? [0.62, 0.38] : [0.48, 0.3, 0.22];
  let y = 0, tw = w, td = d;
  for (let t = 0; t < nT; t++) {
    const th = h * fr[t];
    const cols = Math.max(3, Math.round(tw * (opt.cols || 1.6)));
    const rows = Math.max(5, Math.round(th * (opt.rows || 1.15)));
    const tex = facadeCanvas(seed * 13 + t, cols, rows, {
      base: opt.base || '#3a2508', top: opt.top || opt.base || '#3a2508', bottom: opt.bottom || opt.base || '#2a1a06',
      pal, trim: opt.trimCss || 'rgba(255,225,140,0.75)', frame: opt.frame, pilaster: opt.pilaster, lit: (opt.lit ?? 0.5) * (t === 0 ? 1 : 1.08), dim: opt.dim,
    });
    const fm = new THREE.MeshBasicMaterial({ map: mkTex(tex, { repeat: false }) });
    // side faces use a plain wall with the facade texture (cheaper, richer); top is wall
    const body = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), [fm, fm, Wm, Wm, fm, fm]);
    body.position.y = y + th / 2; g.add(body);
    // cornice slab on top of each tier
    const cor = box(tw * 1.07, Math.max(0.12, th * 0.035), td * 1.07, F);
    cor.position.y = y + th; g.add(cor);
    const cor2 = box(tw * 1.13, 0.07, td * 1.13, F);
    cor2.position.y = y + th - Math.max(0.16, th * 0.045); g.add(cor2);
    // corner pilasters on the lowest tier (grammar rule: vertical ribs frame the facade)
    if (t === 0 && rich) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const p = box(tw * 0.085, th, td * 0.085, Wm);
        p.position.set(sx * (tw / 2 - tw * 0.02), y + th / 2, sz * (td / 2 - td * 0.02)); g.add(p);
      }
    }
    if (t === nT - 1) {
      // crown grammar: stepped pyramid / drum + spire / antenna cluster
      const kind = style === 'gold' ? (r() > 0.5 ? 'spire' : 'zigg') : (r() > 0.5 ? 'zigg' : 'drum');
      if (kind === 'zigg') ziggurat(g, F, tw * 0.82, td * 0.82, th * 0.42, 3, F, y + th + 0.12);
      else if (kind === 'spire') {
        const drum = cyl(tw * 0.3, tw * 0.36, th * 0.14, 8, F); drum.position.y = y + th + 0.12 + th * 0.07; g.add(drum);
        const cn = cone(tw * 0.34, th * 0.46, 8, F); cn.position.y = y + th + 0.12 + th * 0.14 + th * 0.23; g.add(cn);
        const sp = cyl(0.03, 0.06, opt.spire || 2.4, 6, opt.spireMat || new THREE.MeshBasicMaterial({ color: opt.spireCol || '#ffe27a' }));
        sp.position.y = y + th + 0.12 + th * 0.6 + (opt.spire || 2.4) / 2; g.add(sp);
        const bead = sph(0.09, 8, 6, opt.spireMat || new THREE.MeshBasicMaterial({ color: opt.spireCol || '#ffe27a' }));
        bead.position.y = y + th + 0.12 + th * 0.6 + (opt.spire || 2.4); g.add(bead);
      } else {
        const cage = box(tw * 0.5, th * 0.16, td * 0.5, F); cage.position.y = y + th + 0.12 + th * 0.08; g.add(cage);
        const mast = cyl(0.025, 0.04, th * 0.34, 6, Wm); mast.position.y = y + th + 0.12 + th * 0.16 + th * 0.17; g.add(mast);
      }
      // rooftop clutter: water tank / AC units / dish
      if (rich && r() > 0.3) { const tank = cyl(tw * 0.1, tw * 0.1, tw * 0.16, 10, Wm); tank.position.set(tw * (r() - 0.5) * 0.6, y + th + 0.12 + tw * 0.08, td * 0.28); g.add(tank); }
      if (rich && r() > 0.45) { const ac = box(tw * 0.18, tw * 0.1, tw * 0.14, Wm); ac.position.set(-tw * 0.3, y + th + 0.12 + tw * 0.05, -td * 0.2); g.add(ac); }
    }
    // balconies on some floors of the base tier (protruding ledges + rails, grammar detail)
    if (t === 0 && rich && opt.balconies !== false) {
      const nb = 2 + Math.floor(r() * 2);
      for (let b = 0; b < nb; b++) {
        const by = y + th * (0.24 + 0.22 * b + r() * 0.06);
        const bw = tw * (0.34 + r() * 0.16), bz = td / 2 + 0.1;
        const slab = box(bw, 0.06, 0.2, F); slab.position.set((r() - 0.5) * tw * 0.4, by, bz); g.add(slab);
        const rail = box(bw, 0.035, 0.035, F); rail.position.set(slab.position.x, by + 0.24, bz + 0.085); g.add(rail);
        for (const sx of [-1, 1]) { const st = box(0.03, 0.24, 0.03, F); st.position.set(slab.position.x + sx * bw * 0.46, by + 0.12, bz + 0.085); g.add(st); }
      }
    }
    y += th + 0.1;
    if (t < nT - 1) { tw *= 0.72 + r() * 0.06; td *= 0.72 + r() * 0.06; }
  }
  // neon signage accent strip (grammar: every third tower carries a vertical sign)
  if (opt.sign && opt.signMat) {
    const sg = box(0.16, Math.min(h * 0.3, 5), 0.08, opt.signMat);
    sg.position.set(-w * 0.32, h * 0.42, d * 0.5 + 0.12); g.add(sg);
  }
  // side drain pipes (vertical)
  if (rich) for (const sx of [-1, 1]) {
    if (r() > 0.5) { const p = cyl(0.035, 0.035, h * 0.8, 6, F); p.position.set(sx * (w / 2 + 0.03), h * 0.4, d * 0.22); g.add(p); }
  }
  return g;
}
