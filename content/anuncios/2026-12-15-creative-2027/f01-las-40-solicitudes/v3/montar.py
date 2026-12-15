#!/usr/bin/env python3
"""F01 documental · borrador. python3 montar.py <carpeta con c1.mp4 c2.mp4 c3.mp4> <salida.mp4>
   Base: los tres planos generados (admisiones, quien pide información, videollamada vacía) colocados según tiempos.json;
   encima, las capas de capas.html (rótulos, sistema, cierre) y la voz."""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); W, OUT = sys.argv[1], sys.argv[2]
J = json.load(open(f'{A}/tiempos.json')); S = J['S']; DUR = J['DUR']; X = .4
l1 = S[0][1] + X / 2; l2 = S[1][1] - S[1][0] + X / 2 + .5; ini3 = S[3][0] - .4; l3 = S[3][1] - ini3 + .4
hueco1 = ini3 - (l1 - X + l2); hueco2 = DUR - (ini3 + l3)
v = lambda i, l: f'[{i}:v]fps=25,scale=720:1280:flags=lanczos,setsar=1,setpts=PTS*{l/5.0:.4f},trim=0:{l:.3f},setpts=PTS-STARTPTS[v{i}]'
fc = [v(0, l1), v(1, l2), v(2, l3), f'[v0][v1]xfade=transition=fade:duration={X}:offset={l1-X:.3f}[ab]',
      f'color=c=0x14110d:s=720x1280:r=25:d={hueco1:.3f}[h1]', f'color=c=0x14110d:s=720x1280:r=25:d={hueco2:.3f}[h2]', '[ab][h1][v2][h2]concat=n=4:v=1:a=0[base]']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/c1.mp4', '-i', f'{W}/c2.mp4', '-i', f'{W}/c3.mp4', '-filter_complex', ';'.join(fc), '-map', '[base]', '-c:v', 'libx264', '-crf', '16', '-t', str(DUR), f'{W}/base.mp4'], check=True)
subprocess.run(['node', f'{A}/render_capas.js', f'{W}/base.mp4', f'{W}/muda.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/muda.mp4', '-i', f'{A}/voz/mezcla.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', OUT], check=True)
