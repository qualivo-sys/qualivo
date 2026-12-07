# CANCOMAR · conectar la web al CRM (bloques para Claude in Chrome)

7-dic-2026 · Integraciones. Hace que cada formulario de cancomar.es y cada pedido de la tienda entren en la subcuenta
GHL «CANCOMAR». **Sin respuesta automática al interesado**: los receptores no envían nada y no ponen la etiqueta
`prueba`, que es la única con la que actúan los workflows.

## Qué hay construido (rama `claude/qualivo-landing-vercel-nubk1i`, publica en qualivo.io)

| Pieza | Qué hace |
|---|---|
| `api/cancomar-web.js` | Receptor de Elementor: `POST https://qualivo.io/api/cancomar-web/?k=<CANCOMAR_WEBHOOK_SECRET>`. Crea o actualiza el contacto (sin duplicar: busca por email y teléfono), con las etiquetas `origen-web` y `nuevo`, Origen = Web (si no tenía), el curso o el asunto, el mensaje en «Comentarios» y una nota con la página y los UTM. Si no tiene trato abierto, abre uno en la **primera etapa** del embudo (la lee por API). |
| `api/cancomar-pedido.js` | Receptor de WooCommerce: `POST https://qualivo.io/api/cancomar-pedido/`, firmado con `CANCOMAR_WC_SECRET`. Contacto con los datos de facturación, etiquetas `origen-web` y `pedido-web`, curso, importe y forma de pago. Mueve o abre el trato según el estado del pedido (tabla abajo). |
| `api/_cancomar-escribe.js` | Escritura en GHL compartida (contactos, etiquetas, notas y tratos; nunca borra ni envía). |
| `herramientas/cancomar-web-pruebas.js` | 19 pruebas sin red: parseo de Elementor, firma de WooCommerce, ping, 401/503 e idempotencia. |
| `herramientas/cancomar-web-prueba-ghl.js` | Prueba contra la API real con contactos ficticios, que borra al acabar. |

Mientras no estén las dos variables en Vercel, los dos receptores responden **503 «falta configuración»** y no tocan GHL.
Por eso el orden es **A → B → C → D → E**: si se pone el webhook en Elementor antes que las variables, el formulario
daría error al visitante.

**Estado del pedido → etapa del trato** (las etapas se buscan por nombre, porque el cliente las va a renombrar; un trato nunca retrocede):

| Estado en WooCommerce | Etapa (la primera que exista) | Hoy, con las etapas v1 |
|---|---|---|
| Pendiente de pago, En espera | «Solicitud de matrícula» › si no existe, la **2.ª etapa** | Contactado |
| Procesando | «Matrícula en tramitación» › «Matrícula confirmada» › «Matriculado y pagado» | Matriculado y pagado |
| Completado | «Matrícula confirmada» › «Matriculado y pagado» › «Matrícula en tramitación» | Matriculado y pagado |
| Cancelado, Reembolsado, Fallido | No mueve el trato; solo deja una nota | — |

Procesando y Completado rellenan además «Importe pagado» y «Fecha matrícula».

**Idempotencia** (lección del bucle de Aula, `automatizaciones/aula/2026-11-17-bucle-pedidos.md`): el mismo pedido con el
mismo estado se procesa **una sola vez**. Lo controla la memoria de la instancia durante 10 minutos, también si GHL falla, y
después la nota `[pedido-web #ID · estado]` del contacto. Si el contacto ya tiene trato, se actualiza ese y no se crea
otro. Con la firma correcta, el receptor siempre responde 200, para que WooCommerce no desactive el webhook.

## Formularios de la web (mirado desde fuera el 7-dic)

Todos se llaman «Nuevo formulario» en Elementor, así que se distinguen por la página.

