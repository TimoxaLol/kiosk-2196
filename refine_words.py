#!/usr/bin/env python3
"""Refine whisper-base word timings with energy-VAD chunks (DP allocation + vowel-weighted subdivision)."""
import json, math, re, sys
from vad_chunks import chunks

W = json.load(open('words_aligned.json'))
CH = chunks()
VOW = set('аеёиоуыэюяaeiouy')
def norm(s): return s.lower().replace('ё','е')
def weight(w):
    n = norm(w)
    v = sum(1 for c in n if c in VOW)
    return 0.55 + v * 1.0 + 0.07 * len(n)
WEIGHTS = [weight(x['w']) for x in W]
n, m = len(W), len(CH)
CHARS = [len(re.sub(r'[^0-9a-zа-яё]', '', w['w'].lower())) + 1 for w in W]
total_chars = sum(CHARS)
sp_rate = total_chars / sum(b - a for a, b in CH)
pref = [0]
for c in CHARS: pref.append(pref[-1] + c)

INF = 1e18
dp = [[INF] * (n + 1) for _ in range(m + 1)]
bk = [[-1] * (n + 1) for _ in range(m + 1)]
dp[0][0] = 0
for c in range(m):
    a, b = CH[c]; dur = b - a; cmid = (a + b) / 2
    if dp[c][0] < INF:
        # allow empty chunk
        if dp[c][0] + 3.0 < dp[c + 1][0]:
            dp[c + 1][0] = dp[c][0] + 3.0; bk[c + 1][0] = 0
    for i in range(n):
        if dp[c][i] >= INF: continue
        for j in range(i + 1, min(n, i + 12) + 1):
            chars = pref[j] - pref[i]
            rate_cost = 4.0 * (math.log((chars + 2) / (dur * sp_rate + 2))) ** 2
            wmid = (W[i]['s'] + W[j - 1]['e']) / 2
            mid_cost = 1.2 * ((wmid - cmid) / 0.55) ** 2
            # sentence-final punctuation should end at chunk end (soft preference handled by rate)
            cost = dp[c][i] + rate_cost + mid_cost + 0.15
            if cost < dp[c + 1][j]:
                dp[c + 1][j] = cost; bk[c + 1][j] = i
# final: all words used; trailing chunks may be empty
best, bestc = INF, -1
for c in range(m + 1):
    v = dp[c][n] + (m - c) * 3.0
    if v < best: best, bestc = v, c
alloc = [None] * m
i, c = n, bestc
while c > 0:
    p = bk[c][i]
    alloc[c - 1] = (p, i)
    i = p; c -= 1
for c in range(bestc, m): alloc[c] = (n, n)
out = [None] * n
for c, (i, j) in enumerate(alloc):
    if i is None or j <= i: continue
    a, b = CH[c]
    ws = WEIGHTS[i:j]; tot = sum(ws); t = a
    for k in range(i, j):
        d = (b - a) * WEIGHTS[k] / tot
        out[k] = {'w': W[k]['w'], 's': round(t, 3), 'e': round(t + d, 3)}
        t += d
# any unassigned (shouldn't happen where alloc None)
last = 0.0
for k in range(n):
    if out[k] is None:
        print('UNASSIGNED', k, W[k]); out[k] = {'w': W[k]['w'], 's': round(last, 3), 'e': round(last + 0.2, 3)}
    last = out[k]['e']
json.dump(out, open('words_refined.json', 'w'), ensure_ascii=False, indent=0)
if '--show' in sys.argv:
    for c, (i, j) in enumerate(alloc):
        a, b = CH[c]
        if j <= i: print(f'  [{a:6.2f}-{b:6.2f}] (empty)'); continue
        print(f'  [{a:6.2f}-{b:6.2f}] dur={b-a:4.2f} rate={sum(CHARS[i:j])/(b-a):5.1f} : ' + ' '.join(x['w'] for x in out[i:j]))
print('refined words:', n, 'chunks:', m, 'allocated words:', sum(1 for x in out if x))
