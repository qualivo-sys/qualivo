# CANCOMAR · v2 del montaje: análisis de la revisión del cliente (6-dic)

7-dic-2026 · Automatización. Para que **Maikel lo apruebe antes de tocar nada en GHL**. Hasta hoy solo se ha
**leído** por API. Nada de esta carpeta está aplicado.

Archivos de esta carpeta:
- `analisis-v2.md` (este): cada petición del cliente frente a lo montado, cómo se hace en GHL, riesgos y **conflictos que hay que hablar con el cliente**.
- `cliente-v2.json`: campos, etiquetas y valores nuevos. Incluye todo lo de v1.
- `simulacion-alta-v2.txt`: la salida del script de alta **sin `--aplicar`**. Solo ha leído.
- `chrome-v2.md`: bloques para Claude in Chrome (embudo, workflows, *Allow re-entry* en W6 y Noa en modo sugerencia).

> **Reglas que siguen igual:** filtro `prueba` en todos los workflows · todo en *Draft* · nada se borra · nada se paga ·
> ningún dato personal en este repositorio, que es público · el token de CANCOMAR está **pendiente de rotar** y se
> ha usado solo para leer.

---

## 0 · Estado leído por API hoy (7-dic, solo GET)

| Qué | Resultado |
|---|---|
| Subcuenta | `Arqlw2G9t7KhFTN2SV7W` «CANCOMAR» ✓ |
| Embudo | `CANCOMAR · Formación marítima` (`ZnE9VAi5B95eI8RH0DzV`), con las 8 etapas de v1 en orden |
| Tratos | **1 solo**: el de «PRUEBA Qualivo» (`EMaiN4fpkKnyiNtrTelD`), en «Plaza reservada». **Migrar las etapas no mueve datos reales** |
| Contactos | 34: «PRUEBA Qualivo» y **33 conversaciones reales** que han entrado por Wazzap, con la etiqueta `initial-contact` (la pone la integración, no nosotros), **sin trato** y sin ninguna etiqueta nuestra. El filtro `prueba` funciona: no han entrado en ningún workflow |
| «PRUEBA Qualivo» | etiquetas `prueba`, `nuevo`, `origen-whatsapp`, `curso-actualizacion`, `plaza-reservada`, `matriculado` |
| Campos / valores / etiquetas | 19 campos, 14 valores y 23 etiquetas nuestras (más `initial-contact`) ✓ |
| Workflows, Conversation AI, usuarios, objetos | **401**: el token no tiene esos permisos. El estado de W1-W7 sale de las pruebas del 3-dic, no de la API |

**Al rotar el token**, conviene añadir los permisos de lectura `workflows.readonly`, `users.readonly` y, si aparecen
en la lista de *Scopes*, los de Conversation AI y Custom Objects. Así la v2 se puede comprobar por API.

---

## 1 · Petición por petición

Leyenda: ✅ se puede hacer tal cual · 🟡 se puede, con una condición o con trabajo manual del equipo · 🔴 choca con
algo y **hay que hablarlo con el cliente** (sección 2).

