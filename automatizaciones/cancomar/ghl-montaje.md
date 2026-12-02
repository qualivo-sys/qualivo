# CANCOMAR · montaje del CRM en GoHighLevel

2-dic-2026 · Automatización. Cliente: **CANCOMAR** (Cantábrica Consultores Marítimos), centro de formación marítima
homologado en Avilés y Gijón. Contrato y primer pago, hechos.

**Calendario comprometido:** montaje hasta el **jueves 4-dic** · pruebas con el cliente del **9 al 11-dic** ·
activación del **14 al 18-dic**.

Se basa en la guía estándar (`automatizaciones/plataforma/2026-10-29-montaje-agencia.md`) y en el precedente de
formación de Aula Inmobiliaria: embudo, campos, etiquetas y valores por API, y workflows a mano con WhatsApp por Wazzap.

> **Reglas que no cambian**
> - Nada sale a contactos reales. **Todos** los workflows llevan el filtro de la etiqueta `prueba` hasta que Maikel diga lo contrario.
> - Ningún dato personal en este repositorio, que es público: ni teléfonos, ni emails, ni datos de alumnos. El email de avisos se carga en GHL desde una variable de entorno (`env:CANCOMAR_AVISO_EMAIL`).
> - No se tocan las subcuentas de Qualivo (`bHGMuZEGUESZmVoNv9HT`), Aula Inmobiliaria, Al Milímetro ni Escola Aeronàutica. El script se niega a tocar la de Qualivo.
> - Ni llamadas con voz automática ni envíos masivos. WhatsApp solo a quien ha escrito o pedido información, a ritmo humano.

**Orden:** parte A (Maikel, unos 25 min hasta A2; el resto, cuando toque) → parte B (Automatización, por API, 5 min) →
parte C (Maikel, el embudo y los 7 workflows, 60-90 min) → parte D (prueba punta a punta).

---

## Estado a 2-dic (tarde) · parte B hecha y comprobada por API

- Subcuenta **CANCOMAR** `Arqlw2G9t7KhFTN2SV7W` (ES, Europe/Madrid), creada a mano por Maikel con su Private Integration. El token es de esa subcuenta: `GET /locations/{id}` → 200, nombre «CANCOMAR».
- B3-B5 aplicados con el script: **14 valores** (los `PENDIENTE` siguen así; `aviso_email` provisional de pruebas, cargado solo en GHL), **19/19 campos** con su clave y tipo, y **23/23 etiquetas**. Al repetir el script, todo sale con ✓.
- Embudo `CANCOMAR · Formación marítima` (`ZnE9VAi5B95eI8RH0DzV`): existe, y sus 8 etapas están en orden.
- Contacto de demo **PRUEBA Qualivo** `KuKmJiKo3f8WcQGzjDKV` (etiqueta `prueba`, sin teléfono), con un trato `EMaiN4fpkKnyiNtrTelD` en «Petición nueva».
- Workflows: bloques para Claude in Chrome en `chrome-workflows.md`. Todos se guardan en *Draft*.

### Estado a 2-dic (mañana)

- **Subcuenta CANCOMAR: no existe.** Lo he comprobado con la clave de agencia, solo con lectura: la agencia tiene 4 subcuentas, y ninguna es CANCOMAR.
- **Crearla por API no se ha intentado.** En octubre, `POST /locations/` dio 403 porque hace falta Agency Pro. Además, crear algo en la agencia pide el OK expreso de Maikel. → **A1, a mano.**
- `cliente.json` y el script se han probado en simulación sin red y con la API simulada: `node automatizaciones/plataforma/pruebas/probar-alta-cancomar.js` sale en ✓.

---

## A · Lo que hace Maikel (interfaz de GHL)

Los menús son los de la interfaz en inglés. Si alguno no coincide, busca la palabra en el buscador de *Settings*.

### A1 · Crear la subcuenta (3 min) · hoy

1. Vista de agencia (arriba a la izquierda, *Switch to Agency View*) → **Sub-Accounts → Create Sub-Account** → **Blank**. No uses la plantilla de reformas.
2. Nombre **`CANCOMAR`**, escrito así: el script lo compara con el nombre. País **Spain**. Zona horaria **Europe/Madrid**. Ciudad Avilés. Web `https://cancomar.es`.
3. Copia el **ID**. Está en *Settings → Business Profile* o en la URL (`/location/<ID>/`).

