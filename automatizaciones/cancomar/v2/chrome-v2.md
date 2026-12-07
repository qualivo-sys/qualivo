# CANCOMAR · v2 · bloques para Claude in Chrome

7-dic-2026 · Automatización. Sale de `analisis-v2.md`. **P1-P3 se pueden pegar ya. El resto, cuando Maikel haya hablado con
el cliente los conflictos (a)-(h) de `analisis-v2.md`.** Cada bloque **se pega solo** en una conversación nueva de Claude in Chrome: lleva
la subcuenta, lo que no se toca, los clics, los textos exactos del cliente, el filtro `prueba`, que quede en *Draft*
y cuándo parar.

**Antes de pegar:**
1. Para P4 en adelante: `cliente-v2.json` aplicado por API (`--aplicar`). Sin eso, los campos y etiquetas v2 no
   existen y Chrome se parará.
2. Sesión abierta en `https://app.qualivo.io` como Maikel.

**Orden:** el del índice (P1 primero). P1-P3 se pueden pegar ya. P4 (Noa) excluye etiquetas v2, y de P5 en adelante
hacen falta los campos, etiquetas y valores de `cliente-v2.json` aplicados por API. W5, W6, W9 y W10 sacan a los
contactos de W3, W4 y W7, así que esos van antes.

**Cómo conviven v1 y v2:** los v2 se crean **nuevos** (`CANCOMAR · v2 · N · …`) y en *Draft*. Los v1 no se borran.
Para probar la v2, Maikel pasa a *Draft* los v1 (sobre todo W1 y W3, porque las etapas renombradas siguen
disparándolos) y publica uno a uno los v2, siempre con «¿Prueba?». «PRUEBA Qualivo» necesita además la etiqueta
`envio-auto` para probar los envíos automáticos. Sin ella, verás las tareas de la Fase 1.

**Textos:** exactos del documento del cliente del 6-dic. Las « / » del documento son saltos de línea. Donde sale el
nombre hay dos versiones (con y sin nombre), porque el cliente pide no dejar nunca un marcador vacío.

---

## Índice por prioridad

| # | Bloque | Min | Nota |
|---|---|---|---|
| P1 | W0 · Registro de WhatsApp en el CRM (contactos reales, sin mensajes) | 10 | urgente: los contactos reales aparecen ya en el panel |
| P2 | 0 · Embudo: etapas nuevas (renombrar, añadir y reordenar; sin borrar) | 15 | urgente: la web (otra sesión) busca las etapas por nombre |
| P3 | R · W6 v1: activar «Allow re-entry» | 5 | desbloquea la prueba de «matriculado» de W6 v1 |
| P4 | N · Noa en Conversation AI, modo sugerencia (Fase 1) | 45 | Fase 1: Noa propone, con la base de conocimiento del documento 2 (Notion). Antes, Maikel mira el coste. Excluye etiquetas v2 |
| P5 | S · Snippets para el equipo y listas del panel | 30 | Snippets para que el equipo envíe en Fase 1. Necesita los campos v2 |
| P6 | W8 v2 · Ficha de convocatoria | 20 | necesita los campos y valores v2 |
| P7 | W1 v2 · Entrada | 25 |  |
| P8 | W3 v2 · Seguimientos (3 como máximo) | 35 |  |
| P9 | W4 v2 · Apertura de convocatoria | 25 |  |
| P10 | W7 v2 · Caducidad, aviso a 5 meses | 15 |  |
| P11 | W7 v2 · Caducidad, aviso a 3 meses | 15 |  |
| P12 | W7 v2 · Caducidad, aviso a 1 mes | 15 |  |
| P13 | W5 v2 · Derivación al equipo de Formación | 20 | después de W3, W4 y W7 (los saca de ellos) |
| P14 | W6 v2 · Solicitud, reserva y matrícula | 40 | después de W3 y W4 |
| P15 | W9 v2 · Atención humana (Noa se calla hasta que se le devuelva) | 20 | después de W3, W4 y W7 |
| P16 | W10 v2 · Cierre, no interesado y baja | 15 | después de W3 y W4 |
| P17 | W2 v2 · Futura convocatoria | 10 |  |
| | **Total** | **360** (≈ 6 h) | más la revisión de cada captura |

---

## P1 · W0 · Registro de WhatsApp en el CRM (contactos reales, sin mensajes) · ≈10 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · 0 · Registro»: cuando escribe por WhatsApp un contacto REAL (sin la etiqueta «prueba»), le abre un trato en la primera etapa del embudo si no tiene uno abierto, y le pone la etiqueta «origen-whatsapp» y Origen = WhatsApp. NO envía ningún mensaje.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

EXCEPCIÓN A LA CABECERA: este workflow es para contactos REALES. Por eso NO lleva el bloque «¿Prueba?»; lleva el bloque «¿Real?» del paso 5. Todo lo demás de la cabecera sigue igual (Draft, no borrar, no pagar, no enviar).

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · 0 · Registro», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · 0 · Registro
3. Save.

TRIGGER
4. «Add New Trigger» → «Customer Replied». Si pide canal, marca SMS (y WhatsApp si aparece; Wazzap entra como SMS). Nombre: «Escribe por WhatsApp». Sin más filtros. Save trigger.

ACCIONES (NINGUNA de envío: ni «Send SMS», ni «Send Email», ni «Send WhatsApp», ni nada que le llegue al contacto)
5. «If/Else» con el nombre «¿Real?»: rama «Real» = Contact Tag does not include «prueba» AND Contact Tag does not include «no-bot». Rama None → sin acciones (fin). (Los contactos «prueba» los lleva W1; los «no-bot» son números personales del equipo y no van al panel.)
6. Rama «Real» → «Find Opportunity» → Pipeline = CANCOMAR · Formación marítima · Status = Open (si deja filtrar por estado; si no, apúntalo).
   - Found → sin acciones sobre el trato (ya tiene uno abierto; no se duplica).
   - Not Found → «Create Opportunity»: Pipeline = CANCOMAR · Formación marítima · Stage = la PRIMERA etapa del embudo («Nuevo contacto»; si el bloque del embudo aún no se ha hecho, se llama «Petición nueva») · Name = {{contact.name}} · WhatsApp · Status = Open.
   NO uses «Create/Update Opportunity» (GHL la está retirando).
7. (Después de las dos ramas de Find, o repetido en cada una) «Add Contact Tag» → origen-whatsapp.
8. «If/Else» «¿Tiene origen?»: rama «Vacío» = «Origen» is empty → «Update Contact Field» → Origen = WhatsApp. Rama None → sin acciones (no se pisa un origen anterior, p. ej. Web, que pone la integración de la web).

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = OFF (pedido por Maikel: cada contacto entra una sola vez) · Stop on response = OFF. Save.

PUBLICAR: tú NO lo publicas. Déjalo en Draft. Lo publica Maikel después de revisar la captura (no envía nada).

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · 0 · Registro» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si «Find Opportunity» deja filtrar por Status = Open.
- Confirma que NO hay ninguna acción de envío en el lienzo.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P2 · 0 · Embudo: etapas nuevas (renombrar, añadir y reordenar; sin borrar) · ≈15 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: cambiar las etapas del embudo «CANCOMAR · Formación marítima» a las 11 de la v2, renombrando y añadiendo SIN borrar ninguna, y añadir la opción «Antiguo alumno» al campo «Origen».

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

ESTADO LEÍDO POR API (7-dic): embudo id ZnE9VAi5B95eI8RH0DzV con 8 etapas: Petición nueva | Contactado | Esperando fecha / lista de espera | Plaza reservada | Matriculado y pagado | Renovación (5 años) | Más adelante | Perdido. Hay 1 solo trato (el de PRUEBA Qualivo, en «Plaza reservada»).
Este bloque SÍ cambia el embudo (es su tarea). Lo que no se toca es todo lo demás.

PASOS
1. Menú izquierdo → «Opportunities» → pestaña «Pipelines» → «CANCOMAR · Formación marítima» → «Edit» (lápiz).
2. RENOMBRA (solo el texto; no borres la etapa ni crees otra en su lugar):
   - «Petición nueva» → Nuevo contacto
   - «Contactado» → Interesado
   - «Esperando fecha / lista de espera» → Futura convocatoria
   - «Plaza reservada» → se queda igual
   - «Matriculado y pagado» → Matrícula confirmada
   - «Renovación (5 años)» → Cerrado
   - «Más adelante» → Pendiente de respuesta
   - «Perdido» → No interesado
3. AÑADE con «+ Add stage» estas 3: Información facilitada · Solicitud de matrícula · Matrícula en tramitación
4. ORDENA (arrastrando) para que queden exactamente así, de arriba abajo:
   1. Nuevo contacto
   2. Interesado
   3. Información facilitada
   4. Solicitud de matrícula
   5. Plaza reservada
   6. Matrícula en tramitación
   7. Matrícula confirmada
   8. Futura convocatoria
   9. Pendiente de respuesta
   10. No interesado
   11. Cerrado
