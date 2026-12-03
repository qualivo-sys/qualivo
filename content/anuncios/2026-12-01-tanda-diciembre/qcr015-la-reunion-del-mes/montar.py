#!/usr/bin/env python3
"""QCR-015 · «La reunión del mes»: monta la toma generada (carpeta de trabajo, no se sube) con rótulo inicial, subtítulos,
dos acercamientos y el cierre de marca.   python3 montar.py <carpeta de trabajo> <A|B>
A = primera toma (guion original, con «este mes»).  B = segunda toma (sin la palabra «mes»)."""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); W, V = sys.argv[1], sys.argv[2]
TOMAS = {
 'A': dict(f='toma.mp4', fin=24.6, cx=.42, cy=.36, z=[(6.75, 8.35), (11.8, 13.3)],
   s=[(0.0, 1.5, '¡Tenemos buenas noticias!'), (1.5, 3.7, 'Este mes hemos batido récord de contactos.'), (3.86, 4.9, 'Hostia, qué bien.'), (4.9, 6.5, '¿Cuántos alumnos hemos conseguido?'),
      (6.9, 8.2, 'Eso no te lo sabría decir.'), (8.8, 9.5, 'Vale...'), (9.5, 11.4, '¿Y qué anuncio ha vendido más cursos?'), (11.96, 13.1, 'Eso tampoco lo tenemos.'),
      (14.34, 16.0, 'Entonces, ¿qué hacemos el mes que viene?'), (16.6, 18.0, 'Yo subiría el presupuesto.')]),
 'B': dict(f='toma2.mp4', fin=24.6, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.6, 'Yo subiría el presupuesto.')]),
 # C = toma B hasta «Yo subiría el presupuesto» + continuación del guantazo (toma3.mp4, ya unida y con los silencios recortados)
 'C': dict(f='toma3.mp4', fin=28.4, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.'),
      (20.9, 22.55, '¡Pero qué presupuesto ni qué presupuesto!'), (22.7, 25.0, '¡Si no sabes ni qué anuncios están generando matrículas!'),
      (26.3, 28.2, 'Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo.')]),
 # D = C + plano final de Maikel a cámara (toma4.mp4)
 'D': dict(f='toma4.mp4', fin=34.0, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.'),
      (20.9, 22.55, '¡Pero qué presupuesto ni qué presupuesto!'), (22.7, 25.0, '¡Si no sabes ni qué anuncios están generando matrículas!'),
      (26.3, 28.2, 'Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo.'),
      (28.6, 30.6, 'Si tienes una escuela de formación'), (30.6, 32.7, 'y quieres conseguir más alumnos,'), (32.75, 33.7, 'hablemos.')]),
 # E = como D, pero con la continuación en la que Maikel llega caminando desde el fondo (toma5.mp4)
 'E': dict(f='toma5.mp4', fin=36.2, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.'),
      (22.8, 24.6, '¡Pero qué presupuesto ni qué presupuesto!'), (24.9, 27.4, '¡Si no sabes ni qué anuncios están generando matrículas!'),
      (28.2, 30.6, 'Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo.'),
      (30.85, 32.85, 'Si tienes una escuela de formación'), (32.85, 34.95, 'y quieres conseguir más alumnos,'), (35.0, 35.95, 'hablemos.')]),
 # G = anuncio completo sin el plano final a cámara: reunión + entrada caminando + guantazo + demo inmersiva + salida (toma6.mp4)
 'G': dict(f='toma6.mp4', fin=55.1, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.'),
      (22.8, 24.6, '¡Pero qué presupuesto ni qué presupuesto!'), (24.9, 27.4, '¡Si no sabes ni qué anuncios están generando matrículas!'),
      (28.2, 30.6, 'Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo.'),
      (31.0, 32.5, 'Vale, pero ¿vosotros qué hacéis exactamente?'), (32.55, 33.7, 'Mira, te lo voy a enseñar.'),
      (36.45, 37.95, 'Gestionamos tus campañas,'), (37.95, 40.5, 'automatizamos el seguimiento de los interesados'), (40.5, 42.3, 'y ayudamos a tu equipo comercial'),
      (42.3, 44.4, 'a priorizar las oportunidades.'), (44.7, 46.8, 'Así sabes qué anuncios generan matrículas'), (46.8, 47.9, 'y dónde invertir.'),
      (51.0, 52.6, '¿Y nosotros por qué no tenemos esto?'), (53.3, 55.0, 'Bueno... yo tengo otra reunión.')]),
 # H = como G, pero tras «…cómo lo hacemos en Qualivo» se corta directo a la demo, sin la escena de girar el portátil (toma7.mp4)
 'H': dict(f='toma7.mp4', fin=49.4, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.'),
      (22.8, 24.6, '¡Pero qué presupuesto ni qué presupuesto!'), (24.9, 27.4, '¡Si no sabes ni qué anuncios están generando matrículas!'),
      (28.2, 30.6, 'Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo.'),
      (30.75, 32.25, 'Gestionamos tus campañas,'), (32.25, 34.8, 'automatizamos el seguimiento de los interesados'), (34.8, 36.6, 'y ayudamos a tu equipo comercial'),
      (36.6, 38.7, 'a priorizar las oportunidades.'), (39.0, 41.1, 'Así sabes qué anuncios generan matrículas'), (41.1, 42.2, 'y dónde invertir.'),
      (45.3, 46.9, '¿Y nosotros por qué no tenemos esto?'), (47.6, 49.3, 'Bueno... yo tengo otra reunión.')]),
 # I = tras «…cómo lo hacemos en Qualivo» entra el anuncio «Demo corta» de noviembre (del segundo 2,2 al 23,55, con sus rótulos y su locución) y se vuelve con la salida (toma8.mp4)
 'I': dict(f='toma8.mp4', fin=58.95, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)],
   s=[(0.0, 1.3, '¡Tenemos buenas noticias!'), (1.3, 3.1, 'Hemos batido récord de contactos.'), (3.3, 4.3, 'Hostia, qué bien.'), (4.3, 5.9, '¿Cuántos alumnos hemos conseguido?'),
      (6.28, 7.7, 'Eso no te lo sabría decir.'), (8.24, 8.9, 'Vale...'), (8.9, 10.95, '¿Y qué anuncio ha vendido más cursos?'), (11.68, 12.9, 'Eso tampoco lo tenemos.'),
      (13.96, 15.6, 'Entonces, ¿qué hacemos ahora?'), (16.34, 17.55, 'Yo subiría el presupuesto.'),
      (22.8, 24.6, '¡Pero qué presupuesto ni qué presupuesto!'), (24.9, 27.4, '¡Si no sabes ni qué anuncios están generando matrículas!'),
      (28.2, 30.6, 'Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo.'),
      (54.85, 56.45, '¿Y nosotros por qué no tenemos esto?'), (57.15, 58.85, 'Bueno... yo tengo otra reunión.')]),
 # J = versión humorística ampliada, montaje de avance: los tiempos y subtítulos se leen de <carpeta>/toma9.json (lo genera el ensamblado por escenas)
 'J': dict(f='toma9.mp4', fin=None, cx=.36, cy=.40, z=[(6.1, 7.8), (11.5, 13.0)], s=None)}
