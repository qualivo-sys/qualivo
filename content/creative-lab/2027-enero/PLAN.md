# Creative Lab 2027 · Plan de enero y Qualivo Creative Studio

17-dic-2026 · Respuesta al brief maestro y a la propuesta de Creative Studio.
Nada de lo que hay aquí se ha generado con créditos: las pruebas se han hecho sobre planos que ya teníamos.
Saldo Higgsfield: **723 créditos**.

## 1. Lo que hay que decidir

1. **Calidad de los planos de cine.** Precio cotizado hoy para un plano de 5 s: borrador 15 créditos, 720p 35, 1080p 80. Con 723 créditos caben los tres anuncios si el cine se genera a 720p y los gráficos se renderizan nativos a 1080p (≈ 675 créditos). A 1080p nativo harían falta unos 750 créditos más.
2. **Guiones** de los tres anuncios (apartado 4). Sin guion aprobado no genero nada.
3. **AD03 y la hora.** El plano del sofá que tenemos es de noche. Usarlo sugiere respuesta nocturna, que no podemos prometer. Propongo rehacerlo con luz de tarde.
4. **Remotion.** Es gratuito para probar, pero su licencia de empresa hay que comprobarla antes de usarlo en trabajos para clientes. No lo contrato ni lo uso en producción hasta que lo confirmes.

## 2. Análisis crítico del brief

- **Los tres anuncios son metáfora.** Ninguno tiene a una persona real de Qualivo. Si los tres fallan no sabremos si falla la metáfora o la oferta. Mantendría A01 («La reunión que se sienta», tú a cámara) como cuarto anuncio de control: se graba en una sesión y no gasta créditos.
- **La mezcla 60/25/15 no debe ser igual en los tres.** AD01 y AD02 la aguantan. AD03 es una demo con historia: necesita cerca de un 35 % de pantalla real o se queda en promesa.
- **El coche es la metáfora más genérica.** Cualquier software de datos puede decir «conduces a ciegas». Solo funciona si en el segundo 8 ya estamos hablando de solicitudes y matrículas de una escuela, no de «tu negocio».
- **El ring puede leerse como culpa del equipo.** El director que ve el anuncio es jefe de los dos. La resolución tiene que ser «les falta el mismo dato», nunca «admisiones no trabaja».
- **Demasiadas técnicas.** El brief enumera ocho. Usaría como máximo tres por anuncio, elegidas porque cuentan algo. El seguimiento 3D de cámara y el rotoscopiado fino son frágiles sobre planos generados; las pruebas de hoy dicen qué funciona de verdad (apartado 3).
- **El inspector de crecimiento.** Como personaje fijo puede abaratar una marca que quiere parecer seria. Lo dejaría como experimento de orgánico, fuera del lanzamiento del 11 de enero.
- **Medición.** El plan de Paid del 9-dic no contempla estas tres piezas ni esta oferta. Hay que alinearlo en el chat de Paid antes de producir en calidad final.

### Sobre los cuatro vídeos V2

- Duran entre 33,7 y 38,7 s; el objetivo es 25–35 s. Sobra un plano en cada uno.
- La locución marca el ritmo y la imagen la acompaña. Debe ser al revés: plano que cuenta, y la voz solo añade lo que no se ve.
- Los gráficos van encima del plano, como rótulos. No están dentro de la escena. Es lo que más delata el acabado «plantilla».
- Las capturas reales entran como diapositiva. Tienen que entrar por corte de coincidencia desde un objeto del plano (la tablet, el cuadro del coche, el móvil).
- En AD03 la frase de Admisiones sigue sin verificar: no puedo oírla y la transcripción automática dio «matula» en vez de «matricula».

## 3. Laboratorio: pruebas de integración (0 créditos)

Script: `content/creative-lab/studio/lab/integracion.py`. Tres pruebas de 3–5 s sobre planos existentes.

| Prueba | Qué se probó | Resultado |
|---|---|---|
| Ring (AD01) | «VS» gigante detrás de los dos personajes, placas con cifra que siguen el movimiento de cámara | Funciona. La máscara de persona es limpia en plano medio. |
| Coche (AD02) | Rótulos «Inversión» y «Solicitudes» anclados a los relojes mientras se encienden | Funciona. El seguimiento es estable con cámara lenta. |
| Sofá (AD03) | Líneas de los dos recorridos pasando por detrás de la persona, burbuja «Solicitud enviada» siguiendo al móvil | Funciona. La burbuja sigue al móvil cuando ella mueve la mano. |