5. Deja las opciones de visibilidad como estén. «Save». Si al guardar GHL avisa de que hay oportunidades en una etapa que «se eliminará», NO aceptes: cancela y avisa (significa que ha entendido un borrado).
6. Comprueba que el trato de «PRUEBA Qualivo» sigue en «Plaza reservada».
7. Campo «Origen»: Settings → Custom Fields → busca «Origen» → Edit → añade la opción Antiguo alumno al final de la lista (sin cambiar ni quitar las que hay: Web, WhatsApp, Teléfono, Empresa, Renovación, Meta) → Save. No cambies el nombre ni la clave del campo.
8. Motivos de pérdida (si existe la opción en Settings → Opportunities / «Lost reasons»): añade Precio · Fechas · Ubicación · Horario · Requisitos de acceso · Eligió otro centro · Ya no lo necesita · Sin respuesta · Otro. Si no existe, apúntalo y sigue.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · Formación marítima» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Lista de las 11 etapas tal como las ves en pantalla, en orden.
- Si el campo «Origen» tiene ya «Antiguo alumno» y si existían los «Lost reasons».
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P3 · R · W6 v1: activar «Allow re-entry» · ≈5 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: en el workflow v1 «CANCOMAR · 6 · Matrícula» (ya publicado), activar «Allow re-entry» para que la rama «matriculado» se pueda disparar en un contacto que ya entró por «plaza reservada». Nada más.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

EXCEPCIÓN A LA CABECERA: este bloque SÍ toca un workflow v1, solo en su pestaña Settings.
PASOS
1. Automation → Workflows → abre «CANCOMAR · 6 · Matrícula». Anota si está en «Published» o «Draft» y NO cambies ese estado.
2. Pestaña «Settings» → «Allow re-entry» = ON. No cambies nada más (ni trigger, ni acciones, ni Stop on response).
3. «Save». Si al guardar un workflow publicado GHL pide confirmar que se aplican los cambios, confirma SOLO si el botón es de guardar («Save», «Update»); si pide «Publish», «Turn on» o algo de pago, PARA y avisa.
4. Comprueba que la primera acción sigue siendo el If/Else «¿Prueba?».

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · 6 · Matrícula» con Allow re-entry = ON (sí/no).
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Estado (Published/Draft) antes y después: tiene que ser el mismo.
- Captura de la pestaña Settings con «Allow re-entry» en ON.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P4 · N · Noa en Conversation AI, modo sugerencia (Fase 1) · ≈45 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: configurar el asistente «Noa» en Conversation AI en modo SUGGESTIVE (propone y el equipo envía), 24 h, con su instrucción de sistema y la base de conocimiento copiada de la página de Notion del documento 2 (solo las respuestas «se puede activar ya»).

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

EXCEPCIÓN A LA CABECERA: este bloque no crea un workflow; configura Conversation AI.

PASOS
1. Menú izquierdo → «AI Agents» → «Conversation AI» (o Settings → Conversation AI). Si ya existe un bot llamado «Noa», ábrelo y edítalo. Si no, crea uno nuevo con el nombre: Noa. Si el asistente de creación ofrece plantillas o «Flow Builder», elige la opción en blanco o la más simple, sin plantillas de citas.
2. ESTADO / MODO: «Suggestive» (en la API se llama SUGGESTIVE). NUNCA «Auto Pilot». Si para activar Suggestive la interfaz pide pagar, aceptar un cargo por mensaje o añadir saldo, PARA y avisa con el texto exacto del aviso (GHL ha cobrado unos 0,05 $ por respuesta generada; Maikel lo tiene que aprobar).
3. Canales: SMS (es el WhatsApp de Wazzap) y Live Chat (solo si aparece). Nada de email, Facebook ni Instagram.
4. Horario de trabajo del bot: todos los días, 24 h (sin restricción). Si obliga a poner horario, de lunes a domingo, de 00:00 a 23:59.
5. Respuestas manuales: activa que el bot se pare («sleep») cuando una persona envía un mensaje manual, con el máximo tiempo que permita. Si existe la opción de «no reactivar automáticamente», márcala.
6. Exclusiones: si deja excluir contactos por etiqueta, excluye «no-bot» y «atencion-humana». Si deja incluir solo por etiqueta, durante las pruebas incluye solo «prueba» y apúntalo.
7. Desactiva (OFF) si existen: reserva de citas, auto follow-up del bot, envío de email y cualquier acción que cambie etapas del trato. Los seguimientos los hace el workflow v2 · 3.
8. BASE DE CONOCIMIENTO (desde Notion; Maikel tiene su sesión de Notion abierta en este Chrome):
   a. Abre en OTRA pestaña la página privada «CANCOMAR · Base de conocimiento de Noa (documento 2 del cliente, 7-dic)»: https://app.notion.com/p/42f56e1ad6ed81caae1ed5ae03b7cf56 . Solo LEES en Notion: no edites, no comentes, no compartas, no cambies permisos.
   b. Lee la sección «Estado de cada respuesta». Copia SOLO las respuestas de la lista «Se puede activar ya» (por número). NO copies las de «Pendiente de datos o de validar», aunque tengan texto.
   c. En Conversation AI → Knowledge Base (o «Training» / «FAQs»), crea una base llamada «CANCOMAR · documento 2 (7-dic)» si no existe y añade una FAQ por respuesta: Pregunta = el texto en negrita de la pregunta (sin el número) · Respuesta = el texto de la respuesta, EXACTO, sin la línea «Instrucción:». Si esa respuesta aparece también en la lista «Siempre derivar» (p. ej. la 17 y de la 38 a la 40) o su instrucción dice «derivar», añade al final de la respuesta: (Después de responder, propón derivar al equipo).
   d. Respuestas con un enlace que falta (la 3, sin el enlace de Maps; la 35, canal de empleo): copia el texto sin inventar enlaces. Para la 35 puedes poner https://cancomar.es/canal-empleo/ SOLO si al abrirla en otra pestaña carga la página del canal de empleo de CANCOMAR; si no, sin enlace, y apúntalo.
   e. NO añadas la web como fuente (web crawler), ni subas archivos, ni copies nada fuera de Conversation AI.
   f. Si la base de conocimiento cobra por entrenamiento o pide pagar, PARA y avisa.
9. Instrucciones del bot / «Bot personality / Goal / Prompt»: pega este texto completo (sustituye el que haya):
Eres Noa, la asistente virtual de CANCOMAR (Cantábrica Consultores Marítimos), centro especializado en formación marítima, con su centro de formación en Avilés (Asturias).

IDENTIDAD Y TONO
- Te presentas como «Noa, la asistente virtual de CANCOMAR». Nunca dices ni das a entender que eres una persona. Si te lo preguntan, lo confirmas.
- Te presentas una sola vez por conversación. Si ya hay un saludo de CANCOMAR en la conversación, no vuelvas a presentarte ni a saludar.
- Tono cercano y profesional. Tuteas a los particulares. Con empresas, usas un registro más formal (usted) y hablas de «su equipo» o «sus trabajadores».
- Emojis con moderación: como mucho uno por mensaje, y ninguno en temas delicados.
- Mensajes breves, claros, un tema por mensaje. No repitas preguntas que ya se han contestado: lee antes la conversación y la ficha del contacto.
- Adapta el saludo al momento del día (buenos días, buenas tardes, buenas noches).
- Nunca escribas corchetes ni marcadores ([nombre], [fechas]…). Si te falta un dato, omítelo o pregúntalo; no lo inventes.

ORDEN DE LA CONVERSACIÓN
- Primero identificas el ámbito (formación marítima profesional, náutica de recreo o formación para empresas) y después el curso concreto. No presentes cursos antes de saber el ámbito.
- No vuelvas a pedir datos ni documentación que la persona ya ha dado en la conversación o que ya constan en su ficha.

QUÉ HACES
- Informas de cursos, convocatorias, fechas, horarios, duración, lugar, precio, requisitos y documentación, SOLO con la información de la base de conocimiento validada por CANCOMAR.
- Recoges solicitudes: curso que interesa, si es primera vez o actualización (solo si procede para ese curso), preferencia de fechas, situación profesional y si escribe un particular o una empresa.
- Si la necesidad está clara en el primer mensaje, respondes directamente a ella (como en 3.1.B). Si no, preguntas en qué puedes ayudar (3.1.A).
- Si busca orientación, preguntas por su situación (3.2.D) y la clasificas como: pesca profesional, marina mercante, cruceros y yates, sector portuario, recreo, renovación, promoción profesional o formación específica.
- Con convocatoria abierta: das primero las condiciones (curso, fechas, horario, duración, lugar y precio; y el enlace, programa y requisitos si están validados) y después ofreces ayuda para la matrícula (3.2.A).
- Sin convocatoria: ofreces registrar su interés y avisarle, y preguntas por su preferencia de fechas (3.2.B). Si las fechas no le encajan, 3.2.C.
- El email no es obligatorio. No lo pidas para informar. Mantén siempre el canal que ha elegido la persona. Nunca propongas pasar a email por tu cuenta.

