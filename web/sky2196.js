// Volumetric cloud sky, ray-marched once on the CPU into an equirectangular canvas (no GPU
// post-processing, no per-frame cost). Used as scene.background for the golden-hour "top" set:
// lit cumulus towers above a soft cloud sea, warm sun bloom at the horizon, purple zenith.
import * as THREE from './lib/three.module.js';
import { cvs } from './base2196.js';

const P = new Uint8Array(512);
{
  let s = 2196 >>> 0;
  for (let i = 0; i < 512; i++) { s = (s * 1664525 + 1013904223) >>> 0; P[i] = s >>> 24; }
}
const fade = (t) => t * t * (3 - 2 * t);
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  const h = (i, j, k) => P[(P[(P[(i & 255)] + (j & 255)) & 255] + (k & 255)) & 255] / 255;
  const n000 = h(xi, yi, zi), n100 = h(xi + 1, yi, zi), n010 = h(xi, yi + 1, zi), n110 = h(xi + 1, yi + 1, zi);
  const n001 = h(xi, yi, zi + 1), n101 = h(xi + 1, yi, zi + 1), n011 = h(xi, yi + 1, zi + 1), n111 = h(xi + 1, yi + 1, zi + 1);
  const x00 = n000 + (n100 - n000) * xf, x10 = n010 + (n110 - n010) * xf;
  const x01 = n001 + (n101 - n001) * xf, x11 = n011 + (n111 - n011) * xf;
  const y0 = x00 + (x10 - x00) * yf, y1 = x01 + (x11 - x01) * yf;
  return y0 + (y1 - y0) * zf;
}
function fbm(x, y, z, oct = 3) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, z * f); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// sky gradient used behind the clouds (also exported as CSS-style stops for other sets)
const SKY = [[-0.10, '#ffd694'], [0.0, '#ffb96a'], [0.10, '#ff8a4e'], [0.24, '#d6544c'], [0.42, '#93366b'], [0.68, '#4d2266'], [1.0, '#24124a']];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const SKYC = SKY.map(([e, h]) => [e, hex(h)]);
function skyCol(e, out) {
  if (e <= SKYC[0][0]) { out[0] = SKYC[0][1][0]; out[1] = SKYC[0][1][1]; out[2] = SKYC[0][1][2]; return; }
  for (let i = 1; i < SKYC.length; i++) {
    if (e <= SKYC[i][0]) {
      const [e0, c0] = SKYC[i - 1], [e1, c1] = SKYC[i];
      const t = sstep(e0, e1, e);
      out[0] = mix(c0[0], c1[0], t); out[1] = mix(c0[1], c1[1], t); out[2] = mix(c0[2], c1[2], t); return;
    }
  }
  const c = SKYC[SKYC.length - 1][1]; out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
}

