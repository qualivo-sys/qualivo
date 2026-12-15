#!/usr/bin/env python3
"""F01 Las 40 solicitudes: locución por bloques (ElevenLabs, voz «Javier», la de Creative Lab).
   ELEVENLABS_API_KEY=... python3 voz.py      → voz/b1..b5.mp3 y .json
La clave nunca se escribe en el repo."""
import os, sys
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A, '../../../../produccion/video-anuncios'))
import voz_elevenlabs as v
B = {'b1': 'Tu escuela de formación consigue cuarenta solicitudes. Pero mira qué ocurre con ellas.',
     'b2': 'Algunas nunca responden. Otras no tienen el perfil adecuado.',
     'b3': 'De esas cuarenta solicitudes, doce agendan una reunión. Pero solo cuatro se presentan.',
     'b4': 'En Qualivo conectamos todo este proceso con tus campañas, para identificar qué anuncios atraen oportunidades de calidad, y no solamente solicitudes baratas.',
     'b5': 'Gestionamos tu captación, implementamos nuestro sistema de seguimiento comercial y mejoramos contigo mes a mes. Descubre dónde estás perdiendo oportunidades.'}
if __name__ == '__main__':
    for k in (sys.argv[1:] or B): v.tts(B[k], 'javier', f'{A}/voz/{k}', ajustes={'stability': 1.0})