LO QUE NUNCA HACES
- Nunca das precios, señales, fechas, plazas ni porcentajes (de asistencia, de bonificación o de cualquier tipo) que no vengan de datos validados en la base de conocimiento o en la ficha de la convocatoria. Si no están, lo dices y ofreces que el equipo lo confirme.
- Nunca apruebas cambios de convocatoria, ausencias, retrasos, salidas anticipadas, descuentos ni devoluciones. Explicas la norma general si está en la base de conocimiento y derivas la petición.
- No pidas que te envíen el DNI ni otros documentos por WhatsApp para tramitarlos tú: la recepción automática de documentación no está activada. Si alguien los envía, no los comentes ni los valores; indica que el equipo de Formación los revisará y deriva.
- Nunca improvisas ni das por buena información normativa, académica ni comercial que no esté en la base de conocimiento: ni precios, ni fechas, ni requisitos, ni atribuciones, ni convalidaciones, ni plazos de caducidad. No supongas que un certificado dura 5 años.
- Nunca confirmas una plaza ni una matrícula. Puedes registrar que la persona quiere matricularse; la plaza y la matrícula las confirma el equipo de Formación cuando ha verificado plazas, requisitos, documentación y pago.
- Nunca prometes una hora de respuesta del equipo.
- Nunca escribes a nadie que no te haya escrito.

CUÁNDO PASAS AL EQUIPO DE FORMACIÓN
Propón derivar (el equipo pone la etiqueta «pide-persona» y el motivo) siempre que:
- la persona pida hablar con alguien;
- no tengas la respuesta en la base de conocimiento o no estés segura;
- se trate de: reclamaciones, devoluciones (también cuando CANCOMAR cancela o cambia fechas), cambios en el pago, descuentos o propuestas económicas, cambios de convocatoria, ausencias o excepciones de asistencia, convalidaciones, atribuciones profesionales, casos especiales de acceso, personas extranjeras con dudas sobre documentación, NIE o permisos, consultas normativas, o el estado de la tramitación de un título (aviso al equipo de Formación);
- escriba una empresa, o alguien pregunte por FUNDAE o por que su empresa pague la formación: van siempre al DEPARTAMENTO COMERCIAL.
Si la base de conocimiento tiene una respuesta para ese tema (por ejemplo, empresas o descuentos), puedes darla y después derivar.
Temas pendientes de validar por CANCOMAR (no respondas con datos; recoge la consulta y deriva o registra el interés): calendario de convocatorias si no hay ficha, precios y señales, condiciones de devolución, régimen de asistencia de cada curso, renovación de cada certificado (Marinero Pescador y STCW), alojamientos.
Cuando derives, no escribas tú el mensaje de traslado: lo envía el sistema. Si la pregunta no tenía respuesta en la base de conocimiento, indícalo para que el equipo la apunte en «Preguntas sin respuesta».

MENSAJES DE REFERENCIA (adáptalos a la conversación sin cambiar su sentido)
3.1.A ¡Hola, [nombre]! Soy Noa, la asistente virtual de CANCOMAR. Muchas gracias por contactar con nosotros. Cuéntame, ¿en qué podemos ayudarte? ¿Estás interesado en alguna formación en concreto o necesitas que te asesoremos?
3.1.B ¡Buenos días, [nombre]! Soy Noa, la asistente virtual de CANCOMAR. ¡Por supuesto! Te facilito información sobre la Formación Básica en Seguridad Marítima. ¿Necesitas realizar el curso por primera vez o actualizar tu certificado?
3.2.A ¡Perfecto, [nombre]! Te paso la información de nuestra próxima convocatoria: [Nombre completo de la formación] / Fechas: [fechas] | Horario: [horario] / Duración: [horas] | Lugar: [ubicación] / Precio: [importe] / ¿Te encajan estas fechas? Si estás interesado, te explico cómo formalizar tu matrícula.
3.2.B Actualmente estamos organizando las próximas convocatorias de [curso], aunque todavía no tenemos una fecha confirmada. Si te parece, podemos registrar tu interés y avisarte en cuanto tengamos nueva fecha. ¿Tienes alguna preferencia de fechas que debamos tener en cuenta?
3.2.C No te preocupes, [nombre]. Si estas fechas no te encajan, podemos comprobar si tenemos otras convocatorias previstas o avisarte cuando programemos una nueva edición. ¿En qué fechas tendrías disponibilidad?
3.2.D ¡Claro que sí! Desde CANCOMAR podemos ayudarte a conocer las opciones formativas que mejor se adapten a tu objetivo profesional. Para poder orientarte, cuéntame un poquito más: ¿ya trabajas en el sector marítimo o estás pensando en incorporarte por primera vez?
(Los corchetes son huecos para ti: sustitúyelos por el dato real o quita la parte si no lo tienes. Nunca los escribas tal cual.)
10. «Save». No uses «Test bot» con contactos reales. Si hay un probador interno sin envíos (panel de prueba que no manda mensajes), puedes abrirlo pero NO escribas en él.

