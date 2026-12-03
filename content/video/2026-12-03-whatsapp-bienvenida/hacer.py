#!/usr/bin/env python3
"""Vídeo de bienvenida por WhatsApp (3-dic-2026): genera t.js (subtítulos y tiempos) a partir de palabras.json (transcripción con tiempos del original).
   python3 hacer.py && python3 montar.py <carpeta de trabajo> <vídeo original>"""
import json, os, re
A = os.path.dirname(os.path.abspath(__file__)); T0 = 0.55; FIN = 69.75          # recorte del original, en segundos del original
W = json.load(open(f'{A}/palabras.json'))
# La transcripción automática se comió la primera frase y varias tildes: se corrige a mano contra el guion de Maikel
W = [dict(w='Hola,', s=0.90, e=1.2), dict(w='soy', s=1.2, e=1.4), dict(w='Maikel,', s=1.4, e=1.85), dict(w='fundador', s=1.9, e=2.25), dict(w='de', s=2.25, e=2.35), dict(w='Qualivo.', s=2.35, e=2.7)] + W
for k, w in enumerate(W):                      # tildes y comas que la transcripción no pone
    nx = W[k + 1]['w'].lower().strip('.,') if k + 1 < len(W) else ''
    if w['w'] == 'que' and nx in ('está', 'no', 'tendría'): w['w'] = 'qué'
    if w['w'] == 'donde': w['w'] = 'dónde'
    if w['w'] == 'como' and nx == 'podría': w['w'] = 'cómo'
    if w['w'] == 'otras': w['w'] = 'otros,'
    if w['w'] == 'casos': w['w'] = 'casos,'
    if w['w'] == 'apetece': w['w'] = 'apetece,'
    if w['w'] == 'mucho,': w['w'] = 'mucho:'
subs = []; cur = []
def cierra():
    global cur
    if cur: subs.append(dict(s=cur[0]['s'], e=cur[-1]['e'], t=' '.join(x['w'] for x in cur))); cur = []
for i, w in enumerate(W):
    if cur and (w['s'] - cur[-1]['e'] > 0.45 or len(' '.join(x['w'] for x in cur)) + len(w['w']) > 30): cierra()
    cur.append(w)
    if re.search(r'[.?!:]$', w['w']) or (w['w'].endswith(',') and len(' '.join(x['w'] for x in cur)) > 16): cierra()
cierra()
k = 1
while k < len(subs):                           # ninguna palabra suelta: se pega a la línea anterior
    if ' ' not in subs[k]['t'] and len(subs[k - 1]['t']) + len(subs[k]['t']) < 42 and subs[k]['s'] - subs[k - 1]['e'] < 0.5:
        subs[k - 1]['t'] += ' ' + subs[k]['t']; subs[k - 1]['e'] = subs[k]['e']; del subs[k]
    else: k += 1
for i, s in enumerate(subs):                      # cada subtítulo aguanta hasta el siguiente si el hueco es corto
    nx = subs[i + 1]['s'] if i + 1 < len(subs) else FIN
    s['e'] = round(min(nx, s['e'] + 0.35), 2)
J = dict(T0=T0, DUR=round(FIN - T0, 2), SUB=subs)
open(f'{A}/t.js', 'w').write('window.J=' + json.dumps(J, ensure_ascii=False) + ';')
for s in subs: print(s['s'], s['e'], s['t'])
