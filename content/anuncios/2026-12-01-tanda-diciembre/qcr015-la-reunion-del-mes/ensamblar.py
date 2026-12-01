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
 ('esc-r1b.mp4', 0.15, 7.0, [(1.1, 3.8, 'Mira, el problema es que os estáis centrando'), (3.85, 5.9, 'únicamente en conseguir contactos.'), (6.15, 6.95, '¿Y luego qué pasa?')], (1.06, .5, .25, 'entra')),
 ('esc-f1-comercial-v3-tono.mp4', 0, 7.0, [(0.0, 1.6, 'Hola, te llamo porque solicitaste'), (1.6, 3.3, 'información sobre nuestros cursos.'), (3.55, 4.3, '¿Hola?'), (5.5, 6.8, 'Joder, otro que me cuelga.')], None),
 ('esc-r2b.mp4', 0.7, 3.1, [(1.1, 3.0, '¡Hostia! Ese es mi comercial.')], (1.14, .85, .3, 'entra')),
 ('esc-r2b.mp4', 3.85, 6.0, [(4.05, 5.95, 'Y cuando consigues agendar una reunión...')], (1.2, .5, .22, 'entra')),
 ('esc-f2-reunion-eterna-rotulo.mp4', 0, 8.0, [], None),
 ('esc-r3.mp4', 0.0, 11.98, [(0.05, 1.3, 'No me jodas.'), (1.35, 2.95, '¿También trabajáis en mi oficina?'), (3.2, 4.9, 'Por eso automatizamos el seguimiento.'), (4.95, 7.3, 'Para que tus comerciales se dediquen a vender, no a perseguir gente.'), (7.76, 9.4, '¿Y cómo sé qué anuncios están funcionando?'), (9.86, 11.95, 'Bueno... puedes hacerlo como tu agencia.')], (1.08, .6, .25, 'entra'))]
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