Límites que he visto en los fotogramas (no puedo ver el movimiento, solo fotogramas sueltos):

- La máscara trabaja a baja resolución: el borde del pelo queda blando. Para calidad final hace falta un modelo de segmentación mayor; es gratuito, hay que probarlo.
- El volante del plano del coche tiene un emblema que recuerda a una marca real. Ese plano hay que regenerarlo sin emblema.
- Con cámara rápida o desenfoque el seguimiento se suelta. Los planos nuevos deben pedirse con cámara lenta o fija cuando lleven gráficos anclados.

Pendiente del laboratorio: sustitución de pantalla por seguimiento, comparación HyperFrames–Remotion sobre el mismo plano, transiciones cine–datos, diseño de sonido, continuidad de personaje y revisión audiovisual automática.

## 4. Guiones revisados

Voz en off: Javier, sin acelerar. Todas las cifras llevan el rótulo «Cifras de ejemplo». Cierre común:
**Qualivo · Captación, automatización, ventas y datos para escuelas de formación · [Solicita tu diagnóstico gratuito]**

### AD01 · Marketing contra Admisiones (≈ 30 s · 60 cine / 25 gráficos / 15 demo)

| t | Imagen | Gráficos integrados | Audio |
|---|---|---|---|
| 0–3 | Ring, plano general. Los dos con guantes, espalda contra las cuerdas. | «VS» naranja detrás de los personajes. | Campana. VO: «En muchas escuelas, este combate se repite cada mes.» |
| 3–7 | Plano corto de Marketing. | Placa anclada: MARKETING · 40 solicitudes. | Él: «¡Te estoy consiguiendo solicitudes de alumnos!» |
| 7–11 | Plano corto de Admisiones. | Placa anclada: ADMISIONES · 4 matrículas. | Ella: «¡Pues nadie se matricula!» |
| 11–15 | Guante y campana, congelado. | El «40» cae hasta «4» sobre la lona. | VO: «No falla ninguno de los dos. Falla que nadie ve qué pasa entre la solicitud y la matrícula.» |
| 15–24 | Sin guantes, los dos miran la misma tablet. Corte de coincidencia a la captura real. | Captura del embudo con foco naranja en origen, etapa y responsable. | VO: «Con Qualivo, cada solicitud tiene origen, responsable y siguiente paso. Y los dos miran el mismo dato.» |
| 24–30 | Guantes colgados de la cuerda. | Cierre. | VO: cierre. |

Ganchos a probar:
- A. El de la tabla (campana + «este combate se repite cada mes»).
- B. Texto primero: «40 solicitudes. 4 matrículas. ¿De quién es la culpa?»
- C. Arranque en frío con el grito de Marketing, sin voz en off.

### AD02 · Conducir a ciegas (≈ 28 s · 60 / 30 / 10)

| t | Imagen | Gráficos integrados | Audio |
|---|---|---|---|
| 0–3 | Interior de coche al amanecer, cuadro apagado. | Texto dentro del parabrisas: «¿Conducirías así?» | Motor. VO: «¿Conducirías con el cuadro apagado?» |
| 3–8 | Director de una escuela online en su mesa, portátil con informes sueltos. | Tres cifras flotan sin conexión entre sí. | VO: «Así dirigen muchas escuelas su captación: invierten cada mes sin ver qué anuncio trae alumnos.» |
| 8–14 | Vuelta al coche: el cuadro se enciende reloj a reloj. | Rótulos anclados: Inversión · Solicitudes · Entrevistas · Matrículas. | VO: «Qualivo enciende el cuadro.» |
| 14–22 | Corte de coincidencia del reloj a la captura real de campañas. | Foco naranja en la campaña que trae solicitudes que avanzan. | VO: «Qué campaña trae solicitudes, cuáles avanzan y dónde se pierden.» |
| 22–28 | Amanecer, carretera despejada. | Cierre. | VO: cierre. |

Ganchos:
- A. La pregunta («¿Conducirías con el cuadro apagado?»).
- B. Directo al sector: «Tu escuela invierte cada mes en publicidad. ¿A ciegas?»
- C. Solo imagen: dos segundos de cuadro negro con el texto «Así ves hoy tu captación».

