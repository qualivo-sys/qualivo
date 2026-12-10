# Dental Marín · bloques para Claude in Chrome

2-dic-2026 · Automatización. Sale de `ghl-montaje.md` (misma carpeta). Cada bloque **se pega solo** en Claude in
Chrome: lleva la subcuenta, lo que no se toca, los clics, los textos completos, el filtro `prueba`, que quede en
*Draft* y cuándo parar. Por eso las reglas se repiten en todos los bloques.

**Versión 2 (4-dic): un embudo y un número de WhatsApp por centro, en la misma subcuenta.** Patraix (Jesús) y Torrent tienen cada uno su embudo, su recepción y su WhatsApp; Carlos y Lorena ven los dos. El bloque 1 ya está hecho.

**Antes de pegar:** sesión abierta en `https://app.qualivo.io` como Maikel. Un bloque por conversación de Chrome, en
este orden: **1 (subcuenta) → 2 (embudo) → 3 (usuarios, solo cuando la clínica pase los emails) → 4.1 … 4.8**.
4.2 y 4.8 necesitan 4.4 y 4.7 creados para elegirlos en «Remove from Workflow»: si se hacen antes, se completa al final.

**Entre el bloque 1 y el 2:** Maikel crea en el entorno «Qualivo» `DENTALMARIN_GHL_API_KEY` (el token) y
`DENTALMARIN_GHL_LOCATION_ID` (el ID), y escribe «ya está» en el chat de Dental Marín. **El token nunca se pega en un
chat.** Automatización aplica por API valores, campos y etiquetas (parte B de `ghl-montaje.md`) antes de los workflows,
porque los bloques 4.x usan esos campos.

**Nada sale a pacientes:** todos los workflows llevan el filtro `prueba` y se quedan en *Draft*. Hasta que la clínica
firme el Anexo I (protección de datos) no se importa ni se escribe a ningún contacto real.

---

## Bloque 1 · Subcuenta y Private Integration

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear la subcuenta «Marín Clínica Dental» (sin plantilla, España, Europe/Madrid) y su Private Integration «Qualivo · web e Intelligence» con 16 permisos.

DÓNDE TRABAJAS
- Primero en la vista de agencia (solo para crear la subcuenta) y después SOLO dentro de la subcuenta nueva «Marín Clínica Dental».
- No entres en ninguna otra subcuenta.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

PASO 0 · COMPROBAR QUE NO EXISTE
1. Arriba a la izquierda, «Switch to Agency View» → menú «Sub-Accounts».
2. Busca «Marín». Si ya hay una subcuenta «Marín Clínica Dental», NO crees otra: entra en ella, salta al PASO 2 y avisa a Maikel de que ya existía.

PASO 1 · CREAR LA SUBCUENTA
3. «+ Create Sub-Account» → elige «Blank» / «Start from scratch». NO elijas ninguna plantilla (snapshot), tampoco «Qualivo · Reformas v1».
4. Rellena exactamente:
   - Business name: Marín Clínica Dental   (con tildes; el script de Automatización compara este nombre)
   - Country: Spain
   - Time zone: (GMT+01:00) Europe/Madrid
   - City: Valencia · Website: https://dentalmarin.es
   - Teléfono, email y dirección: déjalos vacíos aunque los pida como opcionales. Si alguno es obligatorio, PARA y pregunta a Maikel.
5. Si aparece cualquier aviso de coste, de plan o de pago, PARA y pregunta. Si no, «Save»/«Create».
6. Entra en la subcuenta nueva (Switch to sub-account → «Marín Clínica Dental»). Apunta su ID: está en la URL (/location/<ID>/) o en Settings → Business Profile. El ID NO es secreto: dáselo a Maikel al final.