### A2 · Clave de la subcuenta (Private Integration) y variables (5 min) · hoy

1. Dentro de la subcuenta CANCOMAR → **Settings → Private Integrations → Create new integration**. Nombre: `Qualivo · montaje e Intelligence`.
2. Permisos:
   - `locations.readonly`, `locations/customValues.readonly`, `locations/customValues.write`, `locations/customFields.readonly`, `locations/customFields.write`, `locations/tags.readonly`, `locations/tags.write`: los usa el montaje. Cuando acabe, se pueden quitar los `.write`;
   - `contacts.readonly`, `contacts.write`, `opportunities.readonly`, `opportunities.write`, `conversations.readonly`, `conversations/message.readonly`: para la prueba D y para Intelligence.
3. Copia el token, que se ve **una sola vez**. En claude.ai/code → entorno **«Qualivo»** → *Environment variables*, crea:
   - **`CANCOMAR_GHL_API_KEY`** = el token;
   - **`CANCOMAR_GHL_LOCATION_ID`** = el ID de A1;
   - opcional: **`CANCOMAR_AVISO_EMAIL`** = el email donde quieres los avisos durante las pruebas. Si no la creas, me lo dices y lo paso solo al ejecutar, sin guardarlo.
4. Avisa a Automatización. Ejecuto la parte B y te devuelvo la comprobación hecha por API.

### A3 · Embudo (3 min) · antes de los workflows

**Opportunities → Pipelines → Create pipeline** → nombre **`CANCOMAR · Formación marítima`**. Etapas, en este orden:

1. Petición nueva
2. Contactado
3. Esperando fecha / lista de espera
4. Plaza reservada
5. Matriculado y pagado
6. Renovación (5 años)
7. Más adelante
8. Perdido

La API de GHL no crea embudos. Por eso este paso va a mano.

### A4 · Usuarios (10 min) · antes de las pruebas del 9-dic

**Settings → My Staff → Add Employee**, uno por persona, con su email de CANCOMAR (lo da Inma):

| Usuario | Rol | Permisos |
|---|---|---|
| Inma | User | Contactos, Conversaciones, Oportunidades, Tareas. Es la persona de contacto: le llegan los avisos cuando haya un email del centro |
| Silvia | User | Contactos, Conversaciones, Oportunidades, Tareas |
| Marta | User | Contactos, Conversaciones, Oportunidades, Tareas |
| Fico | User | **Solo métricas**: *Dashboard* y *Reporting*. Desmarca todo lo demás, también Conversaciones |

No los invites hasta que esté hecha la parte C, para que no vean el CRM a medias.

### A5 · WhatsApp: decidir el canal (decisión de Maikel; conexión el 9-dic con el cliente)

| | **Wazzap** (proveedor de SMS) · recomendado para empezar | **API oficial de WhatsApp (LC Phone / Meta)** |
|---|---|---|
| Qué hace falta | El **móvil del centro delante** para escanear un QR (como WhatsApp Web) | Un **Business Manager de Facebook** del centro, **verificado**, y el número dado de alta en la API oficial. El cliente aún no tiene Business Manager |
| Tiempo | 15 min en la reunión | De días a semanas, según lo que tarde la verificación de Meta |
| En los workflows | La acción es **Send SMS**: sale como WhatsApp, sin plantillas ni ventana de 24 h | Acción **WhatsApp**. Fuera de la ventana de 24 h, solo **plantillas aprobadas por Meta**, y W3, W4 y W7 las necesitan |
| Riesgo | No es oficial: si el patrón parece automático, el número se puede restringir (lección del 22-sep). Máximo **unos 20 mensajes al día**, todos personalizados y a ritmo humano | Ninguno de restricción. Coste por conversación de Meta |
| Igual que | Aula y Al Milímetro | — |

**Recomendación:** Wazzap para las pruebas y el arranque, y API oficial cuando el centro tenga el Business Manager
verificado. Los textos de la parte C valen para las dos opciones. Con la API oficial habría que dar de alta
W3-24h, W3-día 7, W4 y W7 como plantillas.