| Página | Campos | ¿Conectar? |
|---|---|---|
| `/contacto/` | Nombre · Email · Asunto · Mensaje | **Sí** |
| `/empresas/` | Nombre · Email · Asunto · Mensaje | **Sí** |
| `/trabaja-en-buques-de-pasaje/` | Nombre · Correo electrónico · Mensaje | **Sí** |
| `/varadero/` | Nombre · Nombre de la embarcación · Teléfono · Correo · Mensaje | **Decide Maikel.** Es el servicio de varadero, no formación. Si se conecta, entra como interesado normal |
| `/canal-empleo/` (2 formularios: «Ofertas de empleo» y «demandas de empleo») | DNI, CV, fecha de nacimiento, dirección… | **No.** No son interesados en cursos, y llevan datos personales que no deben ir al CRM comercial |
| `/formulario-de-inscripcion/` | Nombre y apellidos · Empresa · Teléfono · Confirma asistencia | **No.** Es la inscripción a un evento, y su casilla de privacidad limita el uso de los datos «únicamente para la gestión del presente evento» |

---

## A · Vercel: las dos variables y Redeploy

```text
ERES: un asistente que trabaja en el Chrome de Maikel, en Vercel.
TAREA DE ESTE BLOQUE: añadir dos variables de entorno en el proyecto «qualivo», solo en Production, y volver a desplegar.

DÓNDE TRABAJAS: SOLO en el proyecto «qualivo» de Vercel (https://vercel.com). Si no está abierta la sesión, pide a Maikel que entre él: TÚ NO ESCRIBES usuarios, contraseñas ni códigos.

LOS VALORES LOS ESCRIBE MAIKEL: tú no los conoces. Cuando llegues al campo «Value», pon el cursor en él y dile a Maikel: «Pega aquí el valor de <NOMBRE>». No lo leas en voz alta, no lo copies a ningún otro sitio y no lo repitas en tu resumen.

QUÉ NO PUEDES TOCAR
- Ninguna otra variable: no edites, no cambies de entorno y no borres ninguna de las que ya hay (hay muchas, también CANCOMAR_GHL_API_KEY y CANCOMAR_GHL_LOCATION_ID: déjalas como están).
- Ningún otro proyecto, ni dominios, ni la configuración de Git, ni el plan.

PARA Y PREGUNTA A MAIKEL si:
- algo pide BORRAR (Delete, Remove) o PAGAR (Upgrade, plan Pro, tarjeta);
- ya existe una variable con el mismo nombre: no la sobrescribas, avisa;
- un menú no coincide con lo que se describe aquí.

PASOS
1. Abre el proyecto «qualivo» → «Settings» → «Environment Variables».
2. Comprueba que NO existen ya CANCOMAR_WEBHOOK_SECRET ni CANCOMAR_WC_SECRET (usa el buscador de la lista). Si alguna existe, PARA y avisa.
3. Añade la primera: Key = CANCOMAR_WEBHOOK_SECRET · Value = lo pega Maikel · Environments: marca SOLO «Production» (desmarca Preview y Development) · sin marcar «Sensitive» si eso impide luego comprobarla; si viene marcada por defecto, déjala · «Save».
4. Añade la segunda igual: Key = CANCOMAR_WC_SECRET · Value = lo pega Maikel · SOLO «Production» · «Save».
5. Ve a «Deployments». En el despliegue más reciente con la etiqueta «Production» y estado «Ready», abre el menú «⋯» → «Redeploy». En el cuadro, deja las opciones como vengan y confirma «Redeploy».
6. Espera a que el nuevo despliegue quede en «Ready» (unos minutos). Si queda en «Error», PARA y copia el mensaje.

AL TERMINAR, RESUME
- Las dos variables creadas, con su entorno (sin los valores).
- La hora del nuevo despliegue y su estado.
```