PASO 2 · PRIVATE INTEGRATION (dentro de «Marín Clínica Dental», no en la agencia)
7. Comprueba que el selector de subcuenta dice «Marín Clínica Dental». Settings → «Private Integrations» → «Create new integration».
8. Name: Qualivo · web e Intelligence · Description: Montaje del CRM y lectura de métricas.
9. Marca EXACTAMENTE estos 16 permisos (scopes), ni uno más:
   - contacts.readonly · contacts.write
   - opportunities.readonly · opportunities.write
   - calendars.readonly · calendars/events.readonly · calendars.write
   - conversations.readonly · conversations/message.readonly
   - locations.readonly
   - locations/customValues.readonly · locations/customValues.write
   - locations/customFields.readonly · locations/customFields.write
   - locations/tags.readonly · locations/tags.write
10. «Create». GHL enseña el token UNA sola vez.
    - NO lo copies, NO lo leas en voz alta, NO lo escribas en este chat ni en ningún otro sitio.
    - Di a Maikel: «El token está en pantalla. Cópialo tú y pégalo en el entorno Qualivo como DENTALMARIN_GHL_API_KEY. No cierres esta ventana hasta haberlo pegado.»
    - Espera a que Maikel diga «copiado» antes de cerrar el aviso del token.

AL TERMINAR, DEVUELVE A MAIKEL
- ID de la subcuenta «Marín Clínica Dental» (para DENTALMARIN_GHL_LOCATION_ID).
- Si ya existía o la has creado tú, y captura de Settings → Business Profile (nombre, país y zona horaria).
- Lista de los 16 permisos tal como han quedado marcados.
- Confirma: no has copiado el token, no has usado plantilla, no has pagado ni borrado nada.
```

## Bloque 2 · Dos embudos, uno por centro

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: dejar un embudo por centro: renombrar «Marín · Pacientes nuevos» a «Marín · Patraix (Jesús)» y crear «Marín · Torrent», los dos con las mismas 8 etapas.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

PASOS
1. Menú izquierdo → «Opportunities» → pestaña «Pipelines».
2. Busca «Marín · Pacientes nuevos» (ya existe, con 8 etapas y un trato de prueba). Abre «Edit» (lápiz) y cambia SOLO el nombre a: Marín · Patraix (Jesús) → Save. No toques sus etapas.
3. «+ Create new pipeline» → nombre exacto: Marín · Torrent → añade con «+ Add stage», en este orden y con estos textos exactos:
       1. Petición nueva
       2. Contactado
       3. Cita agendada
       4. Vino a primera visita
       5. Presupuesto entregado
       6. Aceptado
       7. Más adelante
       8. Perdido
     → «Create»/«Save».
4. Visibilidad: si el embudo tiene una opción de qué usuarios lo ven («Visible to» / «Pipeline visibility»), apúntala pero NO la cambies todavía: los usuarios aún no existen.
5. Si GHL ha creado un embudo de ejemplo, déjalo como está (no lo borres).

AL TERMINAR, DEVUELVE A MAIKEL
- Nombres de los dos embudos y la lista de etapas de cada uno, tal como se ven en pantalla.
- Si existe la opción de visibilidad por usuario y dónde está.
- Confirma: no has borrado, no has pagado, no has enviado nada.
```

## Bloque 3 · Usuarios (sin invitar)

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: preparar los 4 usuarios de la clínica SIN enviar ninguna invitación. Si crear un usuario envía un email automático, no lo crees.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

DATOS: los emails de los usuarios NO están en este documento. Pídeselos a Maikel en este chat de Chrome cuando los necesites. Si no los tiene, PARA: este bloque se hace cuando la clínica los pase.

USUARIOS
| Usuario | Role | Permisos |
| Carlos Cuevas (dirección) | User | Todo lo de Contacts, Conversations, Opportunities, Tasks, Dashboard y Reporting. |
| Lorena (coordinación) | User | Contacts, Conversations, Opportunities, Tasks, Dashboard. |
| Recepción Patraix | User | Contacts, Conversations, Opportunities, Tasks. Activa «Only assigned data» (solo ve lo asignado). |
| Recepción Torrent | User | Contacts, Conversations, Opportunities, Tasks. Activa «Only assigned data». |
Nadie es Admin. Sin acceso a Settings, Marketing, Payments, Sites ni Automation.

