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
 # Prolongación de la toma buena (video_extension): entrada, guantazo y explicación. Los dos gags entran sin sonido bajo la voz (ext-mix-hd.mp4, lo compone acto3.sh)
 ('ext-mix-hd.mp4', 0, 21.72, [(3.78, 5.6, '¡Pero qué presupuesto ni qué presupuesto!'), (5.65, 8.7, '¡Si no sabes ni qué anuncios están generando matrículas!'), (9.34, 11.3, 'Mira, conseguir contactos está muy bien.'), (11.5, 13.66, 'Pero ¿de qué te sirve si luego no te responden,'), (13.72, 14.9, 'no te cogen el teléfono'), (14.95, 16.3, 'o ni siquiera se presentan a las reuniones?'), (16.78, 19.5, 'Al final, tienes a tu equipo comercial perdiendo el tiempo'), (19.6, 21.7, 'y tú no sabes si la publicidad está funcionando realmente.')], None),
 # Segunda prolongación: qué hace Qualivo y salida del de la agencia (ext3p.mp4 = toma con el texto incrustado tapado). La pausa de 11,3 a 15,3 s se salta con un cambio a plano más cerrado
 ('ext3p.mp4', 0, 11.3, [(0.0, 2.8, 'En Qualivo automatizamos el seguimiento,'), (3.1, 4.4, 'cualificamos a los interesados'), (4.45, 6.55, 'y conectamos tus campañas con tus ventas.'), (6.8, 8.3, 'Así sabes qué anuncios funcionan'), (8.35, 10.75, 'y tu equipo comercial puede centrarse en vender.')], None),
 ('ext3p.mp4', 15.3, 18.95, [(16.3, 18.3, 'Bueno... yo tengo otra reunión.')], (1.28, .12, .42)),
 # Cierre: dos pantallas de texto sin voz (la segunda con botón y logo), el comercial de las telarañas y corte a negro (lo añade montar.py)
 ('diapo1.mp4', 0, 3.6, [], None),
 ('diapo2.mp4', 0, 3.2, [], None),
 ('barba-hd.mp4', 0, 4.95, [(1.86, 3.4, '¿Ya me puedo ir a casa?')], None)]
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