Pasos con Wazzap (el 9-dic, con el móvil del centro): vista de agencia → **Marketplace** → «Wazzap» → instalar
**en la subcuenta CANCOMAR** → abrir la app → escanear el QR → **Settings → Phone Numbers** → proveedor de SMS =
**Wazzap** → prueba desde *Conversations* a un contacto `prueba`.

### A6 · Números que el asistente no debe contestar (5 min) · cuando Inma pase la lista

Por cada número personal: crea el contacto (o búscalo) y ponle la etiqueta **`no-bot`**. Ningún workflow ni el
asistente le escriben. Los números no van al repositorio.

### A7 · Formulario de la web (lo decidimos en la semana de pruebas)

`cancomar.es` es WordPress. Hay dos opciones:
- **a)** incrustar un formulario de GHL (*Sites → Forms*), con los campos nombre, teléfono, email (opcional), curso y comentarios, y los campos ocultos `utm_source`, `utm_campaign`, `click_id` y `landing`;
- **b)** que el formulario actual envíe a un webhook de GHL.

No hacen falta las credenciales de WordPress: le pasamos al cliente un código para pegar, o lo pega quien lleve su web.

---

## B · Lo que hace Automatización por API (en cuanto estén `CANCOMAR_GHL_API_KEY` y `CANCOMAR_GHL_LOCATION_ID`)

Script: `automatizaciones/plataforma/ghl-alta-subcuenta.js` · datos: `automatizaciones/cancomar/cliente.json`.

```bash
# 0 · Pruebas sin red: todo con ✓
node automatizaciones/plataforma/pruebas/probar-alta-cancomar.js
node automatizaciones/plataforma/pruebas/probar-alta.js

# 1 · Vista previa con la subcuenta real (solo lee) y después de verdad
node automatizaciones/plataforma/ghl-alta-subcuenta.js automatizaciones/cancomar/cliente.json
node automatizaciones/plataforma/ghl-alta-subcuenta.js automatizaciones/cancomar/cliente.json --aplicar

# 2 · Repetir: todo con ✓ y ninguna línea «+» (es idempotente)
node automatizaciones/plataforma/ghl-alta-subcuenta.js automatizaciones/cancomar/cliente.json
```

| # | Qué | Cuántos |
|---|---|---|
| B3 | Valores personalizados (C1) | 14 |
| B4 | Campos del contacto (C2) | 19 |
| B5 | Etiquetas (C3) | 23 |
| — | Calendario | ninguno: CANCOMAR no reserva citas |

**Comprobar:** `✓ subcuenta existente · <id>`, y ese id no es el de Qualivo. Ninguna línea `⚠ la subcuenta se llama…`
ni `⚠ GHL ha puesto otra clave…`. Si sale esta última, ese campo se renombra en *Settings → Custom Fields* para que
la clave sea exactamente la de C2.

---

## C · Configuración y workflows (Maikel, en la interfaz)

### C1 · Valores personalizados (los crea B3)

| `{{custom_values.…}}` | Valor | Estado |
|---|---|---|
| `negocio_nombre` | CANCOMAR | ✅ |
| `persona_nombre` | Inma | ✅ |
| `asistente_nombre` | Noa (propuesta; se confirma en las pruebas) | propuesta |
| `sedes_texto` | Avilés y Gijón | ✅ |
| `horario_texto` | de lunes a viernes de 8:00 a 20:00 (horario del asistente) | ✅ |
| `horario_equipo_texto` | por la mañana | provisional: falta la hora exacta |
| `enlace_web` | https://cancomar.es | ✅ |
| `enlace_cursos` | PENDIENTE | cliente |
| `aviso_email` | en pruebas, el de Maikel (desde la variable de entorno, no en el repo) | ✅ en pruebas |
| `direccion_postal` | PENDIENTE (va en el pie de los emails) | cliente |
| `convocatoria_actualizacion` · `convocatoria_basica` · `convocatoria_pesca` · `convocatoria_empresa` | PENDIENTE. Texto de la próxima convocatoria de cada familia, p. ej. «del 12 al 16 de enero en Gijón». Lo usa W4 | cliente |

### C2 · Campos del contacto (los crea B4)