PASOS (por cada usuario)
1. Settings → «My Staff» (o «Team») → «+ Add Employee».
2. Antes de guardar, mira si hay una opción del tipo «Send invite / Send welcome email / Notify user». Si la hay, DESMÁRCALA.
3. Si no hay forma de crear el usuario sin que GHL le mande un email, NO pulses «Save»: cancela, apúntalo y PARA. Lo hará Maikel el día de la formación.
4. Rellena nombre, email (te lo da Maikel), Role = User y los permisos de la tabla. Contraseña: no la pongas tú; si es obligatoria, PARA y pregunta.
5. Save solo si en el paso 2 has podido desactivar el envío.

AL TERMINAR, DEVUELVE A MAIKEL
- Qué usuarios has creado y cuáles no, y por qué.
- Si GHL permite crear usuarios sin enviar invitación (sí/no) y dónde está esa opción.
- Confirma: no has enviado invitaciones ni emails, no has borrado ni pagado nada.
```

## Bloque 4.1 · Marín · 1 · Entrada

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que recibe cada petición nueva (formulario de Meta, formulario web o WhatsApp), le abre un trato, avisa a la clínica y contesta por WhatsApp en minutos.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 1 · Entrada
3. Save.

TRIGGERS (los que la interfaz permita, en el mismo workflow; cada uno con el FILTRO DE PRUEBA)
4. «Add New Trigger» → «Facebook Lead Form Submitted». Si pide conectar Facebook o no hay formularios, NO conectes nada: no añadas este trigger y apúntalo (la página se conecta más adelante). Nombre: «Formulario Meta».
5. «Add New Trigger» → «Customer Replied» (canal SMS, y WhatsApp si aparece). Nombre: «Escribe por WhatsApp».
6. «Add New Trigger» → «Form Submitted». Si no hay formularios, déjalo sin elegir o, si no deja guardar, no lo añadas y apúntalo. Nombre: «Formulario web».

ACCIONES
7. «If/Else» con el nombre «¿Ya tenía bienvenida?»: rama «Sí» = Contact Tag includes «nuevo» → fin. Rama None → sigue.
8. «Add Contact Tag» → nuevo. Después «If/Else» con el nombre «¿Por dónde entra?»:
   - «Meta»: el trigger es «Formulario Meta» → «Add Contact Tag» origen-meta · «Update Contact Field» Origen = Meta formulario
   - «Web»: el trigger es «Formulario web» → «Add Contact Tag» origen-web · Origen = Web
   - None (WhatsApp) → «Add Contact Tag» origen-whatsapp · Origen = WhatsApp
   (Si no se puede distinguir por trigger, pon solo origen-whatsapp / Origen = WhatsApp y apúntalo.)
9. «If/Else» con el nombre «Sede» (cada campaña y cada formulario de Meta va asociado a su centro y rellena el campo Sede):
   - «Patraix» = campo Sede is Patraix → «Add Contact Tag» sede-patraix → «Create/Update Opportunity»: Pipeline = Marín · Patraix (Jesús) · Stage = Petición nueva · Opportunity name = {{contact.name}} · {{contact.tratamiento}} · Status = Open · «Allow duplicate opportunities» = OFF → «Assign To User» = Recepción Patraix (si el usuario aún no existe, deja la acción sin usuario y apúntalo).
   - «Torrent» = campo Sede is Torrent → «Add Contact Tag» sede-torrent → lo mismo con Pipeline = Marín · Torrent y «Assign To User» = Recepción Torrent.
   - None (sin sede: escribió por WhatsApp sin campaña) → si entró por el número de un centro y la interfaz deja saberlo, usa esa sede; si no, «Add Task» → «Asignar centro a {{contact.first_name}}» para Lorena, sin trato todavía.
10. (Quitado: el trato se crea en el paso 9, en el embudo de su centro.)
11. «Send Internal Notification» → «Email» → To: «Custom email» = {{custom_values.aviso_email}} (inserta el custom value; NO escribas una dirección) · Subject: Nueva petición: {{contact.name}} ({{contact.sede}}) · cuerpo exacto:
{{contact.name}} · {{contact.phone}}
Tratamiento: {{contact.tratamiento}} · Sede: {{contact.sede}} · Prefiere: {{contact.cuando_puede}} · Financiación: {{contact.interes_financiacion}}
Origen: {{contact.origen}}
Ya le hemos escrito por WhatsApp. Abrir la conversación en el CRM para darle cita.
12. Bloque «¿Lo lleva una persona?».
13. ⏰ SIN ESPERA:
   - Rama «En horario» → «Send SMS» con este texto exacto:
¡Hola {{contact.first_name}}! 👋 Te escribimos de {{custom_values.negocio_nombre}}. Hemos recibido tu solicitud.
Para darte cita para la primera visita, ¿te viene mejor por la mañana o por la tarde? ¿Y en qué centro, Patraix o Torrent?
   - Rama None (fuera de horario) → «Send SMS» con este texto exacto:
¡Hola! Gracias por escribir a {{custom_values.negocio_nombre}}. Ahora mismo estamos fuera de horario y te contestamos en cuanto abramos.
Si quieres, dinos ya si te viene mejor por la mañana o por la tarde, y en qué centro (Patraix o Torrent), y lo miramos a primera hora.
14. → ETAPA: Contactado (bloque «ETAPA SEGÚN SEDE»).
NO pongas precios, ofertas ni promesas de resultado en ningún mensaje.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = OFF · Stop on response = OFF (el propio trigger es una respuesta). Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 1 · Entrada» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Qué triggers has podido añadir (Meta, WhatsApp, formulario web) y cuáles no.
- Si «Send Internal Notification» admite el custom value como destinatario.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.2 · Marín · 2 · Cita agendada

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que confirma la cita cuando recepción escribe la fecha de la primera visita en la ficha.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 2 · Cita agendada
3. Save.

TRIGGER
4. «Add New Trigger» → «Contact Changed» → campo «Fecha cita» has changed / is not empty. FILTRO DE PRUEBA. Nombre: «Cambia la fecha de cita».

ACCIONES
5. «Remove from Workflow» → Marín · 4 · Sin respuesta (si aún no existe, deja la acción sin elegir y apúntalo).
6. → ETAPA: Cita agendada (bloque «ETAPA SEGÚN SEDE»).
7. Bloque «¿Lo lleva una persona?».
8. ⏰ SIN ESPERA (en las dos ramas el mismo texto) → «Send SMS» con este texto exacto:
¡Hecho, {{contact.first_name}}! Te esperamos el {{contact.fecha_cita}} a las {{contact.hora_cita}} en {{custom_values.negocio_nombre}} {{contact.sede}}.
Si te surge algo, escríbenos por aquí y lo cambiamos sin problema.
9. «If/Else» con el nombre «¿Tiene email?»: rama «Sí» = Email is not empty → «If/Else» «Sede»:
   - «Patraix» (campo Sede is Patraix) → «Send Email»: Subject = Tu primera visita en {{custom_values.negocio_nombre}} · cuerpo exacto:
Hola, {{contact.first_name}}:

Tu primera visita está confirmada para el {{contact.fecha_cita}} a las {{contact.hora_cita}}.

Dónde: {{custom_values.sede_patraix_nombre}} · {{custom_values.sede_patraix_direccion}}
Qué traer: tu DNI y, si las tienes, radiografías recientes.

Si necesitas cambiarla, contesta a este email o escríbenos por WhatsApp.

{{custom_values.negocio_nombre}} · Registro sanitario {{custom_values.registro_sanitario_patraix}}
   - «Torrent» → el mismo email cambiando sede_patraix_nombre, sede_patraix_direccion y registro_sanitario_patraix por sede_torrent_nombre, sede_torrent_direccion y registro_sanitario_torrent.
   - None → sin email.
   Si «Send Email» pide configurar un dominio o remitente, NO lo configures: guarda la acción como esté y avisa.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON (cada cita nueva vuelve a entrar) · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 2 · Cita agendada» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Cómo has filtrado el cambio de «Fecha cita» en el trigger.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.3 · Marín · 3 · Recordatorio de cita

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que recuerda la cita el día antes y pide confirmarla con un toque.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 3 · Recordatorio de cita
3. Save.

TRIGGER
4. «Add New Trigger» → «Custom Date Reminder» (o «Date Reminder» con campo personalizado) → Custom field = «Fecha cita» · «Before» = 1 day · hora 10:00 si la pide. FILTRO DE PRUEBA. Nombre: «Día antes de la cita».

ACCIONES
5. Bloque «¿Lo lleva una persona?».
6. ⏰ (con espera) → «Send SMS» con este texto exacto:
Hola {{contact.first_name}} 😊 Te recordamos tu primera visita de mañana a las {{contact.hora_cita}} en {{custom_values.negocio_nombre}} {{contact.sede}}.
¿Nos confirmas? Responde SÍ para confirmar o CAMBIAR si te viene mal y te buscamos otro hueco.
7. «Wait» → «Wait for reply» (o «Contact reply») con tiempo máximo 6 hours.
   - Si contesta: «If/Else» «¿Confirma?»: el último mensaje contiene «sí» o «si» → «Add Contact Tag» cita-confirmada. Si no lo contiene → «Add Contact Tag» pide-persona (W6 avisa a recepción).
   - Si no contesta en 6 h: «Add Task» → Title = Llamar a {{contact.first_name}} para confirmar la cita de mañana · Due = hoy.
   (Si «Wait for reply» no existe, pon solo la tarea y apúntalo.)
El recordatorio de 2 horas antes NO se monta aquí: la ficha solo guarda la fecha. Se añade cuando conectemos la agenda de Clinic.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 3 · Recordatorio de cita» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Nombre exacto del trigger de fecha que ofrece la interfaz y si existe «Wait for reply».
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.4 · Marín · 4 · Sin respuesta

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que insiste con calma a quien no contesta al primer WhatsApp: como mucho 2 mensajes más y un email, y lo pasa a «Más adelante».

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 4 · Sin respuesta
3. Save.

TRIGGER
4. «Add New Trigger» → «Pipeline Stage Changed» → Pipeline = Marín · Patraix (Jesús) · Stage = Contactado. FILTRO DE PRUEBA. Nombre: «Patraix · Contactado».
4b. Otro trigger igual con Pipeline = Marín · Torrent. Nombre: «Torrent · Contactado».

ACCIONES
5. «Wait» → 1 day.
6. Bloque «¿Lo lleva una persona?» → ⏰ (con espera) → «Send SMS» con este texto exacto:
Hola de nuevo 😊 Te escribimos por si se te pasó nuestro mensaje. ¿Te buscamos un hueco para la primera visita? Dinos si te viene mejor mañana o tarde.
7. «Wait» → 2 days (día 3).
8. «If/Else» «¿Tiene email?»: rama «Sí» = Email is not empty → ⏰ (con espera) → «Send Email»: Subject = Tu primera visita en {{custom_values.negocio_nombre}} · cuerpo exacto:
Hola:

Hace unos días nos pediste información. Si quieres, te damos cita para una primera visita en {{custom_values.sedes_texto}}: el doctor te explica las opciones con calma y sin compromiso.

Contesta a este email o escríbenos por WhatsApp y te buscamos un hueco.

{{custom_values.persona_nombre}} · {{custom_values.negocio_nombre}} · {{custom_values.enlace_web}}
{{custom_values.direccion_postal}}
   Rama None: sigue.
9. «Wait» → 4 days (día 7).
10. Bloque «¿Lo lleva una persona?» → ⏰ (con espera) → «Send SMS» con este texto exacto (el último):
Te escribimos por última vez para no molestarte. Si más adelante quieres venir a vernos, escríbenos por aquí y te damos cita.
11. «Wait» → 3 days → «Add Contact Tag» sin-respuesta → ETAPA: Más adelante (bloque «ETAPA SEGÚN SEDE»).
NO añadas más mensajes.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = OFF · Stop on response = ON (si contesta, sale del workflow). Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 4 · Sin respuesta» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Si «Send Email» ha pedido configurar dominio o remitente (no lo configures).
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.5 · Marín · 5 · No vino

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que, cuando recepción marca que el paciente no vino, le ofrece otro día una sola vez y avisa a recepción.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 5 · No vino
3. Save.

TRIGGER
4. «Add New Trigger» → «Contact Tag» → «Tag added» = no-vino. FILTRO DE PRUEBA. Nombre: «No vino».

ACCIONES
5. Bloque «¿Lo lleva una persona?» → ⏰ (con espera) → «Send SMS» con este texto exacto:
Hola {{contact.first_name}}, hoy te echamos de menos en {{custom_values.negocio_nombre}}. ¿Todo bien? Si quieres, te buscamos otro día para la primera visita. ¿Te viene mejor mañana o tarde?
6. «Add Task» → Title = {{contact.first_name}} no vino: darle otra cita · Due in = 1 day.
7. «Remove Contact Tag» → no-vino (así se puede volver a usar).
Un solo mensaje. Si no contesta, lo lleva recepción.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = ON. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 5 · No vino» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.6 · Marín · 6 · Pasar al equipo

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que avisa a una persona de la clínica cuando el paciente lo pide o pregunta por la financiación, y calla los automatismos.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 6 · Pasar al equipo
3. Save.

TRIGGERS (dos)
4. «Add New Trigger» → «Contact Tag» → «Tag added» = pide-persona · FILTRO DE PRUEBA · nombre «Pide persona».
5. «Add New Trigger» → «Contact Tag» → «Tag added» = pregunta-financiacion · FILTRO DE PRUEBA · nombre «Pregunta financiación».

ACCIONES
6. «If/Else» con el nombre «¿Financiación?»: rama «Sí» = Contact Tag includes pregunta-financiacion.
   - Rama «Sí» → ⏰ SIN ESPERA (el mismo texto en las dos ramas) → «Send SMS» con este texto exacto:
Perfecto. Para explicarte bien la financiación te llama {{custom_values.persona_nombre}}, del equipo. ¿A qué hora te viene mejor que te llamemos?
   - Rama None → ⏰ SIN ESPERA → «Send SMS» con este texto exacto:
Perfecto, se lo pasamos a {{custom_values.persona_nombre}}, del equipo, que te escribe enseguida.
7. «Send Internal Notification» → «Email» → To = {{custom_values.aviso_email}} (custom value) · Subject: {{contact.name}} quiere hablar con una persona · cuerpo exacto:
{{contact.name}} · {{contact.phone}}
Tratamiento: {{contact.tratamiento}} · Sede: {{contact.sede}} · Financiación: {{contact.interes_financiacion}}
Último mensaje: {{message.body}}
Abrir la conversación en el CRM y contestar desde ahí.
8. «Add Contact Tag» → no-bot (el equipo la quita al cerrar el tema).
9. «Add Task» → Title = Contestar a {{contact.first_name}} (pide persona o financiación) · Due = hoy (0 days).
NO añadas llamadas automáticas.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = ON · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 6 · Pasar al equipo» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.7 · Marín · 7 · Presupuesto

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que hace el seguimiento del presupuesto entregado: día 1, día 3 y día 7, y lo pasa a «Más adelante» si no hay respuesta.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 7 · Presupuesto
3. Save.

TRIGGER
4. «Add New Trigger» → «Pipeline Stage Changed» → Pipeline = Marín · Patraix (Jesús) · Stage = Presupuesto entregado. FILTRO DE PRUEBA. Nombre: «Patraix · Presupuesto».
4b. Otro trigger igual con Pipeline = Marín · Torrent. Nombre: «Torrent · Presupuesto».

ACCIONES
5. «Add Contact Tag» → presupuesto-pendiente · «Update Contact Field» → Estado presupuesto = Pendiente.
6. «Wait» → 1 day → Bloque «¿Lo lleva una persona?» → ⏰ (con espera) → «Send SMS» con este texto exacto:
Hola {{contact.first_name}}. Ayer el doctor te explicó el tratamiento. ¿Te ha quedado alguna duda con el presupuesto o con la financiación? Estamos aquí para lo que necesites.
7. «Wait» → 2 days (día 3) → Bloque «¿Lo lleva una persona?» → ⏰ → «Send SMS» con este texto exacto:
Hola de nuevo, {{contact.first_name}} 😊 Si quieres, te llamamos y repasamos juntos el presupuesto o las opciones de pago. ¿Te viene bien?
8. «Wait» → 4 days (día 7) → Bloque «¿Lo lleva una persona?» → ⏰ → «Send SMS» con este texto exacto (el último):
Te escribimos por última vez sobre tu presupuesto para no molestarte. Cuando quieras retomarlo, escríbenos por aquí y lo vemos.
9. «Add Task» → Title = Llamar a {{contact.first_name}}: presupuesto sin respuesta (día 7) · Due = hoy.
10. «Wait» → 3 days → ETAPA: Más adelante (bloque «ETAPA SEGÚN SEDE»).
Si el paciente contesta en cualquier momento, sale del workflow (Stop on response) y lo lleva recepción.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = OFF · Stop on response = ON. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 7 · Presupuesto» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```