Comprobación desde fuera: no se puede hacer desde las sesiones de Claude, porque el cortafuegos de Vercel les pone un
desafío (403 `x-vercel-mitigated: challenge`) en todo qualivo.io, también en la portada y en receptores que ya funcionan,
como el de Meta. La comprobación real es el bloque E. **Si en E el formulario da error, o WooCommerce registra un 403 en
la entrega**, mirar en Vercel → Firewall si se está desafiando al servidor de cancomar.es, y añadir una regla que
permita `/api/cancomar-web/` y `/api/cancomar-pedido/`. Sin secreto, los receptores responden 401, y 503 si falta la
configuración.

---

## B · WordPress → Elementor: la acción «Webhook» en cada formulario

```text
ERES: un asistente que trabaja en el Chrome de Maikel, en el WordPress de cancomar.es.
TAREA DE ESTE BLOQUE: en los formularios de Elementor de las páginas de la lista, añadir la acción «Webhook» en «Actions After Submit», SIN QUITAR las que ya hay. El email que el formulario manda hoy al centro tiene que seguir llegando.

REQUISITO: el bloque A (variables en Vercel y Redeploy) tiene que estar hecho. Si Maikel no lo confirma, PARA.

DÓNDE TRABAJAS: https://cancomar.es/wp-admin/ . Si pide entrar, Maikel escribe él el usuario, la contraseña y el código, si lo hay. TÚ NO LOS ESCRIBES.

LA URL DEL WEBHOOK LLEVA EL SECRETO Y LA ESCRIBE MAIKEL: tiene esta forma
https://qualivo.io/api/cancomar-web/?k=SECRETO
Cuando llegues al campo «Webhook URL», pon el cursor en él y dile a Maikel: «Pega aquí la URL del webhook de la web (la que lleva ?k=)». No la escribas tú, no la copies a ningún otro sitio y no la repitas en tu resumen. En los formularios siguientes, pídesela otra vez a Maikel igual.

PÁGINAS (una por una, en este orden):
1. /contacto/
2. /empresas/
3. /trabaja-en-buques-de-pasaje/
4. /varadero/  → SOLO si Maikel dice que sí al empezar este bloque. Pregúntaselo.
NO TOQUES los formularios de /canal-empleo/ ni de /formulario-de-inscripcion/, ni ningún otro.

QUÉ NO PUEDES TOCAR
- No quites, reordenes ni cambies ninguna acción que ya esté en «Actions After Submit» (Email, Email 2, Collect Submissions, Redirect, etc.) ni sus ajustes (destinatario, asunto, mensaje…).
- No cambies los campos del formulario, sus textos, el diseño ni nada más de la página.
- No actualices plugins, temas ni WordPress, aunque lo sugiera. No instales nada.
- No toques WooCommerce, Joinchat ni otros ajustes en este bloque.

PARA Y PREGUNTA A MAIKEL si:
- algo pide BORRAR (Delete, Trash, Remove);
- algo pide PAGAR o una licencia (por ejemplo, si «Webhook» no aparece porque Elementor Pro no está activo o la licencia ha caducado);
- el formulario es un «Global Widget» o está en una plantilla del Theme Builder (Elementor lo avisa al editar). Dile a Maikel que el cambio afectará a todas las páginas donde se use, y sigue solo si te dice que sí;
- algo no coincide con lo que se describe aquí.

PASOS PARA CADA PÁGINA
1. En el escritorio de WordPress: «Páginas» → busca la página por su nombre → pasa el ratón → «Editar con Elementor».
2. Haz clic sobre el formulario (el widget «Formulario»/«Form») para que se abra su panel a la izquierda, pestaña «Contenido».
3. Abre la sección «Acciones después de enviar» / «Actions After Submit». Apunta qué acciones hay ya (por ejemplo: Email).
4. En el campo de acciones, haz clic en el hueco libre DESPUÉS de las que ya hay y elige «Webhook». Las acciones existentes tienen que seguir ahí. «Webhook» queda la última, para que el email salga antes.
5. Aparece una sección nueva «Webhook». Ábrela:
   - «Webhook URL»: la pega Maikel (ver arriba).
   - «Advanced Data» / «Datos avanzados»: ponlo en «Sí»/ON (manda también la página de origen).
6. Pulsa «Actualizar»/«Update» (abajo a la izquierda). Si sale «Publicar», PARA y pregunta: la página tendría que estar ya publicada.
7. Cierra el editor y pasa a la página siguiente.

AL TERMINAR, RESUME (sin la URL)
- Página por página: las acciones que había antes, las que hay ahora y si se ha guardado.
- Si algún formulario era global o de plantilla.
- Si en alguna página has visto más de un formulario o alguno que no está en la lista.
```

