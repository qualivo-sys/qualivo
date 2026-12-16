#!/usr/bin/env python3
"""Creative Lab 2027 · montador de borradores a partir de una ficha (spec.json).

   ELEVENLABS_API_KEY=... python3 motor.py voz <carpeta de la pieza>        # locución por bloques (solo los que falten)
   python3 motor.py montar <carpeta de la pieza> <carpeta de planos> <salida.mp4>

La carpeta de la pieza tiene spec.json. Los planos generados (no se suben al repo) están en la carpeta de planos.
La voz no se acelera. La clave nunca se escribe en el repo.

spec.json:
  voz: nombre de la voz (voz_elevenlabs.VOCES)        musica: {archivo, vol}
  bloques: {id: texto}                                 escenas: [{id, base, voz?, dur?, sub?, capa?}]
  base: {clip, ini?, audio?}  plano tal cual (audio = volumen del sonido del plano; sin audio se estira a la duración)
        {congela, en}         fotograma congelado del plano en el segundo «en», con acercamiento lento
        {fondo}               el plano desenfocado y a cámara lenta, bajo el panel claro
  capa: {tipo: rotulo, titulo, pie?} | {tipo: sistema, antetitulo?, pasos: [{t, tarjeta, cue?}]} | {tipo: cierre, lineas, frase?, cta}
"""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(A, '../../../../produccion/video-anuncios'))
PRE, POST, FPS, W, H = .3, .4, 25, 720, 1280
N = f'fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setsar=1'
def run(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True)
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

def voz(P):
    import voz_elevenlabs as v
    S = json.load(open(f'{P}/spec.json'))
    for k, txt in S['bloques'].items():
        if not os.path.exists(f'{P}/voz/{k}.mp3'): v.tts(txt, S.get('voz', 'javier'), f'{P}/voz/{k}', ajustes={'stability': 1.0})

def tiempos(P):
    S = json.load(open(f'{P}/spec.json')); t = 0; E = []; SUB = []
    NUM = {'cuarenta': '40', 'doce': '12'}
    for e in S['escenas']:
        w = json.load(open(f'{P}/voz/{e["voz"]}.json')) if e.get('voz') else None
        d = e.get('dur') or round(PRE + w[-1]['e'] + POST + e.get('cola', 0), 2); x = {'id': e['id'], 'a': round(t, 2), 'b': round(t + d, 2), 'capa': e.get('capa'), 'claro': 'fondo' in e['base'], 'sinvelo': e.get('sinvelo', False), 'ilus': e.get('ilustrativa', False)}
        if w:
            x['v0'] = round(t + PRE, 2); cur = []
            for p in w:
                q = p['w'].replace('cualivo', 'Qualivo'); n = q.lower().strip('.,')
                if n in NUM: q = NUM[n] + q[len(q.rstrip('.,')):]
                cur.append((q, p['s'], p['e']))
                if (q[-1] in '.,?' and len(cur) >= 3) or len(cur) >= 7:
                    SUB.append([round(x['v0'] + cur[0][1], 2), round(x['v0'] + cur[-1][2] + .3, 2), ' '.join(c[0] for c in cur).rstrip(',')]); cur = []
            if cur: SUB.append([round(x['v0'] + cur[0][1], 2), round(x['v0'] + cur[-1][2] + .3, 2), ' '.join(c[0] for c in cur)])
            if x['capa'] and x['capa'].get('pasos'):
                for i, p in enumerate(x['capa']['pasos']):
                    c = [q['s'] for q in w if q['w'].lower().strip('¿.,').startswith(p['cue'])] if p.get('cue') else []
                    p['t0'] = round(x['v0'] + c[0] - .3, 2) if c and i else round(t + .25 if not i else t + d * i / len(x['capa']['pasos']), 2)
            if x['capa'] and x['capa'].get('cues'):
                x['capa']['tc'] = [round(x['v0'] + next(q['s'] for q in w if q['w'].lower().strip('¿.,').startswith(c)) - .1, 2) for c in x['capa']['cues']]
        if e.get('sub'): SUB.append([round(t + e.get('sub_ini', .3), 2), round(t + d - .1, 2), e['sub']])
        E.append(x); t += d
    SUB.sort(); [a.__setitem__(1, min(a[1], b[0])) for a, b in zip(SUB, SUB[1:])]
    J = {'DUR': round(t, 2), 'E': E, 'SUB': SUB, 'borrador': S.get('borrador', True)}
    open(f'{P}/t.js', 'w').write('window.J=' + json.dumps(J, ensure_ascii=False) + ';'); json.dump(J, open(f'{P}/tiempos.json', 'w'), ensure_ascii=False, indent=1)
    return S, J