## Bloque 4.8 · Marín · 8 · Aceptado

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que cierra el seguimiento cuando el paciente acepta el presupuesto.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental».
- Antes de empezar, pregunta a Maikel el ID de la subcuenta (lo devolvió el bloque 1; no es secreto) y abre: https://app.qualivo.io/v2/location/<ID>/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/<ID>/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental». Si no, PARA y avisa.

QUÉ NO PUEDES TOCAR
- Ninguna otra subcuenta: ni «Qualivo» (bHGMuZEGUESZmVoNv9HT), ni CANCOMAR, ni Aula Inmobiliaria, ni Al Milímetro, ni Escola Aeronàutica. La vista de agencia (Agency View), solo en el bloque 1.
- En «Marín Clínica Dental»: no cambies los Custom Values, los Custom Fields ni las etiquetas (los monta Automatización por API). Si algo falta, no lo crees: apúntalo y avisa.
- No conectes, instales ni desconectes integraciones (Wazzap, WhatsApp, LC Phone, Facebook, Stripe, email…), ni toques Settings → Phone Numbers.
- No importes contactos ni subas listas. No envíes nada a nadie: no uses «Test workflow», «Send test», «Test SMS/Email» ni Conversations.
- No escribas datos de pacientes en ningún sitio.

PARA Y PREGUNTA A MAIKEL (no lo resuelvas tú) si:
- algo pide BORRAR (Delete, Remove, Archive o Trash de un workflow, contacto, campo, etiqueta, embudo, etapa, usuario…). «Remove Tag» y «Remove from Workflow» como ACCIONES dentro de un workflow sí están permitidas;
- algo pide PAGAR o una tarjeta: comprar un número, recargar saldo (wallet/credits), Upgrade, Subscribe, Buy, Add payment method, o un aviso de que la subcuenta tiene coste;
- la interfaz pide publicar, activar o «Turn on» para poder guardar;
- algo va a enviar un email o una invitación a alguien;
- un menú o una opción no coincide con lo que se describe aquí y la alternativa no es evidente. Describe lo que ves y espera.

