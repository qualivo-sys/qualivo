#!/usr/bin/env python3
"""QCR-015 · versión humorística ampliada: une las escenas (carpeta de trabajo) en toma9.mp4 y escribe toma9.json con los subtítulos ya desplazados.
   python3 ensamblar.py <carpeta de trabajo>  →  después: python3 montar.py <carpeta> J
Cada escena de la reunión se generó encadenada: su primer fotograma es el último de la anterior."""
import subprocess, json, sys, os
W = sys.argv[1]; os.chdir(W)
# (archivo, entrada, salida, subtítulos [(inicio, fin, texto)] en tiempos del clip, acercamiento opcional (zoom, cx, cy))
SEG = [
 ('toma2.mp4', 0, 17.6, [(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'), (6.28, 7.7, 'Eso no te lo sabría decir.'),
   (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'), (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.')], None),
 ('cont2.mp4', 0.1, 4.9, [], (1.05, .5, .35, 'entra')),                                   # entrada caminando y guantazo
 ('cont2.mp4', 6.75, 11.75, [(7.18, 8.95, '¡Pero qué presupuesto ni qué presupuesto!'), (9.26, 11.7, '¡Si no sabes ni qué anuncios están generando matrículas!')], (1.14, .5, .2, 'entra')),
 # Acto 2: la voz de Maikel sigue de un tirón; los dos gags entran como planos de apoyo (acto2-mix.mp4 se compone aparte, ver README)
 ('acto2-mix.mp4', 0, 13.6, [(0.35, 2.9, 'Mira, conseguir contactos está muy bien.'), (3.05, 4.75, 'Pero ¿de qué te sirve si luego no te responden,'), (4.85, 5.9, 'no te cogen el teléfono'), (5.92, 7.6, 'o ni siquiera se presentan a las reuniones?'), (8.25, 10.85, 'Al final, tienes a tus comerciales perdiendo el tiempo'), (10.9, 13.5, 'y tú no sabes si la publicidad está funcionando realmente.')], None)]
P = 'fps=24,scale=1080:1920:flags=lanczos,setsar=1'; AF = 'aformat=sample_rates=44100:channel_layouts=stereo'
ins = []; fc = []; lab = ''; t = 0; subs = []
for i, (f, a, b, ss, z) in enumerate(SEG):
    # z = (zoom, cx, cy): encuadre fijo más cerrado · z = (zoom, cx, cy, 'entra'): acercamiento rápido en los primeros 0,35 s y se queda
    rec = ''; post = ''
    if z and len(z) == 3: rec = f"crop=iw/{z[0]}:ih/{z[0]}:(iw-iw/{z[0]})*{z[1]}:(ih-ih/{z[0]})*{z[2]},"
    if z and len(z) == 4: post = f",zoompan=z='1+{z[0]-1:.3f}*min(on/8\\,1)':x='(iw-iw/zoom)*{z[1]}':y='(ih-ih/zoom)*{z[2]}':d=1:s=1080x1920:fps=24,setsar=1"
    ins += ['-i', f]; fc.append(f"[{i}:v]trim={a}:{b},setpts=PTS-STARTPTS,{rec}{P}{post}[v{i}];[{i}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,{AF},afade=t=in:st=0:d=0.03,afade=t=out:st={b-a-0.04:.2f}:d=0.04[a{i}]"); lab += f'[v{i}][a{i}]'
    for s, e, x in ss: subs.append((round(t + s - a, 2), round(t + e - a, 2), x))
    t += b - a
fc.append(lab + f'concat=n={len(SEG)}:v=1:a=1[v][a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '14', '-c:a', 'aac', '-b:a', '192k', 'toma9.mp4'], check=True)
json.dump({'fin': round(t, 2), 's': subs}, open('toma9.json', 'w'), ensure_ascii=False); print(round(t, 2), len(subs))
