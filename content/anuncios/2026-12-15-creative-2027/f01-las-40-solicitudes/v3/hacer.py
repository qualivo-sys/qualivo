#!/usr/bin/env python3
"""F01 documental: tiempos de escenas y golpes a partir de la locución, subtítulos y mezcla de voz. Escribe t.js y voz/mezcla.wav."""
import json, os, subprocess
A = os.path.dirname(os.path.abspath(__file__))
K = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6']
TEMPO = 1.06  # la voz va un 6 % más rápida para dar ritmo
W = {k: [{'w': p['w'], 's': p['s'] / TEMPO, 'e': p['e'] / TEMPO} for p in json.load(open(f'{A}/voz/{k}.json'))] for k in K}
dur = lambda k: W[k][-1]['e']
PRE, POST = .25, .3
S = []; t = 0; INI = {}
for k in K:
    INI[k] = round(t + PRE, 2); d = round(PRE + dur(k) + POST + (.6 if k == 'b6' else 0), 2); S.append([round(t, 2), round(t + d, 2)]); t += d
DUR = round(t, 2)
def c(k, pal, n=0):
    return round(INI[k] + [p['s'] for p in W[k] if p['w'].lower().strip('¿.,').startswith(pal)][n], 2)
C = {'algunas': c('b2', 'algunas'), 'otras': c('b2', 'otras'), 'preguntas': c('b3', 'hace'), 'puntua': c('b3', 'puntúa'), 'etapa': c('b3', 'la'), 'equipo': c('b3', 'tu'),
     'doce': c('b4', 'doce'), 'cuatro': c('b4', 'pero'), 'conectamos': c('b5', 'conectamos'), 'saber': c('b5', 'para'), 'implementamos': c('b6', 'implementamos'), 'mejoramos': c('b6', 'mejoramos'),
     'solicita': c('b6', 'solicita')}
NUM = {'cuarenta': '40', 'doce': '12'}
SUB = []
for k in K:
    cur = []
    for p in W[k]:
        w = p['w'].replace('cualivo', 'Qualivo'); n = w.lower().strip('.,')
        if n in NUM: w = NUM[n] + w[len(w.rstrip('.,')):]
        cur.append((w, p['s'], p['e']))
        if (w[-1] in '.,?' and len(cur) >= 3) or len(cur) >= 7:
            SUB.append([round(INI[k] + cur[0][1], 2), round(INI[k] + cur[-1][2] + .3, 2), ' '.join(x[0] for x in cur).rstrip(',')]); cur = []
    if cur: SUB.append([round(INI[k] + cur[0][1], 2), round(INI[k] + cur[-1][2] + .3, 2), ' '.join(x[0] for x in cur)])
for a, b in zip(SUB, SUB[1:]): a[1] = min(a[1], b[0])
J = {'DUR': DUR, 'S': S, 'C': C, 'SUB': SUB}
open(f'{A}/t.js', 'w').write('window.J=' + json.dumps(J, ensure_ascii=False) + ';'); json.dump(J, open(f'{A}/tiempos.json', 'w'), ensure_ascii=False, indent=1)
ins = []; fc = []
for i, k in enumerate(K): ins += ['-i', f'{A}/voz/{k}.mp3']; fc.append(f'[{i}:a]atempo={TEMPO},adelay={int(INI[k]*1000)}:all=1[a{i}]')
MUS = os.path.join(A, '../../../../video/2026-09-17-sistema/musica-pulso.mp3')  # música del catálogo ya usado
ins += ['-stream_loop', '-1', '-i', MUS]
fc.append(''.join(f'[a{i}]' for i in range(len(K))) + f'amix=inputs={len(K)}:normalize=0,apad=whole_dur={DUR},loudnorm=I=-16:TP=-1.5:LRA=7[voz]')
fc.append(f'[{len(K)}:a]atrim=0:{DUR},volume=0.11,afade=t=in:st=0:d=0.6,afade=t=out:st={DUR-1.2:.2f}:d=1.2[mus]')
fc.append('[voz][mus]amix=inputs=2:normalize=0,alimiter=limit=0.89[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[a]', '-t', str(DUR), '-ar', '48000', f'{A}/voz/mezcla.wav'], check=True)
print(DUR, S); print(C)
