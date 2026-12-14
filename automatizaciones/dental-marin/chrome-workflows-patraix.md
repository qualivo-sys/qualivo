# Dental Marín · Patraix (Jesús) · workflows para Claude in Chrome

14-dic-2026 · versión 3: **una subcuenta por centro**. Este documento es para la subcuenta «Marín Clínica Dental · Patraix» (ID `Dm2RU0ECBZ6yPbv6026P`), con su embudo «Marín · Patraix (Jesús)» y su WhatsApp (Wazzap, ya conectado). La otra sede tiene su propio documento.

Subcuenta, embudo, campos, etiquetas y valores ya están hechos. Aquí solo van los workflows. **Pega cada bloque solo**, en una conversación nueva de Chrome, en este orden: 4.1 … 4.8 (4.2 y 4.8 eligen 4.4 y 4.7 en «Remove from Workflow»: si aún no existen, se completa al final).

**Nada sale a pacientes:** todos llevan el filtro `prueba` y se quedan en *Draft*. No se publica nada hasta probarlo y hasta que la clínica firme el Anexo I.

---

## Bloque 4.1 · Marín · 1 · Entrada

```text
ERES: un asistente que configura GoHighLevel (marca blanca «Qualivo», https://app.qualivo.io) en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: crear el workflow que recibe cada petición nueva (formulario de Meta, formulario web o WhatsApp), le abre un trato, avisa a la clínica y contesta por WhatsApp en minutos.

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 1 · Entrada
3. Save.

TRIGGERS (los que la interfaz permita, en el mismo workflow; cada uno con el FILTRO DE PRUEBA)
4. «Add New Trigger» → «Facebook Lead Form Submitted». Si pide conectar Facebook o no hay formularios, NO conectes nada: no añadas este trigger y apúntalo (la página se conecta más adelante). Nombre: «Formulario Meta». IMPORTANTE: la página de Facebook es la misma para las dos clínicas. En este trigger añade el filtro «Form» / «Formulario» = SOLO los formularios cuyo nombre contenga «Patraix». Si todavía no hay formularios de Patraix, deja el filtro anotado y apúntalo (se crean con las campañas).
5. «Add New Trigger» → «Customer Replied» (canal SMS, y WhatsApp si aparece). Nombre: «Escribe por WhatsApp».
6. «Add New Trigger» → «Form Submitted». Si no hay formularios, déjalo sin elegir o, si no deja guardar, no lo añadas y apúntalo. Nombre: «Formulario web».

ACCIONES
7. «If/Else» con el nombre «¿Ya tenía bienvenida?»: rama «Sí» = Contact Tag includes «nuevo» → fin. Rama None → sigue.
8. «Add Contact Tag» → nuevo. Después «If/Else» con el nombre «¿Por dónde entra?»:
   - «Meta»: el trigger es «Formulario Meta» → «Add Contact Tag» origen-meta · «Update Contact Field» Origen = Meta formulario
   - «Web»: el trigger es «Formulario web» → «Add Contact Tag» origen-web · Origen = Web
   - None (WhatsApp) → «Add Contact Tag» origen-whatsapp · Origen = WhatsApp
   (Si no se puede distinguir por trigger, pon solo origen-whatsapp / Origen = WhatsApp y apúntalo.)
9. «Add Contact Tag» → sede-patraix · «Update Contact Field» → Sede = Patraix → «Create/Update Opportunity»: Pipeline = Marín · Patraix (Jesús) · Stage = Petición nueva · Opportunity name = {{contact.name}} · {{contact.tratamiento}} · Status = Open · «Allow duplicate opportunities» = OFF → «Assign To User» = Recepción Patraix (si el usuario aún no existe, deja la acción sin usuario y apúntalo).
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
Para darte cita para la primera visita, ¿te viene mejor por la mañana o por la tarde?
   - Rama None (fuera de horario) → «Send SMS» con este texto exacto:
¡Hola! Gracias por escribir a {{custom_values.negocio_nombre}}. Ahora mismo estamos fuera de horario y te contestamos en cuanto abramos.
Si quieres, dinos ya si te viene mejor por la mañana o por la tarde, y lo miramos a primera hora.
14. → ETAPA: Contactado (bloque «ETAPA»).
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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 2 · Cita agendada
3. Save.

TRIGGER
4. «Add New Trigger» → «Contact Changed» → campo «Fecha cita» has changed / is not empty. FILTRO DE PRUEBA. Nombre: «Cambia la fecha de cita».

ACCIONES
5. «Remove from Workflow» → Marín · 4 · Sin respuesta (si aún no existe, deja la acción sin elegir y apúntalo).
6. → ETAPA: Cita agendada (bloque «ETAPA»).
7. Bloque «¿Lo lleva una persona?».
8. ⏰ SIN ESPERA (en las dos ramas el mismo texto) → «Send SMS» con este texto exacto:
¡Hecho, {{contact.first_name}}! Te esperamos el {{contact.fecha_cita}} a las {{contact.hora_cita}} en {{custom_values.negocio_nombre}} {{contact.sede}}.
Si te surge algo, escríbenos por aquí y lo cambiamos sin problema.
9. «If/Else» con el nombre «¿Tiene email?»: rama «Sí» = Email is not empty → «Send Email»: Subject = Tu primera visita en {{custom_values.negocio_nombre}} · cuerpo exacto:
Hola, {{contact.first_name}}:

Tu primera visita está confirmada para el {{contact.fecha_cita}} a las {{contact.hora_cita}}.

Dónde: {{custom_values.sede_patraix_nombre}} · {{custom_values.sede_patraix_direccion}}
Qué traer: tu DNI y, si las tienes, radiografías recientes.

Si necesitas cambiarla, contesta a este email o escríbenos por WhatsApp.

{{custom_values.negocio_nombre}} · Registro sanitario {{custom_values.registro_sanitario_patraix}}
   Rama None → sin email.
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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 4 · Sin respuesta
3. Save.

TRIGGER
4. «Add New Trigger» → «Pipeline Stage Changed» → Pipeline = Marín · Patraix (Jesús) · Stage = Contactado. FILTRO DE PRUEBA. Nombre: «Contactado».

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
11. «Wait» → 3 days → «Add Contact Tag» sin-respuesta → ETAPA: Más adelante (bloque «ETAPA»).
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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

BLOQUE «¿Lo lleva una persona?» (antes de cada envío): acción «If/Else» con ese nombre. Rama «Sí»: Contact Tag includes «no-bot» → sin acciones (fin). Rama None → sigue con lo que viene después.

CREAR EL WORKFLOW
1. Menú izquierdo → «Automation» → «Workflows» → «+ Create Workflow» → «Start from Scratch».
2. Arriba a la izquierda, haz clic en el nombre («New Workflow…») y escribe exactamente: Marín · 7 · Presupuesto
3. Save.

TRIGGER
4. «Add New Trigger» → «Pipeline Stage Changed» → Pipeline = Marín · Patraix (Jesús) · Stage = Presupuesto entregado. FILTRO DE PRUEBA. Nombre: «Presupuesto».

ACCIONES
5. «Add Contact Tag» → presupuesto-pendiente · «Update Contact Field» → Estado presupuesto = Pendiente.
6. «Wait» → 1 day → Bloque «¿Lo lleva una persona?» → ⏰ (con espera) → «Send SMS» con este texto exacto:
Hola {{contact.first_name}}. Ayer el doctor te explicó el tratamiento. ¿Te ha quedado alguna duda con el presupuesto o con la financiación? Estamos aquí para lo que necesites.
7. «Wait» → 2 days (día 3) → Bloque «¿Lo lleva una persona?» → ⏰ → «Send SMS» con este texto exacto:
Hola de nuevo, {{contact.first_name}} 😊 Si quieres, te llamamos y repasamos juntos el presupuesto o las opciones de pago. ¿Te viene bien?
8. «Wait» → 4 days (día 7) → Bloque «¿Lo lleva una persona?» → ⏰ → «Send SMS» con este texto exacto (el último):
Te escribimos por última vez sobre tu presupuesto para no molestarte. Cuando quieras retomarlo, escríbenos por aquí y lo vemos.
9. «Add Task» → Title = Llamar a {{contact.first_name}}: presupuesto sin respuesta (día 7) · Due = hoy.
10. «Wait» → 3 days → ETAPA: Más adelante (bloque «ETAPA»).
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

DÓNDE TRABAJAS — SOLO en la subcuenta «Marín Clínica Dental · Patraix».
- Antes de empezar, abre: https://app.qualivo.io/v2/location/Dm2RU0ECBZ6yPbv6026P/dashboard
- Antes de cada paso, comprueba que la URL contiene /location/Dm2RU0ECBZ6yPbv6026P/ y que el selector de subcuenta (arriba a la izquierda) dice «Marín Clínica Dental · Patraix». Si no, PARA y avisa.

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

BLOQUE «ETAPA» (donde ponga «→ ETAPA: X»): acción «Update Opportunity» → Pipeline «Marín · Patraix (Jesús)» · Stage = X. Esta subcuenta solo tiene ese embudo.

WHATSAPP: esta subcuenta tiene un solo número, el de Patraix (Jesús), ya conectado con Wazzap. En cada «Send SMS» / WhatsApp deja el número por defecto de la subcuenta.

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
7. → ETAPA: Aceptado (bloque «ETAPA»), con Status = Won si lo pide.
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