`curso` · `curso_familia` (Actualización STCW / Formación inicial / Pesca / Empresa) · `convocatoria` (fecha o
«lista de espera») · `situacion` (En activo embarcado / En tierra / Desempleado / Empresa) · `certificado_caduca`
(fecha) · `empresa` · `forma_pago` (texto, hasta que el centro diga sus formas de pago) · `importe` · `importe_pagado`
· `fecha_matricula` (fecha) · `estado_titulo` (Solicitado / Recibido / Entregado) · `datos_revisados` (Sí/No) ·
`ficha_firmada` (Sí/No) · `origen` (Web / WhatsApp / Teléfono / Empresa / Renovación / Meta) · `utm_source` ·
`utm_campaign` · `click_id` · `landing` · `comentarios`. El email del alumno **no es obligatorio** en ningún sitio.

### C3 · Etiquetas (las crea B5)

`prueba` (**la llave del modo prueba**) · `nuevo` · `origen-web` · `origen-whatsapp` · `origen-telefono` ·
`origen-empresa` · `origen-renovacion` · `origen-meta` · `lista-espera` · `plaza-reservada` · `pide-persona` ·
`sin-respuesta` · `no-encaja` · `matriculado` · `alumno` · `renovacion-proxima` · `empresa` · `no-bot` ·
`curso-actualizacion` · `curso-basica` · `curso-pesca` · `curso-empresa` · **`aviso-convocatoria`**, que no
estaba en el diseño: es la que pone el equipo para lanzar W4.

### C4 · El asistente (Conversation AI) y los dos modos

**Settings → Conversation AI** (o *AI Agents → Conversation AI*) → crear bot:

- Nombre: `{{custom_values.asistente_nombre}}` (Noa). Canales: SMS (es el WhatsApp de Wazzap) y Live Chat si se pone en la web.
- **Modo:** los dos modos de la reunión son los dos de GHL. Se elige uno en la semana de pruebas:
  - **Suggestive** (propone y ellas envían): el bot escribe un borrador en la conversación e Inma, Silvia o Marta lo envían o lo cambian;
  - **Auto-Pilot** (responde solo): contesta él y pasa lo difícil. **Para las pruebas, empezar en Suggestive.**
- **Horario del bot:** de lunes a viernes de 8:00 a 20:00 (Europe/Madrid). Fuera de ese horario solo sale el mensaje de fuera de horario de W1.
- **Se calla si escribe una persona:** activa la opción de pausar el bot cuando un usuario responde a mano (*human handover / pause on manual reply*). Si no aparece, la regla del equipo es poner `no-bot` al contacto al tomar la conversación. Excluir del bot los contactos con la etiqueta **`no-bot`**. Si la opción de excluir por etiqueta no está, mientras dure la prueba incluir solo los que llevan `prueba`.
- **Instrucciones del bot** (pegar y ajustar):
  > Eres {{asistente_nombre}}, la asistente de CANCOMAR, centro de formación marítima homologado en Avilés y Gijón.
  > Hablas en español, cercano y breve: frases cortas, un tema por mensaje, sin tecnicismos. Dices que eres la
  > asistente del centro si te lo preguntan. Tu trabajo es saber tres cosas: qué curso necesita, si tiene algún
  > certificado caducado o a punto de caducar (y la fecha), y su situación (embarcado, en tierra, desempleado o si
  > escribe por una empresa). Apunta el curso en «Curso», la familia en «Curso familia», la fecha en
  > «Certificado caduca», la situación en «Situacion» y, si viene por una empresa, su nombre en «Empresa».
  > **Nunca inventes precios, fechas ni requisitos.** Usa solo lo que está en la base de conocimiento. Si hay
  > convocatoria, escribe su fecha en «Convocatoria». Si no la hay, escribe «lista de espera». Si dudas de qué
  > curso es, pregunta. Si no lo sabes o te piden hablar con alguien, dile que se lo pasas al equipo y pon la
  > etiqueta `pide-persona`. No pidas el email: si te lo dan, guárdalo.
- **Base de conocimiento:** catálogo de cursos, requisitos y convocatorias. Lo da el cliente (ver pendientes). Sin catálogo, el bot no sabe contestar, así que en las pruebas se usa con 3 o 4 cursos de ejemplo que dé Inma.

### C5 · Reglas comunes a los 7 workflows

*Automation → Workflows → + Create Workflow → Start from Scratch*. Nombre `CANCOMAR · N · …`.

