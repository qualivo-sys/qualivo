# F01 · Las 40 solicitudes

Concepto aprobado por Maikel el 15-dic: sustituye al F01 «Un lead, de principio a fin». Voz real de Maikel. Una sola versión hasta validar el concepto.

**Estado:** maqueta muda con pantallas simuladas. Sin voz, sin publicar, sin créditos gastados.

## Idea

Los 40 puntos son el hilo de toda la pieza: llegan, se apagan los que no responden o no encajan, quedan 12, se presentan 4, esos 4 vuelven a las campañas que los trajeron y al final los 40 cierran un círculo (captación, seguimiento, mejora continua). Fondo oscuro con profundidad; nada del vídeo de septiembre.

Argumento: dónde pierde oportunidades una escuela. No usa el coste por reunión (360 ÷ 4 = 90 €), que es el argumento de A01.

## Guion cronometrado (unas 100 palabras, 41 s estimados)

| Tiempo | Voz | En pantalla |
|---|---|---|
| 0-5 s | Tu escuela de formación consigue 40 solicitudes. Pero mira qué ocurre con ellas. | Llegan 40 puntos y forman una rejilla. Contador «40 solicitudes». Sin logo. |
| 5-12 s | Algunas nunca responden. Otras no tienen el perfil adecuado. | Se apagan 16 puntos y otros 12 se vuelven grises. Tarjeta de WhatsApp: dos preguntas, dos respuestas, «Encaje 88 · Prioridad alta». |
| 12-21 s | De esas 40 solicitudes, 12 agendan una reunión. Pero solo cuatro se presentan. | Quedan 12 puntos; contador «12 agendan». Tarjeta de la reunión: reservada, confirmación, recordatorio, reprogramación. Ocho se apagan y cuatro pasan a naranja: «4 se presentan». |
| 21-32 s | En Qualivo conectamos todo este proceso con tus campañas, para identificar qué anuncios atraen oportunidades de calidad y no solamente solicitudes baratas. | Los cuatro puntos naranjas viajan hasta dos campañas: Anuncio A, 18 solicitudes y 3 reuniones; Anuncio B, 22 solicitudes y 1 reunión. |
| 32-41 s | Gestionamos tu captación, implementamos nuestro sistema de seguimiento comercial y mejoramos contigo mes a mes. Descubre dónde estás perdiendo oportunidades. | Los 40 puntos forman un círculo: Captación · Seguimiento · Mejora continua. Cierre con el botón «Solicita tu diagnóstico de captación y ventas» y el logo. |

«Ejemplo ilustrativo» visible mientras hay cifras. Las cifras cuadran: 18 + 22 = 40 solicitudes y 3 + 1 = 4 reuniones.

El texto de Maikel se mantiene tal cual. A ritmo normal sale en torno a 41 s, un poco por encima de los 35-40 pedidos; se ajusta con la locución real.

## Pantallas simuladas

Por indicación de Maikel (15-dic) no se enseña el CRM real, que resulta denso en móvil: son tarjetas simplificadas, una idea por pantalla. Cambia el criterio del brief («captura real»). Condición que mantengo: cada tarjeta representa una función que el sistema hace hoy, y Growth tiene que confirmarlas antes de publicar:

1. Respuesta por WhatsApp con preguntas de cualificación (incidencia de entrega abierta desde el 8-dic).
2. Puntuación de encaje y prioridad.
3. Confirmación de la cita y recordatorio el día anterior.
4. Reprogramación.
5. Resultado comercial unido a la campaña de origen.

Lo que no se verifique se quita de la tarjeta. El agente de voz no aparece.

## Archivos

- `maqueta.html`: la animación completa; `window.setT(t)` dibuja el segundo `t`.
- `muestras.js`: fotogramas sueltos para revisar.
- `render.js <salida.mp4>`: vídeo mudo a 20 fps y 720 × 1280.

## Siguiente paso