if V == 'J': _j = json.load(open(f'{W}/toma9.json')); TOMAS['J']['fin'] = _j['fin']; TOMAS['J']['s'] = [tuple(x) for x in _j['s']]
T = TOMAS[V]; FIN = T['fin']; ZOOM = 1.22; CIERRE = 0.3
def f(t): return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
VAR = os.environ.get('VARIANTE', '')   # '' = versión aprobada · B = gancho escrito grande · C = corta (ver ensamblar.py)
ROT = (f"Dialogue: 1,{f(0.0)},{f(3.2)},G,{{\\fad(0,200)}}TU REUNIÓN MENSUAL\\NCON LA AGENCIA\n" if VAR else f"Dialogue: 1,{f(0.0)},{f(6.0)},R,{{\\fad(0,250)}}REUNIÓN MENSUAL CON LA AGENCIA\n")
ass = ("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\n\n[V4+ Styles]\n"
  "Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV\n"
  "Style: S,Montserrat ExtraBold,70,&H00E6EEF2,&H000B0A0A,&H000B0A0A,1,3,14,0,2,80,80,360\n"
  "Style: R,Montserrat ExtraBold,46,&H000B0A0A,&H00E6EEF2,&H00E6EEF2,1,3,14,0,7,80,80,330\n"
  "Style: G,Anton,116,&H000B0A0A,&H00E6EEF2,&H00E6EEF2,0,3,22,0,8,60,60,340\n\n[Events]\nFormat: Layer,Start,End,Style,Text\n"
  + ROT
  + ''.join(f"Dialogue: 0,{f(a)},{f(b)},S,{t}\n" for a, b, t in T['s']))
open(f'{W}/sub{V}.ass', 'w').write(ass)
# Vídeo: tramos normales y tramos con acercamiento (recorte centrado en la cara que habla)
cortes = [0.0]
for a, b in T['z']: cortes += [a, b]
cortes.append(FIN); fc = []; et = []
cw, ch = f'iw/{ZOOM}', f'ih/{ZOOM}'
for i in range(len(cortes) - 1):
    a, b = cortes[i], cortes[i + 1]; z = i % 2 == 1
    rec = f"crop={cw}:{ch}:(iw-iw/{ZOOM})*{T['cx'] / (1 - 1 / ZOOM) * (1 - 1 / ZOOM):.3f}:(ih-ih/{ZOOM})*{T['cy']:.3f}," if z else ''
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,{rec}scale=1080:1920:flags=lanczos,setsar=1[s{i}]"); et.append(f'[s{i}]')
fc.append(''.join(et) + f"concat=n={len(et)}:v=1:a=0,fps=25,unsharp=5:5:0.2,ass={W}/sub{V}.ass:fontsdir={A}[a]")
fc.append(f"[1:v]fps=25,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.2[b];[a][b]concat=n=2:v=1:a=0[v]")
ws = json.load(open(f'{A}/voz/cierre.json')); fv = [w['e'] for w in ws if w['w'].endswith('.')][1] + .15     # cierre sin voz (pedido por Maikel): la pista de locución se silencia
fc.append(f"[0:a]atrim=0:{FIN},aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-15:TP=-2,apad=whole_dur={FIN},atrim=0:{FIN}[x]")
fc.append(f"[2:a]atrim=0:{fv:.2f},aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-15:TP=-2,afade=t=out:st={fv-.08:.2f}:d=0.08,adelay=350|350,apad=whole_dur={CIERRE},atrim=0:{CIERRE},volume=0[y];[x][y]concat=n=2:v=0:a=1[au]")
for nom, extra in (('916', ''), ('45', ',crop=1080:1350:0:285')):
    sal = f'{W}/la-reunion-del-mes-{V}{VAR}-{nom}.mp4'; g = ';'.join(fc) + (f';[v]null{extra}[vo]' if extra else ';[v]null[vo]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f"{W}/{T['f']}", '-loop', '1', '-t', str(CIERRE), '-i', f'{A}/negro.png', '-i', f'{A}/voz/cierre.mp3', '-filter_complex', g,
        '-map', '[vo]', '-map', '[au]', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', sal], check=True); print('ok', sal)