### AD03 · Dos recorridos para una misma solicitud (≈ 32 s · 45 / 20 / 35)

| t | Imagen | Gráficos integrados | Audio |
|---|---|---|---|
| 0–4 | Mujer en el sofá, luz de tarde, envía el formulario desde el móvil. | Burbuja «Solicitud enviada» pegada al móvil. Dos líneas, A y B, salen por detrás de ella. | VO: «Una persona pide información de tu curso. A partir de aquí pueden pasar dos cosas.» |
| 4–12 | Recorrido A: bandeja llena, equipo de admisiones sin contexto, videollamada vacía. | Línea gris que se apaga. Rótulo «Situación ilustrativa». | VO: «Recorrido A: la solicitud se queda en una bandeja. Nadie sabe de qué anuncio vino ni a quién le toca.» |
| 12–24 | Recorrido B: capturas reales de conversaciones y oportunidades. | Línea naranja que recorre origen → prioridad → responsable. | VO: «Recorrido B: queda registrada, con su origen, su prioridad y un responsable. Admisiones sabe a quién llamar primero.» |
| 24–28 | Pantalla partida: ella, en los dos recorridos. | «Misma solicitud. Misma inversión.» | VO: «Misma solicitud. Misma inversión. Distinto resultado.» |
| 28–32 | Cierre. | Cierre. | VO: cierre. |

No se promete tiempo de respuesta ni atención nocturna. El recorrido B enseña orden y prioridad, no velocidad.

Ganchos:
- A. El de la tabla.
- B. «Esta solicitud te ha costado dinero. ¿Qué pasa con ella ahora?»
- C. Solo pantalla: burbuja «Solicitud enviada» y el texto «¿Y ahora qué?».

Growth tiene que confirmar que las funciones que se ven en las capturas (origen, prioridad, responsable, lectura por campaña) están verificadas y que las capturas del entorno demo siguen siendo válidas.

## 5. Inventario de planos

| Anuncio | Reutilizables (se regeneran en calidad a partir del borrador aprobado) | Nuevos |
|---|---|---|
| AD01 | Ring general, frase de Marketing, frase de Admisiones, guante y campana, tablet sin guantes, guantes colgados | Ninguno imprescindible. Opcional: plano corto de las manos sobre la tablet. |
| AD02 | Cuadro que se enciende, mesa con informes, amanecer | Interior de coche sin emblema, director de escuela online (hoy parece un despacho genérico) |
| AD03 | Equipo de admisiones, videollamada vacía | Sofá con luz de tarde, pantalla partida final |

## 6. Plan técnico de montaje

1. Cine: Higgsfield, plano a plano, siempre desde un borrador aprobado.
2. Integración: máscara de persona y seguimiento con el script del laboratorio. Los gráficos se dibujan a 1080×1920 nativos.
3. Gráficos y capturas: capas HTML deterministas con el motor actual. HyperFrames o Remotion lo sustituirán solo si la comparación demuestra que ahorran tiempo o mejoran el acabado.
4. Voz: ElevenLabs (Javier) con marcas de tiempo por palabra. Sin acelerar.
5. Sonido: campana, motor, notificación y ambiente por plano. La música necesita licencia publicitaria; hoy no la tenemos.
6. Control: fotogramas por plano, transcripción automática de la voz y medida de sonoridad. Yo no puedo oír ni ver movimiento, así que la escucha final es tuya.
7. Entregas: 9:16 y 4:5 a 1080p.

## 7. Presupuesto de créditos

Precios cotizados hoy (plano de 5 s, 9:16): borrador 15 · 720p 35 · 1080p 80.

| Opción | AD01 | AD02 | AD03 | Inspector (muestra) | Total | Cabe en 723 |
|---|---|---|---|---|---|---|
| A · Cine a 720p, gráficos nativos a 1080p | ≈ 220 | ≈ 265 | ≈ 190 | ≈ 30 | ≈ 705 | Sí, sin margen para una tercera ronda |
| B · Cine a 1080p nativo | ≈ 480 | ≈ 560 | ≈ 400 | ≈ 30 | ≈ 1.470 | No: faltan unos 750 |

