#!/usr/bin/env python3
"""F01 · dirección documental: locución por bloques (ElevenLabs, voz «Javier»).
   ELEVENLABS_API_KEY=... python3 voz.py [b1 ...]  → voz/b1..b6.mp3 y .json. La clave nunca se escribe en el repo."""
import os, sys
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A, '../../../../../produccion/video-anuncios'))
import voz_elevenlabs as v
B = {'b1': '¿Cuántas oportunidades pierde tu escuela de formación online antes de llegar a una reunión?',
     'b2': 'De cuarenta solicitudes, algunas nunca responden. Otras no tienen el perfil adecuado.',
     'b3': 'Nuestro sistema responde, hace preguntas y puntúa cada oportunidad. La etapa se actualiza sola, y tu equipo sabe a quién llamar primero.',
     'b4': 'De esas cuarenta, doce agendan una reunión. Pero solo cuatro se presentan.',
     'b5': 'Más leads no significa más negocio. Conectamos tus campañas con lo que pasa en tu proceso comercial, para saber qué anuncios generan mejores oportunidades.',
     'b6': 'Gestionamos tu captación, implementamos nuestro propio sistema de seguimiento comercial y mejoramos contigo mes a mes, para que puedas tomar mejores decisiones y escalar tu negocio. Solicita tu diagnóstico de captación y ventas.'}
if __name__ == '__main__':
    for k in (sys.argv[1:] or B): v.tts(B[k], 'javier', f'{A}/voz/{k}', ajustes={'stability': 1.0})