| # | Pide el cliente | Hoy (v1) | Qué cambia y cómo se hace en GHL | Viable | Riesgo |
|---|---|---|---|---|---|
| 1 | Noa **24 h**. Seguimientos y caducidad **solo en horario comercial** | Bot de L-V 8-20 h; ⏰ L-V 8-20 h en todos los envíos | Conversation AI sin horario (24 h). Los envíos programados (W3, W4 y W7) pasan por ⏰ en **horario comercial**. Los textos que empiezan por «Buenos días» (3.3.B, 3.4 y 3.7 a 1 mes) solo salen **por la mañana**. Valor nuevo `horario_comercial_texto` (PENDIENTE) | 🔴 | En **Fase 1**, Noa no envía nada sola: de noche **nadie contesta**. Ver conflicto **(g)**. Con Wazzap, 24 h exige el móvil conectado: conflicto **(b)** |
| 2 | Canales; registrar origen, preferencias y **autorización/base legal**. Nada en frío. Email no obligatorio. **No pasar solo a email** | Origen sí. Email automático en W3 (día 3) y W6 | Campos `canal_preferido`, `autorizacion_comunicaciones`, `autorizacion_fecha`, `autorizacion_fuente`, `avisos_convocatoria` y `avisos_caducidad`, y `preferencia_fechas`. **Se quitan los emails automáticos** de W3 y W6: solo hay email si `canal_preferido` = Email. Alta por teléfono: el equipo crea el contacto con `origen-telefono` y W1 le abre el trato **sin mensaje** | 🟡 | El campo `origen` (ya creado) no tiene «Antiguo alumno»: el script no cambia opciones de campos existentes, así que se añade a mano (bloque 0 de `chrome-v2.md`). Ver **(f)** |
| 3 | Si interviene una persona, **Noa se calla, seguimientos incluidos, hasta que se le devuelva**. Panel: automatizadas, asignadas, pendientes y cerradas | `no-bot` lo pone W5. Bot «se calla 2 h» tras respuesta manual | Etiqueta **`atencion-humana`** (se separa de `no-bot`, que queda solo para números personales). W9 nuevo: al asignar la conversación o poner la etiqueta → `estado_atencion` = Asignada, saca al contacto de W3, W4 y W7 y pide desactivar Noa en ese contacto **sin reactivación automática**. Para devolver: etiqueta `devolver-a-noa`. Panel: campo **`estado_atencion`** + 4 *Smart Lists* + el filtro nativo de asignación de *Conversations* | 🟡 | GHL pausa el bot con un tiempo («sleep») tras una respuesta manual. Que no vuelva **nunca** solo se consigue con el estado del bot por contacto en *Inactive* y la reactivación automática desmarcada ([ayuda de GHL](https://help.gohighlevel.com/support/solutions/articles/155000004096-bot-status-for-individual-contacts)). No sé si un workflow puede cambiar ese estado: si no, es un clic del equipo. **Se comprueba en la prueba** |
| 4 | No improvisar; derivar si no lo sabe; **registrar preguntas sin respuesta** | Instrucción «nunca inventes» | Instrucción de sistema nueva (bloque N de `chrome-v2.md`). Etiqueta `pregunta-sin-respuesta` + campo `preguntas_sin_respuesta` + *Smart List* «Ampliar base de conocimiento». En Fase 1 lo apunta el equipo al ver la sugerencia | 🟡 | Sin el **segundo documento** (FAQ y base de conocimiento), Noa no tiene de dónde sacar información validada: en Fase 1 casi todo serán derivaciones. Es lo esperado |
| 5 | **Fases 1-2-3** por calidad, no por fecha. Nada real sin aprobación | Dos modos explicados; nada decidido | Fase 1 = Conversation AI en **Suggestive**. Valor `noa_fase` = 1 (informativo). Cada envío automático de W1, W3, W4 y W7 lleva un If/Else **«¿Envío automático?»** (etiqueta `envio-auto`): **sin la etiqueta, el workflow crea una tarea con el texto y el equipo lo envía**. Para la prueba, «PRUEBA Qualivo» lleva `envio-auto`. En Fase 3 se cambia esa condición | ✅ | Ver **(d)** y **(h)** |
| 6 | Identidad «asistente virtual», tono, emojis moderados, no repetir, **nunca `[marcadores]` vacíos** | Texto con `{{contact.first_name}}` que podía quedar «¡Hola !» | Instrucción de sistema. En los workflows, cada mensaje con `[nombre]` lleva If/Else **«¿Tiene nombre?»** con la versión sin nombre (se omite «, [nombre]»). Los demás datos (curso, fechas, lugar, precio…) son **condición para enviar**: si falta alguno, no sale y se crea una tarea | ✅ | Las versiones sin nombre quitan solo el nombre y la coma: es la regla del cliente («si falta el dato, se omite»). Conviene que Inma las vea en la tabla del anexo A |
| 7 | **Mensajes nuevos** | Textos de v1 | Textos exactos del cliente en W1, W3, W4, W5, W6 y W7, y en *Snippets* de *Conversations* para que el equipo los envíe en un clic (3.1.A, 3.1.B, 3.2.A-D…). Las « / » de los textos 3.2.A, 3.4 y 3.6.C se interpretan como **saltos de línea** | ✅ | `[fecha]` de 3.7 sale del campo fecha de GHL: **hay que ver en la prueba cómo la escribe** (p. ej. «2027-05-14» o «May 14th 2027»). Si sale mal, se añade un campo de texto con la fecha escrita por el equipo |
| 8 | **Seguimientos:** 3, por WhatsApp, a 24 h laborables, al 3.er y al 7.º día laborable. Se paran con respuesta, rechazo, baja, cierre o intervención humana. Motivo de no conversión | W3: 24 h WhatsApp, día 3 email, día 7 WhatsApp | W3 v2: arranca al pasar a **Información facilitada** (no al dar la bienvenida). «Día laborable» = **Wait 1 día + ventana L-V** encadenados. Antes de cada envío: ¿`atencion-humana`, `no-interesado`, DND o ya no está en «Información facilitada»? → fin. *Stop on response* ON. Tras 3.3.C: etapa **Pendiente de respuesta** y `motivo_no_conversion` = Sin respuesta | 🟡 | **Festivos:** la ventana de GHL no los conoce. Un festivo entre semana cuenta como laborable. Se puede vivir con ello o pausar W3 a mano esos días. «Desde la última interacción»: si contesta, se para; cuando el equipo o Noa vuelven a mandar información, se vuelve a pasar a «Información facilitada» y empieza otra vez (*re-entry* ON) |
| 9 | **Apertura de convocatoria a todos** los interesados autorizados; verificar las condiciones de WhatsApp; no garantizar plaza | W4 por familia, de uno en uno (Drip 1 cada 10 min) | W4 v2: por **convocatoria** (ficha A-F), solo a quien tiene `avisos_convocatoria` = Sí y una autorización válida. Texto 3.4 (no promete plaza). Tandas pequeñas | 🔴 | Ver **(a)** |
| 10 | Derivación a **bandeja común de Formación**; aviso interno con nombre, teléfono, curso, origen, motivo, resumen, enlace, responsable y estado; **sin prometer hora**; lista de casos que siempre van a persona | W5: «se lo paso a Inma, te escribe por la mañana» | W5 v2: etiqueta `pide-persona` → 3.5.A (si `motivo_derivacion` = Pide una persona) o 3.5.B (el resto). Aviso por email a `aviso_email` (que pasa a ser el **buzón de Formación**) con todos los datos y el enlace a la ficha. Conversación **sin asignar** = bandeja común; tarea **sin asignar**. `atencion-humana`. Los 7 casos fijos van en la instrucción de Noa | ✅ | El enlace lleva a la **ficha del contacto** (desde ahí se abre la conversación): GHL no ofrece una variable con el enlace directo a la conversación. `responsable` sale «sin asignar» en el aviso, porque se asigna después |
| 11 | **Reserva** solo si se **verifican plazas**; sin duplicar; matrícula confirmada solo tras requisitos, documentación y pago; **PDF correcto** | W6: `plaza-reservada` → mensaje; `matriculado` → bienvenida; sin PDF | W6 v2 con 4 entradas: `solicitud-matricula` (3.6.A), `plaza-reservada` (3.6.B, **solo con `plaza_verificada` = Sí**), `matricula-tramitacion` (sin mensaje) y `matriculado` (3.6.C, **solo con `requisitos_verificados`, `datos_revisados`, `ficha_firmada` y `pago_confirmado` en Sí**). PDF por ficha de convocatoria (rama A-F). Trato: *Find Opportunity* → *Update* (no duplica) | 🔴 | Ver **(c)**. **Noa no reserva** mientras no haya una fuente de plazas fiable |
| 12 | **Etapas nuevas**; asignación junto a la etapa; registrar cambios y motivos | 8 etapas | Se renombran 6, se añaden 3 y se reordena. Sin borrar ninguna | ✅ | Ver **(e)** |
| 13 | **Caducidad: 3 avisos** (5, 3 y 1 mes), solo con fecha y régimen verificados y autorización; cancelar si renovó, se matriculó o no quiere avisos; no asumir 5 años | W7: 1 aviso a 150 días; etapa «Renovación (5 años)» | W7 v2: 3 disparadores *Custom Date Reminder* sobre `certificado_caduca` (150, 90 y 30 días). Antes de cada aviso: `caducidad_verificada` = Sí, `regimen_renovacion` con texto, `avisos_caducidad` = Sí, `certificado` con texto, y sin `renovado`, `matriculado`, `baja-avisos` ni `atencion-humana`. **No abre trato** hasta que conteste. Segundo certificado: campos `certificado_2*` y una copia de W7 (W7-B) cuando haga falta | 🟡 | La fecha la escribe **el equipo, verificada**: ningún cálculo automático de «+5 años». «1 mes» = 30 días y «5 meses» = 150 días (los recordatorios de GHL van por días) |
| 14 | Pendiente: **2.º documento** (FAQ y base de conocimiento) y **bloque 4** (itinerarios) | — | La base de conocimiento de Noa y la clasificación por `objetivo_profesional` (3.2.D) quedan a la espera | — | Sin eso, Fase 2 no se puede evaluar |

---

## 2 · Conflictos que Maikel tiene que hablar con el cliente

### (a) «Avisar a todos a la vez» con Wazzap

**El choque:** el cliente quiere avisar de golpe a toda la lista de interesados. Wazzap **no es la API oficial**:
WhatsApp ve un número que manda decenas de mensajes iguales y lo restringe. Nos pasó el 22-sep con unos 60 mensajes
en dos días. Si se restringe, **se cae también la atención 24 h de Noa**, porque es el mismo número.

**Recomendación:**
1. **Ahora (Wazzap):** W4 envía en **tandas pequeñas a ritmo humano**: *Drip* de 5 contactos cada 30 minutos, solo
   en horario comercial y **como mucho unos 20 al día**. Una lista de 60 tarda 3 días laborables. A todos les
   llega, que es lo que pide el cliente, pero no en el mismo minuto. El texto 3.4 es personal (nombre y curso), lo
   que ayuda.
2. **Cuando haya volumen:** **API oficial de WhatsApp** (Business Manager verificado) y 3.4 como **plantilla
   aprobada por Meta** (categoría *marketing*, de pago por conversación). Así sí se puede avisar a todos en el
   momento. Los seguimientos (3.3) y los avisos de caducidad (3.7) también tendrían que ser plantillas, porque
   salen fuera de la ventana de 24 h.
3. «Verificar condiciones de WhatsApp» = W4 solo envía a quien tiene `avisos_convocatoria` = Sí y una
   autorización distinta de «No autoriza» o «Sin registrar».

### (b) Atención 24 h con un número conectado por Wazzap

Wazzap funciona como WhatsApp Web: el **móvil del centro tiene que estar encendido, con conexión y con la sesión
vinculada** las 24 h. Si se apaga, se queda sin batería o alguien cierra la sesión en «Dispositivos vinculados»,
Noa deja de recibir y de enviar, y no salta ninguna alarma clara.

**Recomendación:** un móvil dedicado, **siempre enchufado y con wifi**, en el centro, y una persona responsable de
mirarlo cada mañana. Revisar cada lunes en *Conversations* que entran mensajes. La solución definitiva es la API
oficial, que no depende de un móvil.

### (c) «Verificar plazas disponibles»: hace falta una fuente de plazas

Hoy no hay en GHL ningún dato de plazas, y las convocatorias van por **familia**, no por curso. Sin una fuente, ni Noa
ni un workflow pueden comprobar nada.

**Recomendación (la que monta la v2):** **6 fichas de convocatoria (A-F) en valores personalizados**, que mantiene
el equipo en *Settings → Custom Values*: `conv_a_curso`, `conv_a_fechas`, `conv_a_horario`, `conv_a_duracion`,
`conv_a_lugar`, `conv_a_precio`, `conv_a_plazas`, `conv_a_estado` (Abierta / Completa / Cerrada) y `conv_a_enlace`,
y así hasta la F. Al contacto se le pone la ficha en el campo `convocatoria_slot`, y el workflow W8 copia los datos
de esa ficha a su ficha de contacto. Así todos los mensajes usan los datos del contacto.

- **Plazas:** GHL no resta solo. Las cuenta el equipo: al reservar, comprueba `conv_X_plazas`, lo baja en uno y
  marca `plaza_verificada` = Sí. Por eso, **en Fase 1 y 2 Noa no reserva nunca**: responde con 3.6.A (solicitud) y
  deriva. Así se cumple «si no puede verificar, recoge la solicitud y deriva».
- **Alternativa a medio plazo:** un **objeto personalizado «Convocatorias»** (*Custom Objects* de GHL), con un
  registro por convocatoria asociado a los contactos. Es más limpio para muchas convocatorias, pero no he podido
  comprobar por API si está disponible en esta subcuenta (401), ni si Conversation AI y los workflows lo leen bien.
  Lo dejaría para Fase 3.
- **Pregunta para el cliente:** ¿cuántas convocatorias abiertas suele haber a la vez? Si son más de 6, se añaden
  fichas.

### (d) Fase 1 = Conversation AI en modo «Suggestive»

**Comprobado en la documentación de GHL:** Conversation AI tiene tres estados: **Off**, **Suggestive** (el bot
escribe la propuesta en la ventana de la conversación y una persona la revisa y la envía) y **Auto Pilot**. Se
elige en la configuración del bot (*Bot Settings* / estado del bot) y por API existe como `SUGGESTIVE`
([ayuda de GHL](https://help.gohighlevel.com/support/solutions/articles/155000001022-auto-pilot-mode-in-conversation-ai-for-efficient-communication),
[API](https://marketplace.gohighlevel.com/docs/ghl/conversation-ai/create-agent/index.html)). Encaja con la Fase 1.

Lo que **no he podido confirmar** y se mira en la prueba:
- el **coste**: un artículo antiguo de GHL cobra **unos 0,05 $ por respuesta generada** en cuanto el bot sale de
  *Off*, también en Suggestive. Puede haber cambiado. Hay que mirarlo en la facturación de la agencia antes de
  activarlo;
- según GHL, Suggestive **no propone respuestas en email**, ni en chats de grupo ni en chats internos. Para
  WhatsApp vía Wazzap (canal SMS) sí debería: **se comprueba en la prueba**;
- el texto exacto de los menús (la interfaz ha pasado a *AI Agents → Conversation AI* con un *Flow Builder*). El
  bloque de Chrome describe lo que tiene que buscar y para si no coincide.

### (e) Las nuevas etapas sustituyen a las 8 actuales

Como solo hay **1 trato** (el de prueba), la migración no mueve datos reales. Se hace **renombrando** (el id de la
etapa no cambia, así que los workflows que la usan siguen apuntando a ella) y **añadiendo** las que faltan. No se
borra ninguna.

| Etapa v1 | Pasa a ser | Cómo |
|---|---|---|
| Petición nueva | **Nuevo contacto** | renombrar |
| Contactado | **Interesado** | renombrar |
| — | **Información facilitada** | añadir |
| — | **Solicitud de matrícula** | añadir |
| Plaza reservada | **Plaza reservada** | igual |
| — | **Matrícula en tramitación** | añadir |
| Matriculado y pagado | **Matrícula confirmada** | renombrar |
| Esperando fecha / lista de espera | **Futura convocatoria** | renombrar |
| Más adelante | **Pendiente de respuesta** | renombrar |
| Perdido | **No interesado** | renombrar |
| Renovación (5 años) | **Cerrado** | renombrar (es la etapa que sobra, y su trato de renovación ya no existe en v2) |

Orden final: Nuevo contacto → Interesado → Información facilitada → Solicitud de matrícula → Plaza reservada →
Matrícula en tramitación → Matrícula confirmada → Futura convocatoria → Pendiente de respuesta → No interesado →
Cerrado.

**Workflows afectados:**

| Workflow | Por qué | Qué se hace |
|---|---|---|
| W1 Entrada | Movía el trato a «Contactado» (= «Interesado») y eso arrancaba los seguimientos de W3 | W1 v2 deja el trato en **Nuevo contacto**. Interesado lo pone el equipo o Noa |
| W2 Cualificación | Usaba «Esperando fecha…» y mandaba sus propios textos | W2 v2: **Futura convocatoria**, sin mensajes (3.2.B lo propone Noa en la conversación) |
| W3 Seguimiento | Se disparaba en «Contactado» y acababa en «Más adelante» | W3 v2: **Información facilitada** → **Pendiente de respuesta** |
| W6 Matrícula | «Plaza reservada» y «Matriculado y pagado» | W6 v2: 4 etapas (Solicitud, Plaza reservada, Tramitación, Confirmada) |
| W7 Renovación | Creaba el trato en «Renovación (5 años)» | W7 v2 **no crea trato**. Si contesta, el equipo lo pasa a Interesado |
| W4 y W5 | No usan etapas | — |

**Orden seguro:** las etapas se cambian **a la vez que se pasan los v1 a Draft** y se prueban los v2. Mientras
convivan, un contacto `prueba` que pase a «Interesado» dispararía el W3 de v1.

**Cambios y motivos:** GHL guarda el historial de cambios de etapa en la actividad del trato. El motivo se registra
en `motivo_no_conversion` (contacto) y, al cerrar el trato como *Lost*, en su **motivo de pérdida** nativo. W10
crea una tarea si se cierra sin motivo. La asignación es el campo nativo *Assigned to* del trato y de la
conversación, y convive con la etapa.

### (f) Cómo se registran la autorización (base legal) y el motivo de no conversión

**Autorización.** Cuatro campos en el contacto:

| Campo | Valores | Quién lo rellena |
|---|---|---|
| `autorizacion_comunicaciones` | Solicitud del interesado · Consentimiento expreso · Antiguo alumno (relación previa) · Alumno matriculado (contrato) · No autoriza · Sin registrar | W1 pone «Solicitud del interesado» a quien escribe o rellena el formulario. El equipo, al dar de alta a mano o importar antiguos alumnos |
| `autorizacion_fecha` | fecha | W1 / el equipo |
| `autorizacion_fuente` | texto: «WhatsApp entrante», «formulario web (casilla)», «ficha de matrícula 2025»… | W1 / el equipo |
| `avisos_convocatoria` y `avisos_caducidad` | Sí / No | **Solo Sí si la persona lo ha aceptado de forma expresa** (p. ej., con 3.2.B: «podemos registrar tu interés y avisarte») |

W4 y W7 **no envían** sin `Sí` en su campo. «Quiere la baja» = `baja-avisos` + DND en WhatsApp/SMS.

⚠ **Lo que Maikel tiene que decirle al cliente:** **qué base legal vale para cada grupo** (sobre todo para escribir a
**antiguos alumnos** que no han pedido nada) lo decide **CANCOMAR con su asesor de protección de datos**, no
Qualivo. El montaje registra lo que ellos decidan. Hasta que lo confirmen, a los antiguos alumnos solo se les
escribe si hay `avisos_*` = Sí.

**Motivo de no conversión:** campo `motivo_no_conversion` (Precio · Fechas · Ubicación · Horario · Requisitos de
acceso · Eligió otro centro · Ya no lo necesita · Sin respuesta · Otro). W3 pone «Sin respuesta» al terminar. Al
pasar a «No interesado» o «Cerrado» sin motivo, W10 crea una tarea. Con eso se saca un informe por motivo
(*Smart List* o *Reporting*).

### (g) 24 h frente a Fase 1 (lo he encontrado yo; no estaba en la lista)

En Fase 1 Noa **propone** y **el equipo envía**. Por la noche y el fin de semana no hay equipo, así que **nadie
contesta**, aunque Noa «atienda 24 h». Además, el texto 3.1.C dice «puedo ayudarte con información sobre nuestros
cursos», y en Fase 1 eso no se cumple hasta la mañana siguiente.

Opciones para el cliente:
1. **(Recomendada)** Durante la Fase 1, fuera de horario **no se envía nada automático** hasta que el cliente
   apruebe un texto de fuera de horario para Fase 1, que puede ser 3.1.C sin la frase «puedo ayudarte…». La v2
   monta 3.1.C detrás de `envio-auto`: solo le llega a «PRUEBA Qualivo».
2. Enviar 3.1.C tal cual desde el primer día, sabiendo que la respuesta llega por la mañana.
3. Adelantar Auto Pilot **solo de noche** para consultas de información validada. Es saltarse la Fase 1, y GHL
   no ofrece «sugerencia de día y piloto automático de noche» sin un workflow que cambie el estado del bot (no
   comprobado).

### (h) Qué es «automático» en cada fase (también lo he añadido yo)

Los seguimientos (3.3), la apertura de convocatoria (3.4) y los avisos de caducidad (3.7) son **automatización
comercial**, o sea, Fase 3. Si se activan en Fase 1, salen mensajes reales sin que el equipo los vea.

**Recomendación (es como está montada la v2):** en Fase 1 y 2, W3, W4 y W7 **calculan cuándo toca y crean una
tarea con el texto exacto**, y el equipo lo envía con el *Snippet*. En Fase 3 se cambia el If/Else
«¿Envío automático?» y pasan a enviar solos. W5 (derivación) y W6 (reserva y matrícula) se disparan por una
etiqueta que pone el equipo, así que su envío **ya es una decisión humana** y se mantiene automático desde la
Fase 1. **Hay que confirmarlo con el cliente.**

### Otras cosas que preguntar

- **Horario comercial exacto** y **horario del equipo** (`horario_comercial_texto`, `horario_equipo_texto`). Mientras tanto, ⏰ = L-V 8:00-20:00, y los mensajes con «Buenos días», L-V 9:00-13:00.
- **Buzón de Formación** para `aviso_email` (ahora hay uno provisional de pruebas).
- **PDF del calendario por convocatoria** (W6, 3.6.C).
- **Festivos:** ¿se acepta que un festivo entre semana cuente como laborable en los seguimientos?
- **Segundo documento** (FAQ y base de conocimiento) y **bloque 4** (itinerarios).

---

## 3 · Workflows de la v2

Se crean **nuevos** como `CANCOMAR · v2 · N · …`, en *Draft*. Los v1 **no se borran**: el día del cambio pasan a
*Draft* y se publican los v2. Solo W6 v1 se toca ya (*Allow re-entry*), para poder terminar la prueba de matrícula.

| | Workflow | Disparador | Envía (texto del cliente) | Fase 1 |
|---|---|---|---|---|
| W1 | Entrada | WhatsApp nuevo · formulario · `origen-telefono` | 3.1.C fuera de horario (con y sin nombre) | no sale (solo con `envio-auto`) y no crea tarea: el equipo contesta por la mañana con la propuesta de Noa. En horario, nada automático: Noa propone 3.1.A/3.1.B |
| W2 | Futura convocatoria | etapa → Futura convocatoria | — | registro y tarea si falta autorización |
| W3 | Seguimientos | etapa → Información facilitada | 3.3.A · 3.3.B · 3.3.C | tarea (`envio-auto`) |
| W4 | Apertura de convocatoria | etiqueta `aviso-convocatoria` | 3.4 | tarea (`envio-auto`); tandas de 5 cada 30 min |
| W5 | Derivación | etiqueta `pide-persona` | 3.5.A · 3.5.B | automático (lo decide el equipo) |
| W6 | Matrícula | `solicitud-matricula` · `plaza-reservada` · `matricula-tramitacion` · `matriculado` | 3.6.A · 3.6.B · 3.6.C (+ PDF) | automático (lo decide el equipo) |
| W7 | Caducidad | `certificado_caduca` −150 / −90 / −30 días | 3.7 (5, 3 y 1 mes) | tarea (`envio-auto`) |
| W8 | Ficha de convocatoria | cambia `convocatoria_slot` | — | copia los datos de la ficha A-F al contacto |
| W9 | Atención humana | conversación asignada · `atencion-humana` · `devolver-a-noa` | — | estados y salida de W3, W4 y W7 |
| W10 | Cierre | etapa → No interesado / Cerrado | — | saca de los workflows y tarea si falta el motivo |

Todos: filtro **If/Else «¿Prueba?»** (como en v1, porque el filtro del trigger no deja poner «no tiene etiqueta») ·
*Draft* · nada borrado · nada pagado.

---

## 4 · Estimación de montaje

| Qué | Quién | Tiempo |
|---|---|---|
| Aprobar este análisis y hablar los conflictos (a)-(h) con Inma | Maikel | 45 min de reunión |
| Rotar el token (con los permisos de lectura de la sección 0) | Maikel | 5 min |
| Campos, etiquetas y valores (`cliente-v2.json --aplicar`) | Automatización | 5 min + comprobación |
| Embudo (bloque 0) y opción «Antiguo alumno» en `origen` | Chrome | 15 min |
| W6 v1 *Allow re-entry* (bloque R) | Chrome | 5 min |
| W1, W2, W5, W9 y W10 v2 | Chrome | 1 h 30 min |
| W3, W4, W6 y W7 v2 (las ramas con y sin nombre, y las 6 fichas) | Chrome | 2 h 30 min |
| W8 (6 ramas) | Chrome | 30 min |
| Noa en Suggestive + Snippets + Smart Lists | Chrome / Maikel | 45 min |
| Revisión de lo que devuelve Chrome | Maikel + Automatización | 1 h |
| Prueba D v2 con «PRUEBA Qualivo» (esperas acortadas) | Maikel | 2 h 30 min |
| **Total** | | **≈ 10 h de trabajo, unos 2 días laborables**, sin contar lo que tarde el cliente en dar FAQ, PDF, horarios y convocatorias |

---

## Anexo A · Versiones sin nombre (regla «si falta el dato, se omite»)

Solo se quita el nombre y la coma que lo acompaña. El resto, exacto.

| Texto | Con nombre | Sin nombre |
|---|---|---|
| 3.1.C | ¡Hola, [nombre]! Muchas gracias… | ¡Hola! Muchas gracias… |
| 3.3.A | ¡Hola, [nombre]! ¿Has podido… | ¡Hola! ¿Has podido… |
| 3.3.B | Buenos días, [nombre]. Nos gustaría… | Buenos días. Nos gustaría… |
| 3.3.C | Hola, [nombre]. Dejamos… | Hola. Dejamos… |
| 3.4 | ¡Buenos días, [nombre]! Hace un tiempo… | ¡Buenos días! Hace un tiempo… |
| 3.5.A | ¡Por supuesto, [nombre]! Traslado… | ¡Por supuesto! Traslado… |
| 3.6.A | ¡Estupendo, [nombre]! Hemos registrado… | ¡Estupendo! Hemos registrado… |
| 3.6.B | ¡Perfecto, [nombre]! Te confirmamos… | ¡Perfecto! Te confirmamos… |
| 3.6.C | ¡Bienvenido/a a CANCOMAR, [nombre]! Te confirmamos… | ¡Bienvenido/a a CANCOMAR! Te confirmamos… |
| 3.7 · 5 meses | ¡Hola, [nombre]! ¿Qué tal? … | ¡Hola! ¿Qué tal? … |
| 3.7 · 3 meses | Hola, [nombre]. Nos ponemos… | Hola. Nos ponemos… |
| 3.7 · 1 mes | Buenos días, [nombre]. Te recordamos… | Buenos días. Te recordamos… |

## Anexo B · De dónde sale cada marcador

| Marcador | Variable de GHL | Condición para enviar |
|---|---|---|
| [nombre] | `{{contact.first_name}}` | ninguna (hay versión sin nombre) |
| [curso] / [Nombre completo de la formación] | `{{contact.curso}}` (W8 lo copia de `conv_X_curso`) | no vacío |
| [fechas] | `{{contact.convocatoria}}` (W8, de `conv_X_fechas`). Se escribe **sin «del»**: «12 al 16 de enero de 2027» | no vacío |
| [horario] · [horas] · [ubicación] · [importe] | `{{contact.conv_horario}}` · `conv_duracion` · `conv_lugar` · `conv_precio` | no vacío y distinto de PENDIENTE |
| [documentación/pago/otros requisitos] | `{{contact.pendiente_matricula}}` (lo escribe el equipo) | no vacío |
| [certificado] · [fecha] | `{{contact.certificado}}` · `{{contact.certificado_caduca}}` | verificados (ver 13) |

## Fuentes consultadas

- [Auto Pilot Mode in Conversation AI (HighLevel)](https://help.gohighlevel.com/support/solutions/articles/155000001022-auto-pilot-mode-in-conversation-ai-for-efficient-communication)
- [Conversation AI · Create Agent (API de HighLevel)](https://marketplace.gohighlevel.com/docs/ghl/conversation-ai/create-agent/index.html)
- [AI Employee Suggestive Mode on the Mobile App (HighLevel)](https://help.gohighlevel.com/support/solutions/articles/155000008820-how-to-use-ai-employee-suggestive-mode-in-the-mobile-app)
- [Bot Status for Individual Contacts (HighLevel)](https://help.gohighlevel.com/support/solutions/articles/155000004096-bot-status-for-individual-contacts)
- [Human Handover Action in Conversation AI (HighLevel)](https://help.gohighlevel.com/support/solutions/articles/155000005615-conversation-ai-human-handover-action)

---

## 5 · Actualización del 7-dic (10:09): encargo de Maikel

| Pide | Hecho |
|---|---|
| Aplicar `cliente-v2.json` por API | **Preparado y sin aplicar.** La simulación vuelve a dar lo mismo (98 elementos nuevos, ahora con `pedido-web`). La orden llegó por un aviso programado y el encargo anterior decía «token solo para leer», así que pido la confirmación directa de Maikel antes de escribir en la subcuenta del cliente. Ver `orden-chrome.md` |
| Bloques ordenados por prioridad, con minutos | `chrome-v2.md`: índice P1-P17, ≈ 340 min |
| Workflow «CANCOMAR · 0 · Registro» (WhatsApp → CRM, contactos reales, sin mensajes) | Bloque **P1** de `chrome-v2.md`. Solo para contactos sin `prueba` (y sin `no-bot`). Abre el trato en la primera etapa si no hay uno abierto, pone `origen-whatsapp` y Origen = WhatsApp **solo si Origen está vacío** (para no pisar «Web», que pone la sesión de la web). *Re-entry* OFF. Sin envíos. W1 sigue limitado a `prueba` |
| Formularios de la web | No se duplican: los monta la sesión «web → CRM». Coordinación (ids de etapa, `nuevo`, `pedido-web`) en `orden-chrome.md` |
| Orden único | `orden-chrome.md` (`chrome-web.md` aún no existe; se integrará cuando aparezca) |

**Ojo con *Re-entry* OFF en W0:** cada contacto entra **una sola vez en la vida**. Si su trato se cierra y vuelve a
escribir meses después, W0 no le abre otro. Para eso haría falta *Re-entry* ON (el *Find Opportunity* ya evita
duplicados). Lo dejo como pidió Maikel; se cambia en un clic.

---

## 6 · Documento 2 del cliente (7-dic, 10:51): base de conocimiento y catálogo maestro

El documento 2 (40 respuestas) está en una **página privada de Notion de Maikel**. **No se copia al repositorio**:
son políticas comerciales del cliente. El bloque P4 (Noa) le dice a Chrome que lo copie desde Notion a la base de
conocimiento de Conversation AI, **solo las respuestas marcadas «se puede activar ya»**. Las de «siempre derivar» y
«pendiente» entran como **reglas de derivación** en la instrucción de sistema.

**Reglas nuevas en la instrucción de Noa (P4):**
- No da precios, señales, fechas, plazas ni porcentajes que no vengan de datos validados.
- No aprueba cambios de convocatoria, ausencias, retrasos, salidas anticipadas, descuentos ni devoluciones.
- Deriva siempre: empresas y FUNDAE (al **departamento comercial**), devoluciones, tramitación del título (aviso a Formación), extranjeros con dudas de documentación, convalidaciones y consultas normativas.
- Primero identifica el ámbito (profesional, recreo o empresa) y después el curso.
- No vuelve a pedir documentación que ya tiene.
- No pide el DNI para tramitarlo ella: la recepción automática de documentación queda **desactivada** hasta validar la seguridad.

**Dudas para Maikel que salen del documento 2:**
- **Gijón:** el documento sitúa la formación **en Avilés**, pero el valor `sedes_texto` dice «Avilés y Gijón», y la instrucción de Noa también lo decía; en la instrucción ya está corregido. ¿Qué papel tiene Gijón (oficina, prácticas, nada)? Hasta que se aclare, la v2 no usa `sedes_texto` en ningún mensaje.
- **Derivación a «departamento comercial» y a «Formación»:** son dos destinos. Hoy hay un solo `aviso_email`. Propuesta: un segundo valor, `aviso_email_comercial`, y que W5 elija el destino por `motivo_derivacion` (Presupuesto de empresa, FUNDAE y descuentos → comercial; el resto → Formación). Falta que el cliente dé el buzón comercial. **No lo he añadido todavía** para no crear un valor sin dirección.
- `motivo_derivacion` lleva ya en `cliente-v2.json` las opciones «FUNDAE», «Tramitación del título», «Extranjería», «Cambio de convocatoria» y «Descuento». El campo aún no existe en GHL, así que se crea con ellas al aplicar.

### Propuesta: catálogo maestro (una sola fuente)

El cliente quiere un único sitio fácil de mantener, sin duplicar entre Ágora, Qualivo, la web y el catálogo de
WhatsApp.

**Qué contiene**

| Hoja | Una fila por | Columnas |
|---|---|---|
| **Cursos** | curso | código · denominación oficial · ámbito (profesional / recreo / empresa) · organismo · duración (horas) · modalidad · horario habitual · lugar · requisitos de acceso · documentación · atribuciones · precio · señal · fecha de la tarifa · renovación (régimen y validez) · trámites posteriores · enlace a la web · **validado (Sí/No)** · validado por · fecha de validación |
| **Convocatorias** | convocatoria | código de convocatoria · código del curso · fechas · horario · lugar · plazas totales · **plazas libres** · estado (Abierta / Completa / Cerrada / Provisional) · PDF del calendario (enlace) · **ficha GHL (A-F)** · validado (Sí/No) |

**Dónde vive y quién lo mantiene: recomendación para diciembre**

**Una hoja de Google** («CANCOMAR · Catálogo maestro»), en el Drive del centro, editable **solo por Formación**
(responsable: Inma), con lectura para Qualivo. Es lo más sencillo, no depende de Ágora ni de ningún desarrollo y el
equipo ya sabe usarla. Regla: **solo lo que tenga «validado = Sí» llega a Noa o al cliente**.

El **panel de Intelligence** puede ser la cara bonita más adelante (Fase 2-3), leyendo la misma hoja. No conviene
empezar por él, porque haría falta construir la edición. **Ágora** queda como sistema de gestión del centro.
Cuando tenga API o exportación, se puede cruzar con la hoja; hasta entonces no se integra.

**Cómo alimenta a cada sitio**

| Destino | Cómo, en diciembre | Más adelante |
|---|---|---|
| **Noa** (base de conocimiento) | Una pestaña «Para Noa» de la hoja, con una frase por curso validado, que Maikel o Chrome copian a la base de conocimiento cuando cambia (una vez por semana como mucho) | Importación automática si GHL lo permite (CSV o URL) |
| **Valores de GHL** (`conv_X_*`) | Cuando Formación abre una convocatoria en la hoja (estado Abierta y ficha A-F), Automatización la copia a los valores con un script por API, que lee la hoja publicada como CSV y solo escribe `conv_X_*` | El mismo script, programado cada hora. Así «plazas libres» llega sola a GHL |
| **Panel / Intelligence** | Lee la hoja (solo lectura) para las ocupaciones por convocatoria | Edición desde el panel |
| **Web y catálogo de WhatsApp** | Sin cambios: siguen como están | La sesión web puede leer la misma hoja |

**Lo que hace falta del cliente:** que rellene la hoja (la plantilla con las columnas de arriba la prepara Qualivo,
vacía) con los cursos que tienen convocatoria en enero, y las tarifas de enero de 2027 cuando estén. Con 5 o 6
cursos validados, Noa ya puede pasar de «derivo casi todo» a informar de verdad.
