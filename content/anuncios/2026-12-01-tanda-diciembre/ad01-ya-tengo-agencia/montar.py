#!/usr/bin/env python3
"""AD 01 · «Ya tengo agencia»: monta los planos generados (carpeta de trabajo, no se suben al repositorio) + capa gráfica + voz + música.
   python3 hacer.py && python3 montar.py <carpeta de planos>     Saca 9:16 (Stories) y 4:5 (Feed)."""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); SP = sys.argv[1]; MUS = f'{A}/../../../video/2026-09-17-sistema/musica-lofi-b.mp3'
PL = {'dir': ('p1.mp4', 0.0), 'aula': ('p2.mp4', 0.0), 'cartas': ('p3.mp4', 0.0)}   # plano y segundo de entrada
def run(*c): subprocess.run(c, check=True)
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
J = json.load(open(f'{A}/tiempos.json')); DUR, P = J['DUR'], J['P']
run('node', f'{A}/render_capas.js', f'{SP}/capas', 'capas.html')
lst = []; fc = []; ent = ['-i', MUS]; et = []; n = 1
for i, p in enumerate(P):
    o = f'{SP}/b{i}.mp4'; nf = round(p['d'] * 25)
    if p['tipo'] in PL:
        f, ini = PL[p['tipo']]; src = f'{SP}/{f}'; lento = max(1.0, p['d'] / (dur(src) - ini - .08))
        run('ffmpeg', '-v', 'error', '-y', '-ss', str(ini), '-i', src, '-an', '-vf', f'setpts={lento:.4f}*PTS,fps=25,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1',
            '-frames:v', str(nf), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', o)
    else: run('ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f"color=c=black:s=1080x1920:r=25:d={p['d']+.2:.2f}", '-frames:v', str(nf), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', o)
    lst.append(f"file '{o}'")
    ent += ['-i', f"{A}/voz/{p['k']}.mp3"]; d0 = int(p['tv'] * 1000)
    fc.append(f"[{n}:a]aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-15:TP=-2:LRA=7,adelay={d0}|{d0}[v{n}]"); et.append(f'[v{n}]'); n += 1
open(f'{SP}/lista.txt', 'w').write('\n'.join(lst) + '\n')
fc.append(f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{DUR:.2f},volume=0.20,afade=t=in:st=0:d=0.5,afade=t=out:st={DUR-1.2:.2f}:d=1.2[m]")
fc.append('[m]' + ''.join(et) + f'amix=inputs={len(et)+1}:normalize=0:duration=longest,alimiter=limit=0.9[o]')
au = f'{SP}/audio.m4a'; run('ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', ';'.join(fc), '-map', '[o]', '-t', str(DUR), '-c:a', 'aac', '-b:a', '192k', au)
F = {'stories-916': '[0:v][1:v]overlay=format=auto[v]', 'feed-45': '[0:v][1:v]overlay=format=auto,crop=1080:1350:0:285[v]'}
for f, g in F.items():
    sal = f'{A}/ya-tengo-agencia-{f}.mp4'
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{SP}/lista.txt', '-framerate', '25', '-i', f'{SP}/capas/f%05d.png', '-i', au, '-filter_complex', g, '-map', '[v]', '-map', '2:a',
        '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', sal); print('ok', os.path.basename(sal))
