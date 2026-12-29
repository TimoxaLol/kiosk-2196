// Texture splatting for floors / streets: 3 tiling albedo+normal detail layers blended by a
// painted macro mask (R, G, B weights, normalised) with per-layer roughness. Implemented as an
// onBeforeCompile patch of MeshStandardMaterial so it keeps PBR lights, shadows, IBL and fog-free
// crispness without any post-processing.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, deriveNormalCanvas } from './base2196.js';

const SPLAT_VERT_PARS = '';
function makeLayer(key, painter, w = 512, h = 512, nStrength = 2.4) {
  const [c, g] = cvs(w, h); painter(g, w, h);
  const map = mkTex(c, { repeat: true });
  const nm = mkTex(deriveNormalCanvas(c, nStrength), { repeat: true, srgb: false });
  return { map, nm };
}

// layers: [{painter, normalStrength, rough, scale}] (3 entries)
// mask: canvas painter for the splat mask (R layer0, G layer1, B layer2) or a canvas
export function splatMat(key, opt) {
  const { layers, mask, baseMask = [1, 0, 0], rough = [0.8, 0.5, 0.85], normalScale = 0.8, env = 0.28, tint = '#ffffff', repeat = 1 } = opt;
  // mask texture (sRGB false: it's data)
  const mk = opt.maskCanvas || (() => { const [c, g] = cvs(512, 512); g.fillStyle = `rgb(${baseMask[0] * 255},${baseMask[1] * 255},${baseMask[2] * 255})`; g.fillRect(0, 0, 512, 512); mask(g, 512, 512); return c; })();
  const map = mkTex(mk, { repeat: true, srgb: false });
  map.repeat.set(repeat, repeat);
  const L = layers.map((l, i) => makeLayer(key + ':' + i, l.painter, l.w || 512, l.h || 512, l.normalStrength ?? 2.4));
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: opt.metalness ?? 0, normalMap: L[0].nm, normalScale: new THREE.Vector2(normalScale, normalScale) });
  const u = {
    uS0: { value: L[0].map }, uS1: { value: L[1].map }, uS2: { value: L[2].map },
    uN0: { value: L[0].nm }, uN1: { value: L[1].nm }, uN2: { value: L[2].nm },
    uK0: { value: new THREE.Vector2(layers[0].scale || 8, layers[0].scale || 8) },
    uK1: { value: new THREE.Vector2(layers[1].scale || 6, layers[1].scale || 6) },
    uK2: { value: new THREE.Vector2(layers[2].scale || 10, layers[2].scale || 10) },
    uNR: { value: new THREE.Vector3(rough[0] ?? 0.8, rough[1] ?? 0.5, rough[2] ?? 0.85) },
    uTint: { value: new THREE.Color(tint) },
  };
  mat.userData.uniforms = u;
  mat.customProgramCacheKey = () => 'splat3';
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSpUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n\tvSpUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vSpUv;
        uniform sampler2D uS0, uS1, uS2, uN0, uN1, uN2;
        uniform vec2 uK0, uK1, uK2;
        uniform vec3 uNR;
        uniform vec3 uTint;`)
      .replace('#include <map_fragment>', `
        vec3 spW = texture2D( map, vMapUv ).rgb;
        spW = spW / max( spW.r + spW.g + spW.b, 1e-4 );
        vec3 spC0 = texture2D( uS0, vSpUv * uK0 ).rgb;
        vec3 spC1 = texture2D( uS1, vSpUv * uK1 ).rgb;
        vec3 spC2 = texture2D( uS2, vSpUv * uK2 ).rgb;
        vec4 sampledDiffuseColor = vec4( spC0 * spW.r + spC1 * spW.g + spC2 * spW.b, 1.0 );
        diffuseColor.rgb = sampledDiffuseColor.rgb * uTint;
        `)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = dot( spW, uNR );
        `)
      .replace('#include <normal_fragment_maps>', `
        vec3 spN0 = texture2D( uN0, vSpUv * uK0 ).xyz * 2.0 - 1.0;
        vec3 spN1 = texture2D( uN1, vSpUv * uK1 ).xyz * 2.0 - 1.0;
        vec3 spN2 = texture2D( uN2, vSpUv * uK2 ).xyz * 2.0 - 1.0;
        vec3 mapN = normalize( spN0 * spW.r + spN1 * spW.g + spN2 * spW.b );
        mapN.xy *= normalScale;
        normal = normalize( tbn * mapN );
        `);
  };
  mat.envMapIntensity = env;
  mat.userData.envTuned = true;
  return mat;
}