CÓMO DEBE QUEDAR — GUARDADO Y SIN PUBLICAR
- Pulsa «Save» con frecuencia. El interruptor de arriba a la derecha tiene que quedar en «Draft». NUNCA pulses «Publish».
- Si GHL avisa de que no hay número o proveedor de SMS configurado al añadir «Send SMS», acepta el aviso y sigue: el canal de WhatsApp se conecta más adelante. No compres nada.
- Al terminar, abre Automation → Workflows y comprueba que el workflow aparece con el estado «Draft».

FILTRO DE PRUEBA (obligatorio en cada trigger)
- En cada trigger: «Add filters» → «Has tag» (o «Contact Tag · Includes») = prueba  Y  «Doesn't have tag» (o «Contact Tag · Does not include») = no-bot.
- Si un trigger no deja filtrar por etiqueta, pon como primera acción un «If/Else» llamado «¿Prueba?»: rama Sí = Contact Tag includes «prueba» AND Contact Tag does not include «no-bot» → sigue; rama None/No → sin acciones (fin).

BLOQUE ⏰ «¿En horario?» (lunes a viernes, 9:00 a 20:00, Europe/Madrid; se ajusta cuando la clínica dé su horario). Donde ponga ⏰, monta la primera opción que permita la interfaz:
- Opción 1: acción «If/Else» con el nombre «¿En horario?». Rama «En horario»: (Current day of week is Monday, Tuesday, Wednesday, Thursday or Friday) AND (Current time is between 09:00 and 19:59). Rama None: acción «Wait» → «Time window» (o «Advanced window»): días Mon–Fri, de 09:00 a 09:15 → y después continúa con lo mismo que la rama «En horario».
- Opción 2, si el If/Else no ofrece día y hora: una sola acción «Wait» → «Time window»: días Mon–Fri, de 09:00 a 20:00. Apunta que has usado la opción 2.
Donde ponga «⏰ SIN ESPERA» no se espera: rama «En horario» → un mensaje, rama None → otro mensaje (te los doy los dos).

