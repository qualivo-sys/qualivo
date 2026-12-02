# QCR-015 · «La reunión del mes» (1-dic-2026)

Sketch de 29 segundos en tono de falso documental: el de la agencia presume de récord de contactos y no sabe decir cuántos alumnos ni qué anuncio vende. Remata con «Yo subiría el presupuesto», silencio y mirada del director a cámara. Qualivo aparece solo en el cierre.

Guion y storyboard: Dirección Creativa. Producción y montaje: Creative Performance. Candidato para las pruebas de diciembre; no está subido a Meta.

## Estado

- Hay dos versiones montadas, en 9:16 y 4:5 (29,2 s cada una):
  - **A**: primera toma, guion original. Maikel oyó «mez» en lugar de «mes» en la primera frase.
  - **B**: segunda toma, sin la palabra «mes» («Hemos batido récord de contactos» y «¿Qué hacemos ahora?»).
- Las dos salen de **borradores a 480p** ampliados a 1080. Se ven algo blandas. Pasar una toma a calidad final cuesta 400 créditos (presupuesto pedido a Higgsfield); Maikel ha dicho que no se gasten más créditos en esta pieza.
- Los vídeos generados y los montajes no se suben al repositorio. Los trabajos siguen en la cuenta de Higgsfield con los identificadores de abajo.

## Montaje

`python3 montar.py <carpeta con toma.mp4 y toma2.mp4> <A|B>`

- Rótulo inicial: «Reunión mensual con la agencia» (3 s).
- Subtítulos en Montserrat ExtraBold a 70 px sobre caja oscura.
- Dos acercamientos (×1,22) en «Eso no te lo sabría decir» y «Eso tampoco lo tenemos». La mirada final a cámara lleva el acercamiento de la propia toma.
- Cierre de 4,6 s en crema: «Antes de invertir más, descubre qué está funcionando» + botón «Solicita tu diagnóstico gratuito». Locución: solo la primera frase.
- Sin música.

## Créditos gastados (Higgsfield, modelo `seedance_2_5`, modo borrador)

| Trabajo | Qué es | Duración | Créditos | Identificador |
|---|---|---|---|---|
| Prueba 1 | Tres primeras frases | 12 s | 36 | 4001fd80-f6cc-44c9-a1b8-11561fc41e85 |
| Prueba 2 | Remate y mirada a cámara | 12 s | 36 | 0097a152-d37d-4efa-80aa-6c42b865c701 |
| Toma A | Escena completa | 25 s | 75 (estimado) | 6782765b-be3f-4ec8-9fbe-5b1d97823863 |
| Toma B | Escena completa sin «mes» | 25 s | 75 (estimado) | 2c516d15-6c90-4e1f-bbea-b19191bd0acf |

## Personajes (para la serie)

Referencias en `referencias/` (fotogramas de las tomas A y B).

- **El de la agencia:** unos 28 años, pelo corto oscuro, chaqueta beis sobre camiseta blanca. Entusiasta, seguro, no se entera.
- **El director:** unos 50 años, pelo oscuro, barba corta canosa, jersey azul marino. Serio, práctico, cada vez más desconcertado.

Aviso: las tomas A y B no comparten las mismas caras, porque cada una se generó solo con texto. Para una serie con los mismos personajes hay que elegir una toma como canónica y pasar sus fotogramas como imagen de referencia (modo `omni_reference`, papel `image_references`).

## Parámetros

`model: seedance_2_5 · aspect_ratio: 9:16 · duration: 25 · resolution: 720p · draft: true · generate_audio: true`

## Prompt de la toma A

```
Photorealistic Spanish workplace comedy, deadpan mockumentary style, one continuous take, slight handheld documentary camera. Vertical medium two-shot: two men sit on opposite sides of a small meeting table in a modest contemporary office in Spain, natural window light, an open laptop on the table between them, their hands apart. LEFT: a confident young marketing account manager, about 28, short dark hair, beige overshirt over a white t-shirt, very enthusiastic. RIGHT: a skeptical middle-aged business owner, about 50, dark hair with short grey beard, navy sweater, practical and serious. They speak in natural conversational European Spanish from Spain (Castilian accent, not Latin American), accurate lip sync, understated acting, small awkward pauses between lines. Same two characters and wardrobe for the whole shot.

The young man turns the laptop towards the owner, proud, and says: "¡Tenemos buenas noticias! Este mes hemos batido récord de contactos."
The owner smiles, pleasantly surprised: "Hostia, qué bien. ¿Cuántos alumnos hemos conseguido?"
The young man's smile fades a little: "Eso no te lo sabría decir."
The owner, a bit confused: "Vale... ¿Y qué anuncio ha vendido más cursos?"
The young man, uncomfortable, glancing at the laptop: "Eso tampoco lo tenemos."
The owner, slowly: "Entonces, ¿qué hacemos el mes que viene?"
The young man recovers instantly, with total confidence, nodding: "Yo subiría el presupuesto."
Then three full seconds of awkward silence: the owner says nothing, slowly turns his head and looks straight into the camera lens with a blank deadpan expression while the camera does a small quick zoom in on his face. The young man keeps smiling, unaware.

No background music, only room tone and their voices. No subtitles, no on-screen text, no logos, no voice-over.
```