- Pestaña **Settings** del workflow: *Time zone* **Europe/Madrid** · *Allow re-entry* **OFF** (salvo W4 y W7, que lo explican) · *Stop on response* **ON** (salvo W1 y W2).
- **Filtro de prueba, en el trigger:** *Add filters* → **Contact Tag · Includes · `prueba`** **y** **Contact Tag · Does not include · `no-bot`**. Con el OK de Maikel se quita solo el primero.
- **Antes de cada envío**, un **If/Else «¿Lo lleva una persona?»**: *Contact Tag includes `no-bot`* → **Sí:** fin. Así, si el equipo toma la conversación, el automatismo se calla.
- **⏰ Bloque «¿En horario?»** (8:00-20:00, de lunes a viernes). Se usa donde pone ⏰:
  - **Opción 1, If/Else:** (*Current day of week* is Mon-Fri) **AND** (*Current time* between 08:00 and 19:59) → **Sí:** sigue · **No:** **Wait** → *time window* Mon-Fri 08:00-08:15 → sigue.
  - **Opción 2, si no hay día y hora en el If/Else:** una sola acción **Wait** → *time window* Mon-Fri 08:00-20:00.
- Variables en los textos: `{{contact.first_name}}` (por WhatsApp puede venir vacío, así que los saludos funcionan sin nombre), `{{contact.curso}}`, `{{contact.convocatoria}}` y `{{custom_values.…}}`.
- **Todo en *Draft*.** Para la prueba D se publican uno a uno, siempre con el filtro `prueba`, y se vuelven a dejar en *Draft*.

---

#### W1 · Entrada (10 min)

- **Nombre:** `CANCOMAR · 1 · Entrada`.
- **Triggers** (dos, en el mismo workflow), los dos con el filtro de prueba:
  - *Customer Replied* (canal SMS/WhatsApp), con *Add filters* → *Contact created* en los últimos 1 día, o el filtro de «contacto nuevo» que ofrezca. Si no hay filtro, If/Else al empezar: *Contact Tag includes `nuevo`* → **Sí:** fin (ya se le dio la bienvenida);
  - *Form Submitted* → el formulario de la web (A7), cuando exista.
- **Acciones:**
  1. **Add Tag** `nuevo` + la de origen: If/Else por trigger → formulario: `origen-web` · mensaje: `origen-whatsapp`. Y **Update Contact Field** `origen` = Web o WhatsApp.
  2. **Create/Update Opportunity** → embudo `CANCOMAR · Formación marítima`, etapa **Petición nueva**, nombre `{{contact.name}} · {{contact.curso}}`.
  3. If/Else `no-bot` (C5) → ⏰ **sin espera**, con dos ramas:
     - **En horario** → **Send SMS** (sale como WhatsApp):
       > ¡Hola{{contact.first_name}}! Soy {{custom_values.asistente_nombre}}, de {{custom_values.negocio_nombre}} 👋
       > Gracias por escribirnos. ¿Qué curso estás buscando? Si es una renovación, dime también cuándo te caduca el certificado.

       (En el editor: «Hola» + espacio + `{{contact.first_name}}`. Si el nombre viene vacío, queda «¡Hola !»: si
       pasa en la prueba, quita el nombre de este mensaje).
     - **Fuera de horario** → **Send SMS**:
       > ¡Hola! Gracias por escribir a {{custom_values.negocio_nombre}}. Ahora estamos fuera de horario. Te contestamos {{custom_values.horario_texto}}.
       > Si quieres, déjanos ya qué curso buscas y lo miramos a primera hora.
  4. **Update Opportunity** → **Contactado**.
- *Stop on response*: **OFF** (el propio trigger es una respuesta).

#### W2 · Cualificación (15 min)

El asistente (C4) hace las tres preguntas y rellena los campos. Este workflow actúa cuando ya se sabe la convocatoria.