def secuencia(planos, d, w, h, C, T, nombre, t0, aud):
    """Varios planos cortos seguidos que suman d segundos, a w × h. Cada plano: {clip, ini?, peso?, audio?, zoom?, frio?}.
    Van a velocidad real; si al plano no le queda material suficiente, se ralentiza lo justo."""
    tot = sum(p.get('peso', 1) for p in planos); partes = []; t = 0
    for n, p in enumerate(planos):
        dd = round(d * p.get('peso', 1) / tot, 3) if n < len(planos) - 1 else round(d - t, 3)
        f = f'{C}/{p["clip"]}'; ini = p.get('ini', 0); disp = dur(f) - ini - .05; z = p.get('zoom', 1); o = f'{T}/{nombre}-{n}.mp4'
        vf = f'fps={FPS},scale={int(w*z)//2*2}:{int(h*z)//2*2}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h}:(iw-{w})/2:(ih-{h})*{p.get("y", .3)},setsar=1'
        if p.get('frio'): vf += ',eq=saturation=0.82:brightness=-0.015'
        if disp < dd: vf += f',setpts=PTS*{dd / disp + .01:.4f}'
        run('-ss', ini, '-i', f, '-vf', vf, '-t', dd, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o); partes.append(o)
        if p.get('audio'): aud.append((f, ini, min(dd, disp), t0 + t, p['audio']))
        t += dd
    open(f'{T}/{nombre}.txt', 'w').write(''.join(f"file '{s}'\n" for s in partes))
    run('-f', 'concat', '-safe', 0, '-i', f'{T}/{nombre}.txt', '-c', 'copy', f'{T}/{nombre}.mp4'); return f'{T}/{nombre}.mp4'

