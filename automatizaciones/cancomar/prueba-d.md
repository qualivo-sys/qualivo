# CANCOMAR · prueba D en la reunión · jueves 3-dic, 13:00

Hoja corta para la reunión con el cliente. La guía completa está en `ghl-montaje.md` (A5, C4, C5 y D) y los
workflows, en `chrome-workflows.md`. **Ningún teléfono ni email en este repositorio.**

## Estado comprobado por API (2-dic, solo lectura)

| Qué | Resultado |
|---|---|
| Subcuenta | `Arqlw2G9t7KhFTN2SV7W` → «CANCOMAR» ✓ |
| Valores personalizados | 14/14 iguales a `cliente.json` ✓ (`aviso_email` cargado; los `PENDIENTE` siguen igual) |
| Campos del contacto | 19/19 con su clave, su tipo y sus opciones ✓ |
| Etiquetas | 23/23, ni faltan ni sobran ✓ |
| Embudo | `CANCOMAR · Formación marítima` (`ZnE9VAi5B95eI8RH0DzV`), con las 8 etapas en orden ✓ |
| Contacto «PRUEBA Qualivo» | `KuKmJiKo3f8WcQGzjDKV`: etiqueta `prueba`, **sin teléfono**, con su trato `EMaiN4fpkKnyiNtrTelD` abierto en «Petición nueva» ✓ |
| **Workflows W1-W7** | **No se pueden leer:** `GET /workflows/` → **401** «The token is not authorized for this scope». Falta el permiso `workflows.readonly` (ver abajo). Lo de que están los 7 en *Draft* no está comprobado por API |

**Cómo añadir el permiso (2 min, Maikel):** subcuenta CANCOMAR → **Settings → Private Integrations** → la
integración de Qualivo → **Edit** → en *Scopes*, marca **View Workflows** (`workflows.readonly`) → **Save**. Lo
normal es que el token siga siendo el mismo. Si GHL genera uno nuevo, actualiza `CANCOMAR_GHL_API_KEY` en el entorno.
Mientras tanto, compruébalo a ojo en **Automation → Workflows**: tienen que salir 7 (`CANCOMAR · 1 · Entrada` …
`CANCOMAR · 7 · Renovación`), sin duplicados y todos en **Draft**.

### Cómo quedaron los workflows (informe de Claude in Chrome, 2-dic)

Chrome informa de que los 7 están en *Draft*. Aún no está comprobado por API. Diferencias con `chrome-workflows.md`:

- **Filtro de prueba:** el filtro del trigger no permite «no tiene etiqueta», así que **cada workflow empieza con un
  If/Else «¿Prueba?»**. Para quitar el filtro el 14-dic, hay que cambiar ese If/Else en los 7, no el trigger.
- **⏰:** opción 1 en todos (día laborable y de 8:00 a 20:00). Fuera de horario, espera a la ventana L-V 08:00 y continúa.
- **W3:** email sin remitente propio (sale con el de la subcuenta). La rama *Not Found* queda sin acción.
- **W5:** un solo SMS. La tarea lleva descripción porque GHL la exige.
- **W6:** «permitir etapa anterior» activado. Va **sin el PDF** del calendario: se añade cuando Inma lo pase.
- **W7:** *Custom Date Reminder* sobre «Certificado caduca», 150 días antes, con coincidencia de año (avisa una sola
  vez por fecha; al renovar, la fecha nueva vuelve a disparar). El trato usaba *Create/Update Opportunity*, que GHL
  va a retirar. Chrome la cambia (pendiente de que la extensión vuelva a abrir app.qualivo.io) por **Find
  Opportunity** (embudo `CANCOMAR · Formación marítima`) → **Found:** *Update Opportunity* → etapa «Renovación
  (5 años)», **Status = Open**, permitir etapa anterior · **Not Found:** *Create Opportunity* → mismo embudo y etapa,
  nombre `{{contact.name}} · Renovación`, Open.

---

## 1 · Wazzap con el móvil del centro (15 min, al empezar)

Hace falta el **móvil del centro delante** (el número que va a usar WhatsApp con los alumnos) y que su
WhatsApp esté abierto.

1. Vista de agencia → **Marketplace** → busca **Wazzap** («WhatsApp Gateway») → **instálala en la subcuenta
   CANCOMAR**. Ojo: no en la de Qualivo ni en ninguna otra.
2. Entra en la subcuenta CANCOMAR → abre la app de Wazzap → aparece un **QR**. En el móvil del centro:
   WhatsApp → *Dispositivos vinculados* → *Vincular un dispositivo* → escanea el QR.
3. **Settings → Phone Numbers** (o *Phone System → Advanced*) → **proveedor de SMS = Wazzap**. Así, cada
   *Send SMS* de los workflows sale **por WhatsApp** desde el número del centro.
4. Prueba del canal: en *Conversations*, abre el contacto de prueba (paso 2.0) y mándale «hola». Te tiene que
   llegar por WhatsApp desde el número del centro.

Mientras el QR esté vinculado, **el móvil del centro tiene que seguir con conexión**. Si se desvincula, deja de
salir todo.

## 2 · Prueba de punta a punta con W1 (20 min)

**2.0 · Antes (Maikel, en GHL):** abre «PRUEBA Qualivo» y ponle el **número del móvil de prueba**, el tuyo, no
el del centro. Comprueba que sigue con `prueba` y sin `no-bot`. Si no tiene teléfono, el mensaje que llegue
creará un contacto nuevo sin `prueba`, y el filtro no lo dejará pasar. Comprueba también que **no** tiene la
etiqueta `nuevo`.