Locución de Maikel con el Hollyland (dos tomas). Con ella ajusto los tiempos a la voz, subo a 1080 × 1920 y 30 fps, añado sonido y saco el 4:5.

## Dirección artística con Higgsfield (15-dic, tras la revisión de Maikel)

Maikel aprueba la estructura y pide subir la estética: profundidad, luz, cámara y un ambiente distinto por etapa. Titular nuevo en la comparación: «Más leads no significa más negocio».

Pruebas hechas (borradores `seedance_2_5`, `draft: true`, 9:16, 5 s; 45 créditos las tres):
- Inicio, campo de esferas: job `6ba7107b-6587-4ae1-964f-cf6bbee9740d`. Buena estética, pero salen cientos de esferas.
- Inicio, formación compacta: job `31e337d1-79f9-4a7a-8876-d89f644406dc`. Descartado: 15 esferas y aspecto de focos.
- Comparación, dos paneles de cristal: job `1d84e206-bc62-4c5e-b181-ca570f60cff4`. Buena; llegan 2 + 1 esferas en vez de 3 + 1.

Lo aprendido: el modelo no cuenta. Para que sean 40 (y 3 + 1) exactos, la versión final parte de una imagen inicial dibujada por nosotros con el número exacto de esferas (`start_image`). Los textos y las tarjetas se componen encima; el modelo no escribe nada.

Los planos generados no se suben al repositorio.

## Cambio de dirección: personas en vez de esferas (15-dic, segunda revisión de Maikel)

Maikel descarta las esferas y los paneles por abstractos. Las 40 solicitudes pasan a ser 40 potenciales alumnos en una sala de una escuela; Higgsfield cuenta la historia y las tarjetas del sistema enseñan la solución. No se gastan más créditos en la estética de esferas.

Gancho nuevo: «Tu escuela consigue 40 solicitudes. ¿Cuántas llegan realmente a admisiones?»

Tres fotogramas de referencia (`gpt_image_2_6`, 9:16, 3 créditos los tres):
- Sala llena: job `dff0dc2a-a10b-4833-b39b-c13887dda442`.
- La sala se vacía: job `5e5194d7-cd4c-4a91-a2b0-d5227d9b7b9a`.
- Solo cuatro en la reunión: job `cf49a05f-2645-41cb-9c98-d0bbaaeb35b0`.

Son personas generadas, no alumnos reales. El recuento exacto (40, 12, 4) no está garantizado por el modelo: la cifra la dan la voz y el rótulo.

## Tercera dirección: documental, formación online (15-dic, tercera revisión de Maikel)

Maikel descarta la sala con alumnos: parece una academia presencial, que no es el cliente que buscamos. Público: empresas de formación online o profesional con equipo de admisiones y capacidad de crecer.

Mezcla pedida: 40 % escenas humanas, 45 % demostración del sistema, 15 % gráficos. Estética documental, luz natural, situaciones cotidianas. Se mantienen las 40 solicitudes y el cierre sobre qué campañas generan oportunidades.

Gancho nuevo: «¿Tu escuela de formación online consigue solicitudes, pero muchas nunca llegan a hablar con tu equipo de admisiones?»

Seis momentos (unos 38 s): gancho con el equipo de admisiones · las 40, con quien pide información desde casa · WhatsApp y puntuación · videollamada vacía, 12 citas y 4 reuniones · comparación de campañas con «Más leads no significa más negocio» · cierre.

Fotogramas de referencia (`gpt_image_2_6`, 9:16, personas generadas):
- Quien pide información desde casa: job `6ff8f764-b234-4628-b32c-633a47480ee8`.
- Equipo de admisiones: job `fbb9839f-5e2c-405e-af12-00b485c1c8e4`.
- Videollamada a la que nadie entra: job `0a60f981-e396-492d-982a-b4cd66fb6351`.

Es la última propuesta visual de F01. Si no convence, F01 se aparca y se priorizan los anuncios de Maikel a cámara. Alternativa que plantea Maikel: 15 s suyos a cámara, 20 s de demostración y escenas de apoyo.