def montar(P, C, OUT):
    S, J = tiempos(P); T = f'{C}/_tmp'; os.makedirs(T, exist_ok=True); segs = []; aud = []
    for e, x in zip(S['escenas'], J['E']):
        b = e['base']; d = round(x['b'] - x['a'], 3); o = f'{T}/{e["id"]}.mp4'
        if 'planos' in b:    # varios planos cortos dentro de la misma escena
            os.replace(secuencia(b['planos'], d, W, H, C, T, e['id'] + 's', x['a'], aud), o)
        elif 'mitades' in b:  # pantalla dividida con planos cortos en cada mitad
            l = secuencia(b['mitades'][0], d, W // 2, H, C, T, e['id'] + 'l', x['a'], aud); r = secuencia(b['mitades'][1], d, W // 2, H, C, T, e['id'] + 'r', x['a'], aud)
            run('-i', l, '-i', r, '-filter_complex', f'[0:v][1:v]hstack=2,drawbox=x={W//2-2}:y=0:w=4:h={H}:color=0xF2EEE6:t=fill', '-t', d, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o)
        elif 'partida' in b:   # pantalla dividida: mitad izquierda y mitad derecha, cada una con su plano
            fi, fd = f'{C}/{b["partida"][0]}', f'{C}/{b["partida"][1]}'; k = max(1.0, (d + .1) / min(dur(fi), dur(fd)))
            m2 = f'fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W//2}:{H},setpts=PTS*{k:.4f},setsar=1'
            run('-i', fi, '-i', fd, '-filter_complex', f'[0:v]{m2},eq=saturation=0.8:brightness=-0.02[l];[1:v]{m2}[r];[l][r]hstack=2,drawbox=x={W//2-2}:y=0:w=4:h={H}:color=0xF2EEE6:t=fill', '-t', d, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o)
        elif 'clip' in b:
            f = f'{C}/{b["clip"]}'; ini = b.get('ini', 0); disp = dur(f) - ini; z = b.get('zoom', 1)
            NN = N + (f',scale={int(W*z)//2*2}:{int(H*z)//2*2},crop={W}:{H}:(iw-{W})/2:0,setsar=1' if z != 1 else '') + (',eq=saturation=0.8:brightness=-0.02' if b.get('frio') else '')
            if b.get('audio') or disp >= d:   # se usa a velocidad real; si falta, se sostiene el último fotograma
                run('-ss', ini, '-i', f, '-vf', f'{NN},tpad=stop_mode=clone:stop_duration={max(0, d - disp) + .2:.2f}', '-t', d, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o)
            else:
                run('-ss', ini, '-i', f, '-vf', f'{NN},setpts=PTS*{d / disp + .01:.4f}', '-t', d, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o)
            if b.get('audio'): aud.append((f, ini, min(d, disp), x['a'], b['audio']))
        elif 'congela' in b:
            png = f'{T}/{e["id"]}.png'; run('-ss', b['en'], '-i', f'{C}/{b["congela"]}', '-frames:v', 1, '-vf', f'scale={W*2}:{H*2}:force_original_aspect_ratio=increase:flags=lanczos,crop={W*2}:{H*2}', png)
            n = int(d * FPS) + 2
            run('-loop', 1, '-i', png, '-vf', f"zoompan=z='1+0.10*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.35':d={n}:s={W}x{H}:fps={FPS},eq=saturation=0.55:brightness=-0.03,setsar=1", '-t', d, '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o)
        else:
            f = f'{C}/{b["fondo"]}'; k = max(2.5, (d + .5) / dur(f))
            run('-i', f, '-vf', f'{N},setpts=PTS*{k:.3f},boxblur=18:3,eq=brightness=0.04:saturation=0.85', '-t', d, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o)
        segs.append(o)
    open(f'{T}/lista.txt', 'w').write(''.join(f"file '{s}'\n" for s in segs))
    run('-f', 'concat', '-safe', 0, '-i', f'{T}/lista.txt', '-c', 'copy', f'{T}/base.mp4')
    # audio: voz + sonido de los planos con diálogo + música
    ins = []; fc = []; lab = []
    for e, x in zip(S['escenas'], J['E']):
        if e.get('voz'):
            i = len(lab); ins += ['-i', f'{P}/voz/{e["voz"]}.mp3']; fc.append(f'[{i}:a]adelay={int(x["v0"] * 1000)}:all=1[a{i}]'); lab.append(f'[a{i}]')
    nv = len(lab)
    fc.append(''.join(lab) + f'amix=inputs={nv}:normalize=0,apad=whole_dur={J["DUR"]},loudnorm=I=-16:TP=-2:LRA=7[voz]'); mez = ['[voz]']
    for (f, ini, d, a, vol) in aud:
        i = len(ins) // 2; ins += ['-i', f]; fc.append(f'[{i}:a]atrim={ini}:{ini + d:.2f},asetpts=PTS-STARTPTS,volume={vol},afade=t=in:d=0.05,afade=t=out:st={d - .12:.2f}:d=0.12,adelay={int(a * 1000)}:all=1[c{i}]'); mez.append(f'[c{i}]')
    m = S.get('musica')
    if m:
        i = len(ins) // 2; ins += ['-stream_loop', '-1', '-i', os.path.join(A, m['archivo'])]; m0 = m.get('desde', 0)
        fc.append(f'[{i}:a]atrim=0:{J["DUR"] - m0:.2f},volume={m.get("vol", .1)},afade=t=in:d=0.8,afade=t=out:st={J["DUR"] - m0 - 1.4:.2f}:d=1.4,adelay={int(m0 * 1000)}:all=1[mus]'); mez.append('[mus]')
    fc.append(''.join(mez) + f'amix=inputs={len(mez)}:normalize=0,alimiter=limit=0.7,volume=0.85[a]')
    run(*ins, '-filter_complex', ';'.join(fc), '-map', '[a]', '-t', J['DUR'], '-ar', 48000, f'{T}/mezcla.wav')
    subprocess.run(['node', f'{A}/render.js', P, f'{T}/base.mp4', f'{T}/muda.mp4'], check=True)
    run('-i', f'{T}/muda.mp4', '-i', f'{T}/mezcla.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', OUT)
    print('DUR', J['DUR'], [(x['id'], x['a'], x['b']) for x in J['E']])

if __name__ == '__main__':
    if sys.argv[1] == 'voz': voz(os.path.abspath(sys.argv[2]))
    elif sys.argv[1] == 'tiempos': print(tiempos(os.path.abspath(sys.argv[2]))[1]['DUR'])
    else: montar(os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3]), os.path.abspath(sys.argv[4]))
