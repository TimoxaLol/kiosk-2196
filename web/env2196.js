// 2196 IBL: small procedural equirect environments converted once with PMREMGenerator.
// They give metal / glass / wet surfaces believable coloured reflections (warm kiosk bulb,
// cyan tube light, city neon, molten pits glow, sunset on the top layer) without any post FX.
import * as THREE from './lib/three.module.js';
import { cvs, rng } from './base2196.js';

function radial(g, x, y, r, stops) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

// Equirect layout: y = 0 zenith, y = H/2 horizon, y = H nadir; u wraps azimuth.
function paint(which, g, w, h) {
  const H = h;
  const vgrad = (stops) => { const gr = g.createLinearGradient(0, 0, 0, H); for (const [p, c] of stops) gr.addColorStop(p, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
  const R = rng(9001 + which.length * 37);
  if (which === 'kiosk') {
    vgrad([[0, '#6a4a3a'], [0.22, '#4a3048'], [0.45, '#2a1c36'], [0.5, '#5a2c2a'], [0.62, '#22141e'], [1, '#120c14']]);
    radial(g, w * 0.5, h * 0.08, w * 0.26, [[0, 'rgba(255,236,200,0.95)'], [0.25, 'rgba(255,176,90,0.65)'], [1, 'rgba(255,140,60,0)']]);
    radial(g, w * 0.16, h * 0.36, w * 0.12, [[0, 'rgba(120,242,255,0.85)'], [0.4, 'rgba(80,200,255,0.35)'], [1, 'rgba(60,160,255,0)']]);
    radial(g, w * 0.82, h * 0.34, w * 0.1, [[0, 'rgba(255,190,120,0.7)'], [0.5, 'rgba(255,140,80,0.25)'], [1, 'rgba(255,120,60,0)']]);
    g.fillStyle = 'rgba(255,225,190,0.55)'; g.fillRect(w * 0.38, h * 0.05, w * 0.06, h * 0.09);
  } else if (which === 'kioskExt' || which === 'city') {
    const ext = which === 'kioskExt';
    vgrad([[0, ext ? '#06061a' : '#050410'], [0.36, ext ? '#181038' : '#120e2c'], [0.49, ext ? '#4a1e4a' : '#2e1436'], [0.52, ext ? '#2a1228' : '#160c1e'], [1, '#0a0710']]);
    radial(g, w * 0.5, h * 0.47, w * 0.07, [[0, 'rgba(255,200,130,0.95)'], [0.3, 'rgba(255,140,70,0.5)'], [1, 'rgba(255,100,40,0)']]);
    radial(g, w * 0.18, h * 0.3, w * 0.2, [[0, 'rgba(255,70,150,0.7)'], [0.5, 'rgba(180,40,140,0.25)'], [1, 'rgba(120,20,120,0)']]);
    radial(g, w * 0.8, h * 0.26, w * 0.24, [[0, 'rgba(90,200,255,0.55)'], [0.55, 'rgba(60,120,255,0.2)'], [1, 'rgba(40,80,200,0)']]);
    // scattered lit windows / neon signs along the horizon
    for (let i = 0; i < 46; i++) {
      const x = R() * w, y = h * (0.34 + R() * 0.15), sw = 2 + R() * 10, sh = 1 + R() * 7;
      const pal = ['rgba(255,210,120,0.8)', 'rgba(255,90,160,0.75)', 'rgba(95,242,255,0.8)', 'rgba(180,130,255,0.7)'];
      g.fillStyle = pal[Math.floor(R() * pal.length)]; g.fillRect(x, y, sw, sh);
    }
  } else if (which === 'pits') {
    vgrad([[0, '#08050c'], [0.38, '#1e0c10'], [0.48, '#4a1808'], [0.57, '#b83c0a'], [0.7, '#ff7a1a'], [0.86, '#ffc050'], [1, '#ffe0a0']]);
    radial(g, w * 0.5, h * 0.78, w * 0.5, [[0, 'rgba(255,200,80,0.85)'], [0.4, 'rgba(255,110,20,0.45)'], [1, 'rgba(255,60,0,0)']]);
    radial(g, w * 0.2, h * 0.56, w * 0.16, [[0, 'rgba(255,150,60,0.75)'], [1, 'rgba(255,80,20,0)']]);
    radial(g, w * 0.82, h * 0.6, w * 0.18, [[0, 'rgba(255,120,40,0.7)'], [1, 'rgba(200,50,10,0)']]);
  } else if (which === 'factory') {
    vgrad([[0, '#123044'], [0.3, '#1e4a60'], [0.48, '#2a5a70'], [0.52, '#14262e'], [1, '#0a141a']]);
    // long strip lights on the ceiling + teal welding glow from the back
    g.fillStyle = 'rgba(255,236,200,0.95)'; g.fillRect(w * 0.28, h * 0.08, w * 0.2, h * 0.035); g.fillRect(w * 0.66, h * 0.12, w * 0.16, h * 0.035);
    radial(g, w * 0.3, h * 0.1, w * 0.2, [[0, 'rgba(255,220,170,0.6)'], [1, 'rgba(255,200,140,0)']]);
    radial(g, w * 0.5, h * 0.44, w * 0.22, [[0, 'rgba(95,242,255,0.7)'], [0.5, 'rgba(60,170,220,0.25)'], [1, 'rgba(40,120,200,0)']]);
    for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(255,180,90,0.7)'; g.fillRect(w * (0.1 + i * 0.34), h * 0.46, w * 0.03, h * 0.03); }
  } else if (which === 'top') {
    vgrad([[0, '#2a1450'], [0.24, '#5a2268'], [0.38, '#a83a6a'], [0.46, '#e0623a'], [0.52, '#ffb35a'], [0.62, '#ffd28a'], [0.8, '#3a1e2a'], [1, '#1a1018']]);
    radial(g, w * 0.5, h * 0.48, w * 0.13, [[0, 'rgba(255,248,220,1)'], [0.25, 'rgba(255,225,150,0.8)'], [0.6, 'rgba(255,160,80,0.3)'], [1, 'rgba(255,120,60,0)']]);
    radial(g, w * 0.12, h * 0.42, w * 0.25, [[0, 'rgba(255,110,170,0.45)'], [1, 'rgba(200,60,140,0)']]);
    radial(g, w * 0.86, h * 0.3, w * 0.25, [[0, 'rgba(160,120,255,0.5)'], [1, 'rgba(100,60,200,0)']]);
  } else { // accounting
    vgrad([[0, '#2a2230'], [0.28, '#241a26'], [0.48, '#3a1c1c'], [0.52, '#1e1218'], [1, '#0e0a0e']]);
    g.fillStyle = 'rgba(255,225,190,0.9)'; g.fillRect(w * 0.4, h * 0.07, w * 0.2, h * 0.03);
    radial(g, w * 0.5, h * 0.08, w * 0.25, [[0, 'rgba(255,210,160,0.6)'], [1, 'rgba(255,180,120,0)']]);
    radial(g, w * 0.12, h * 0.44, w * 0.16, [[0, 'rgba(255,70,60,0.85)'], [0.5, 'rgba(220,50,50,0.35)'], [1, 'rgba(180,30,30,0)']]);
  }
}

export function buildEnvs(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const out = {};
  for (const name of ['kiosk', 'kioskExt', 'city', 'pits', 'factory', 'top', 'accounting']) {
    const [c, g] = cvs(256, 128);
    paint(name, g, 256, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    out[name] = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
  }
  pmrem.dispose();
  return out;
}

// Give every standard material a sane reflection weight once: metal & glossy surfaces take the
// IBL strongly, matte surfaces only a little, so the direct-light look of the film is preserved.
export function tuneEnvIntensity(root) {
  const seen = new Set();
  root.traverse((o) => {
    if (!o.material) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || seen.has(m) || !m.isMeshStandardMaterial) continue;
      seen.add(m);
      if (m.userData.envTuned) continue;
      m.userData.envTuned = true;
      const metal = m.metalness || 0;
      m.envMapIntensity = metal >= 0.4 ? 0.95 : 0.28;
    }
  });
}
