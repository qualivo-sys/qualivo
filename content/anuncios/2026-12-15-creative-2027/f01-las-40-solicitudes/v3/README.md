# F01 · Las 40 solicitudes · borrador documental (v3)

Dirección aprobada por Maikel el 15-dic: escenas documentales de formación online, demostración del sistema y gráficos. Sin Maikel a cámara. Voz «Javier» (ElevenLabs).

**Estado:** borrador final para revisar, con voz, 47,5 s, 720 × 1280. Pendiente de la revisión de Maikel. Sin publicar.

## Guion (el que suena en el borrador)

| Escena | Tiempo | Voz | Imagen |
|---|---|---|---|
| 1 | 0-5,7 s | ¿Cuántas oportunidades pierde tu escuela de formación online antes de llegar a una reunión? | Equipo de admisiones (plano generado) |
| 2 | 5,7-11,6 s | De cuarenta solicitudes, algunas nunca responden. Otras no tienen el perfil adecuado. | Quien pide información desde casa; contador «40» |
| 3 | 11,6-20,6 s | Nuestro sistema responde, hace preguntas y puntúa cada oportunidad. La etapa se actualiza sola, y tu equipo sabe a quién llamar primero. | WhatsApp y puntuación → la oportunidad pasa de «Nuevo» a «Cualificado» → lista de prioridad |
| 4 | 20,6-26,2 s | De esas cuarenta, doce agendan una reunión. Pero solo cuatro se presentan. | Videollamada a la que nadie entra; «12 agendan» → «4 se presentan» |
| 5 | 26,2-36,8 s | Más leads no significa más negocio. Conectamos tus campañas con lo que pasa en tu proceso comercial, para saber qué anuncios generan mejores oportunidades. | Titular; Anuncio A y B; panel Intelligence real (entorno de demostración) |
| 6 | 36,8-52,4 s | Gestionamos tu captación, implementamos nuestro propio sistema de seguimiento comercial y mejoramos contigo mes a mes, para que puedas tomar mejores decisiones y escalar tu negocio. Solicita tu diagnóstico de captación y ventas. | Captación · Seguimiento comercial · Mejora continua; logo y botón. Sin 40, 12 ni 4 |

## Planos generados (Higgsfield, `seedance_2_5`, `draft: true`, 5 s, a partir de los fotogramas aprobados)

- Admisiones: job `085c77c6-e6b3-4bbe-8d55-300f5d4010a4`.
- Quien pide información: job `16f51d81-ca22-4262-b335-7a1d04394256`.
- Videollamada vacía: job `03bc30cd-0ce1-4791-8f3c-e6531a1100da`.

Son personas generadas. Los planos no se suben al repositorio.

## Pendiente antes de publicar

- Growth confirma cada función que se enseña: respuesta por WhatsApp, preguntas, puntuación, cambio automático de etapa, prioridad, confirmación, recordatorio, reprogramación y resultado unido a la campaña. Lo que no esté verificado se quita.
- El panel Intelligence es una captura real del entorno de demostración de noviembre; hay que confirmar que sigue vigente.
- Duración: 47,5 s frente a los 35-40 del encargo, ya con el cierre corto. La escena del sistema va en tres pasos numerados, uno cada vez.
- Versión final: planos a calidad completa y 1080 × 1920, recorte 4:5, sonido de ambiente y música con derechos.

## Rehacer

```
ELEVENLABS_API_KEY=... python3 voz.py      # voz/b1..b6
python3 hacer.py                           # t.js, tiempos.json, voz/mezcla.wav
python3 montar.py <carpeta con c1 c2 c3.mp4> <salida.mp4>
```
