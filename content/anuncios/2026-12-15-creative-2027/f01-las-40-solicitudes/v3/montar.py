#!/usr/bin/env python3
"""F01 documental · borrador. python3 montar.py <carpeta con c1.mp4 c2.mp4 c3.mp4> <salida.mp4>
   Base: los tres planos generados (admisiones, quien pide información, videollamada vacía) colocados según tiempos.json,
   cada uno con un corte a plano más cerrado a mitad para dar ritmo. En las escenas de sistema y en el cierre el fondo es
   el mismo material desenfocado y a cámara lenta, para que la oficina siga detrás de las tarjetas (hilo visual).
   Encima, las capas de capas.html (hilo 40 → 12 → 4, rótulos, sistema, cierre) y la mezcla de voz y música."""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); W, OUT = sys.argv[1], sys.argv[2]
J = json.load(open(f'{A}/tiempos.json')); S = J['S']; DUR = J['DUR']; X = .35
l1 = S[0][1] + X / 2; l2 = S[1][1] - S[1][0] + X / 2 + .5; ini3 = S[3][0] - .4; l3 = S[3][1] - ini3 + .4
h1 = ini3 - (l1 - X + l2); h2 = DUR - (ini3 + l3) + .2
N = 'fps=25,scale=720:1280:flags=lanczos,setsar=1'
def plano(i, l, z=1.16):
    """Plano i estirado a l segundos, con corte a mitad a un encuadre más cerrado."""
    m = round(l * .52, 3)
    return (f'[{i}:v]{N},setpts=PTS*{l/5.0:.4f},trim=0:{l:.3f},setpts=PTS-STARTPTS,split[p{i}a][p{i}b];'
            f'[p{i}a]trim=0:{m},setpts=PTS-STARTPTS[q{i}a];'
            f'[p{i}b]trim={m}:{l:.3f},setpts=PTS-STARTPTS,scale={int(720*z)//2*2}:{int(1280*z)//2*2},crop=720:1280:(iw-720)/2:(ih-1280)*0.35,setsar=1[q{i}b];'
            f'[q{i}a][q{i}b]concat=n=2:v=1:a=0[v{i}]')
def fondo(i, l, lento, etiqueta):
    return f'[{i}:v]{N},setpts=PTS*{lento},boxblur=18:3,eq=brightness=0.04:saturation=0.85,trim=0:{l:.3f},setpts=PTS-STARTPTS[{etiqueta}]'
fc = [plano(0, l1), plano(1, l2), plano(2, l3), f'[v0][v1]xfade=transition=fade:duration={X}:offset={l1-X:.3f}[ab]',
      fondo(3, h1, 3.2, 'f1'), fondo(4, h2, max(4.0, h2 / 5.0 + .2), 'f2'), '[ab][f1][v2][f2]concat=n=4:v=1:a=0[base]']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/c1.mp4', '-i', f'{W}/c2.mp4', '-i', f'{W}/c3.mp4', '-i', f'{W}/c1.mp4', '-i', f'{W}/c1.mp4',
                '-filter_complex', ';'.join(fc), '-map', '[base]', '-c:v', 'libx264', '-crf', '16', '-t', str(DUR), f'{W}/base.mp4'], check=True)
subprocess.run(['node', f'{A}/render_capas.js', f'{W}/base.mp4', f'{W}/muda.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/muda.mp4', '-i', f'{A}/voz/mezcla.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', OUT], check=True)
