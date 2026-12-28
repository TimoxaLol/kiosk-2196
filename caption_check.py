#!/usr/bin/env python3
"""Strict QA for Ricks-Clips word-synced captions + rendered caption band."""
import glob
import json
import re
import sys
from PIL import Image

FPS = 60
CHOICE_START = 8388
caps = json.loads(re.search(r'\[.*\]', open('web/captions.js', encoding='utf-8').read()).group())
words = json.loads(re.search(r'\[.*\]', open('web/words.js', encoding='utf-8').read()).group())

seen = []
for i, c in enumerate(caps):
    assert 'wi' in c and c['wi'], c
    assert c['text'] == ' '.join(words[k]['w'] for k in c['wi']), c
    assert 1 <= len(c['wi']) <= 3 and len(c['text']) <= 25, c
    assert c['start'] < c['end'], c
    if i:
        assert c['start'] > caps[i - 1]['end'], ('overlap', caps[i - 1], c)
    assert c['start'] / FPS >= words[c['wi'][0]]['s'] - 0.035, ('early', c)
    # the choice screen starts at 139.8 s and shows the title instead of captions; the last
    # caption ("Что делаешь?") may stay on screen as its own title until the word ends
    late_ok = 0.06 if c['start'] < CHOICE_START else 0.45
    assert c['end'] / FPS <= words[c['wi'][-1]]['e'] + 0.06 or c['start'] >= CHOICE_START, ('late', c)
    assert c['end'] / FPS <= words[c['wi'][-1]]['e'] + late_ok, ('late', c)
    seen.extend(c['wi'])
assert seen == list(range(len(words))), 'captions must cover every spoken word exactly once in order'
print(f'CAPS OK: {len(caps)} captions, {len(words)} words, zero overlaps, exact transcript')

DIR = sys.argv[1] if len(sys.argv) > 1 else 'preview'
checked = 0
for f in sorted(glob.glob(f'{DIR}/f*.png')):
    if 'choice' in f:
        continue
    fr = int(re.search(r'f(\d+)', f).group(1))
    im = Image.open(f).convert('RGB')
    im = im.crop((0, int(1480 * im.height / 1920), im.width, int(1740 * im.height / 1920)))
    px = im.load()
    gold = white = 0
    for y in range(im.height):
        for x in range(im.width):
            r, g, b = px[x, y]
            if r > 225 and 170 < g < 235 and 40 < b < 160:
                gold += 1
            elif r > 230 and g > 230 and b > 215:
                white += 1
    cap = next((c for c in caps if c['start'] <= fr < c['end']), None)
    if cap:
        assert white + gold > 600, (f, cap['text'], white, gold)
        checked += 1
print(f'RENDER OK: caption band present on {checked} QA frames')