## Cambios del prompt de la toma B

- Escenario: `two men sit side by side at a wooden meeting table in a bright open-plan office in Spain, big windows behind them`.
- Vestuario del joven: `beige cardigan over a white t-shirt`.
- Voz: `Castilian accent from Madrid, not Latin American, not Andalusian, every word clearly and correctly pronounced, the letter S always pronounced as a clear S`.
- Frases cambiadas: `"¡Tenemos buenas noticias! Hemos batido récord de contactos."` y `"Entonces, ¿qué hacemos ahora?"`.

## Qué ha funcionado y qué no

- Una sola toma de 25 s mantiene a los dos personajes iguales de principio a fin. Con tomas separadas cambian de cara.
- El diálogo sale completo y en orden: la transcripción automática coincide con el guion en las dos tomas.
- La instrucción de silencio y mirada a cámara con acercamiento se cumple en las tres generaciones en que se pidió.
- La transcripción automática no detecta fallos de pronunciación como «mez»: eso solo se comprueba escuchando.
- El modo borrador (480p) cuesta unos 3 créditos por segundo; a 720p, 7 por segundo.

## Versión C · continuación con guantazo (1-dic, tarde)

Giro pedido por Maikel: tras «Yo subiría el presupuesto» entra él en plano, le da un guantazo cómico al de la agencia, dice «¡Pero qué presupuesto ni qué presupuesto! ¡Si no sabes ni qué anuncios están generando matrículas!» y se lleva al director: «Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo». Sustituye a la mirada a cámara. Duración: 33 s.

- Base: toma B hasta el segundo 17,6. Continuación generada con `mode: omni_reference`, 15 s, borrador (45 créditos), identificador `8789b2ef-b539-4f18-8d4e-92b89f0cf87a`.
- Referencias pasadas: `start_image` = fotograma de la toma B en el segundo 17,6; `image_references` = imagen del Element «Maikel» de la cuenta.
- En montaje se recortó el silencio tras el guantazo de 1,8 s a unos 0,5 s y la pausa antes de la última frase.
- Sin versión sin contacto físico: Maikel indicó que no hace falta.
- Falta el plano final de Maikel a cámara («Si tienes una escuela de formación y quieres conseguir más alumnos, hablemos»): pendiente de que lo grabe él.
- La voz de Maikel es la que inventa el modelo; no hay voz suya clonada en la cuenta. La transcripción automática lee «Coalibo» donde debería sonar «Qualivo»: hay que escucharlo.

Prompt de la continuación:

```
Continue this exact shot: same two men, same wardrobe, same open-plan office, same light, same vertical medium two-shot, slight handheld mockumentary camera. Absurd Spanish sketch comedy, exaggerated slapstick, clearly staged and harmless, nobody is hurt.

The young man in the beige cardigan (left) keeps smiling proudly. Suddenly a THIRD MAN steps into frame from the left side, standing behind the table: he is the man from the reference image (short dark hair, short stubble beard, about 35), wearing a light grey quarter-zip sweater. With a big theatrical swing he gives the young man a cartoonish comedy slap on the cheek, like a classic slapstick sketch, with a loud exaggerated slap sound. The young man's head turns, he freezes with wide eyes, completely bewildered, a hand on his cheek, unhurt. The older man in the navy sweater (right) presses his lips together trying hard not to laugh.

Half a second of total silence after the slap. Then the third man says, indignant, in natural European Spanish from Spain (Castilian accent), with accurate lip sync: "¡Pero qué presupuesto ni qué presupuesto! ¡Si no sabes ni qué anuncios están generando matrículas!"
The older man lets out a small suppressed laugh. The third man turns to the older man, friendly, and says: "Anda, ven, que te voy a enseñar cómo lo hacemos en Qualivo." He gestures for him to come along.

No background music, only room tone, the slap sound and voices. No subtitles, no on-screen text, no logos, no voice-over.
```