Cada anuncio cuenta 4–6 planos finales, los borradores de los planos nuevos y un 20 % de repeticiones. Recomiendo la opción A, empezando por un único plano del ring a 720p (35 créditos) para comparar con el borrador antes de comprometer el resto. Cada tanda se cotiza y se te enseña antes de lanzarla.

No sé cuánto cuesta en euros un crédito de vuestro plan. Lo necesito para pasar estos números a coste real por anuncio.

## 8. El inspector de crecimiento: tres direcciones

Sin muestra visual hasta que se apruebe el presupuesto.

1. **El auditor.** Traje gris, carpeta y lupa. Entra en la escuela y pregunta por cada solicitud perdida. Humor seco. Riesgo: parecer un inspector de Hacienda.
2. **El detective de datos.** Gabardina, pizarra con hilos que unen anuncio, solicitud y matrícula. Muy visual para gráficos integrados. Riesgo: cliché.
3. **La inspectora técnica.** Mono de taller y tablet, revisa la captación como una ITV: «pasa» o «no pasa». Conecta con el coche de AD02. Es la que recomendaría probar.

## 9. Qualivo Creative Studio: plan por fases

**Fase 1 · Infraestructura (esta semana, 0 €).**
Instalado y funcionando: FFmpeg, OpenCV, MediaPipe, motor de capas propio, ElevenLabs, Higgsfield, transcripción automática.
Gratuito y pendiente de probar: HyperFrames, GSAP, Remotion (licencia de empresa por comprobar), Blender solo si un anuncio pide 3D.
Con coste, a decidir por ti: clave de Gemini para la revisión automática de vídeo (pago por uso) y música con licencia publicitaria.
No recomiendo ahora: Runway, fal.ai, sync.labs y ComfyUI. Duplican lo que ya hace Higgsfield o exigen una máquina con GPU que no tenemos.

**Fase 2 · Laboratorio (hasta el 23-dic, 0 créditos).**
Hechas tres de las ocho pruebas. Siguen: comparación HyperFrames–Remotion sobre el plano del ring, sustitución de pantalla, transiciones, sonido, continuidad de personaje y revisión automática.

**Fase 3 · Pipeline (enero, después del lanzamiento).**
Una carpeta por cliente con guion, especificación, planos y entregas; registro en Notion; archivos pesados en Drive. La automatización con n8n solo cuando el proceso manual esté repetido dos veces sin cambios.

**Fase 4 · Estructura comercial (febrero).**
Con los tres anuncios de enero tendremos costes medidos: créditos por anuncio, rondas de revisión y tiempo tuyo de aprobación, que es el recurso escaso. Con eso se fijan precios, margen y capacidad mensual. Poner precios antes sería inventarlos.

Dato medido hasta hoy: los seis borradores (F01 y los cuatro del Lab) han gastado unos 445 créditos.

## 10. Calendario hasta el 11 de enero

| Fecha | Qué |
|---|---|
| 18-dic | Decides guiones, opción de presupuesto y hora de AD03 |
| 19–23 dic | AD01 en calidad final · grabación de A01 si hay estudio |
| 28–30 dic | AD02 |
| 4–5 ene | AD03 |
| 7 ene | Ronda única de cambios de los tres |
| 8 ene | Entrega a Paid y Contenido, con tu autorización en sus chats |
| 11 ene | Lanzamiento |

## 11. Tanda de validación en borrador (17-dic, 60 créditos)

Autorizada por Maikel el 17-dic: validar primero a baja resolución y pasar a 1080p solo lo aprobado.

| Plano | Job | Lectura por fotogramas |
|---|---|---|
| AD02 · coche sin emblema, cuadro apagado | `5df4472c-5707-4257-a906-c3b7e412a400` | Válido: volante liso, cuadro oscuro, amanecer. |
| AD02 · director de escuela online | `6eec9239-effd-4a29-b420-75ec253912c9` | Válido: clase en pantalla, aro de luz y auriculares, gesto de agobio. |
| AD03 · sofá con luz de tarde | `af10d50c-b655-40a3-9319-781ddb89238a` | Válido con reserva: es de día, pero está apoyada sobre el respaldo, postura poco natural. |
| AD03 · pantalla partida | `248a532a-e891-44b4-b25e-9d413a1b3d9a` | No válido: parece de noche y la mujer no es la misma que la del sofá. Repetir con referencia de imagen. |