**2.1 · Publica solo W1:** *Automation → Workflows* → `CANCOMAR · 1 · Entrada` → revisa que la primera
acción sea el If/Else **«¿Prueba?»** (`prueba` incluye **y** `no-bot` no incluye) → interruptor **Publish** →
**Save**. Los demás siguen en *Draft*. Como el filtro no está en el trigger, en el *Execution log* verás entrar a
cualquiera que escriba; los que no llevan `prueba` salen en «¿Prueba?» sin que les llegue nada.

**2.2 · Desde el móvil de prueba**, escribe al número del centro:
> Hola, quiero información sobre el curso de actualización STCW

**2.3 · Qué tiene que pasar** (13:00 de un jueves cae en horario):

| Paso | Dónde se ve |
|---|---|
| El mensaje entra en la conversación de «PRUEBA Qualivo» | *Conversations* |
| Etiquetas `nuevo` + `origen-whatsapp`; campo Origen = WhatsApp | ficha del contacto |
| El trato sigue siendo el mismo (no se duplica), en «Petición nueva» | *Opportunities* |
| Llega al móvil de prueba la bienvenida de Noa («¡Hola…! Soy Noa, de CANCOMAR 👋 …») | móvil de prueba |
| El trato pasa a **Contactado** | *Opportunities* |
| La ejecución sale sin errores | W1 → pestaña **Execution logs** / *History* |

Si falla algo, el *Execution log* dice en qué acción se ha parado. Lo más típico es que el filtro no deje pasar
el contacto porque no tiene `prueba`.

**2.4 · Vuelta a borrador:** W1 → interruptor **Draft** → **Save** → en la lista, comprueba que pone *Draft*.
Para repetir la prueba, quita la etiqueta `nuevo` al contacto. Si da tiempo, la misma secuencia con
**W5 · Pasar al equipo** (pon `pide-persona` a mano): mensaje al interesado, email de aviso, `no-bot` y tarea.
Es la prueba de que los avisos llegan.

## 3 · El asistente (10 min)

**Settings → Conversation AI** (o *AI Agents*) → crear bot:

- **Nombre:** `{{custom_values.asistente_nombre}}`, que hoy es **Noa**. Que el cliente lo confirme o lo cambie.
  Se cambia en un sitio, el valor `asistente_nombre`, y vale para todos los mensajes.
- **Canal:** SMS (es el WhatsApp de Wazzap).
- **Horario:** de lunes a viernes, de **8:00 a 20:00** (Europe/Madrid). Fuera de ese horario, solo el mensaje de
  fuera de horario de W1.
- **Se calla** con la etiqueta **`no-bot`** y cuando una persona del equipo contesta a mano (*pause on manual
  reply*). Si la opción de excluir por etiqueta no está, durante las pruebas solo atiende a contactos con
  `prueba`.
- Instrucciones y base de conocimiento: las de `ghl-montaje.md` C4. Sin el catálogo de cursos, el bot no sabe
  contestar.

**Los dos modos que tiene que elegir el cliente:**

| Modo | Qué hace | Para quién |
|---|---|---|
| **Suggestive** · propone | Escribe un borrador en la conversación, e Inma, Silvia o Marta lo envían o lo cambian | Recomendado para empezar: el equipo ve cómo contesta antes de soltarlo |
| **Auto-Pilot** · responde solo | Contesta él y pasa lo difícil al equipo (`pide-persona`) | Cuando se fíen de cómo responde |

En la reunión se enseña en **Suggestive**. La decisión puede esperar al 11-dic.

## 4 · Puesta en marcha: cláusula 3 del contrato

Se da por puesto en marcha cuando se cumplen **las tres** condiciones:

| # | Condición | Cómo se demuestra | Hoy |
|---|---|---|---|
| 1 | El CRM está conectado a los canales | Wazzap vinculado y proveedor de SMS = Wazzap (paso 1); el formulario de la web, cuando se decida (A7) | se conecta en la reunión |
| 2 | WhatsApp responde y prepara mensajes | W1 contesta (paso 2) y el asistente propone o responde (paso 3) | se prueba en la reunión |
| 3 | Los avisos llegan a las personas designadas | W5: el email de aviso le llega a quien designe el centro, y los usuarios de Inma, Silvia y Marta ven la tarea | **pendiente:** falta el email del centro para `aviso_email` (ahora hay uno provisional de pruebas) y crear los usuarios (A4) |

Conviene apuntar en la reunión **quién** recibe los avisos, y dejarlo por escrito en el acta.

## 5 · Aviso de volumen (decirlo en la reunión)

Wazzap no es la API oficial de WhatsApp. Si el número del centro manda muchos mensajes que parecen
automáticos, **WhatsApp lo puede restringir**. Nos pasó el 22-sep con unos 60 mensajes en dos días.

- **Como mucho, unos 20 mensajes iniciados por el centro al día** por número. Contestar a quien escribe no
  cuenta igual, pero hay que ir con el mismo cuidado.
- Solo a quien ha escrito o ha pedido información. Mensajes personalizados, a ritmo humano y nada de envíos
  masivos. W4 (convocatoria) sale de uno en uno (Drip).
- Si hace falta más volumen o campañas: **API oficial** con Business Manager verificado (A5).

## Después de la reunión

- Los 7 workflows, otra vez en **Draft** (y comprobado por API en cuanto esté `workflows.readonly`).
- Apuntar: nombre del asistente, modo elegido, quién recibe los avisos y el email del centro (en GHL, no aquí).
- Quitar el teléfono de prueba de «PRUEBA Qualivo» si no se va a seguir probando.
