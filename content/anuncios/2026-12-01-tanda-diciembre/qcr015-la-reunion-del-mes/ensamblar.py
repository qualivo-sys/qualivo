#!/usr/bin/env python3
"""QCR-015 · versión humorística ampliada: une las escenas (carpeta de trabajo) en toma9.mp4 y escribe toma9.json con los subtítulos ya desplazados.
   python3 ensamblar.py <carpeta de trabajo>  →  después: python3 montar.py <carpeta> J
Cada escena de la reunión se generó encadenada: su primer fotograma es el último de la anterior."""
import subprocess, json, sys, os
W = sys.argv[1]; os.chdir(W)
# (archivo, entrada, salida, subtítulos [(inicio, fin, texto)] en tiempos del clip, acercamiento opcional (zoom, cx, cy))
SEG = [
 ('toma2-hd.mp4', 0, 17.6, [(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'), (6.28, 7.7, 'Eso no te lo sabría decir.'),
   (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'), (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.')], None),
 # Prolongación de la toma buena (modo video_extension): entrada, guantazo, explicación y remate en una sola generación, mismas voces.
 # Los dos gags entran sin sonido como planos de apoyo bajo la voz (ext-mix.mp4, ver README).
 ('ext-mix-hd.mp4', 0, 29.95, [(3.78, 5.6, '¡Pero qué presupuesto ni qué presupuesto!'), (5.65, 8.7, '¡Si no sabes ni qué anuncios están generando matrículas!'), (9.34, 11.3, 'Mira, conseguir contactos está muy bien.'), (11.5, 13.66, 'Pero ¿de qué te sirve si luego no te responden,'), (13.72, 14.9, 'no te cogen el teléfono'), (14.95, 16.3, 'o ni siquiera se presentan a las reuniones?'), (16.78, 19.5, 'Al final, tienes a tu equipo comercial perdiendo el tiempo'), (19.6, 21.7, 'y tú no sabes si la publicidad está funcionando realmente.'), (25.56, 28.1, 'Bueno... yo tengo otra reunión.')], None),
 # Cierre sobre la propia sala: último fotograma desenfocado y oscurecido con las dos frases y, al final, logo, línea de servicio y botón (cierre-cine.mp4; ver README)
 ('cierre-cine.mp4', 0, 10.75, [], None)]
# VARIANTE=C (variable de entorno): versión corta. Sketch entero, guantazo y frase de Maikel, y de ahí al cierre (cierre-cine-c.mp4, hecho con cierre.sh sobre ext-hd.mp4 en el segundo 8,95)
if os.environ.get('VARIANTE') == 'C':
    SEG = [SEG[0], ('ext-hd.mp4', 0, 8.95, [(3.78, 5.6, '¡Pero qué presupuesto ni qué presupuesto!'), (5.65, 8.7, '¡Si no sabes ni qué anuncios están generando matrículas!')], None), ('cierre-cine-c.mp4', 0, 10.75, [], None)]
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