- **Nombre:** `CANCOMAR · 2 · Cualificación` · **Trigger:** *Contact Changed* → campo **Convocatoria** (cambia o deja de estar vacío) · filtro de prueba.
- **Acciones:**
  1. **If/Else por `curso_familia`**: Actualización STCW → **Add Tag** `curso-actualizacion` · Formación inicial → `curso-basica` · Pesca → `curso-pesca` · Empresa → `curso-empresa` y `empresa`.
  2. **If/Else** «¿Hay fecha?»: *Convocatoria* **contains** «lista de espera» (o *is empty*):
     - **Sin fecha** → **Add Tag** `lista-espera` → **Update Opportunity** → **Esperando fecha / lista de espera** → If/Else `no-bot` → ⏰ → **Send SMS**:
       > Ahora mismo no hay fecha cerrada para {{contact.curso}}. Te apunto en la lista de espera y, en cuanto abramos convocatoria, te escribo de los primeros. ¿Te parece bien?
     - **Con fecha** → If/Else `no-bot` → ⏰ → **Send SMS**:
       > La próxima convocatoria de {{contact.curso}} es {{contact.convocatoria}}. ¿Quieres que te reserve plaza? Si me dices que sí, te explico los pasos para la matrícula.

       → **Add Task** a Inma: «{{contact.first_name}}: convocatoria propuesta ({{contact.curso}}, {{contact.convocatoria}}). Si confirma, poner `plaza-reservada`». Vence en 1 día.
- *Stop on response*: **OFF**. La conversación la sigue el asistente.

#### W3 · Seguimiento sin respuesta (15 min)

- **Nombre:** `CANCOMAR · 3 · Seguimiento` · **Trigger:** *Pipeline Stage Changed* → etapa **Contactado** · filtro de prueba · *Stop on response* **ON**.
- **Acciones:**
  1. **Wait** 24 h → If/Else `no-bot` → ⏰ → **Send SMS**:
     > Hola de nuevo 😊 Te escribo por si se te pasó mi mensaje. ¿Qué curso necesitas? Con eso te digo fechas y requisitos.
  2. **Wait** hasta el día 3 → **If/Else** *Email is not empty* → **Sí:** ⏰ → **Send Email** (asunto «Tu curso en {{custom_values.negocio_nombre}}»):
     > Hola:
     >
     > Hace unos días nos escribiste para informarte de un curso. Si nos dices cuál necesitas y cuándo te caduca el certificado, te contamos las próximas fechas en {{custom_values.sedes_texto}}.
     >
     > Puedes contestar a este email o escribirnos por WhatsApp. Atendemos {{custom_values.horario_texto}}.
     >
     > {{custom_values.persona_nombre}} · {{custom_values.negocio_nombre}} · {{custom_values.enlace_web}}
     > {{custom_values.direccion_postal}}

     **No:** sigue.
  3. **Wait** hasta el día 7 → If/Else `no-bot` → ⏰ → **Send SMS** (el último):
     > Te escribo por última vez para no molestarte. Si más adelante necesitas un curso o renovar un certificado, escríbenos por aquí y te ayudamos.
  4. **Wait** 3 días → **Add Tag** `sin-respuesta` → **Update Opportunity** → **Más adelante**.
- Como mucho **2 WhatsApp seguidos sin respuesta** después del primero. Nada fuera de 8:00-20:00.

#### W4 · Apertura de convocatoria (15 min)

**Cómo lo lanza el equipo:** primero escribe la fecha en el valor de la familia (*Settings → Custom Values →
`convocatoria_…`*). Después, en *Contacts*, filtra por etiquetas `lista-espera` + `curso-…`, **ordena por fecha
de creación, de la más antigua a la más reciente** (orden de llegada), selecciona y aplica **Bulk Actions → Add
Tag** `aviso-convocatoria`. Si la acción masiva ofrece *drip*, elige lotes de 1 cada 10 minutos.

- **Nombre:** `CANCOMAR · 4 · Convocatoria` · **Trigger:** *Contact Tag added* = `aviso-convocatoria` · filtro de prueba · *Allow re-entry* **ON** (cada convocatoria es una entrada nueva) · *Stop on response* **ON**.
- **Acciones:**
  1. **Drip Mode**: lotes de **1** cada **10 minutos**, que es un ritmo humano. Con Wazzap, **como mucho 20 al día**: si la lista es más larga, se lanza en varios días.
  2. ⏰ (los que caen fuera de horario esperan a las 8:00).
  3. If/Else `no-bot` → **If/Else por familia** (`curso-actualizacion` / `curso-basica` / `curso-pesca` / `curso-empresa`) → **Send SMS**, cada uno con su valor:
     > ¡Hola{{contact.first_name}}! Te escribo de {{custom_values.negocio_nombre}} porque estabas en la lista de espera de {{contact.curso}}. Ya hay fecha: {{custom_values.convocatoria_actualizacion}}. ¿Te reservo plaza?

     (En cada rama, cambia `convocatoria_actualizacion` por la de su familia).
  4. **Update Contact Field** `convocatoria` = el mismo texto → **Remove Tag** `aviso-convocatoria`.