// ---------- shared layer painters ----------
export const SPLAT_PAINT = {
  marble(g, w, h) { // polished marble slabs with fine veins + joints
    g.fillStyle = '#4a3d58'; g.fillRect(0, 0, w, h);
    let s = 77; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const v = 66 + Math.floor(rnd() * 26);
      g.fillStyle = `rgb(${v + 26},${v},${v + 40})`;
      g.fillRect(i * w / 2 + 3, j * h / 2 + 3, w / 2 - 6, h / 2 - 6);
    }
    for (let k = 0; k < 26; k++) { // veins
      g.strokeStyle = `rgba(${210 + rnd() * 40},${190 + rnd() * 40},${150 + rnd() * 50},${0.10 + rnd() * 0.22})`;
      g.lineWidth = 0.8 + rnd() * 2.2; g.beginPath();
      let x = rnd() * w, y = rnd() * h; g.moveTo(x, y);
      for (let q = 0; q < 7; q++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 120; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(12,10,18,0.75)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  },
  goldInlay(g, w, h) { // hammered gold leaf with warm glints
    g.fillStyle = '#b98a2c'; g.fillRect(0, 0, w, h);
    let s = 99; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 260; k++) { const v = 130 + Math.floor(rnd() * 100); g.fillStyle = `rgba(${v + 60},${v + 20},${Math.floor(v * 0.35)},0.25)`; const sz = 6 + rnd() * 34; g.fillRect(rnd() * w, rnd() * h, sz, sz * (0.4 + rnd())); }
    g.strokeStyle = 'rgba(90,58,10,0.6)'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
  },
  darkStone(g, w, h) { // wet dark basalt
    g.fillStyle = '#221c2a'; g.fillRect(0, 0, w, h);
    let s = 41; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${40 + rnd() * 40},${34 + rnd() * 30},${50 + rnd() * 40},0.3)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 12 + rnd() * 60, 6 + rnd() * 24, rnd() * 3, 0, 6.3); g.fill(); }
    for (let k = 0; k < 1200; k++) { const v = 80 + rnd() * 60; g.fillStyle = `rgba(${v},${v - 10},${v + 20},0.18)`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  },
  asphalt(g, w, h) { // wet night asphalt with aggregate
    g.fillStyle = '#232433'; g.fillRect(0, 0, w, h);
    let s = 7; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 4200; k++) { const v = 30 + rnd() * 70; g.fillStyle = `rgba(${v},${v + 4},${v + 16},${0.25 + rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
    for (let k = 0; k < 14; k++) { g.strokeStyle = 'rgba(8,8,14,0.5)'; g.lineWidth = 2 + rnd() * 3; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
  },
  puddle(g, w, h) { // near-mirror water puddles: dark, smooth, faint ripple rings
    g.fillStyle = '#0c0e18'; g.fillRect(0, 0, w, h);
    let s = 137; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(120,140,190,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); g.arc(rnd() * w, rnd() * h, 8 + rnd() * 40, 0, 6.3); g.stroke(); }
  },
  wornPaint(g, w, h) { // scuffed hazard paint + grime
    g.fillStyle = '#3a3340'; g.fillRect(0, 0, w, h);
    let s = 211; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${190 + rnd() * 50},${150 + rnd() * 50},${30 + rnd() * 40},${0.15 + rnd() * 0.35})`; g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 3); g.fillRect(-30 - rnd() * 50, -6, 60 + rnd() * 100, 8 + rnd() * 10); g.restore(); }
    for (let k = 0; k < 600; k++) { const v = 30 + rnd() * 50; g.fillStyle = `rgba(${v},${v - 6},${v + 8},0.35)`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 10, 1 + rnd() * 4); }
  },

  concrete(g, w, h) { // power-trowelled workshop concrete: warm-grey slabs, expansion joints, hairline cracks, tyre scuffs
    g.fillStyle = '#4c5668'; g.fillRect(0, 0, w, h);
    let s = 313; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 90; k++) { const x = rnd() * w, y = rnd() * h, rad = 20 + rnd() * 130; const gr = g.createRadialGradient(x, y, 0, x, y, rad); const dk = rnd() > 0.5; gr.addColorStop(0, dk ? `rgba(26,32,46,${0.16 + rnd() * 0.14})` : `rgba(150,168,192,${0.10 + rnd() * 0.10})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (let k = 0; k < 2600; k++) { const v = 60 + rnd() * 80; g.fillStyle = `rgba(${v},${v + 12},${v + 24},${0.10 + rnd() * 0.14})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 1 + rnd() * 2.2); }
    g.strokeStyle = 'rgba(16,20,30,0.62)'; g.lineWidth = 3.5;
    for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * w / 2, 0); g.lineTo(k * w / 2, h); g.moveTo(0, k * h / 2); g.lineTo(w, k * h / 2); g.stroke(); }
    g.strokeStyle = 'rgba(170,186,206,0.22)'; g.lineWidth = 1.4;
    for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * w / 2 + 3, 0); g.lineTo(k * w / 2 + 3, h); g.moveTo(0, k * h / 2 + 3); g.lineTo(w, k * h / 2 + 3); g.stroke(); }
    g.strokeStyle = 'rgba(12,16,24,0.45)'; g.lineWidth = 1.6;
    for (let k = 0; k < 9; k++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
    for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(14,14,20,${0.25 + rnd() * 0.2})`; g.lineWidth = 8 + rnd() * 10; g.lineCap = 'round'; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.quadraticCurveTo(x + 40 + rnd() * 60, y + (rnd() - 0.5) * 60, x + 90 + rnd() * 90, y + (rnd() - 0.5) * 80); g.stroke(); }
  },
  oilStain(g, w, h) { // spilled machine oil: near-black, smooth, faint rainbow sheen
    g.fillStyle = '#0a0c12'; g.fillRect(0, 0, w, h);
    let s = 881; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 14; k++) { const x = rnd() * w, y = rnd() * h, rx = 14 + rnd() * 44, ry = 8 + rnd() * 22; g.save(); g.translate(x, y); g.rotate(rnd() * 3); g.fillStyle = `rgba(${20 + rnd() * 30},${30 + rnd() * 40},${60 + rnd() * 70},0.22)`; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.3); g.fill(); g.restore(); }
    for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(${100 + rnd() * 80},${120 + rnd() * 80},${160 + rnd() * 80},0.10)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 12, 1 + rnd() * 4, rnd() * 3, 0, 6.3); g.fill(); }
  },
  terrazzo(g, w, h) { // polished dark terrazzo with brass divider strips and marble chips
    g.fillStyle = '#3b3646'; g.fillRect(0, 0, w, h);
    let s = 577; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const chips = ['#d8cbb4', '#8f7f78', '#6e6a86', '#b9a37c', '#5a6a7a', '#e9dfd0'];
    for (let k = 0; k < 1500; k++) { const c = chips[Math.floor(rnd() * chips.length)]; g.fillStyle = c; g.globalAlpha = 0.35 + rnd() * 0.4; const x = rnd() * w, y = rnd() * h, r = 1.5 + rnd() * 5; g.beginPath(); g.moveTo(x + r, y); for (let q = 1; q < 5; q++) { const a = q / 5 * 6.283 + rnd() * 0.5; g.lineTo(x + Math.cos(a) * r * (0.6 + rnd() * 0.6), y + Math.sin(a) * r * (0.6 + rnd() * 0.6)); } g.closePath(); g.fill(); }
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(196,150,70,0.85)'; g.lineWidth = 3;
    for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * w / 2, 0); g.lineTo(k * w / 2, h); g.moveTo(0, k * h / 2); g.lineTo(w, k * h / 2); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, h);
  },
  carpetRed(g, w, h) { // official red runner carpet: velvet pile noise + gold border stripes
    g.fillStyle = '#7c1524'; g.fillRect(0, 0, w, h);
    let s = 733; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < 4200; k++) { const v = rnd(); g.fillStyle = v > 0.5 ? `rgba(170,40,50,${0.12 + rnd() * 0.16})` : `rgba(40,6,12,${0.14 + rnd() * 0.2})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 1.4 + rnd() * 2); }
    g.fillStyle = '#c9a04a'; g.fillRect(0, 10, w, 9); g.fillRect(0, h - 19, w, 9);
    g.fillStyle = 'rgba(255,230,170,0.45)'; g.fillRect(0, 13, w, 2); g.fillRect(0, h - 16, w, 2);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
  },
  wornTile(g, w, h) { // scuffed service-hall lino tiles: dark slate squares, grout, heel marks
    g.fillStyle = '#2c3242'; g.fillRect(0, 0, w, h);
    let s = 929; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = 40 + Math.floor(rnd() * 22); g.fillStyle = `rgb(${v},${v + 6},${v + 18})`; g.fillRect(i * w / 4 + 3, j * h / 4 + 3, w / 4 - 6, h / 4 - 6); }
    g.strokeStyle = 'rgba(10,12,20,0.7)'; g.lineWidth = 4; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * w / 4, 0); g.lineTo(k * w / 4, h); g.moveTo(0, k * h / 4); g.lineTo(w, k * h / 4); g.stroke(); }
    for (let k = 0; k < 700; k++) { const v = 60 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v + 16},${0.08 + rnd() * 0.10})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 1 + rnd() * 2); }
    for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(8,8,14,${0.22 + rnd() * 0.2})`; g.lineWidth = 6 + rnd() * 8; g.lineCap = 'round'; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.quadraticCurveTo(x + 30 + rnd() * 46, y + (rnd() - 0.5) * 50, x + 70 + rnd() * 70, y + (rnd() - 0.5) * 60); g.stroke(); }
  },
};
