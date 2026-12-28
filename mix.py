#!/usr/bin/env python3
"""Deterministic voice (boosted) + procedural SFX mix for «2196: три слоя, ларёк и пистолет».
No music. Beds follow the 44-plan storyboard (web/shots2196.js); hits sit on exact word
timestamps from words_refined.json and on physical events in web/scene.js / web/sets2196.js.
Voice stays in the foreground; final loudness is normalised to -13.2 LUFS.
"""
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.join(HERE, 'voice_loud.wav')
W = json.load(open(os.path.join(HERE, 'words_refined.json')))
DUR = 145.48  # 141.48 s voice + 4.0 s black choice hold


def t(word, occ=0):
    n = 0
    for x in W:
        if x['w'].lower().startswith(word.lower()):
            if n == occ:
                return x['s']
            n += 1
    raise KeyError(word)


# (name, start, dur, gain, loop)   loop=True for the 8 s beds
EVENTS = [
    # ---------------- beds per set (quiet, leave voice fully in front) ----------------
    ('hum',      0.00,  10.6, 0.050, True),    # kiosk p01-p02 + city start
    ('rumble',   5.35,  3.85, 0.040, True),    # megacity cutaway under p03
    ('rumble',   9.20,  1.80, 0.055, True),    # p04 tilt up
    ('rumble',  11.00,  5.75, 0.070, True),    # pits p05-p06
    ('machines',16.75,  3.60, 0.062, True),    # factory p07
    ('wind',    20.35,  5.20, 0.060, True),    # top terrace p08-p09
    ('rain',    25.55,  2.80, 0.072, True),    # street p10
    ('hum',     28.35,  3.65, 0.052, True),    # kiosk p11
    ('rain',    32.00,  2.30, 0.072, True),    # street p12
    ('hum',     34.30, 14.05, 0.050, True),    # kiosk p13-p17 (to 48.35)
    ('hum',     48.15, 16.30, 0.046, True),    # kiosk p17-p21 (to 64.45)
    ('rumble',  61.20,  3.40, 0.066, True),    # pits p22
    ('hum',     64.60, 25.40, 0.046, True),    # kiosk p23-p31 (to 90.0)
    ('rumble',  90.00,  6.50, 0.070, True),    # pits p30-p31
    ('hum',     96.50, 33.60, 0.046, True),    # kiosk p32-p40 (to 130.1)
    ('hall',   130.10,  9.70, 0.058, True),    # Служба учёта p41-p43
    ('hum',    141.48,  4.00, 0.030, True),    # 4 s black hold: barely-there kiosk hum

    # ---------------- ACT I: pistol on the counter, three layers ----------------
    ('clink',   1.55, 0.60, 0.120, False),     # opening: pistol laid on the counter
    ('clink',   4.05, 0.60, 0.095, False),     # "...положили на прилавок пистолет"
    ('whoosh',  7.25, 0.90, 0.050, False),     # 2196 title sweep
    ('ding',    7.35, 1.30, 0.070, False),
    ('whoosh',  9.25, 0.90, 0.070, False),     # tilt up across the three layers
    ('clank',  11.15, 0.45, 0.085, False),     # scrapper pulls cables
    ('clink',  13.30, 0.45, 0.060, False),     # microchips
    ('coin',   15.10, 0.55, 0.075, False),     # "...им платят по весу"
    ('servo',  17.00, 0.60, 0.080, False),     # worker repairs machines
    ('beep',   17.75, 0.40, 0.065, False),
    ('servo',  18.35, 0.60, 0.070, False),     # writes code
    ('holo',   20.70, 1.20, 0.075, False),     # entrepreneur hologram
    ('holo',   23.20, 1.20, 0.070, False),

    # ---------------- ACT II: I am the kiosk ----------------
    ('bell',   27.90, 1.20, 0.055, False),     # kioskExterior sign chime
    ('clink',  28.75, 0.45, 0.070, False),     # Вода
    ('thud',   29.35, 0.40, 0.070, False),     # еда
    ('rag',    30.15, 0.55, 0.085, False),     # изолента
    ('thud',   31.05, 0.40, 0.080, False),     # ботинки
    ('step',   32.10, 0.90, 0.085, False),     # people coming to the window
    ('bell',   32.90, 1.00, 0.070, False),
    ('step',   34.35, 0.80, 0.060, False),
    ('clink',  35.25, 0.55, 0.075, False),     # pistol pushed to the edge
    ('coin',   38.55, 0.55, 0.085, False),     # "копил три года"
    ('coin',   39.10, 0.55, 0.060, False),
    ('coin',   40.45, 0.55, 0.070, False),     # "купить себе место наверху"
    ('coin',   42.30, 0.55, 0.055, False),
    ('whoosh', 43.10, 0.80, 0.045, False),     # "вернуть старый мир"
    ('ding',   45.25, 1.00, 0.050, False),     # "Иногда я себе верю"

    # ---------------- ACT III: the Stranger ----------------
    ('step',   48.20, 0.80, 0.075, False),     # he came at seven
    ('bell',   48.95, 1.20, 0.105, False),     # shop door bell
    ('clink',  54.90, 0.40, 0.050, False),     # layer badge tap ("метка слоя")
    ('beep',   55.20, 0.35, 0.050, False),
    ('whoosh', 61.20, 0.90, 0.050, False),     # cut to the pits
    ('rag',    67.40, 0.50, 0.050, False),
    ('clink',  72.85, 0.55, 0.085, False),     # bundle put on the counter
    ('thud',   73.20, 0.50, 0.125, False),
    ('rag',    74.60, 0.75, 0.110, False),     # "Промасленная тряпка"
    ('thud',   76.75, 0.40, 0.080, False),     # "Тяжёлая не по размеру"
    ('rag',    77.55, 0.55, 0.080, False),
    ('rag',    79.70, 0.70, 0.115, False),     # "Я развернул"
    ('paper',  80.00, 0.65, 0.090, False),
    ('paper',  80.45, 0.60, 0.070, False),
    ('clink',  81.90, 0.55, 0.075, False),     # "Стёртый номер"
    ('paper',  83.65, 0.65, 0.070, False),     # "Рукоять в изоленте"
    ('clink',  84.20, 0.50, 0.060, False),
    ('paper',  86.25, 0.60, 0.070, False),     # "Моей"
    ('clink',  88.00, 0.45, 0.055, False),     # "Я такую продаю"

    # ---------------- ACT IV: down to the pits / the price ----------------
    ('whoosh', 90.05, 0.90, 0.055, False),
    ('whoosh', 92.85, 0.95, 0.080, False),     # "переводят вниз"
    ('whoosh', 94.35, 1.00, 0.110, False),     # "В ямы" — the fall
    ('clank',  95.00, 0.60, 0.055, False),
    ('paper', 105.95, 0.60, 0.060, False),     # "тряпка была не тряпкой"
    ('rag',   106.55, 0.60, 0.075, False),
    ('paper', 108.05, 0.70, 0.105, False),     # "Это была бумага"
    ('paper', 109.30, 0.70, 0.095, False),
    ('paper', 113.80, 0.70, 0.085, False),     # "Список имён"
    ('ding',  115.65, 1.10, 0.085, False),     # "Моё — четвёртым"
    ('paper', 116.95, 0.60, 0.070, False),     # "Дата: завтра"
    ('beep',  119.85, 0.40, 0.060, False),     # "Стрелка вниз"
    ('whoosh',121.00, 0.80, 0.070, False),
    ('step',  121.70, 0.70, 0.050, False),     # "Он сказал..."
    ('step',  124.50, 0.70, 0.060, False),     # "...иду к другому ларьку"
    ('clink', 125.75, 0.55, 0.065, False),     # pistol in hand
    ('whoosh',129.35, 0.85, 0.080, False),     # "чем возразить" — lift up
    ('beep',  130.25, 0.40, 0.070, False),     # Служба учёта hall
    ('servo', 130.90, 0.70, 0.070, False),
    ('stamp', 131.55, 0.55, 0.105, False),     # "сдать его в полицию"
    ('whoosh',132.05, 0.80, 0.060, False),
    ('beep',  133.10, 0.35, 0.060, False),
    ('servo', 133.70, 0.70, 0.065, False),
    ('stamp', 136.10, 0.55, 0.115, False),     # "Она не ловит"
    ('stamp', 137.45, 0.55, 0.120, False),     # "пересортировывает"
    ('stamp', 138.35, 0.55, 0.095, False),

    # ---------------- ACT V: black choice screen + 4 s hold ----------------
    ('whoosh',139.80, 0.90, 0.085, False),
    ('ding',  139.95, 1.30, 0.075, False),
    ('holo',  142.60, 1.20, 0.045, False),
]