---

## C · WooCommerce: los dos webhooks de pedidos

```text
ERES: un asistente que trabaja en el Chrome de Maikel, en el WordPress de cancomar.es.
TAREA DE ESTE BLOQUE: crear dos webhooks de WooCommerce, «Pedido creado» y «Pedido actualizado», que avisan al CRM de cada pedido.

REQUISITO: el bloque A tiene que estar hecho (si no, WooCommerce verá errores y desactivará el webhook). Si Maikel no lo confirma, PARA.

DÓNDE TRABAJAS: https://cancomar.es/wp-admin/ → «WooCommerce» → «Ajustes» → pestaña «Avanzado» → enlace «Webhooks». Si pide entrar, Maikel escribe él usuario, contraseña y código. TÚ NO LOS ESCRIBES.

EL SECRETO LO ESCRIBE MAIKEL: WooCommerce rellena el campo «Secreto» con un valor suyo. Bórralo (solo el texto de ese campo), deja el cursor y dile a Maikel: «Pega aquí el secreto de los pedidos (CANCOMAR_WC_SECRET)». No lo copies a otro sitio ni lo repitas en tu resumen.

QUÉ NO PUEDES TOCAR
- Los webhooks que ya existan: no los edites, no los pauses, no los borres. Solo apunta su nombre, estado y URL de entrega.
- Nada más de WooCommerce: pedidos, productos, pagos, envíos, claves de la API REST.

PARA Y PREGUNTA A MAIKEL si:
- algo pide BORRAR o PAGAR;
- ya existe un webhook que entrega en qualivo.io: no crees otro igual, avisa;
- al guardar sale un error de entrega (por ejemplo, «Delivery URL returned response code: 503» o «401»).

PASOS (dos veces: una con cada tema)
1. «Añadir webhook».
2. Nombre: «Qualivo CRM · Pedido creado» (la segunda vez: «Qualivo CRM · Pedido actualizado»).
3. Estado: «Activo».
4. Tema: «Pedido creado» (la segunda vez: «Pedido actualizado»).
5. URL de entrega: https://qualivo.io/api/cancomar-pedido/   (con la barra final)
6. Secreto: lo pega Maikel (ver arriba).
7. Versión de la API: «WP REST API Integration v3».
8. «Guardar webhook». Comprueba que arriba sale «Webhook actualizado correctamente» y que el estado sigue en «Activo».

AL TERMINAR, RESUME (sin el secreto)
- Los dos webhooks creados con su nombre, tema, estado, URL y versión de la API.
- Los webhooks que ya había (nombre, estado y URL), sin tocarlos.
```

**Ojo, después:** si un webhook aparece «Desactivado», WooCommerce lo ha apagado tras varios fallos de entrega. Avisar a Integraciones antes de reactivarlo.

---

## D · Joinchat: el número del botón de WhatsApp