- Quien conteste sí, el equipo le pone `plaza-reservada` (W6). La etiqueta `lista-espera` se quita al reservar.

#### W5 · Aviso a una persona (10 min)

- **Nombre:** `CANCOMAR · 5 · Pasar al equipo` · **Trigger:** *Contact Tag added* = `pide-persona` · filtro de prueba.
- **Acciones:**
  1. ⏰ **sin espera** → **Send SMS**:
     > Perfecto, se lo paso a {{custom_values.persona_nombre}}, del equipo. Te escribe {{custom_values.horario_equipo_texto}}.
  2. **Send Internal Notification → Email** a `{{custom_values.aviso_email}}`. Asunto: «{{contact.name}} quiere hablar con una persona». Cuerpo:
     > {{contact.name}} · {{contact.phone}}
     > Curso: {{contact.curso}} ({{contact.curso_familia}}) · Situación: {{contact.situacion}}
     > Certificado caduca: {{contact.certificado_caduca}} · Empresa: {{contact.empresa}} · Origen: {{contact.origen}}
     > Último mensaje: {{message.body}}
     > Abrir la conversación en el CRM y contestar desde ahí.
  3. **Add Tag** `no-bot`, para que el asistente se calle. El equipo se la quita al cerrar el tema. Así se cumple «si duda, pregunta; si no sabe, avisa al equipo».
  4. **Add Task** a Inma: «Contestar a {{contact.first_name}} (pide persona)», que vence hoy.
- **No** hay llamada automática.

#### W6 · Plaza reservada y matrícula (15 min)

- **Nombre:** `CANCOMAR · 6 · Matrícula` · **Triggers:** *Contact Tag added* = `plaza-reservada` **y** *Contact Tag added* = `matriculado` · filtro de prueba.
- **Acciones:** If/Else «¿`matriculado`?»
  - **No (plaza reservada)** → **Remove Tag** `lista-espera` → **Remove from Workflow** W3 → **Update Opportunity** → **Plaza reservada** → If/Else `no-bot` → ⏰ → **Send SMS**:
    > ¡Hecho, {{contact.first_name}}! Tienes plaza reservada en {{contact.curso}} ({{contact.convocatoria}}). {{custom_values.persona_nombre}} te escribe para cerrar la matrícula: datos, documentación y pago.

    → **Add Task** a Inma: «Cerrar matrícula de {{contact.first_name}}: datos, ficha y pago».
  - **Sí (matriculado)** → **Remove from Workflow** W3 y W4 → **Update Opportunity** → **Matriculado y pagado** → **Add Tag** `alumno` → **Update Contact Field** `fecha_matricula` = hoy → If/Else `no-bot` → ⏰ → **Send SMS**:
    > ¡Bienvenido/a a {{custom_values.negocio_nombre}}, {{contact.first_name}}! Ya estás matriculado/a en {{contact.curso}} ({{contact.convocatoria}}). Te mando el calendario del curso para que lo tengas a mano. Cualquier duda, escríbenos por aquí.

    → **If/Else** *Email is not empty*:
    - **Sí** → **Send Email** «Tu matrícula en {{contact.curso}}», con el calendario adjunto (PDF) y la dirección de la sede;
    - **No** → **Send SMS** con el **PDF del calendario adjunto** (Wazzap envía adjuntos; comprobarlo en D-6).

    El PDF de cada curso lo da el cliente.
- El título (`estado_titulo`) lo actualiza el equipo a mano en la ficha.

#### W7 · Renovación (10 min)

- **Nombre:** `CANCOMAR · 7 · Renovación` · **Trigger:** *Custom Date Reminder* (o *Date reminder*) → campo **Certificado caduca** → **150 días antes**, unos 5 meses, dentro de la ventana de 4 a 6 meses · filtro de prueba · *Allow re-entry* **ON** (cada 5 años).
- **Acciones:**
  1. **Add Tag** `renovacion-proxima` + `origen-renovacion` → **Create/Update Opportunity** → etapa **Renovación (5 años)**.
  2. If/Else `no-bot` → ⏰ → **Send SMS**:
     > Hola{{contact.first_name}}, te escribimos de {{custom_values.negocio_nombre}}. Tu certificado caduca el {{contact.certificado_caduca}}. Si quieres, te decimos las próximas fechas para renovarlo con tiempo. ¿Te las mando?
