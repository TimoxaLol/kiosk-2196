#!/usr/bin/env python3
"""Word-timed Ricks-Clips captions (Montserrat Black, 1..3 words, <=18 chars) at 60 fps."""
import json, math, re, sys
from make_words import SCRIPT
FPS = 60
MAX_WORDS = 3
MAX_CHARS = 18
SRC = sys.argv[1] if len(sys.argv) > 1 else 'words_refined.json'

def norm(s): return s.lower().replace('ё', 'е')

def groups_from_script(words):
    clean = re.sub(r'<[^>]+>', ' ', SCRIPT)
    script_words = [m.group() for m in re.finditer(r'[^\s]+', clean)]
    assert len(script_words) == len(words), (len(script_words), len(words))
    for a, b in zip(script_words, words):
        assert norm(a) == norm(b['w']), (a, b['w'])
    def break_before(i):
        if i == 0: return False
        prev, cur = script_words[i - 1], script_words[i]
        return bool(re.search(r'[.!?…:]$', prev)) or cur.startswith('«') or prev.endswith('»') or prev in ('—', '–')
    def break_after(i):
        return bool(re.search(r'[.!?…:]$', script_words[i])) or script_words[i].endswith('»')
    caps, cur = [], []
    for i, wd in enumerate(words):
        if cur and break_before(i): caps.append(cur); cur = []
        cur.append(i)
        txt = ' '.join(words[k]['w'] for k in cur)
        if len(cur) >= MAX_WORDS or len(txt) >= MAX_CHARS or break_after(i) or i == len(words) - 1:
            caps.append(cur); cur = []
    assert not cur
    return caps, script_words

def main():
    words = json.load(open(SRC, encoding='utf-8'))
    caps_idx, script_words = groups_from_script(words)
    caps = []
    for idx in caps_idx:
        text = ' '.join(words[k]['w'] for k in idx)
        start = math.ceil(words[idx[0]]['s'] * FPS - 1e-6)
        end = math.ceil(words[idx[-1]]['e'] * FPS - 1e-6)
        if caps and start <= caps[-1]['end']:
            caps[-1]['end'] = start - 1
        if end <= start: end = start + 2
        # hold last caption a bit (0.35 s) so the final question is readable
        if idx[-1] == len(words) - 1: end += int(0.35 * FPS)
        caps.append({'start': start, 'end': end, 'text': text, 'wi': idx})
    seen = []
    for i, c in enumerate(caps):
        assert c['start'] < c['end'], c
        if i: assert c['start'] > caps[i - 1]['end'], (caps[i - 1], c)
        seen.extend(c['wi'])
    assert seen == list(range(len(words)))
    with open('web/words.js', 'w', encoding='utf-8') as f:
        f.write('export const WORDS = ' + json.dumps(words, ensure_ascii=False) + ';\n')
    with open('web/captions.js', 'w', encoding='utf-8') as f:
        f.write('export const CAPS = ' + json.dumps(caps, ensure_ascii=False) + ';\n')
    print(f'words={len(words)} captions={len(caps)} max_chars={max(len(c["text"]) for c in caps)} max_words={max(len(c["wi"]) for c in caps)} last_end={caps[-1]["end"]/FPS:.2f}s')
if __name__ == '__main__':
    main()