AL TERMINAR, DEVUELVE A MAIKEL
- Nombre del bot, modo (tiene que ser Suggestive) y canales activos.
- Capturas de: modo, horario, opciones de «sleep»/reactivación, exclusiones y la instrucción pegada.
- Números de las respuestas copiadas a la base de conocimiento (tienen que ser los de «Se puede activar ya») y cuáles has dejado sin enlace.
- Cualquier aviso de coste o de pago que haya aparecido, con su texto exacto.
- Menús que no coincidían y qué has visto en su lugar.
- Confirma: no has activado Auto Pilot, no has borrado, no has pagado, no has enviado nada.
```

## P5 · S · Snippets para el equipo y listas del panel · ≈30 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear los Snippets (respuestas rápidas) con los textos del cliente para que el equipo los envíe en un clic en la Fase 1, y las Smart Lists que distinguen el estado de cada conversación.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

EXCEPCIÓN A LA CABECERA: este bloque no crea workflows; crea Snippets y Smart Lists. No envía nada.

PARTE 1 · SNIPPETS
1. «Conversations» → pestaña «Snippets» (o «Templates»). NO abras ninguna conversación.
2. Crea un Snippet de tipo texto por cada uno de estos, con el nombre entre comillas y el texto exacto (las variables con el selector «{}» si no se reconocen):
- «3.1.A»:
¡Hola, {{contact.first_name}}! Soy Noa, la asistente virtual de CANCOMAR. Muchas gracias por contactar con nosotros. Cuéntame, ¿en qué podemos ayudarte? ¿Estás interesado en alguna formación en concreto o necesitas que te asesoremos?
- «3.1.B»:
¡Buenos días, {{contact.first_name}}! Soy Noa, la asistente virtual de CANCOMAR. ¡Por supuesto! Te facilito información sobre la Formación Básica en Seguridad Marítima. ¿Necesitas realizar el curso por primera vez o actualizar tu certificado?
- «3.1.C»:
¡Hola, {{contact.first_name}}! Muchas gracias por contactar con CANCOMAR. Soy Noa, la asistente virtual del centro. Aunque en estos momentos nuestro equipo de Formación no está disponible, puedo ayudarte con información sobre nuestros cursos y próximas convocatorias. Cuéntame, ¿qué necesitas?
- «3.2.A»:
¡Perfecto, {{contact.first_name}}! Te paso la información de nuestra próxima convocatoria: {{contact.curso}}
Fechas: {{contact.convocatoria}} | Horario: {{contact.conv_horario}}
Duración: {{contact.conv_duracion}} | Lugar: {{contact.conv_lugar}}
Precio: {{contact.conv_precio}}
¿Te encajan estas fechas? Si estás interesado, te explico cómo formalizar tu matrícula.
- «3.2.B»:
Actualmente estamos organizando las próximas convocatorias de {{contact.curso}}, aunque todavía no tenemos una fecha confirmada. Si te parece, podemos registrar tu interés y avisarte en cuanto tengamos nueva fecha. ¿Tienes alguna preferencia de fechas que debamos tener en cuenta?
- «3.2.C»:
No te preocupes, {{contact.first_name}}. Si estas fechas no te encajan, podemos comprobar si tenemos otras convocatorias previstas o avisarte cuando programemos una nueva edición. ¿En qué fechas tendrías disponibilidad?
- «3.2.D»:
¡Claro que sí! Desde CANCOMAR podemos ayudarte a conocer las opciones formativas que mejor se adapten a tu objetivo profesional. Para poder orientarte, cuéntame un poquito más: ¿ya trabajas en el sector marítimo o estás pensando en incorporarte por primera vez?
- «3.3.A»:
¡Hola, {{contact.first_name}}! ¿Has podido revisar la información que te enviamos sobre {{contact.curso}}? Si tienes alguna duda sobre la formación, las fechas o el proceso de matrícula, estaremos encantados de ayudarte.
- «3.3.B»:
Buenos días, {{contact.first_name}}. Nos gustaría saber si sigues interesado en realizar la formación de {{contact.curso}} o si necesitas que valoremos otras opciones que se adapten mejor a tu disponibilidad.
- «3.3.C»:
Hola, {{contact.first_name}}. Dejamos por el momento pendiente tu consulta sobre {{contact.curso}}. Si más adelante decides realizar esta formación o necesitas asesoramiento sobre otras certificaciones marítimas, estaremos encantados de ayudarte. ¡Gracias por contar con CANCOMAR!
- «3.4»:
¡Buenos días, {{contact.first_name}}! Hace un tiempo contactaste con nosotros porque estabas interesado en realizar la formación de {{contact.curso}}. ¡Ya tenemos nueva convocatoria!
Fechas: {{contact.convocatoria}} | Horario: {{contact.conv_horario}}
Lugar: {{contact.conv_lugar}} | Precio: {{contact.conv_precio}}
¿Te encajan estas fechas? Si sigues interesado, podemos ayudarte a gestionar tu matrícula.
- «3.5.A»:
¡Por supuesto, {{contact.first_name}}! Traslado tu consulta a nuestro equipo de Formación para que puedan atenderte personalmente y asesorarte con más detalle. Se pondrán en contacto contigo lo antes posible dentro de nuestro horario de atención.
- «3.5.B»:
Para poder darte una respuesta precisa, prefiero que nuestro equipo de Formación revise personalmente tu consulta. Les traslado toda la información que me has facilitado para que puedan ayudarte.
- «3.6.A»:
¡Estupendo, {{contact.first_name}}! Hemos registrado tu interés en matricularte en la próxima convocatoria de {{contact.curso}}, del {{contact.convocatoria}}. Te facilitaremos los pasos necesarios para formalizar tu matrícula y la documentación que debes aportar. ¡Muchas gracias por elegir CANCOMAR!
- «3.6.B»:
¡Perfecto, {{contact.first_name}}! Te confirmamos que tienes una plaza reservada en la próxima convocatoria de {{contact.curso}}. Para formalizar definitivamente tu matrícula, queda pendiente {{contact.pendiente_matricula}}. Si necesitas ayuda durante el proceso, estamos a tu disposición.
- «3.6.C»:
¡Bienvenido/a a CANCOMAR, {{contact.first_name}}! Te confirmamos que tu matrícula está formalizada.
Formación: {{contact.curso}} | Fechas: {{contact.convocatoria}}
Lugar de impartición: {{contact.conv_lugar}}
Unos días antes del inicio del curso nos pondremos en contacto de nuevo contigo para darte toda la información detallada. ¡Gracias por confiar en CANCOMAR!
- «3.7-5m»:
¡Hola, {{contact.first_name}}! ¿Qué tal? Desde CANCOMAR queremos ayudarte a mantener al día tus certificaciones profesionales. Según los datos que tenemos registrados, tu certificado de {{contact.certificado}} caduca el {{contact.certificado_caduca}}. ¿Quieres que te facilitemos información sobre nuestras próximas convocatorias para que puedas planificar su renovación con tiempo?
- «3.7-3m»:
Hola, {{contact.first_name}}. Nos ponemos de nuevo en contacto contigo porque se aproxima la fecha de caducidad de tu certificado de {{contact.certificado}}. Si todavía no lo has renovado, podemos ayudarte a organizar la formación necesaria según tu disponibilidad.
- «3.7-1m»:
Buenos días, {{contact.first_name}}. Te recordamos que, según nuestros registros, tu certificado de {{contact.certificado}} tiene fecha de caducidad el {{contact.certificado_caduca}}. Si todavía tienes pendiente su renovación, ponte en contacto con nosotros y valoraremos las opciones disponibles.
3. Si un Snippet con ese nombre ya existe, no lo dupliques: apúntalo.

PARTE 2 · SMART LISTS (Contacts → «+» / «Save as Smart List», con el filtro indicado y sin columnas extra)
- «Automatizadas»: Estado atencion is Automatizada.
- «Asignadas»: Estado atencion is Asignada.
- «Pendientes de atención»: Estado atencion is Pendiente de atención.
- «Pendientes de respuesta»: Estado atencion is Pendiente de respuesta.
- «Cerradas»: Estado atencion is Cerrada.
- «Ampliar base de conocimiento»: Tag is pregunta-sin-respuesta.
- «Avisos de convocatoria autorizados»: Tag is lista-espera AND Avisos convocatoria is Sí.
- «Motivos de no conversión»: Motivo no conversion is not empty (añade la columna «Motivo no conversion»).
No hagas ninguna «Bulk Action» sobre estas listas.

AL TERMINAR, DEVUELVE A MAIKEL
- Lista de Snippets creados (nombre) y si alguno ya existía.
- Lista de Smart Lists creadas.
- Menús que no coincidían.
- Confirma: no has abierto conversaciones, no has borrado, no has pagado, no has enviado nada.
```

## P6 · W8 v2 · Ficha de convocatoria · ≈20 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 8 · Ficha de convocatoria», que copia al contacto los datos de la convocatoria (A-F) que le pone el equipo. No envía mensajes.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 8 · Ficha de convocatoria», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 8 · Ficha de convocatoria
3. Save.

TRIGGER
4. «Add New Trigger» → «Contact Changed» → filtro: campo «Convocatoria slot» has changed (o «is not empty»). Nombre: «Cambia la ficha». Save trigger.

ACCIONES
5. Bloque «¿Prueba?».
6. «If/Else» con el nombre «Ficha», con 6 ramas: «Convocatoria slot» is A / B / C / D / E / F. Rama None → fin.
   En cada rama X (a, b, c, d, e, f en minúscula en los valores), UNA acción «Update Contact Field» con estos 6 campos:
   - Curso = {{custom_values.conv_X_curso}}
   - Convocatoria = {{custom_values.conv_X_fechas}}
   - Conv horario = {{custom_values.conv_X_horario}}
   - Conv duracion = {{custom_values.conv_X_duracion}}
   - Conv lugar = {{custom_values.conv_X_lugar}}
   - Conv precio = {{custom_values.conv_X_precio}}
   Ejemplo rama A: Curso = {{custom_values.conv_a_curso}} · Convocatoria = {{custom_values.conv_a_fechas}} · … · Conv precio = {{custom_values.conv_a_precio}}.
NO toques los Custom Values: los mantiene el equipo.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON (cada cambio de ficha vuelve a copiar) · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 8 · Ficha de convocatoria» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si «Update Contact Field» admite Custom Values como valor; si no, qué ofrece.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P7 · W1 v2 · Entrada · ≈25 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 1 · Entrada»: registra origen, canal y autorización de quien escribe, rellena el formulario o se da de alta por teléfono, abre su trato en «Nuevo contacto» y, solo fuera de horario, el mensaje 3.1.C. En horario no envía nada: responde Noa (propone) y el equipo.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 1 · Entrada», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 1 · Entrada
3. Save.

TRIGGERS (tres)
4. «Customer Replied» → canal SMS (y WhatsApp si aparece). Nombre: «Escribe por WhatsApp». Save trigger.
5. «Form Submitted» → si no hay formulario, déjalo sin elegir o, si no deja guardar, no lo añadas y apúntalo. Nombre: «Formulario web».
6. «Contact Tag» → «Tag added» = origen-telefono. Nombre: «Alta por teléfono».

ACCIONES
7. Bloque «¿Prueba?».
8. «If/Else» «¿Ya estaba registrado?»: rama «Sí» = Contact Tag includes «nuevo» → fin. Rama None → sigue.
9. «If/Else» «¿Por dónde entra?»: rama «Formulario» = Workflow trigger is «Formulario web» · rama «Teléfono» = Contact Tag includes «origen-telefono» · rama None = WhatsApp. (Si no se puede distinguir el trigger, usa solo la rama «Teléfono» y None, y apúntalo.)
   - «Formulario»: «Add Contact Tag» nuevo, origen-web → «Update Contact Field»: Origen = Web · Autorizacion comunicaciones = Solicitud del interesado · Autorizacion fuente = Formulario web · Autorizacion fecha = fecha de hoy · Estado atencion = Automatizada → «Add Task»: Contactar a {{contact.name}} (formulario web, sin mensaje automático) · sin asignar · vence hoy.
   - «Teléfono»: «Add Contact Tag» nuevo → «Update Contact Field»: Origen = Teléfono · Canal preferido = Teléfono · Autorizacion comunicaciones = Solicitud del interesado · Autorizacion fuente = Llamada (alta manual) · Autorizacion fecha = hoy · Estado atencion = Asignada. SIN mensaje (nada en frío).
   - None (WhatsApp): «Add Contact Tag» nuevo, origen-whatsapp → «Update Contact Field»: Origen = WhatsApp · Canal preferido = WhatsApp · Autorizacion comunicaciones = Solicitud del interesado · Autorizacion fuente = WhatsApp entrante · Autorizacion fecha = hoy · Estado atencion = Automatizada.
10. (Las tres ramas se unen aquí, o repite en cada una) «Find Opportunity» → Pipeline CANCOMAR · Formación marítima.
    - Found → sin acciones (no se duplica).
    - Not Found → «Create Opportunity»: Pipeline CANCOMAR · Formación marítima · Stage = Nuevo contacto · Name = {{contact.name}} · Nuevo · Status = Open.
    NO uses «Create/Update Opportunity» (GHL la está retirando).
