#!/usr/bin/env python3
"""AD 01 · «Ya tengo agencia» (1-dic-2026), versión con voz en off y planos de apoyo. Calcula tiempos y subtítulos."""
import json, os
A = os.path.dirname(os.path.abspath(__file__))
ESC = [('a', 'dir', .35, .45), ('b', 'aula', .25, .35), ('c', 'cartas', .25, .35), ('d', 'duda', .25, .4), ('e', 'sol', .25, .45), ('f', 'fin', .3, 1.1)]
def trozos(ws, mx=26):
    out, cur = [], []
    for w in ws:
        t = ' '.join(x['w'] for x in cur + [w])
        if cur and (len(t) > mx or cur[-1]['w'][-1] in '.?!»'): out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return out
t = 0; P = []; SUB = []; W = {}
for k, tipo, pre, post in ESC:
    ws = json.load(open(f'{A}/voz/{k}.json')); dv = ws[-1]['e']; tv = t + pre
    for w in ws: W.setdefault(k, []).append({'w': w['w'], 's': round(tv + w['s'], 2)})
    if k not in ('a',):
        for c in trozos(ws): SUB.append({'s': round(tv + c[0]['s'] - .05, 2), 'e': round(tv + c[-1]['e'] + .12, 2), 't': ' '.join(x['w'] for x in c).replace('cualivo', 'Qualivo').replace('Cuálivo', 'Qualivo')})
    d = round(pre + dv + post, 2); P.append({'k': k, 'tipo': tipo, 't0': round(t, 2), 'd': d, 'tv': round(tv, 2)}); t += d
def tw(k, pal): return next(w['s'] for w in W[k] if pal in w['w'].lower())
B = {'c1': tw('c', 'invertir'), 'c2': tw('c', 'cambiar'), 'c3': tw('c', 'mejorar'), 'e1': tw('e', 'captación'), 'e2': tw('e', 'ocurre'), 'e3': tw('e', 'matrícula'), 'e4': tw('e', 'así')}
J = {'DUR': round(t, 2), 'P': P, 'SUB': SUB, 'B': B}
json.dump(J, open(f'{A}/tiempos.json', 'w'), indent=1, ensure_ascii=False); open(f'{A}/t.js', 'w').write('window.J=' + json.dumps(J, ensure_ascii=False) + ';')
print(J['DUR'], [(p['tipo'], p['t0'], p['d']) for p in P], B); print(len(SUB), [s['t'] for s in SUB])
