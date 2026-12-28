#!/usr/bin/env python3
"""Align the exact narration transcript to Whisper token timings (monotonic DP)."""
import json, re, sys

SCRIPT = """Сто лет у нас нет оружия. Сегодня мне положили на прилавок пистолет.
2196-й. Три слоя. Мусорщики достают из ям провода и микросхемы — им платят по весу. Многорабочие чинят сто машин и пишут код. Предприниматели не умеют ничего. Они решают, кто ты.
Я вне слоёв. Я ларёк. Вода, еда, изолента, ботинки. Ко мне ходят все. Жрать хотят все.
Я копил три года, чтобы купить себе место наверху. Я говорю себе, что хочу вернуть старый мир. Иногда я себе верю.
Он пришёл в семь. Ничем не примечательный — и это первое, что меня насторожило. У нас у всех метка слоя. У него — ничего. Руки чистые. В 2196-м чистых рук не бывает.
Он не смотрел на полки. Он смотрел на меня. — Какой товар?
Он молча положил свёрток. Промасленная тряпка. Тяжёлая не по размеру.
Я развернул. Стёртый номер. Рукоять в изоленте. Моей. Я такую продаю.
За это не сажают. За это переводят вниз. В ямы, откуда не выходят.
— Сколько?
— Всё, что ты копил.
Он знал, сколько я копил.
И тряпка была не тряпкой. Это была бумага. Бумаги у нас нет. Список имён. Моё — четвёртым. Дата: завтра. Стрелка вниз.
Он сказал: «Минута. Потом я иду к другому ларьку».
Купить — и стать первым за сто лет, у кого есть чем возразить. Или сдать его в полицию. У нас она называется Служба учёта. Она не ловит. Она пересортировывает.
Что делаешь?"""

def norm(s):
    s = s.lower().replace('ё', 'е').replace('й', 'и')
    return ''.join(c for c in s if c.isalpha() or c.isdigit())

def main():
    d = json.load(open('whisper_out.json'))
    chars, times = [], []
    for seg in d['transcription']:
        for tok in seg['tokens']:
            t = tok['text'].strip()
            if not t or t.startswith('[_') or t.endswith('_]'):
                continue
            if t in ('[BLANK_AUDIO]',):
                continue
            a = tok['offsets']['from'] / 1000.0
            b = tok['offsets']['to'] / 1000.0
            ct = norm(t)
            if not ct:
                continue
            for i, ch in enumerate(ct):
                chars.append(ch)
                frac = (i + 0.5) / len(ct)
                times.append(a + (b - a) * frac)
    clean = re.sub(r'<[^>]+>', ' ', SCRIPT)
    words, cs = [], 0
    for m in re.finditer(r'[^\s]+', clean):
        n = norm(m.group())
        words.append((m.group(), cs, cs + len(n)))
        cs += len(n)
    T = ''.join(norm(w[0]) for w in words)
    N, M = len(T), len(chars)
    print('target chars', N, 'whisper chars', M, 'words', len(words))
    match, mismatch, gap = 2.0, -1.0, -1.2
    prev = [(-1e9, 0) for _ in range(M + 1)]
    prev[0] = (0.0, -1)
    back = []
    for i in range(1, N + 1):
        cur = [(-1e9, 0) for _ in range(M + 1)]
        row = [0] * (M + 1)
        cur[0] = (prev[0][0] + gap, -1)
        row[0] = 1
        tc = T[i - 1]
        for j in range(1, M + 1):
            best, src = prev[j][0] + gap, -1
            if cur[j - 1][0] + gap > best:
                best, src = cur[j - 1][0] + gap, -2
            s = prev[j - 1][0] + (match if tc == chars[j - 1] else mismatch)
            if s > best:
                best, src = s, j - 1
            cur[j] = (best, src)
            row[j] = 1 if src == -1 else (2 if src == -2 else 3)
        back.append(row)
        prev = cur
    i, j = N, M
    align = {}
    while i > 0 or j > 0:
        if i == 0:
            j -= 1
            continue
        op = back[i - 1][j]
        if op == 3:
            align[i - 1] = j - 1
            i -= 1; j -= 1
        elif op == 1:
            i -= 1
        else:
            j -= 1
    out = []
    for wd, a, b in words:
        idx = [align[k] for k in range(a, b) if k in align]
        if idx:
            # snap token boundaries: first aligned char time, last aligned char time + half token
            s = times[min(idx)]
            e = times[max(idx)] + 0.07
        else:
            s = e = (out[-1]['e'] if out else 0.0)
        out.append({'w': wd, 's': round(s, 3), 'e': round(e, 3)})
    for k in range(1, len(out)):
        if out[k]['s'] < out[k - 1]['e'] - 0.03:
            out[k]['s'] = out[k - 1]['e'] - 0.03
        if out[k]['e'] < out[k]['s'] + 0.05:
            out[k]['e'] = out[k]['s'] + 0.07
    print('first', out[:4])
    print('span', out[0]['s'], out[-1]['e'])
    json.dump(out, open('words_aligned.json', 'w'), ensure_ascii=False, indent=0)
    # paragraph starts
    clean = re.sub(r'<[^>]+>', ' ', SCRIPT)
    print('nwords', len(out))
    for i in range(0, len(out), 1):
        pass
if __name__ == '__main__':
    main()