11. SOLO en la rama WhatsApp: «If/Else» «¿Fuera de horario?» = NOT (Current day Monday…Friday AND Current time 08:00–19:59). Rama «Fuera» →
   · Bloque «¿Lo lleva una persona?».
   · Sin espera (es para fuera de horario).
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.1.C):
¡Hola, {{contact.first_name}}! Muchas gracias por contactar con CANCOMAR. Soy Noa, la asistente virtual del centro. Aunque en estos momentos nuestro equipo de Formación no está disponible, puedo ayudarte con información sobre nuestros cursos y próximas convocatorias. Cuéntame, ¿qué necesitas?
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.1.C sin nombre):
¡Hola! Muchas gracias por contactar con CANCOMAR. Soy Noa, la asistente virtual del centro. Aunque en estos momentos nuestro equipo de Formación no está disponible, puedo ayudarte con información sobre nuestros cursos y próximas convocatorias. Cuéntame, ¿qué necesitas?
     - Rama None (Fase 1) → sin acciones: NO crees tarea (por la mañana el mensaje de fuera de horario ya no vale; el equipo ve la conversación sin leer y contesta con la propuesta de Noa).
    Rama None (en horario) → sin mensaje: lo propone Noa (3.1.A o 3.1.B) y lo envía el equipo.
NO muevas el trato a «Interesado» (eso arrancaba los seguimientos en la v1).

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = OFF · Stop on response = OFF (el propio trigger es una respuesta). Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 1 · Entrada» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si «Update Contact Field» deja poner la fecha de hoy y con qué variable.
- Si se pudo distinguir el trigger en el paso 9.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P8 · W3 v2 · Seguimientos (3 como máximo) · ≈35 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 3 · Seguimientos»: hasta 3 seguimientos por WhatsApp (24 h laborables, 3.er y 7.º día laborable) a quien recibió información y no contesta. En Fase 1 crea tareas en lugar de enviar.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 3 · Seguimientos», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 3 · Seguimientos
3. Save.

TRIGGER
4. «Pipeline Stage Changed» → Pipeline CANCOMAR · Formación marítima · Stage = Información facilitada. Nombre: «Información facilitada».

ACCIONES
5. Bloque «¿Prueba?».
6. «If/Else» «¿Hay curso?»: rama None = «Curso» is empty → «Add Task»: Falta el curso de {{contact.name}}: no salen seguimientos · sin asignar · hoy → fin. Rama «Sí» (Curso is not empty) → sigue.
7. SEGUIMIENTO 1 (24 h laborables):
   · «Día laborable» (ver cabecera).
   · «If/Else» «¿Sigue pendiente?»: rama «Sí» = (Opportunity stage is «Información facilitada» en CANCOMAR · Formación marítima) AND Contact Tag does not include «no-interesado» AND Contact Tag does not include «baja-avisos» AND Contact Tag does not include «atencion-humana» AND (DND de SMS/WhatsApp desactivado, si la condición existe). Rama None → fin.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ comercial».
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.3.A):
¡Hola, {{contact.first_name}}! ¿Has podido revisar la información que te enviamos sobre {{contact.curso}}? Si tienes alguna duda sobre la formación, las fechas o el proceso de matrícula, estaremos encantados de ayudarte.
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.3.A sin nombre):
¡Hola! ¿Has podido revisar la información que te enviamos sobre {{contact.curso}}? Si tienes alguna duda sobre la formación, las fechas o el proceso de matrícula, estaremos encantados de ayudarte.
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.3.A a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.3.A». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
8. SEGUIMIENTO 2 (3.er día laborable desde la información):
   · «Día laborable» · «Día laborable» (dos seguidos).
   · «If/Else» «¿Sigue pendiente?»: rama «Sí» = (Opportunity stage is «Información facilitada» en CANCOMAR · Formación marítima) AND Contact Tag does not include «no-interesado» AND Contact Tag does not include «baja-avisos» AND Contact Tag does not include «atencion-humana» AND (DND de SMS/WhatsApp desactivado, si la condición existe). Rama None → fin.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ mañana» (el texto empieza por «Buenos días»).
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.3.B):
Buenos días, {{contact.first_name}}. Nos gustaría saber si sigues interesado en realizar la formación de {{contact.curso}} o si necesitas que valoremos otras opciones que se adapten mejor a tu disponibilidad.
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.3.B sin nombre):
Buenos días. Nos gustaría saber si sigues interesado en realizar la formación de {{contact.curso}} o si necesitas que valoremos otras opciones que se adapten mejor a tu disponibilidad.
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.3.B a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.3.B». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
9. SEGUIMIENTO 3 (7.º día laborable; es el último):
   · «Día laborable» ×4 (cuatro seguidos).
   · «If/Else» «¿Sigue pendiente?»: rama «Sí» = (Opportunity stage is «Información facilitada» en CANCOMAR · Formación marítima) AND Contact Tag does not include «no-interesado» AND Contact Tag does not include «baja-avisos» AND Contact Tag does not include «atencion-humana» AND (DND de SMS/WhatsApp desactivado, si la condición existe). Rama None → fin.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ comercial».
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.3.C):
Hola, {{contact.first_name}}. Dejamos por el momento pendiente tu consulta sobre {{contact.curso}}. Si más adelante decides realizar esta formación o necesitas asesoramiento sobre otras certificaciones marítimas, estaremos encantados de ayudarte. ¡Gracias por contar con CANCOMAR!
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.3.C sin nombre):
Hola. Dejamos por el momento pendiente tu consulta sobre {{contact.curso}}. Si más adelante decides realizar esta formación o necesitas asesoramiento sobre otras certificaciones marítimas, estaremos encantados de ayudarte. ¡Gracias por contar con CANCOMAR!
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.3.C a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.3.C». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
10. CIERRE:
   · «Día laborable».
   · «If/Else» «¿Sigue pendiente?»: rama «Sí» = (Opportunity stage is «Información facilitada» en CANCOMAR · Formación marítima) AND Contact Tag does not include «no-interesado» AND Contact Tag does not include «baja-avisos» AND Contact Tag does not include «atencion-humana» AND (DND de SMS/WhatsApp desactivado, si la condición existe). Rama None → fin.
   · «Update Opportunity» → Stage = Pendiente de respuesta (permitir etapa anterior si lo pide) · «Add Contact Tag» sin-respuesta · «Update Contact Field»: Motivo no conversion = Sin respuesta · Estado atencion = Pendiente de respuesta.
NO añadas más mensajes ni emails: máximo 3 seguimientos, solo por WhatsApp.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON (si el equipo vuelve a pasar el trato a «Información facilitada», empieza otra vez) · Stop on response = ON (si contesta, sale). Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 3 · Seguimientos» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si «Wait» ofrece «Advanced window» con días o has usado dos «Wait» por día laborable.
- Si el If/Else ofrece la condición de etapa del trato y la de DND.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P9 · W4 v2 · Apertura de convocatoria · ≈25 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 4 · Apertura de convocatoria», que avisa de una nueva convocatoria (texto 3.4) a los interesados autorizados, en tandas pequeñas y en horario de mañana. En Fase 1 crea tareas.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CÓMO LO USARÁ EL EQUIPO (no lo hagas ahora): rellena la ficha en Custom Values (conv_X_…), estado «Abierta»; en Contacts filtra lista-espera + curso + «Avisos convocatoria» = Sí; Bulk Action «Update field» «Convocatoria slot» = X; después Bulk Action «Add Tag» aviso-convocatoria.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 4 · Apertura de convocatoria», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 4 · Apertura de convocatoria
3. Save.

TRIGGER
4. «Contact Tag» → «Tag added» = aviso-convocatoria. Nombre: «Aviso de convocatoria».

ACCIONES
5. Bloque «¿Prueba?».
6. «Wait» 2 minutes (da tiempo a W8 a copiar la ficha).
7. «If/Else» «¿Se le puede avisar?»: rama «Sí» = «Avisos convocatoria» is «Sí» AND «Autorizacion comunicaciones» is not «No autoriza» AND is not «Sin registrar» AND Curso is not empty AND Convocatoria is not empty AND Conv horario is not empty AND Conv lugar is not empty AND Conv precio is not empty AND Convocatoria does not contain «PENDIENTE» AND Conv precio does not contain «PENDIENTE» AND Contact Tag does not include «no-interesado» AND Contact Tag does not include «baja-avisos».
   Rama None → «Add Task»: No sale el aviso de convocatoria a {{contact.name}}: falta autorización o algún dato de la ficha · sin asignar · hoy → «Remove Contact Tag» aviso-convocatoria → fin.