BLOQUE «ETAPA SEGÚN SEDE» (donde ponga «→ ETAPA: X»): acción «If/Else» con el nombre «Sede»: rama «Patraix» = Contact Tag includes sede-patraix → «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X · rama «Torrent» = Contact Tag includes sede-torrent → «Update Opportunity» → Pipeline «Marín · Torrent» · Stage = X · rama None → sin acción.

NÚMERO DE WHATSAPP POR SEDE: cada centro tiene su número. En cada «Send SMS», si la acción deja elegir el número de origen («From number»), pon una rama «Sede» (como la de arriba) y en cada una el mismo texto con el número de su centro. Si no deja elegirlo, deja el número por defecto y apúntalo: se ajusta al conectar los dos números.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 8 · Aceptado
3. Save.

TRIGGER
4. «Add New Trigger» → «Contact Tag» → «Tag added» = aceptado. FILTRO DE PRUEBA. Nombre: «Acepta el presupuesto».

ACCIONES
5. «Remove from Workflow» → Marín · 4 · Sin respuesta y Marín · 7 · Presupuesto (si no existen aún, deja la acción sin elegir y apúntalo).
6. «Remove Contact Tag» → presupuesto-pendiente · «Update Contact Field» → Estado presupuesto = Aceptado.
7. → ETAPA: Aceptado (bloque «ETAPA SEGÚN SEDE»), con Status = Won si lo pide.
8. Bloque «¿Lo lleva una persona?» → ⏰ (con espera) → «Send SMS» con este texto exacto:
¡Gracias por tu confianza, {{contact.first_name}}! Ya tienes todo en marcha con {{custom_values.negocio_nombre}}. Cualquier duda antes de empezar, escríbenos por aquí.
NO pidas reseñas en este workflow: se piden al terminar el tratamiento, no al aceptarlo.

PESTAÑA «Settings» DEL WORKFLOW: Time zone = Europe/Madrid (o «Account time zone» si ya es Europe/Madrid) · Allow re-entry = OFF · Stop on response = OFF. Save.

AL TERMINAR, DEVUELVE A MAIKEL
- «Marín · 8 · Aceptado» guardado en Draft (sí/no) y captura del lienzo completo.
- Qué opción de ⏰ has usado (1 o 2), si aplica.
- Cualquier paso que no hayas podido hacer tal cual, y qué has visto en su lugar.
- Confirma: no has publicado, no has borrado, no has pagado, no has enviado ni invitado a nadie.
```
