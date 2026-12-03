#!/usr/bin/env python3
"""Vídeo de bienvenida por WhatsApp: monta el original de Maikel con la capa de subtítulos y animaciones.
   python3 hacer.py && python3 montar.py <carpeta de trabajo> <vídeo original>
   El original no se sube al repositorio. Se voltea en horizontal porque la cámara frontal lo grabó en espejo (el texto de la camiseta salía al revés).
   Salidas en la carpeta de trabajo: bienvenida-whatsapp-1080.mp4 (máster) y bienvenida-whatsapp-16mb.mp4 (720p, por debajo de 16 MB para WhatsApp)."""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); W, V = sys.argv[1], sys.argv[2]
J = json.loads(open(f'{A}/t.js').read()[len('window.J='):-1]); T0, DUR = J['T0'], J['DUR']
def run(*c): subprocess.run(c, check=True)
run('node', f'{A}/render_capas.js', f'{W}/capas')
base = ['-ss', str(T0), '-t', str(DUR), '-i', V, '-framerate', '30', '-i', f'{W}/capas/f%05d.png']
# Voz: el original venía muy alto (-10,4 LUFS, picos por encima de 0 dB) y con frases 6 dB más fuertes que otras. Se comprime, se igualan las frases y se normaliza a -16 LUFS
fa = 'highpass=f=70,acompressor=threshold=-22dB:ratio=3.5:attack=6:release=160:makeup=1,dynaudnorm=f=300:g=11:m=5:p=0.7,alimiter=limit=0.7,loudnorm=I=-16:TP=-2:LRA=5,afade=t=in:st=0:d=0.05,afade=t=out:st=%.2f:d=0.12' % (DUR - 0.12)
m = f'{W}/bienvenida-whatsapp-1080.mp4'
run('ffmpeg', '-v', 'error', '-y', *base, '-filter_complex', f'[0:v]hflip,scale=1080:1920:flags=lanczos,fps=30,setsar=1[b];[b][1:v]overlay=format=auto,format=yuv420p[v];[0:a]{fa}[a]',
    '-map', '[v]', '-map', '[a]', '-t', str(DUR), '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', m)
# Versión para WhatsApp: dos pasadas a bitrate fijo para no pasar de 16 MB
kb = int(14.6 * 8192 / DUR) - 96; s = f'{W}/bienvenida-whatsapp-16mb.mp4'
for p in ('1', '2'):
    run('ffmpeg', '-v', 'error', '-y', '-i', m, '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{kb}k', '-pass', p, '-passlogfile', f'{W}/p2',
        *(['-an', '-f', 'mp4', '/dev/null'] if p == '1' else ['-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', s]))
for f in (m, s): print(os.path.basename(f), round(os.path.getsize(f) / 1048576, 1), 'MB')
