import subprocess, re, json, sys
def chunks(path='voice_src.wav', noise='-35dB', dur=0.18, total=141.48):
    out = subprocess.run(['ffmpeg','-hide_banner','-i',path,'-af',f'silencedetect=noise={noise}:d={dur}','-f','null','-'], capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    se = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    sil = list(zip(ss, se + ([total] if len(se) < len(ss) else [])))
    out_c, cur = [], 0.0
    for a, b in sil:
        if a - cur > 0.12: out_c.append((round(cur, 3), round(a, 3)))
        cur = b
    if total - cur > 0.12: out_c.append((round(cur, 3), round(total, 3)))
    return out_c
if __name__ == '__main__':
    ch = chunks()
    print(len(ch)); print(ch)