## Versión final aprobada (1-dic, noche) · 58,6 s, 1080p, 9:16 y 4:5

Aprobada por Maikel («venga, dejémoslo así»). Publicada por Contenido en Instagram y LinkedIn el 1-dic y entregada a Paid para un conjunto de 20 €/día (pendiente de que Maikel lo confirme en el chat de Paid). Los vídeos finales no están en el repositorio, que es público: están en la Bandeja de revisión del Content Lab en Notion.

**Estructura**

| Tramo | Qué pasa | Origen |
| --- | --- | --- |
| 0–17,6 s | Reunión con la agencia. Rótulo «REUNIÓN MENSUAL CON LA AGENCIA» los 6 primeros segundos | Toma B (`2c516d15-6c90-4e1f-bbea-b19191bd0acf`) |
| 17,6–47,5 s | Maikel entra, guantazo, «¡Pero qué presupuesto…!», explica el problema y el de la agencia se va («Bueno… yo tengo otra reunión») | Prolongación de la toma B (`8d1c9e54-ba0a-46b0-bbb8-1d5c1ad9ada4`, 30 s) |
| dentro del anterior | Dos gags sin sonido bajo la voz: comercial al que cuelgan (`0f687939-117f-4762-b43a-e0ecb1bffc21`) y comercial que espera y envejece (`a81f2b3a-6d52-41a9-b190-16829722af42`) | Escenas sueltas |
| 47,5–58,3 s | Cierre sobre el último fotograma de la sala, desenfocado y oscurecido: «Si de cada reunión con tu agencia sales más confundido que antes…» → «…es hora de revisar tu sistema.» → logo de la web, «Captación, automatización, ventas y datos para escuelas de formación.» y botón «Solicita tu diagnóstico gratuito». Sin voz | `cine1.html`, `cine2.html`, `cine3.html` |

**Cómo se rehace:** con los clips en la carpeta de trabajo (`toma2-hd.mp4`, `ext-hd.mp4`, `f1-hd.mp4`, `f2-hd.mp4`), componer `ext-mix-hd.mp4` (la prolongación con los gags como planos de apoyo, cortes en 13,3 / 15,1 / 16,8 / 19,6 s) y `cierre-cine.mp4`, y después `python3 ensamblar.py <carpeta> && python3 montar.py <carpeta> J`. `acto3.sh` es de una ronda descartada (ver abajo) y no forma parte de esta versión.

**Lo que hizo que funcionara**

- **Prolongar, no pegar.** Las escenas generadas por separado y encadenadas por el último fotograma cambiaban las voces y la forma de actuar, y Maikel lo notó («me has cambiado la voz a todos»). Con `mode: video_extension`, `extension_mode: forward` y la toma buena como `video_references`, la continuación conserva imagen y voces. Todo lo que ocurre en la sala después de «Yo subiría el presupuesto» es una sola generación.
- **Ampliar, no regenerar.** Pasar los borradores a calidad final costaba 1.120 créditos (400 + 480 + 112 + 128). `upscale_video` (proveedor bytedance, preajuste `aigc`, 1080p, origen 480×854) deja la misma imagen más nítida por unos 0,2 créditos por segundo: 13,4 créditos todo el anuncio. No admite presupuesto previo; se probó antes con 4 segundos.
- **Los gags como planos de apoyo.** Sin diálogo propio, bajo la voz de Maikel, cada uno sobre la frase que ilustra.
- **«Comerciales» sale mal pronunciado** con este modelo (dos veces). Se sustituyó por «tu equipo comercial».
- **El modelo puede incrustar subtítulos falsos** aunque el prompt los prohíba. Pasó en una toma; se tapa con un parche de la misma mesa.

**Probado y descartado por Maikel**

- Versión extendida con un gag por frase (dardos, comercial colapsado): demasiado larga y con muchos cortes.
- Remate «Por cierto… este mes os subimos la cuota» (`fde598fc-6401-48ba-950f-8f0f57b71c32`) y escena final del comercial de las telarañas «¿Ya me puedo ir a casa?» (`f128b77f-2bf9-416a-9c66-904bb8ad7f8a`).
- Frase hablada «En Qualivo automatizamos el seguimiento…» (`59a78986-2c04-48ef-9464-5a83f49c8039`): «queda horrible». Lo que hace Qualivo se dice solo en el texto del cierre.
- Clonar la voz de Maikel y convertir la toma: no le convenció.
- Cierres en pantalla crema y en pantalla negra: sustituidos por el cierre sobre la sala.

**Pendiente:** no hay variante sin guantazo; se hará si Meta rechaza el anuncio o Maikel la pide.