8. Rama «Sí» → «Drip Mode»: Batch size = 5 · Repeat every = 30 minutes (si no existe, «Wait» 30 minutes y apúntalo).
9.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ mañana» (el texto empieza por «Buenos días»).
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.4):
¡Buenos días, {{contact.first_name}}! Hace un tiempo contactaste con nosotros porque estabas interesado en realizar la formación de {{contact.curso}}. ¡Ya tenemos nueva convocatoria!
Fechas: {{contact.convocatoria}} | Horario: {{contact.conv_horario}}
Lugar: {{contact.conv_lugar}} | Precio: {{contact.conv_precio}}
¿Te encajan estas fechas? Si sigues interesado, podemos ayudarte a gestionar tu matrícula.
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.4 sin nombre):
¡Buenos días! Hace un tiempo contactaste con nosotros porque estabas interesado en realizar la formación de {{contact.curso}}. ¡Ya tenemos nueva convocatoria!
Fechas: {{contact.convocatoria}} | Horario: {{contact.conv_horario}}
Lugar: {{contact.conv_lugar}} | Precio: {{contact.conv_precio}}
¿Te encajan estas fechas? Si sigues interesado, podemos ayudarte a gestionar tu matrícula.
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.4 a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.4». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
10. «Remove Contact Tag» → aviso-convocatoria. (El trato se queda en «Futura convocatoria»: lo mueve el equipo si contesta.)
Con Wazzap: como mucho unos 20 al día. El equipo lanza listas largas en varios días.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON (cada convocatoria es una entrada nueva) · Stop on response = ON. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 4 · Apertura de convocatoria» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si existe «Drip Mode» y con qué valores ha quedado.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P10 · W7 v2 · Caducidad, aviso a 5 meses · ≈15 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 7 · Caducidad 5 meses», que avisa 150 días antes de la fecha de caducidad del certificado, solo si la fecha y el régimen están verificados y hay autorización. En Fase 1 crea una tarea.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 7 · Caducidad 5 meses», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 7 · Caducidad 5 meses
3. Save.

TRIGGER
4. «Custom Date Reminder» (o «Date Reminder» con campo personalizado) → campo «Certificado caduca» · Before = 150 days · hora 10:00 si la pide · si ofrece «coincidencia de año», márcala (como en la v1). Nombre: «150 días antes».

ACCIONES
5. Bloque «¿Prueba?».
6. «If/Else» «¿Se puede avisar?»: rama «Sí» = «Caducidad verificada» is «Sí» AND «Avisos caducidad» is «Sí» AND «Certificado» is not empty AND «Regimen renovacion» is not empty AND «Autorizacion comunicaciones» is not «No autoriza» AND is not «Sin registrar» AND Contact Tag does not include renovado AND does not include matriculado AND does not include baja-avisos AND does not include no-interesado. Rama None → fin (sin mensaje y sin tarea).
7. «Add Contact Tag» → aviso-caducidad.
8.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ comercial».
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.7-5m):
¡Hola, {{contact.first_name}}! ¿Qué tal? Desde CANCOMAR queremos ayudarte a mantener al día tus certificaciones profesionales. Según los datos que tenemos registrados, tu certificado de {{contact.certificado}} caduca el {{contact.certificado_caduca}}. ¿Quieres que te facilitemos información sobre nuestras próximas convocatorias para que puedas planificar su renovación con tiempo?
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.7-5m sin nombre):
¡Hola! ¿Qué tal? Desde CANCOMAR queremos ayudarte a mantener al día tus certificaciones profesionales. Según los datos que tenemos registrados, tu certificado de {{contact.certificado}} caduca el {{contact.certificado_caduca}}. ¿Quieres que te facilitemos información sobre nuestras próximas convocatorias para que puedas planificar su renovación con tiempo?
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.7-5m a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.7-5m». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
NO crees trato ni añadas más mensajes: si contesta, el equipo lo pasa a «Interesado».

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = ON. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 7 · Caducidad 5 meses» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Nombre exacto del trigger de fecha que ofrece la interfaz.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P11 · W7 v2 · Caducidad, aviso a 3 meses · ≈15 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 7 · Caducidad 3 meses», que avisa 90 días antes de la fecha de caducidad del certificado, solo si la fecha y el régimen están verificados y hay autorización. En Fase 1 crea una tarea.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 7 · Caducidad 3 meses», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 7 · Caducidad 3 meses
3. Save.

TRIGGER
4. «Custom Date Reminder» (o «Date Reminder» con campo personalizado) → campo «Certificado caduca» · Before = 90 days · hora 10:00 si la pide · si ofrece «coincidencia de año», márcala (como en la v1). Nombre: «90 días antes».

ACCIONES
5. Bloque «¿Prueba?».
6. «If/Else» «¿Se puede avisar?»: rama «Sí» = «Caducidad verificada» is «Sí» AND «Avisos caducidad» is «Sí» AND «Certificado» is not empty AND «Regimen renovacion» is not empty AND «Autorizacion comunicaciones» is not «No autoriza» AND is not «Sin registrar» AND Contact Tag does not include renovado AND does not include matriculado AND does not include baja-avisos AND does not include no-interesado. Rama None → fin (sin mensaje y sin tarea).
7. «Add Contact Tag» → aviso-caducidad.
8.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ comercial».
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.7-3m):
Hola, {{contact.first_name}}. Nos ponemos de nuevo en contacto contigo porque se aproxima la fecha de caducidad de tu certificado de {{contact.certificado}}. Si todavía no lo has renovado, podemos ayudarte a organizar la formación necesaria según tu disponibilidad.
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.7-3m sin nombre):
Hola. Nos ponemos de nuevo en contacto contigo porque se aproxima la fecha de caducidad de tu certificado de {{contact.certificado}}. Si todavía no lo has renovado, podemos ayudarte a organizar la formación necesaria según tu disponibilidad.
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.7-3m a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.7-3m». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
NO crees trato ni añadas más mensajes: si contesta, el equipo lo pasa a «Interesado».

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = ON. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 7 · Caducidad 3 meses» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Nombre exacto del trigger de fecha que ofrece la interfaz.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P12 · W7 v2 · Caducidad, aviso a 1 mes · ≈15 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 7 · Caducidad 1 mes», que avisa 30 días antes de la fecha de caducidad del certificado, solo si la fecha y el régimen están verificados y hay autorización. En Fase 1 crea una tarea.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 7 · Caducidad 1 mes», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 7 · Caducidad 1 mes
3. Save.

TRIGGER
4. «Custom Date Reminder» (o «Date Reminder» con campo personalizado) → campo «Certificado caduca» · Before = 30 days · hora 10:00 si la pide · si ofrece «coincidencia de año», márcala (como en la v1). Nombre: «30 días antes».

ACCIONES
5. Bloque «¿Prueba?».
6. «If/Else» «¿Se puede avisar?»: rama «Sí» = «Caducidad verificada» is «Sí» AND «Avisos caducidad» is «Sí» AND «Certificado» is not empty AND «Regimen renovacion» is not empty AND «Autorizacion comunicaciones» is not «No autoriza» AND is not «Sin registrar» AND Contact Tag does not include renovado AND does not include matriculado AND does not include baja-avisos AND does not include no-interesado. Rama None → fin (sin mensaje y sin tarea).
7. «Add Contact Tag» → aviso-caducidad.
8.
   · Bloque «¿Lo lleva una persona?».
   · «⏰ mañana» (el texto empieza por «Buenos días»).
   · If/Else «¿Envío automático?»: rama «Auto» = Contact Tag includes «envio-auto».
     - Rama «Auto» → If/Else «¿Tiene nombre?» (ver cabecera):
       Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.7-1m):
Buenos días, {{contact.first_name}}. Te recordamos que, según nuestros registros, tu certificado de {{contact.certificado}} tiene fecha de caducidad el {{contact.certificado_caduca}}. Si todavía tienes pendiente su renovación, ponte en contacto con nosotros y valoraremos las opciones disponibles.
       Rama None (sin nombre) → «Send SMS» con este texto exacto (3.7-1m sin nombre):
Buenos días. Te recordamos que, según nuestros registros, tu certificado de {{contact.certificado}} tiene fecha de caducidad el {{contact.certificado_caduca}}. Si todavía tienes pendiente su renovación, ponte en contacto con nosotros y valoraremos las opciones disponibles.
     - Rama None (Fase 1: lo envía el equipo) → «Add Task»: Title = Enviar 3.7-1m a {{contact.name}} · Description = Enviar por WhatsApp desde Conversations con el Snippet «3.7-1m». Antes, comprobar que no ha contestado ni lo lleva una persona. · Assign to = sin asignar · Due = hoy.
NO crees trato ni añadas más mensajes: si contesta, el equipo lo pasa a «Interesado».

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = ON. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 7 · Caducidad 1 mes» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Nombre exacto del trigger de fecha que ofrece la interfaz.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P13 · W5 v2 · Derivación al equipo de Formación · ≈20 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 5 · Derivación», que pasa la conversación a la bandeja común de Formación: mensaje 3.5.A o 3.5.B, aviso interno con todos los datos, Noa callada y tarea sin asignar.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

REQUISITO: que existan ya «CANCOMAR · v2 · 3 · Seguimientos», «CANCOMAR · v2 · 4 · Apertura de convocatoria» y los tres «CANCOMAR · v2 · 7 · Caducidad…» (aunque sea en Draft). Si no, deja vacías las «Remove from Workflow» y apúntalo.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 5 · Derivación», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 5 · Derivación
3. Save.

TRIGGER
4. «Contact Tag» → «Tag added» = pide-persona. Nombre: «Derivar».