```text
ERES: un asistente que trabaja en el Chrome de Maikel, en el WordPress de cancomar.es.
TAREA DE ESTE BLOQUE: cambiar el número del botón flotante de WhatsApp (plugin Joinchat) al número del centro conectado al CRM. Nada más.

DÓNDE TRABAJAS: https://cancomar.es/wp-admin/ → menú «Joinchat» (o «Ajustes» → «Joinchat») → pestaña «General». Si pide entrar, Maikel escribe él usuario, contraseña y código.

EL NÚMERO LO ESCRIBE MAIKEL: tú no lo conoces. Antes de tocar nada, apunta el número que hay ahora (para poder volver atrás). Después, en el campo «Teléfono»/«Telephone», selecciona el número actual y dile a Maikel: «Escribe aquí el número del centro, con el prefijo de país». No lo repitas en tu resumen.

QUÉ NO PUEDES TOCAR: el mensaje de bienvenida, el texto del botón, la posición, el retardo, la visibilidad por páginas, los ajustes de WooCommerce de Joinchat, el aspecto ni ninguna otra pestaña. No actualices el plugin ni actives nada «Premium».

PARA Y PREGUNTA A MAIKEL si algo pide BORRAR o PAGAR, o si ves que alguna página tiene su propio número de Joinchat (cuadro «Joinchat» al editar una página o un producto): no lo cambies, avisa.

PASOS
1. Abre los ajustes de Joinchat → «General». Apunta el número actual (en tu resumen solo para Maikel; es el número antiguo, no el nuevo).
2. Maikel escribe el número nuevo en «Teléfono».
3. «Guardar cambios».
4. Abre https://cancomar.es/ en una pestaña nueva, pulsa el botón de WhatsApp y comprueba que el enlace (wa.me/… o api.whatsapp.com/…) lleva el número nuevo. NO envíes ningún mensaje: cierra la pestaña de WhatsApp sin escribir.

AL TERMINAR, RESUME: si se ha guardado, si el botón ya abre el número nuevo y el número antiguo (para poder volver atrás).
```

---

## E · Comprobación: un formulario de prueba que llega al CRM

```text
ERES: un asistente que trabaja en el Chrome de Maikel.
TAREA DE ESTE BLOQUE: enviar UN formulario de prueba desde la web y comprobar que aparece en el CRM. No envías nada más.

REQUISITO: bloques A y B hechos.

1. Abre https://cancomar.es/contacto/ y rellena el formulario:
   - Nombre: PRUEBA Qualivo web
   - Email: lo escribe Maikel (un correo suyo de pruebas). Tú no lo escribes.
   - Asunto: Prueba de conexión con el CRM
   - Mensaje: Prueba de Qualivo. No contestar.
   Acepta la casilla de privacidad si la hay y pulsa «Enviar». Apunta el mensaje que sale (de éxito o de error).
2. Abre https://app.qualivo.io/v2/location/Arqlw2G9t7KhFTN2SV7W/dashboard y entra en «Contacts». Comprueba que la URL contiene /location/Arqlw2G9t7KhFTN2SV7W/ y que el selector de subcuenta dice «CANCOMAR». Si no, PARA.
3. Busca «PRUEBA Qualivo web» y abre el contacto. Comprueba (solo mirar, no cambies nada):
   - Etiquetas: origen-web y nuevo (y NO «prueba»).
   - Campos: Origen = Web · Curso = Prueba de conexión con el CRM · Comentarios con el mensaje.
   - Notas: una que empieza por «Formulario web» con la página /contacto/.
   - Oportunidades: una en «CANCOMAR · Formación marítima», en la primera etapa.
4. NO abras Conversations y no envíes nada desde la ficha.
5. NO borres el contacto: si Maikel quiere quitarlo, lo hace él.

AL TERMINAR, RESUME: el mensaje de la web tras enviar, y punto por punto qué hay en la ficha (sin el email). Si el contacto no aparece en 2 minutos, dilo; no reenvíes el formulario más de una vez.
```

Pídele también a Inma que confirme que el email de ese formulario **le ha llegado como siempre** al buzón del centro.

**Pedidos:** no se prueban con un pedido real, porque habría que pagar. Si Maikel quiere comprobarlo, en WooCommerce →
Webhooks → «Qualivo CRM · Pedido creado», el apartado de registros muestra la respuesta del primer pedido
real (tiene que ser 200).