- Si no contesta, **no hay más mensajes**. Queda en la etapa Renovación para que el equipo lo vea.

### C6 · Plantilla (opcional, después de la prueba D)

Si CANCOMAR sale bien, vista de agencia → **Account Snapshots → Create new snapshot** → subcuenta CANCOMAR →
«Qualivo · Formación v1». Así el siguiente centro de formación arranca de aquí.

---

## D · Prueba punta a punta (Maikel, con su móvil como contacto `prueba`)

Antes: crea el contacto con tu móvil, ponle `prueba` y publica cada workflow solo durante su prueba. Para W3, W4 y
W7, acorta las esperas a minutos y después déjalas como estaban.

| # | Caso | Qué tiene que pasar |
|---|---|---|
| D-1 | Escribes «hola, quiero información» en horario | `nuevo` + `origen-whatsapp`, trato en Petición nueva → mensaje de bienvenida → Contactado |
| D-2 | Lo mismo fuera de horario (después de las 20:00 o en fin de semana) | Solo el mensaje de fuera de horario |
| D-3 | Respondes curso y fechas; el asistente (o tú a mano) pone `convocatoria` = «lista de espera» | `curso-…` + `lista-espera` → Esperando fecha + mensaje de lista de espera |
| D-4 | Pones `convocatoria` = una fecha | Mensaje con la convocatoria + tarea para Inma |
| D-5 | No contestas (esperas acortadas) | WhatsApp a las 24 h, email el día 3 **solo si hay email** y WhatsApp el día 7 → `sin-respuesta` y Más adelante. Contestas a mitad: se para |
| D-6 | `aviso-convocatoria` a 2 contactos `prueba` | Llegan de uno en uno (Drip), con la fecha de su familia |
| D-7 | `pide-persona` | Mensaje al interesado + email a `aviso_email` con el resumen + `no-bot` + tarea |
| D-8 | `plaza-reservada` y después `matriculado` (sin email) | Plaza reservada → Matriculado y pagado + bienvenida + PDF por WhatsApp |
| D-9 | `certificado_caduca` = dentro de 150 días | Aviso de renovación + `renovacion-proxima` + etapa Renovación |
| D-10 | Contacto **sin** `prueba` | **No le llega nada** |
| D-11 | Contacto con `prueba` + `no-bot` | **No le llega nada** (ni del asistente) |
| D-12 | Escribes tú desde *Conversations* a mitad de la conversación | El asistente no contesta después |

---

## Pendiente del cliente (para las pruebas del 9 al 11-dic)

| Qué | Quién | Para cuándo | Lo usa |
|---|---|---|---|
| Catálogo de cursos con su familia, requisitos y sede (o el enlace → `enlace_cursos`) | Inma | 9-dic | asistente, W2 |
| Próximas convocatorias con fechas, por familia | Inma | 9-dic | W2, W4 |
| PDF del calendario de cada curso | Inma | 9-dic | W6 |
| Hora exacta en la que atiende el equipo («por la mañana» → «de 8:00 a 14:00»?) | Inma | 9-dic | `horario_equipo_texto` |
| Email del centro para los avisos (sustituye al de pruebas) | Inma | activación | `aviso_email` |
| Dirección postal para el pie de los emails | Inma | 9-dic | `direccion_postal` |
| Formas de pago que aceptan | Inma | 9-dic | `forma_pago` |
| Números personales que el bot no debe contestar | Inma → Maikel (a mano, `no-bot`) | 9-dic | A6 |
| Móvil del centro delante para el QR de Wazzap (o empezar el Business Manager si se va a la API oficial) | Inma + Maikel | 9-dic | A5 |
| Emails de Inma, Silvia, Marta y Fico para crear los usuarios | Inma | 9-dic | A4 |
| Nombre del asistente (propuesta: Noa) y modo (propone o responde solo) | Inma | 11-dic | C4 |
| Quién pega el formulario en la web de WordPress | Inma | 11-dic | A7 |
| OK para quitar el filtro `prueba` | Maikel | 14-dic | todos |
