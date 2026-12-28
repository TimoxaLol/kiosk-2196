// «2196» storyboard: 44 plans at 60 fps. Pure data (no THREE) so framing simulators can import it.
// Framing rule: per plan ONE fixed lens & one solved framing; inside a plan only a continuous
// slow dolly (cam -> camTo, look -> lookTo); angle changes happen ONLY on the cuts below.
export const FPS = 60;
export const END_SEC = 141.48;        // last spoken syllable
export const CHOICE_SEC = 139.80;     // "Что делаешь?" begins → cut to the black choice screen
export const HOLD_SEC = 4.0;          // black choice screen stays 4 s after the voice ends
export const TOTAL_SEC = END_SEC + HOLD_SEC;
export const TOTAL = Math.round(TOTAL_SEC * FPS); // 8730 frames @60 = 145.5 s
export const CHOICE_START = Math.round(CHOICE_SEC * FPS);

const F = (t) => Math.round(t * FPS);

// kiosk staging anchors
const SELL = [-0.46, 0, 0.2], STRG = [0.6, 0, 1.62], SELL0 = [-0.06, 0, 0.2], STRG0 = [0.02, 0, 1.62];

const raw = [
  // ---------- ACT I: the pistol on the counter, the world in three layers ----------
  { id: 'p01', t0: 0, t1: 1.9, set: 'kiosk', fov: 50, cam: [0.1, 1.6, 4.3], look: [-0.1, 1.3, 0.75], camTo: [0.02, 1.56, 3.9],
    cast: [{ who: 'seller', pos: SELL0, pose: 'lean', expr: 'tired', look: 0.25 }], pistol: true },
  { id: 'p02', t0: 1.9, t1: 5.35, set: 'kiosk', fov: 44, cam: [0.75, 1.5, 2.75], look: [0.28, 1.14, 0.86], camTo: [0.5, 1.42, 2.35], cropOk: true,
    cast: [{ who: 'seller', pos: [-0.72, 0, 0.25], pose: 'table', expr: 'wary', look: 0.9 }], pistol: true, pistolFocus: true },
  { id: 'p03', t0: 5.35, t1: 9.2, set: 'city', fov: 64, cam: [0, 4.2, 17.5], look: [0, 4.2, -2.5], camTo: [0, 4.4, 16.4] },
  { id: 'p04', t0: 9.2, t1: 11.0, set: 'city', fov: 66, cam: [0, 1.2, 16.6], look: [0, 1.0, -2.5], camTo: [0, 5.6, 15.6],
    lookTo: [0, 4.4, -2.5] },
  { id: 'p05', t0: 11.0, t1: 14.05, set: 'pits', fov: 58, cam: [0.35, 1.8, 5.6], look: [0.15, 1.35, -1.1], camTo: [0.15, 1.7, 5.1],
    cast: [{ who: 'scrapper', pos: [-1.15, 0, 0.35], pose: 'hold', expr: 'neutral', look: 0.55, prop: 'cables', propSide: 'R' }] },
  { id: 'p06', t0: 14.05, t1: 16.75, set: 'pits', fov: 48, cam: [1.15, 1.75, 2.7], look: [0.3, 1.35, -0.9], camTo: [0.9, 1.68, 2.35],
    cast: [{ who: 'scrapper', pos: [-1.2, 0, 0.25], pose: 'point', expr: 'neutral', look: 0.8, prop: 'cables', propSide: 'L' }] },
  { id: 'p07', t0: 16.75, t1: 20.35, set: 'factory', fov: 56, cam: [0.1, 1.75, 6.75], look: [0.0, 1.75, -1.6], camTo: [-0.05, 1.7, 6.1],
    cast: [{ who: 'worker', pos: [-1.12, 0, 0.35], pose: 'hold', expr: 'neutral', look: 0.5, prop: 'tablet', propSide: 'R' },
           { who: 'worker', pos: [1.12, 0, 0.15], pose: 'up', expr: 'neutral', look: -0.4 }] },
  { id: 'p08', t0: 20.35, t1: 22.75, set: 'top', fov: 56, cam: [0.1, 1.8, 5.9], look: [0.05, 1.75, -1.0], camTo: [0.05, 1.76, 5.3],
    cast: [{ who: 'boss', pos: [0.0, 0.24, -0.7], pose: 'open', expr: 'smirk', look: 0 }] },
  { id: 'p09', t0: 22.75, t1: 25.55, set: 'top', fov: 46, cam: [0.55, 1.95, 3.9], look: [0.15, 2.05, -1.1], camTo: [0.35, 1.9, 3.3],
    cast: [{ who: 'boss', pos: [0.06, 0.24, -0.45], pose: 'point', expr: 'smirk', look: 0.5, prop: 'holo', propSide: 'L' }] },

  // ---------- ACT II: I am the kiosk ----------
  { id: 'p10', t0: 25.55, t1: 28.35, set: 'kioskExt', fov: 58, cam: [0.4, 1.55, 9.6], look: [0.0, 2.05, 0.0], camTo: [0.15, 1.5, 8.7] },
  { id: 'p11', t0: 28.35, t1: 32.0, set: 'kiosk', fov: 46, cam: [-0.95, 1.5, 3.2], look: [-0.35, 1.28, 0.78], camTo: [0.35, 1.42, 2.85],
    lookTo: [0.35, 1.25, 0.82],
    cast: [{ who: 'seller', pos: [-0.1, 0, 0.2], pose: 'open', expr: 'neutral', look: 0.15,
      poseKeys: [[28.6, 'open'], [29.0, 'pointL'], [29.6, 'open'], [30.1, 'point'], [31.0, 'table'], [31.4, 'hold']] }] },
  { id: 'p12', t0: 32.0, t1: 34.3, set: 'kioskExt', fov: 50, cam: [0.12, 1.72, 9.2], look: [0.08, 1.78, 0.55], camTo: [0.02, 1.66, 8.7],
    lookTo: [0.04, 1.72, 0.55],
    // two customers at the kiosk window, both fully in frame between camera and kiosk
    cast: [{ who: 'scrapper', pos: [-0.6, 0, 3.3], pose: 'hold', expr: 'neutral', look: 0.4, prop: 'cables', propSide: 'R' },
           { who: 'worker', pos: [0.62, 0, 3.75], pose: 'table', expr: 'neutral', look: -0.4 }], scale: 1.0 },
  { id: 'p13', t0: 34.3, t1: 37.85, set: 'kiosk', fov: 46, cam: [0.0, 1.5, 3.35], look: [0.02, 1.3, 0.55], camTo: [-0.02, 1.46, 2.95],
    cast: [{ who: 'seller', pos: SELL0, pose: 'give', expr: 'smirk', look: 0.2, prop: 'pistol', propSide: 'L',
      poseKeys: [[34.4, 'table'], [34.9, 'give'], [35.8, 'give'], [36.6, 'smirk'], [36.9, 'give']] }] },
  { id: 'p14', t0: 37.85, t1: 42.3, set: 'kiosk', fov: 42, cam: [0.45, 1.42, 2.65], look: [0.42, 1.24, 0.8], camTo: [0.35, 1.4, 2.35],
    cast: [{ who: 'seller', pos: [-0.5, 0, 0.2], pose: 'point', expr: 'neutral', look: 0.8,
      exprKeys: [[37.9, 'neutral'], [40.4, 'smirk'], [41.8, 'sad']] }] },
  { id: 'p15', t0: 42.3, t1: 45.35, set: 'kiosk', fov: 46, cam: [-1.55, 1.62, 2.9], look: [-1.0, 1.42, 0.35], camTo: [-1.25, 1.56, 2.65],
    cast: [{ who: 'seller', pos: [-0.35, 0, 0.2], pose: 'chest', expr: 'sad', look: -0.7,
      poseKeys: [[42.3, 'chest'], [43.4, 'pointL']], exprKeys: [[42.3, 'sad'], [44.2, 'neutral'], [45.0, 'wary']] }] },
  { id: 'p16', t0: 45.35, t1: 48.15, set: 'kiosk', fov: 44, cam: [0.0, 1.52, 3.1], look: [-0.04, 1.42, 0.25], camTo: [0.0, 1.5, 2.85],
    cast: [{ who: 'seller', pos: SELL0, pose: 'table', expr: 'smirk', look: 0.0, exprKeys: [[45.4, 'smirk'], [46.4, 'neutral'], [47.3, 'smirk']] }] },

  // ---------- ACT III: the Stranger ----------
  { id: 'p17', t0: 48.15, t1: 49.75, set: 'kiosk', fov: 50, cam: [-1.1, 1.58, 3.9], look: [-1.45, 1.3, -0.3], camTo: [-1.25, 1.56, 3.5],
    cast: [{ who: 'stranger', pos: [-2.25, 0, -0.9], pose: 'hang', expr: 'talkCalm', look: 0.6 }], bell: true },
  { id: 'p18', t0: 49.75, t1: 53.7, set: 'kiosk', fov: 52, cam: [0.06, 1.58, 4.25], look: [0.1, 1.34, 0.95], camTo: [0.02, 1.55, 3.95],
    cast: [{ who: 'seller', pos: SELL, pose: 'table', expr: 'wary', look: 0.85,
      exprKeys: [[49.8, 'neutral'], [50.6, 'wary'], [52.6, 'wary']], lookKeys: [[50.2, 0.1], [50.8, 0.9], [53.0, 0.2]] },
           { who: 'stranger', pos: STRG, pose: 'hang', expr: 'neutral', look: 0 }] },
  { id: 'p19', t0: 53.7, t1: 56.25, set: 'kiosk', fov: 40, cam: [0.05, 1.6, 3.0], look: [0.05, 1.38, 0.4], camTo: [0.0, 1.56, 2.75], cropOk: true,
    cast: [{ who: 'seller', pos: [-0.08, 0, 0.22], pose: 'chest', expr: 'wary', look: 0.4,
      poseKeys: [[53.8, 'chest'], [54.4, 'pointL'], [55.3, 'chest']] }] },
  { id: 'p20', t0: 56.25, t1: 58.8, set: 'kiosk', fov: 42, cam: [0.62, 1.6, 3.15], look: [0.62, 1.42, 1.62], camTo: [0.55, 1.56, 2.85], cropOk: true,
    cast: [{ who: 'stranger', pos: STRG, pose: 'open', expr: 'talkCalm', look: -0.4 }] },
  { id: 'p21', t0: 58.8, t1: 61.2, set: 'kiosk', fov: 40, cam: [0.42, 1.52, 2.9], look: [0.42, 1.36, 1.62], camTo: [0.36, 1.5, 2.7], cropOk: true,
    cast: [{ who: 'stranger', pos: STRG0, pose: 'open', expr: 'talkCalm', look: -0.25 }] },
  { id: 'p22', t0: 61.2, t1: 64.6, set: 'pits', fov: 46, cam: [-0.85, 1.55, 2.6], look: [-1.1, 1.38, 0.3], camTo: [-0.95, 1.52, 2.35], cropOk: true,
    cast: [{ who: 'scrapper', pos: [-1.15, 0, 0.3], pose: 'hold', expr: 'neutral', look: 0.6, prop: 'cables', propSide: 'R' }] },
  { id: 'p23', t0: 64.6, t1: 67.2, set: 'kiosk', fov: 50, cam: [0.25, 1.62, 4.5], look: [0.1, 1.38, 0.6], camTo: [0.15, 1.58, 4.1],
    cast: [{ who: 'seller', pos: SELL, pose: 'hold', expr: 'wary', look: 0.9 },
           { who: 'stranger', pos: STRG, pose: 'hang', expr: 'neutral', look: -0.9 }] },
  { id: 'p24', t0: 67.2, t1: 70.0, set: 'kiosk', fov: 42, cam: [0.5, 1.56, 3.25], look: [0.55, 1.42, 1.6], camTo: [0.5, 1.54, 2.95], cropOk: true,
    cast: [{ who: 'stranger', pos: STRG, pose: 'hold', expr: 'talkCalm', look: -0.05 }] },
  { id: 'p25', t0: 70.0, t1: 72.2, set: 'kiosk', fov: 38, cam: [0.56, 1.5, 2.85], look: [0.56, 1.44, 1.62], camTo: [0.54, 1.48, 2.65], cropOk: true,
    cast: [{ who: 'stranger', pos: STRG, pose: 'hold', expr: 'talkCalm', look: -0.15 }] },
  { id: 'p26', t0: 72.2, t1: 74.35, set: 'kiosk', fov: 44, cam: [0.55, 1.46, 2.4], look: [0.2, 1.14, 0.86], camTo: [0.4, 1.42, 2.15], cropOk: true,
    cast: [{ who: 'stranger', pos: [0.62, 0, 1.62], pose: 'give', expr: 'talkCalm', look: 0.3,
      poseKeys: [[72.2, 'give'], [73.15, 'table'], [73.5, 'hang']] }], bundle: { k: 0, list: 0 }, pistol: false },
  { id: 'p27', t0: 74.35, t1: 79.0, set: 'kiosk', fov: 36, cam: [-0.02, 1.32, 2.1], look: [-0.02, 1.19, 0.84], camTo: [-0.02, 1.27, 1.86], cropOk: true,
    cast: [], bundle: { k: 0, list: 0 }, pistol: false, noCaptions: false },
  { id: 'p28', t0: 79.0, t1: 81.2, set: 'kiosk', fov: 36, cam: [-0.04, 1.34, 2.0], look: [-0.02, 1.2, 0.84], camTo: [-0.02, 1.3, 1.82], cropOk: true,
    cast: [], bundle: { k: [[79.25, 0], [80.1, 1]], list: 0 }, pistol: false },
  { id: 'p29', t0: 81.2, t1: 90.0, set: 'kiosk', fov: 34, cam: [0.0, 1.3, 1.92], look: [-0.02, 1.21, 0.84], camTo: [-0.02, 1.25, 1.62], cropOk: true,
    cast: [], bundle: { k: 1, list: 0 }, pistol: false },

  // ---------- ACT IV: down to the pits / the price ----------
  { id: 'p30', t0: 90.0, t1: 94.3, set: 'pits', fov: 60, cam: [0.25, 1.9, 5.9], look: [0.1, 1.3, -1.3], camTo: [0.05, 1.75, 5.3],
    cast: [{ who: 'scrapper', pos: [-1.25, 0, 0.3], pose: 'hang', expr: 'neutral', look: 0.4 }] },
  { id: 'p31', t0: 94.3, t1: 96.5, set: 'pits', fov: 52, cam: [0.9, 2.3, 4.4], look: [0.5, 0.4, -1.4], camTo: [0.8, 2.1, 4.0] },
  { id: 'p32', t0: 96.5, t1: 99.9, set: 'kiosk', fov: 50, cam: [0.08, 1.58, 4.2], look: [0.1, 1.36, 0.95], camTo: [0.04, 1.54, 3.9],
    cast: [{ who: 'seller', pos: SELL, pose: 'hold', expr: 'wary', look: 0.9 },
           { who: 'stranger', pos: STRG, pose: 'hold', expr: 'talkCalm', look: -0.1, poseKeys: [[96.5, 'hold'], [98.0, 'chest']] }] },
  { id: 'p33', t0: 99.9, t1: 103.5, set: 'kiosk', fov: 38, cam: [0.56, 1.52, 2.9], look: [0.56, 1.45, 1.62], camTo: [0.52, 1.48, 2.62], cropOk: true,
    cast: [{ who: 'stranger', pos: STRG, pose: 'pointL', expr: 'talkCalm', look: -0.5 }] },
  { id: 'p34', t0: 103.5, t1: 105.75, set: 'kiosk', fov: 44, cam: [0.62, 1.44, 2.55], look: [0.55, 1.24, 0.82], camTo: [0.5, 1.4, 2.3],
    cast: [{ who: 'seller', pos: [-0.42, 0, 0.2], pose: 'table', expr: 'shock', look: 0.9 }] },
  { id: 'p35', t0: 105.75, t1: 111.0, set: 'kiosk', fov: 34, cam: [-0.02, 1.34, 1.86], look: [-0.02, 1.2, 0.84], camTo: [-0.03, 1.28, 1.72], cropOk: true,
    cast: [], bundle: { k: 1, list: [[108.05, 0], [109.3, 1]] }, pistol: false },
  { id: 'p36', t0: 111.0, t1: 114.0, set: 'kiosk', fov: 46, cam: [0.6, 1.55, 3.5], look: [1.0, 1.68, -2.18], camTo: [0.85, 1.56, 3.15] },
  { id: 'p37', t0: 114.0, t1: 116.8, set: 'kiosk', fov: 26, cam: [0.0, 1.5, 1.5], look: [-0.02, 1.42, 0.76], camTo: [-0.02, 1.48, 1.38], cropOk: true,
    cast: [], bundle: { k: 1, list: 1 }, pistol: false, uiShot: 'listTop' },
  { id: 'p38', t0: 116.8, t1: 121.6, set: 'kiosk', fov: 26, cam: [0.01, 1.16, 1.42], look: [-0.02, 1.13, 0.74], camTo: [0.0, 1.14, 1.3], cropOk: true,
    cast: [], bundle: { k: 1, list: 1 }, pistol: false, uiShot: 'listBottom' },
  { id: 'p39', t0: 121.6, t1: 125.4, set: 'kiosk', fov: 44, cam: [0.55, 1.56, 3.3], look: [0.55, 1.4, 1.6], camTo: [0.5, 1.52, 2.95], cropOk: true,
    cast: [{ who: 'stranger', pos: STRG, pose: 'hold', expr: 'talkCalm', look: -0.2, prop: 'envelope', propSide: 'R',
      poseKeys: [[121.8, 'hold'], [123.3, 'pointL'], [124.9, 'hold']] }] },

  // ---------- ACT V: the choice ----------
  { id: 'p40', t0: 125.4, t1: 130.1, set: 'kiosk', fov: 42, cam: [0.1, 1.5, 3.3], look: [0.05, 1.42, 0.45], camTo: [0.02, 1.48, 2.75],
    cast: [{ who: 'seller', pos: SELL0, pose: 'holdR', expr: 'wary', look: 0.2, prop: 'pistol', propSide: 'R',
      poseKeys: [[125.6, 'hold'], [126.9, 'holdR'], [129.4, 'up']], exprKeys: [[125.5, 'wary'], [127.6, 'smirk'], [129.9, 'wary']] }] },
  { id: 'p41', t0: 130.1, t1: 132.0, set: 'accounting', fov: 56, cam: [1.2, 2.3, 7.0], look: [0.45, 3.2, -4.3], camTo: [1.0, 2.15, 6.4], lookTo: [0.45, 3.05, -4.3] },
  { id: 'p42', t0: 132.0, t1: 135.1, set: 'accounting', fov: 54, cam: [0.45, 1.85, 7.2], look: [0.55, 1.3, -0.2], camTo: [0.42, 1.85, 7.0], lookTo: [0.35, 5.9, -4.4] },
  { id: 'p43', t0: 135.1, t1: 139.8, set: 'accounting', fov: 50, cam: [2.35, 2.05, 4.4], look: [1.95, 1.45, -1.3], camTo: [3.05, 1.95, 4.0], lookTo: [2.75, 1.45, -1.3] },
  { id: 'p44', t0: 139.8, t1: TOTAL_SEC, set: 'choice', fov: 50, cam: [0, 1.6, 4], look: [0, 1.4, 0], choice: true },
];

export const SHOTS = raw.map((s, i) => ({ ...s, idx: i, s: F(s.t0), e: i === raw.length - 1 ? TOTAL : F(s.t1) }));
// contiguous coverage check
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].s !== SHOTS[i - 1].e) { console.warn('SHOT GAP', SHOTS[i - 1].id, SHOTS[i].id, SHOTS[i - 1].e, SHOTS[i].s); SHOTS[i].s = SHOTS[i - 1].e; }
SHOTS[SHOTS.length - 1].e = TOTAL;
export const TALK_LINES = [[120, 122], [157, 158], [159, 163], [192, 198]]; // Stranger's voiced lines (word indices in WORDS)