export function bakeCloudSky(opt = {}) {
  const OUT_W = opt.w || 1024, OUT_H = opt.h || 512;
  const w = opt.iw || 384, h = opt.ih || 192;
  const [oc, og] = cvs(w, h);
  const id = og.createImageData(w, h); const out = id.data;
  const sunAz = opt.sunAz ?? -Math.PI / 2;                  // camera looks toward -z
  const sunEl = opt.sunEl ?? 0.07;
  const sun = [Math.cos(sunAz) * Math.cos(sunEl), Math.sin(sunEl), Math.sin(sunAz) * Math.cos(sunEl)];
  const sc = [0, 0, 0];
  const litCol = opt.lit || [255, 232, 196], shadowCol = opt.shadow || [104, 58, 92], seaCol = opt.sea || [255, 214, 168];
  const slab = [opt.base ?? 0.36, opt.top ?? 0.62];
  const steps = opt.steps || 12;
  const dens = opt.dens ?? 0.72, thresh = opt.thresh ?? 0.50, freq = opt.freq ?? 1.35;
  for (let j = 0; j < h; j++) {
    const v = 1 - (j + 0.5) / h;
    const el = (v - 0.5) * Math.PI, sy = Math.sin(el), ce = Math.cos(el);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w, az = (u - 0.5) * Math.PI * 2;
      const dx = Math.cos(az) * ce, dy = sy, dz = Math.sin(az) * ce;
      // sun proximity for glow
      const sd = Math.max(0, dx * sun[0] + dy * sun[1] + dz * sun[2]);
      skyCol(dy, sc);
      // sun bloom: tight bright core + wide warm halo
      const bloom = Math.pow(sd, 28) * 210 + Math.pow(sd, 5) * 70;
      let r = sc[0] + bloom * 1.0, g = sc[1] + bloom * 0.82, b = sc[2] + bloom * 0.52;
      if (dy > -0.02) {
        // cumulus deck: march through the slab between slab[0] and slab[1] along the ray
        const y0 = Math.max(dy, 0.015);
        const t0 = slab[0] / y0, t1 = Math.min(slab[1] / y0, 46);
        let tr = 1; // transmittance
        let cr = 0, cg = 0, cb = 0;
        if (t1 > t0) {
          const dt = (t1 - t0) / steps;
          for (let k = 0; k < steps; k++) {
            const t = t0 + (k + 0.5) * dt;
            const px = dx * t, py = dy * t, pz = dz * t;
            const n = fbm(px * freq + 3.1, py * freq * 1.6, pz * freq - 1.7, 4);
            // tower profiles: higher density near the bottom of the slab, rounded puff tops
            const hgt = (py - slab[0]) / (slab[1] - slab[0]);
            const d = sstep(thresh, thresh + 0.22, n + (0.5 - hgt) * 0.16) * dens;
            if (d > 0.002) {
              // light march toward the sun (cheap 3-tap):
              const qx = px + sun[0] * 0.55, qy = py + sun[1] * 0.55, qz = pz + sun[2] * 0.55;
              const nl = fbm(qx * freq + 3.1, qy * freq * 1.6, qz * freq - 1.7, 3);
              const occ = sstep(thresh, thresh + 0.3, nl + (0.5 - hgt) * 0.16);
              const litT = Math.max(0.08, 1 - occ * 0.82);
              const a = 1 - Math.exp(-d * dt * 2.6);
              const lr = mix(shadowCol[0], litCol[0], litT), lg = mix(shadowCol[1], litCol[1], litT), lb = mix(shadowCol[2], litCol[2], litT);
              // rim warmth facing the sun
              const rim = Math.pow(sd, 4) * 0.45 * litT;
              cr += tr * a * (lr + rim * 255); cg += tr * a * (lg + rim * 240); cb += tr * a * (lb + rim * 150 * 1.1);
              tr *= 1 - a;
              if (tr < 0.03) break;
            }
          }
          r = r * tr + cr; g = g * tr + cg; b = b * tr + cb;
        }
      }
      if (dy < 0.03) {
        // cloud sea below the horizon: soft rolling billows lit from the sun side
        const below = sstep(0.03, -0.02, dy);
        const yy = Math.max(0.02, -dy);
        const t = 0.55 / yy;
        const px = dx * t, pz = dz * t;
        const n1 = fbm(px * 0.55 + 4, 0.3, pz * 0.55 - 2, 4);
        const n2 = fbm((px - sun[0] * 0.9) * 0.55 + 4, 0.3, (pz - sun[2] * 0.9) * 0.55 -2, 3);
        const shade = sstep(0.34, 0.72, n1) * 0.62 + (n1 - n2) * 0.9;
        const hz = sstep(0.24, 0.0, yy); // blend into horizon haze
        const fog = Math.exp(-yy * 3.2);
        const a0 = mix(seaCol[0] * 0.72, seaCol[0], shade), a1 = mix(seaCol[1] * 0.62, seaCol[1], shade), a2 = mix(seaCol[2] * 0.66, seaCol[2] * 0.96, shade);
        // far sea fades to warm pink haze
        const ha = 1 - fog;
        r = mix(mix(r, a0, 1), 244, ha * 0.75); g = mix(mix(g, a1, 1), 168, ha * 0.75); b = mix(mix(b, a2, 1), 120, ha * 0.75);
        r = mix(r, r * 0.86 + 20, below * 0.4); g = mix(g, g * 0.78 + 8, below * 0.4); b = mix(b, b * 0.82 + 16, below * 0.4);
      }
      // gentle filmic shoulder so brights don't clip hard
      r = 255 * (1 - Math.exp(-r / 235)); g = 255 * (1 - Math.exp(-g / 235)); b = 255 * (1 - Math.exp(-b / 235));
      const o = (j * w + i) * 4;
      out[o] = Math.max(0, Math.min(255, r)); out[o + 1] = Math.max(0, Math.min(255, g)); out[o + 2] = Math.max(0, Math.min(255, b)); out[o + 3] = 255;
    }
  }
  og.putImageData(id, 0, 0);
  // smooth upsample to the final equirect canvas (clouds are soft, so bilinear is right)
  const [fc, fg] = cvs(OUT_W, OUT_H);
  fg.imageSmoothingEnabled = true; fg.imageSmoothingQuality = 'high';
  fg.drawImage(oc, 0, 0, OUT_W, OUT_H);
  return fc;
}

export function cloudSkyTexture(opt = {}) {
  const t = new THREE.CanvasTexture(bakeCloudSky(opt));
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return t;
}
