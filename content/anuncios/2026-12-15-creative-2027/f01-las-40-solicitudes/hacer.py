#!/usr/bin/env python3
"""F01: coloca la locución, calcula el mapa de tiempos (salida → animación) y los subtítulos. Escribe t.js y voz/mezcla.wav.
   python3 hacer.py && node render.js <salida-muda.mp4> && python3 montar.py <muda> <final>"""
import json, os, subprocess
A = os.path.dirname(os.path.abspath(__file__))
INI = {'b1': 0.3, 'b2': 6.0, 'b3': 11.4, 'b4': 18.6, 'b5': 28.4}; DUR = 39.6
W = {k: json.load(open(f'{A}/voz/{k}.json')) for k in INI}
def t(k, pal): return INI[k] + next(p['s'] for p in W[k] if p['w'].lower().startswith(pal))
# anclas (salida, animación): cortes de escena y golpes de la voz
MAP = [(0, 0), (5.6, 5.4), (t('b2', 'otras') - .2, 8.8), (11.1, 12.2), (t('b3', 'doce') - .3, 13.0), (t('b3', 'pero') - .1, 17.0), (18.3, 21.2), (28.1, 32.2), (t('b5', 'descubre') - .2, 37.2), (DUR, 41)]
NUM = {'cuarenta': '40', 'doce': '12'}
SUB = []
for k in INI:
    cur = []
    for p in W[k]:
        w = p['w'].replace('cualivo', 'Qualivo'); w = NUM.get(w.lower().strip('.,'), w) + ('' if w.lower().strip('.,') not in NUM else w[len(w.rstrip('.,')):])
        cur.append((w, p['s'], p['e']))
        if w[-1] in '.,' and len(cur) >= 3 or len(cur) >= 7:
            SUB.append([round(INI[k] + cur[0][1], 2), round(INI[k] + cur[-1][2] + .25, 2), ' '.join(c[0] for c in cur).rstrip(',')]); cur = []
    if cur: SUB.append([round(INI[k] + cur[0][1], 2), round(INI[k] + cur[-1][2] + .25, 2), ' '.join(c[0] for c in cur)])
for a, b in zip(SUB, SUB[1:]): a[1] = min(a[1], b[0])
open(f'{A}/t.js', 'w').write('window.J=' + json.dumps({'DUR': DUR, 'MAP': [[round(a, 2), b] for a, b in MAP], 'SUB': SUB}, ensure_ascii=False) + ';')
ins = []; fc = []
for i, k in enumerate(INI): ins += ['-i', f'{A}/voz/{k}.mp3']; fc.append(f'[{i}:a]adelay={int(INI[k]*1000)}:all=1[a{i}]')
fc.append(''.join(f'[a{i}]' for i in range(5)) + f'amix=inputs=5:normalize=0,apad=whole_dur={DUR},loudnorm=I=-16:TP=-1.5:LRA=7[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[a]', '-t', str(DUR), '-ar', '48000', f'{A}/voz/mezcla.wav'], check=True)
print(MAP); [print(s) for s in SUB]