def run(cmd):
    return subprocess.check_output(cmd, stderr=subprocess.STDOUT, text=True)


def measure(path):
    out = run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    tail = out.split('Summary:')[-1]
    i = re.search(r'I:\s*(-?[0-9.]+) LUFS', tail)
    tp = re.search(r'Peak:\s*(-?[0-9.]+) dBFS', tail)
    return (float(i.group(1)) if i else -16.0, float(tp.group(1)) if tp else -1.0)


def main():
    inputs = ['-i', VOICE]
    parts = [f'[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},asetpts=PTS-STARTPTS[v]']
    labels = ['[v]']
    for i, (name, start, dur, gain, loop) in enumerate(EVENTS, 1):
        p = os.path.join(HERE, 'sfx', name + '.wav')
        if not os.path.exists(p):
            raise SystemExit(f'missing sfx {p}; run make_sfx.py first')
        if loop:
            inputs += ['-stream_loop', '-1', '-i', p]
        else:
            inputs += ['-i', p]
        if loop:
            fi, fo = min(0.35, dur * 0.2), min(0.45, dur * 0.22)
            parts.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,'
                         f'atrim=0:{dur},asetpts=PTS-STARTPTS,'
                         f'afade=t=in:st=0:d={fi:.3f},afade=t=out:st={dur - fo:.3f}:d={fo:.3f},'
                         f'volume={gain}[s{i}]')
        else:
            fo = max(0.06, min(0.8, dur * 0.22))
            parts.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,'
                         f'atrim=0:{dur},asetpts=PTS-STARTPTS,'
                         f'afade=t=in:st=0:d={min(0.04, dur * 0.2):.3f},'
                         f'afade=t=out:st={max(0.01, dur - fo):.3f}:d={fo:.3f},'
                         f'volume={gain}[s{i}]')
        delay = max(0, int(round(start * 1000)))
        parts.append(f'[s{i}]adelay={delay}|{delay}[d{i}]')
        labels.append(f'[d{i}]')
    parts.append(''.join(labels) + f'amix=inputs={len(labels)}:duration=longest:'
                                   'dropout_transition=0:normalize=0,'
                                   f'atrim=0:{DUR},alimiter=limit=0.89:level=false[raw]')
    raw = os.path.join(HERE, 'mix_raw.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs,
                    '-filter_complex', ';'.join(parts), '-map', '[raw]',
                    '-c:a', 'pcm_s16le', raw], check=True)
    measured, peak = measure(raw)
    gain_db = -13.2 - measured
    final = os.path.join(HERE, 'mix.m4a')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw,
                    '-af', f'volume={gain_db:.2f}dB,alimiter=limit=0.88:level=false',
                    '-t', str(DUR), '-c:a', 'aac', '-b:a', '192k', final], check=True)
    mi, mp = measure(final)
    print(f'raw I={measured:.2f} LUFS peak={peak:.2f} dBFS; gain={gain_db:+.2f} dB')
    print(f'final I={mi:.2f} LUFS peak={mp:.2f} dBFS; events={len(EVENTS)}; {final}')


if __name__ == '__main__':
    main()
