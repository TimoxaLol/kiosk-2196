// «2196» syllable lip-sync: mouth shape (jaw opening, lip width, teeth) per frame from word timings.
// Only voiced ON-SCREEN dialogue lines (TALK_LINES in shots2196.js) animate the lips; narration
// keeps every mouth closed. Each word is split into syllables (onset + vowel + coda); inside a
// syllable the jaw rises on the consonant onset to the vowel's own articulation, holds on the
// vowel nucleus and closes on the coda, so the mouth visibly reads syllable by syllable.
import { WORDS } from './words.js';
import { TALK_LINES } from './shots2196.js';
import { clamp, smooth, lerp } from './base2196.js';

const VOWELS = 'аеёиоуыэюя';
// vowel → [jaw open 0..1, lip width 0=puckered .. 1=spread, upper teeth visibility 0..1]
const SHAPE = {
  'а': [0.98, 0.60, 0.72], 'я': [0.92, 0.56, 0.72],
  'э': [0.74, 0.92, 0.62], 'е': [0.62, 0.84, 0.62],
  'о': [0.84, 0.14, 0.08], 'ё': [0.80, 0.14, 0.08],
  'у': [0.58, 0.06, 0.04], 'ю': [0.56, 0.08, 0.04],
  'и': [0.44, 1.00, 0.92], 'ы': [0.48, 0.70, 0.78],
};

// Split a word into syllables [{on, v, coda, len}] (letters only; punctuation dropped).
export function syllabify(raw) {
  const s = String(raw || '').toLowerCase().replace(/[^а-яё]/g, '');
  if (!s) return [];
  const out = []; let on = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (VOWELS.includes(ch)) {
      let coda = '';
      // pull following consonants into the coda up to (not including) the next vowel
      while (i + 1 < s.length && !VOWELS.includes(s[i + 1])) { coda += s[i + 1]; i++; }
      out.push({ on, v: ch, coda, len: on.length + 1 + coda.length });
      on = '';
    } else on += ch;
  }
  if (!out.length) return [{ on: s, v: '', coda: '', len: s.length }]; // consonant-only ("в", "к", "2196-й")
  return out;
}

const _cache = new Map();
function wordSyl(w) {
  if (_cache.has(w)) return _cache.get(w);
  const syl = syllabify(w);
  const tot = syl.reduce((a, b) => a + b.len, 0) || 1;
  let acc = 0;
  const timed = syl.map((x) => { const t0 = acc / tot; acc += x.len; return { ...x, t0, t1: acc / tot }; });
  _cache.set(w, timed); return timed;
}

// mouth shape at `sec` for word record w ({w,s,e})
function sampleWord(w, sec) {
  const dur = Math.max(0.04, w.e - w.s);
  const k = (sec - w.s) / dur;
  if (k < 0 || k > 1) return null;
  const syl = wordSyl(w.w);
  if (!syl.length) return null;
  let j = syl.length - 1;
  for (let i = 0; i < syl.length; i++) if (k <= syl[i].t1 || i === syl.length - 1) { j = i; break; }
  const s = syl[j];
  const u = clamp((k - s.t0) / Math.max(1e-4, s.t1 - s.t0)); // 0..1 inside this syllable
  const prevS = j > 0 ? syl[j - 1] : null;
  if (!s.v) {
    // consonant-only word: lips barely part
    const o = 0.12 + 0.05 * Math.sin(Math.PI * u);
    return { open: o, wide: 0.45, teeth: 0.15 };
  }
  const [vo, vw, vt] = SHAPE[s.v] || [0.5, 0.5, 0.3];
  const v0 = s.on ? 0.30 : 0.0;   // onset consonants: jaw travels up to the vowel
  const v1 = s.coda ? 0.72 : 0.94; // coda consonants: jaw closes again
  let amp;
  if (u < v0) amp = lerp(0.10, 1, smooth(u / v0));
  else if (u <= v1) amp = 0.94 + 0.06 * Math.sin(Math.PI * (u - v0) / Math.max(1e-4, v1 - v0));
  else amp = lerp(1, 0.08, smooth((u - v1) / Math.max(1e-4, 1 - v1)));
  // word edges close smoothly toward the closed mouth so consecutive words don't pop
  const edge = smooth(Math.min(k, 1 - k) / 0.10);
  const open = Math.max(0, (0.08 + (vo * amp - 0.08)) * edge);
  // lip width eases from the previous syllable over the first 22% of this one
  let wide = vw;
  if (prevS && prevS.v) wide = lerp(SHAPE[prevS.v]?.[1] ?? vw, vw, smooth(u / 0.22));
  return { open: clamp(open, 0, 1), wide: clamp(wide, 0, 1), teeth: vt };
}

// Returns { open, wide, teeth } — open=0 when this character is not speaking on screen right now.
export function talkShape(who, sec) {
  for (const [a, b, sp] of TALK_LINES) {
    if (sp !== who) continue;
    if (sec < WORDS[a].s - 0.05 || sec > WORDS[b].e + 0.05) continue;
    let hit = null, best = 0.06;
    for (let i = a; i <= b; i++) {
      const w = WORDS[i];
      const pad = 0.025;
      if (sec >= w.s - pad && sec <= w.e + pad) {
        const sh = sampleWord(w, sec);
        if (sh) return sh;
      }
      // nearest word inside the line → keep a tiny residual shape so turns don't flicker
      const d = sec < w.s ? w.s - sec : sec - w.e;
      if (d < best) { best = d; hit = w; }
    }
    if (hit) {
      const sh = sampleWord(hit, sec < hit.s ? hit.s : hit.e);
      if (sh) return { open: Math.min(sh.open, 0.10), wide: sh.wide, teeth: sh.teeth * 0.5 };
    }
    return { open: 0, wide: 0.5, teeth: 0 };
  }
  return { open: 0, wide: 0.5, teeth: 0 };
}