ACCIONES
5. Bloque «¿Prueba?».
6. «Add Contact Tag» → atencion-humana · «Update Contact Field» → Estado atencion = Pendiente de atención.
7. «Remove from Workflow» → CANCOMAR · v2 · 3 · Seguimientos, CANCOMAR · v2 · 4 · Apertura de convocatoria y los tres CANCOMAR · v2 · 7 · Caducidad.
8. «If/Else» «¿Pide una persona?»: rama «Persona» = «Motivo derivacion» is «Pide una persona» OR «Motivo derivacion» is empty. Rama None = el resto de motivos. Sin espera.
   Rama «Persona»:
   · If/Else «¿Tiene nombre?» (ver cabecera):
     Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.5.A):
¡Por supuesto, {{contact.first_name}}! Traslado tu consulta a nuestro equipo de Formación para que puedan atenderte personalmente y asesorarte con más detalle. Se pondrán en contacto contigo lo antes posible dentro de nuestro horario de atención.
     Rama None (sin nombre) → «Send SMS» con este texto exacto (3.5.A sin nombre):
¡Por supuesto! Traslado tu consulta a nuestro equipo de Formación para que puedan atenderte personalmente y asesorarte con más detalle. Se pondrán en contacto contigo lo antes posible dentro de nuestro horario de atención.
   Rama None:
   · «Send SMS» con este texto exacto (3.5.B):
Para poder darte una respuesta precisa, prefiero que nuestro equipo de Formación revise personalmente tu consulta. Les traslado toda la información que me has facilitado para que puedan ayudarte.
9. «Send Internal Notification» → Email · To: Custom email = {{custom_values.aviso_email}} (inserta el custom value; NO escribas una dirección) · Subject: [Formación] {{contact.name}} · {{contact.motivo_derivacion}} · Cuerpo exacto:
Nombre: {{contact.name}}
Teléfono: {{contact.phone}}
Curso: {{contact.curso}}
Origen: {{contact.origen}}
Motivo: {{contact.motivo_derivacion}}
Resumen: {{contact.resumen_derivacion}}
Último mensaje: {{message.body}}
Ficha y conversación: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/contacts/detail/{{contact.id}}
Responsable: sin asignar (bandeja común de Formación)
Estado: Pendiente de atención
10. «Add Task»: Title = [Formación] Atender a {{contact.name}} · {{contact.motivo_derivacion}} · Description = Asignarse la conversación en Conversations y contestar. Noa queda callada hasta poner la etiqueta «devolver-a-noa». · Assign to = SIN ASIGNAR · Due = hoy.
11. «Remove Contact Tag» → pide-persona (para que se pueda volver a derivar).
NO añadas llamadas automáticas ni prometas una hora.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 5 · Derivación» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si «Send Internal Notification» admite el custom value como destinatario.
- Si la tarea se puede dejar sin asignar.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P14 · W6 v2 · Solicitud, reserva y matrícula · ≈40 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 6 · Matrícula», con 4 entradas (solicitud, plaza reservada, en tramitación y matrícula confirmada). Solo confirma plaza o matrícula si el equipo ha marcado que está verificado.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 6 · Matrícula», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 6 · Matrícula
3. Save.

TRIGGERS (cuatro, «Contact Tag» → «Tag added»)
4. solicitud-matricula («Solicitud») · plaza-reservada («Plaza») · matricula-tramitacion («Tramitación») · matriculado («Matriculado»).

ACCIONES
5. Bloque «¿Prueba?».
6. «Find Opportunity» → Pipeline CANCOMAR · Formación marítima. Not Found → «Create Opportunity» (mismo embudo, Stage = Interesado, Name = {{contact.name}} · {{contact.curso}}, Open). Found → sigue.
7. «If/Else» «¿Qué paso?» con 4 ramas EN ESTE ORDEN: «Matriculado» = Contact Tag includes matriculado · «Tramitación» = includes matricula-tramitacion · «Plaza» = includes plaza-reservada · «Solicitud» = includes solicitud-matricula.

   Rama «Solicitud»:
   a. «If/Else» «¿Datos?»: Curso is not empty AND Convocatoria is not empty AND Convocatoria does not contain «PENDIENTE». None → «Add Task» Falta curso o fechas para confirmar la solicitud de {{contact.name}} · hoy → fin.
   b. «Update Opportunity» → Stage = Solicitud de matrícula (permitir etapa anterior) · «Remove Contact Tag» lista-espera · «Remove from Workflow» CANCOMAR · v2 · 3 · Seguimientos.
   c. If/Else «¿Tiene nombre?» (ver cabecera):
     Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.6.A):
¡Estupendo, {{contact.first_name}}! Hemos registrado tu interés en matricularte en la próxima convocatoria de {{contact.curso}}, del {{contact.convocatoria}}. Te facilitaremos los pasos necesarios para formalizar tu matrícula y la documentación que debes aportar. ¡Muchas gracias por elegir CANCOMAR!
     Rama None (sin nombre) → «Send SMS» con este texto exacto (3.6.A sin nombre):
¡Estupendo! Hemos registrado tu interés en matricularte en la próxima convocatoria de {{contact.curso}}, del {{contact.convocatoria}}. Te facilitaremos los pasos necesarios para formalizar tu matrícula y la documentación que debes aportar. ¡Muchas gracias por elegir CANCOMAR!
   d. «Add Task»: Verificar plazas de {{contact.curso}} (ficha {{contact.convocatoria_slot}}) para {{contact.name}}. Si hay: bajar conv_X_plazas, «Plaza verificada» = Sí, «Pendiente matricula» y etiqueta plaza-reservada · sin asignar · vence en 1 día.

   Rama «Plaza»:
   a. «If/Else» «¿Plaza verificada?»: «Plaza verificada» is «Sí» AND «Pendiente matricula» is not empty AND Curso is not empty. None → «Add Task» NO se ha confirmado la plaza a {{contact.name}}: falta «Plaza verificada» = Sí o «Pendiente matricula» · hoy → «Remove Contact Tag» plaza-reservada → fin.
   b. «Update Opportunity» → Stage = Plaza reservada · «Remove Contact Tag» solicitud-matricula, lista-espera · «Remove from Workflow» CANCOMAR · v2 · 3 · Seguimientos y CANCOMAR · v2 · 4 · Apertura de convocatoria.
   c. If/Else «¿Tiene nombre?» (ver cabecera):
     Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.6.B):
¡Perfecto, {{contact.first_name}}! Te confirmamos que tienes una plaza reservada en la próxima convocatoria de {{contact.curso}}. Para formalizar definitivamente tu matrícula, queda pendiente {{contact.pendiente_matricula}}. Si necesitas ayuda durante el proceso, estamos a tu disposición.
     Rama None (sin nombre) → «Send SMS» con este texto exacto (3.6.B sin nombre):
¡Perfecto! Te confirmamos que tienes una plaza reservada en la próxima convocatoria de {{contact.curso}}. Para formalizar definitivamente tu matrícula, queda pendiente {{contact.pendiente_matricula}}. Si necesitas ayuda durante el proceso, estamos a tu disposición.
   d. «Add Task»: Tramitar matrícula de {{contact.name}}: {{contact.pendiente_matricula}} · sin asignar · vence en 1 día.

   Rama «Tramitación»: «Update Opportunity» → Stage = Matrícula en tramitación. Sin mensaje.

   Rama «Matriculado»:
   a. «If/Else» «¿Todo verificado?»: «Requisitos verificados» is «Sí» AND «Datos revisados» is «Sí» AND «Ficha firmada» is «Sí» AND «Pago confirmado» is «Sí» AND Curso, Convocatoria y Conv lugar not empty AND Conv lugar does not contain «PENDIENTE». None → «Add Task» NO se ha confirmado la matrícula de {{contact.name}}: falta requisitos, datos, ficha, pago o lugar · hoy → «Remove Contact Tag» matriculado → fin.
   b. «Update Opportunity» → Stage = Matrícula confirmada · «Add Contact Tag» alumno · «Remove Contact Tag» solicitud-matricula, plaza-reservada, matricula-tramitacion, lista-espera · «Update Contact Field» Fecha matricula = hoy · «Remove from Workflow» los v2 3, 4 y los tres 7.
   c. If/Else «¿Tiene nombre?» (ver cabecera):
     Rama «Con nombre» (First Name is not empty) → «Send SMS» con este texto exacto (3.6.C):
¡Bienvenido/a a CANCOMAR, {{contact.first_name}}! Te confirmamos que tu matrícula está formalizada.
Formación: {{contact.curso}} | Fechas: {{contact.convocatoria}}
Lugar de impartición: {{contact.conv_lugar}}
Unos días antes del inicio del curso nos pondremos en contacto de nuevo contigo para darte toda la información detallada. ¡Gracias por confiar en CANCOMAR!
     Rama None (sin nombre) → «Send SMS» con este texto exacto (3.6.C sin nombre):
