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

// ---------- night sky (kioskExt street + city megastructure), baked once on CPU ----------
// Deep indigo zenith → violet/magenta horizon glow, three star layers (bright pin-points with a
// soft halo, mid dust, faint field), a tilted milky-way band from 4-octave fbm, thin cloud banks
// lit from below by the street/city glow, and (mode 'city') a dense band of lit portholes and
// neon towers that dissolves into haze at the horizon. Equirect, used as scene.background.
const hash2 = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const NIGHT = {
  street: { zen: [8, 8, 28], mid: [22, 16, 52], hor: [78, 34, 78], glow: [255, 120, 120], glow2: [120, 220, 255], cloud: [60, 36, 86], cloudLit: [255, 130, 140], stars: 1.0 },
  city:   { zen: [6, 5, 20], mid: [18, 12, 46], hor: [92, 30, 74], glow: [255, 150, 80], glow2: [255, 80, 160], cloud: [46, 28, 74], cloudLit: [255, 150, 110], stars: 0.7 },
};
export function bakeNightSky(opt = {}) {
  const OUT_W = opt.w || 1024, OUT_H = opt.h || 512;
  const w = opt.iw || 384, h = opt.ih || 192;
  const P = NIGHT[opt.mode || 'street'] || NIGHT.street;
  const [oc, og] = cvs(w, h); const id = og.createImageData(w, h); const out = id.data;
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // tilted milky way great circle (normal in azimuth/elevation space)
  const mwN = [Math.cos(0.9), 0.55, Math.sin(0.9)];
  for (let j = 0; j < h; j++) {
    const v = 1 - (j + 0.5) / h;
    const el = (v - 0.5) * Math.PI, dy = Math.sin(el), ce = Math.cos(el);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w, az = (u - 0.5) * Math.PI * 2;
      const dx = Math.cos(az) * ce, dz = Math.sin(az) * ce;
      let col;
      if (dy >= 0) col = dy < 0.18 ? mix3(P.mid, P.hor, Math.pow(dy / 0.18, 1.4)) : mix3(P.mid, P.zen, Math.pow((dy - 0.18) / 0.82, 0.8));
      else col = mix3(P.hor, [10, 6, 16], Math.min(1, -dy * 5));
      let r = col[0], g = col[1], b = col[2];
      // horizon light pollution: broad dome + two coloured shop/neon pools
      if (dy > -0.06) {
        const dome = Math.exp(-Math.max(0, dy) * 7.5);
        r += P.glow[0] * dome * 0.34; g += P.glow[1] * dome * 0.34; b += P.glow[2] * dome * 0.34;
        const a1 = Math.pow(Math.max(0, Math.cos(az - (opt.glowAz ?? -1.1))), 6), a2 = Math.pow(Math.max(0, Math.cos(az - ((opt.glowAz ?? -1.1) + 1.5))), 8);
        r += P.glow2[0] * dome * a2 * 0.20; g += P.glow2[1] * dome * a2 * 0.20; b += P.glow2[2] * dome * a2 * 0.20;
        r += P.glow[0] * dome * a1 * 0.16; g += P.glow[1] * dome * a1 * 0.16; b += P.glow[2] * dome * a1 * 0.16;
      }
      // milky way + dust (fbm in sky direction, stretched along the band)
      if (dy > 0.02) {
        const md = Math.abs(dx * mwN[0] + dy * mwN[1] + dz * mwN[2]);
        const band = Math.exp(-md * md * 26);
        if (band > 0.02) {
          const n = fbm(dx * 2.6 + 7, dy * 2.6 - 3, dz * 2.6 + 1, 4);
          const dust = sstep(0.42, 0.72, fbm(dx * 5.5 - 4, dy * 5.5 + 2, dz * 5.5 + 9, 3));
          const k = band * (0.35 + n * 0.9) * (1 - dust * 0.7) * 30;
          r += k * 0.85; g += k * 0.82; b += k * 0.95;
        }
      }
      // stars: cell-hashed pin-points on a spherical grid (2 density layers) + bright ones with halo
      if (dy > 0.03) {
        const domeFade = sstep(0.03, 0.22, dy) * P.stars;
        const grid = 150, ga = (az + Math.PI) / (Math.PI * 2), ge = el / Math.PI + 0.5;
        const gx = Math.floor(ga * grid * 2), gy = Math.floor(ge * grid);
        for (const [cell, thr, inten] of [[1, 0.992, 150], [1.6, 0.988, 70]]) {
          const sx = Math.floor(ga * grid * 2 * cell), sy = Math.floor(ge * grid * cell);
          const h1 = hash2(sx + 11, sy + 29), h2 = hash2(sx + 71, sy + 3);
          if (h1 > thr) {
            const fx = ga * grid * 2 * cell - sx, fy = ge * grid * cell - sy;
            const sp = hash2(sx + 5, sy + 17), tw = 0.85 + 0.15 * Math.sin(az * 40 + sp * 30);
            const bright = (h2 * 0.6 + 0.4) * inten * domeFade * tw;
            const tint = hash2(sx + 41, sy + 53);
            const tr = tint > 0.8 ? 1.0 : (tint < 0.2 ? 0.78 : 0.92), tb = tint > 0.8 ? 0.78 : 1.0;
            r += bright * tr; g += bright * 0.95; b += bright * tb;
            // soft halo for the bright layer
            if (inten > 100) {
              const d = Math.hypot(fx - 0.5, fy - 0.5);
              const halo = Math.exp(-d * d * 14) * 26 * domeFade;
              r += halo * tr; g += halo * 0.92; b += halo;
            }
          }
        }
      }
      // cloud banks near the horizon, lit from below by the city
      if (dy > -0.02 && dy < 0.42) {
        const t = 0.42 / Math.max(0.06, dy + 0.08);
        const qx = dx * t * 0.5, qz = dz * t * 0.5;
        const n = fbm(qx + 3.3, 1.7, qz - 2.1, 4);
        const n2 = fbm(qx * 2.1 + 8, 0.9, qz * 2.1 + 1, 3);
        const cov = sstep(0.50, 0.70, n + (0.25 - dy) * 0.28);
        if (cov > 0.01) {
          const lit = clamp(0.35 + (n - n2) * 1.4 + (0.12 - dy) * 2.4);
          const cc = mix3(P.cloud, P.cloudLit, lit);
          const fade = sstep(0.42, 0.16, dy);
          r = r * (1 - cov * 0.86 * fade) + cc[0] * cov * 0.86 * fade;
          g = g * (1 - cov * 0.86 * fade) + cc[1] * cov * 0.86 * fade;
          b = b * (1 - cov * 0.86 * fade) + cc[2] * cov * 0.86 * fade;
        }
      }
      // city mode: lit porthole band + neon slits right at the horizon (reads as endless towers)
      if (P === NIGHT.city && dy > -0.05 && dy < 0.10) {
        const bandY = (dy + 0.05) / 0.15;
        const cellW = 0.012, cellH = 0.022;
        const cx = Math.floor(az / cellW), cy = Math.floor(bandY / cellH);
        const hh = hash2(cx * 3 + 7, cy * 5 + 13);
        if (hh > 0.62) {
          const fx = az / cellW - cx, fy = bandY / cellH - cy;
          if (fx > 0.18 && fx < 0.82 && fy > 0.2 && fy < 0.8) {
            const pal = [[255, 214, 130], [255, 170, 90], [120, 235, 255], [255, 110, 170], [190, 150, 255]];
            const pc = pal[Math.floor(hash2(cx + 9, cy + 4) * pal.length)];
            const k = 0.35 + 0.65 * hash2(cx + 1, cy + 2);
            r += pc[0] * k * 0.85; g += pc[1] * k * 0.85; b += pc[2] * k * 0.85;
          }
        }
      }
      r = 255 * (1 - Math.exp(-r / 235)); g = 255 * (1 - Math.exp(-g / 235)); b = 255 * (1 - Math.exp(-b / 235));
      const o = (j * w + i) * 4;
      out[o] = Math.max(0, Math.min(255, r)); out[o + 1] = Math.max(0, Math.min(255, g)); out[o + 2] = Math.max(0, Math.min(255, b)); out[o + 3] = 255;
    }
  }
  og.putImageData(id, 0, 0);
  const [fc, fg] = cvs(OUT_W, OUT_H);
  fg.imageSmoothingEnabled = true; fg.imageSmoothingQuality = 'high';
  fg.drawImage(oc, 0, 0, OUT_W, OUT_H);
  return fc;
}
export function nightSkyTexture(opt = {}) {
  const t = new THREE.CanvasTexture(bakeNightSky(opt));
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return t;
}