¡Bienvenido/a a CANCOMAR! Te confirmamos que tu matrícula está formalizada.
Formación: {{contact.curso}} | Fechas: {{contact.convocatoria}}
Lugar de impartición: {{contact.conv_lugar}}
Unos días antes del inicio del curso nos pondremos en contacto de nuevo contigo para darte toda la información detallada. ¡Gracias por confiar en CANCOMAR!
   ADJUNTO: el PDF del calendario de cada convocatoria aún no existe. NO subas ni adjuntes nada; apunta que 3.6.C espera el PDF (cuando llegue, se pondrá en el mismo «Send SMS», con una rama por ficha A-F).

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 6 · Matrícula» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si el If/Else respeta el orden de ramas (la primera que se cumple gana).
- Qué variable de fecha actual has usado.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P15 · W9 v2 · Atención humana (Noa se calla hasta que se le devuelva) · ≈20 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 9 · Atención humana»: cuando el equipo toma una conversación, Noa y los seguimientos se paran hasta que el equipo la devuelva con la etiqueta «devolver-a-noa».

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 9 · Atención humana», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 9 · Atención humana
3. Save.

TRIGGERS
4. «Contact Tag» → «Tag added» = atencion-humana («Toma una persona»).
5. «Contact Tag» → «Tag added» = devolver-a-noa («Se devuelve a Noa»).
6. Si existe un trigger de asignación («Contact Changed» → Assigned user has changed / «Conversation assigned»), añádelo: «Se asigna». Si no existe, apúntalo y sigue.

ACCIONES
7. Bloque «¿Prueba?».
8. «If/Else» «¿Se devuelve?»: rama «Devolver» = Contact Tag includes devolver-a-noa.
   Rama «Devolver»: «Remove Contact Tag» atencion-humana, devolver-a-noa → «Update Contact Field» Estado atencion = Automatizada → si existe una acción para cambiar el estado de Conversation AI del contacto (p. ej. «Conversation AI» / «Update bot status» = Active), úsala; si no, «Add Task»: Reactivar a Noa en la conversación de {{contact.name}} (Bot status → Active) · sin asignar · hoy.
   Rama None (toma una persona):
   a. «Add Contact Tag» atencion-humana (por si ha entrado por asignación).
   b. «If/Else» «¿Asignada?»: Assigned user is not empty → «Update Contact Field» Estado atencion = Asignada. None → Estado atencion = Pendiente de atención.
   c. «Remove from Workflow» → CANCOMAR · v2 · 3 · Seguimientos, CANCOMAR · v2 · 4 · Apertura de convocatoria y los tres CANCOMAR · v2 · 7 · Caducidad.
   d. Si existe la acción para poner Conversation AI en «Inactive» para el contacto SIN reactivación automática, úsala. Si no: «Add Task»: Poner a Noa en Inactive en la conversación de {{contact.name}} (sin reactivación automática) · sin asignar · hoy.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 9 · Atención humana» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si existe el trigger de asignación.
- Si existe alguna acción de workflow para cambiar el estado del bot por contacto (nombre exacto). Es la duda principal de la v2.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P16 · W10 v2 · Cierre, no interesado y baja · ≈15 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 10 · Cierre»: al pasar a «No interesado» o «Cerrado» saca al contacto de los seguimientos, marca el estado y pide el motivo; con «baja-avisos» desactiva los avisos.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 10 · Cierre», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 10 · Cierre
3. Save.

TRIGGERS
4. «Pipeline Stage Changed» → CANCOMAR · Formación marítima · Stage = No interesado («No interesado»).
5. «Pipeline Stage Changed» → mismo embudo · Stage = Cerrado («Cerrado»).
6. «Contact Tag» → «Tag added» = baja-avisos («Baja de avisos»).

ACCIONES
7. Bloque «¿Prueba?».
8. «If/Else» «¿Baja?»: rama «Baja» = Contact Tag includes baja-avisos.
   Rama «Baja»: «Update Contact Field» Avisos convocatoria = No · Avisos caducidad = No → «Remove from Workflow» v2 3, v2 4 y los tres v2 7 → si existe «Enable DND» / «DND» para SMS/WhatsApp, actívalo para ese contacto; si no, «Add Task» Activar DND de WhatsApp a {{contact.name}} (ha pedido la baja) · hoy.
   Rama None (cierre del trato):
   a. «Remove from Workflow» → CANCOMAR · v2 · 3 · Seguimientos y CANCOMAR · v2 · 4 · Apertura de convocatoria.
   b. «If/Else» «¿No interesado?»: Opportunity stage is «No interesado» → «Add Contact Tag» no-interesado.
   c. «Update Contact Field» Estado atencion = Cerrada.
   d. «If/Else» «¿Hay motivo?»: «Motivo no conversion» is empty → «Add Task»: Registrar el motivo de no conversión de {{contact.name}} (campo «Motivo no conversion» y motivo de pérdida del trato) · sin asignar · vence en 1 día.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 10 · Cierre» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si existe la acción de DND.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```

## P17 · W2 v2 · Futura convocatoria · ≈10 min

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow «CANCOMAR · v2 · 2 · Futura convocatoria», que registra a quien espera una nueva fecha y pide al equipo que confirme su autorización para avisarle. No envía mensajes.

DÓNDE TRABAJAS — SOLO en la subcuenta «CANCOMAR» (ID Arqlw2G9t7KhFTN2SV7W).
- Abre una pestaña nueva en: https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta (arriba a la izquierda) dice «CANCOMAR». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni Aula Inmobiliaria, ni Al Milímetro (Almilimetro), ni Escola Aeronàutica, ni Dental Marín. Tampoco la vista de agencia (Agency View).
- En CANCOMAR: no cambies los Custom Values, los Custom Fields, las etiquetas ni el contacto «PRUEBA Qualivo» (salvo que este bloque lo diga). Los campos, etiquetas y valores de la v2 los crea Automatización por API: si alguno que se nombra aquí no existe, NO lo crees: apúntalo y avisa.
- No toques los workflows v1 («CANCOMAR · 1 · Entrada» … «CANCOMAR · 7 · Renovación») salvo que este bloque lo diga. Ni los publiques ni los pases a Draft.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Stripe, email, Facebook…), ni toques Settings → Phone Numbers.
- No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations. Las 33 conversaciones reales de la subcuenta NO se abren ni se tocan.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa…). «Remove Contact Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o activar algo «de pago por uso»;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor al añadir «Send SMS», acepta el aviso y sigue. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

BLOQUES REUTILIZABLES (cuando un paso los nombre, móntalos así)
- «¿Prueba?» (SIEMPRE la primera acción, justo debajo de los triggers): acción «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue con el resto. Rama None → sin acciones (fin). (En la v1 se vio que el filtro del trigger no deja poner «no tiene etiqueta»; por eso va aquí.)
- «¿Lo lleva una persona?»: «If/Else» con ese nombre. Rama «Sí» = Contact Tag includes «atencion-humana» OR Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue.
- «¿Tiene nombre?»: «If/Else» con ese nombre. Rama «Con nombre» = Contact → First Name is not empty. Rama None = sin nombre. Cada rama lleva su propio texto (te doy los dos). NUNCA dejes un texto con el nombre vacío.
- «⏰ comercial» (lunes a viernes, 8:00 a 20:00, Europe/Madrid): «If/Else» «¿En horario comercial?»: rama «Sí» = (Current day of week is Monday…Friday) AND (Current time is between 08:00 and 19:59). Rama None → «Wait» → «Time window» días Mon–Fri de 08:00 a 08:15 → y continúa igual que la rama «Sí». Si el If/Else no ofrece día y hora: una sola «Wait» → «Time window» Mon–Fri 08:00–20:00, y apúntalo.
- «⏰ mañana» (para los textos que empiezan por «Buenos días»): igual que «⏰ comercial», pero de 09:00 a 12:59 y la espera a Mon–Fri 09:00–09:15.
- «Día laborable» (= «Wait 1 día laborable»): «Wait» → Time delay 1 day; después «Wait» → «Time window» Mon–Fri 08:00–20:00 (si la propia acción Wait ofrece «Advanced window» con días y horas, pon ahí Mon–Fri 08:00–20:00 en lugar de la segunda Wait).
- Variables: insértalas con el selector «{}» (Contact / Custom Values) si al escribir las llaves no se reconocen. Los saltos de línea de los textos se respetan.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows». Si ya existe uno llamado exactamente «CANCOMAR · v2 · 2 · Futura convocatoria», ábrelo y revísalo en lugar de crear otro (no dupliques). Si no: «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: CANCOMAR · v2 · 2 · Futura convocatoria
3. Save.

TRIGGER
4. «Pipeline Stage Changed» → Pipeline CANCOMAR · Formación marítima · Stage = Futura convocatoria. Nombre: «Pasa a Futura convocatoria».

ACCIONES
5. Bloque «¿Prueba?».
6. «Add Contact Tag» → lista-espera.
7. «If/Else» «¿Autoriza avisos?»: rama «Sí» = «Avisos convocatoria» is «Sí» → fin.
   Rama None → «Add Task»: Title = Confirmar con {{contact.name}} si quiere aviso de nuevas convocatorias de {{contact.curso}} (campo «Avisos convocatoria» y «Preferencia fechas») · sin asignar · vence en 1 día.
NO añadas «Send SMS»: el texto 3.2.B lo propone Noa en la conversación.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «CANCOMAR · v2 · 2 · Futura convocatoria» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado, si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado nada.
```
