# Dental Marín · montaje del CRM en GoHighLevel

2-dic-2026 · Automatización. Cliente: **Marín Clínica Dental** (DENTAL MARIN CUEVAS, S.L.), dos centros: **Patraix
(Valencia)** y **Torrent**. Reunión de arranque el 27-nov. **Contrato y Anexo I (protección de datos) enviados el 27-nov,
sin firmar todavía.** Los responsables de la clínica están fuera del 7 al 11-dic.

## Estado a 2-dic · parte B

Hecho por API por Automatización, solo en la subcuenta **Marín Clínica Dental** (`Dm2RU0ECBZ6yPbv6026P`):

- Variables `DENTALMARIN_GHL_API_KEY` y `DENTALMARIN_GHL_LOCATION_ID`: presentes. `DENTALMARIN_AVISO_EMAIL`: **no está**.
- Pruebas sin red: `probar-alta-dentalmarin.js`, `probar-alta-cancomar.js` y `probar-alta.js`, todas con ✓.
- Vista previa: `✓ subcuenta existente · Dm2RU0ECBZ6yPbv6026P`, sin `⚠ la subcuenta se llama…`.
- `--aplicar` y repetición: **17 valores** (falta `aviso_email`, se salta por no estar la variable), **18 campos** y
  **25 etiquetas**, todo con ✓, ninguna línea «haría» y sin `⚠ GHL ha puesto otra clave`. Sin calendario.
- Embudo «Marín · Pacientes nuevos»: **no existe todavía** (la subcuenta no tiene ningún embudo). Pendiente A3 (bloque 2).
- Contacto de demo **PRUEBA Qualivo** creado: ID `FYTaptpWg8vxg9qYSC52`, etiqueta `prueba`, sin teléfono ni email.
  **Sin trato**, porque no hay embudo: crearlo en «Petición nueva» cuando exista.
- No se ha creado ningún workflow, ni enviado ningún mensaje, ni importado contactos.

**Queda para Maikel:** crear el embudo (bloque 2), añadir `DENTALMARIN_AVISO_EMAIL` y repetir el script para crear el
valor 18, y luego el trato del contacto de prueba y los workflows (bloques 4.1-4.8).

## Estado a 2-dic · comprobación final

Comprobado por API por Automatización, solo en **Marín Clínica Dental** (`Dm2RU0ECBZ6yPbv6026P`):

- Variables en el entorno de esta sesión: `DENTALMARIN_GHL_API_KEY` y `DENTALMARIN_GHL_LOCATION_ID` presentes (el ID
  coincide con la subcuenta). **`DENTALMARIN_AVISO_EMAIL`: no está** en este entorno.
- Token: `GET /locations/{id}` → **200**, nombre «Marín Clínica Dental». El token del entorno es válido.
- Script `--aplicar` y repetición sin `--aplicar`: **17 valores, 18 campos y 25 etiquetas** con ✓, ninguna línea
  «haría». El valor 18 (`aviso_email`) se sigue saltando con `⚠ falta la variable DENTALMARIN_AVISO_EMAIL`.
- Embudo **«Marín · Pacientes nuevos»** existe: ID `0gWtCJcpQh0XZIB9yNND`, 8 etapas en el orden correcto (Petición nueva,
  Contactado, Cita agendada, Vino a primera visita, Presupuesto entregado, Aceptado, Más adelante, Perdido). Sin
  diferencias. Es el único embudo de la subcuenta.
- Trato **«PRUEBA Qualivo · demo»** creado para el contacto `FYTaptpWg8vxg9qYSC52` en «Petición nueva», estado *open*:
  ID `IJKLMxdvM7bERqreDxIV`. Antes no había ningún trato en la subcuenta; ahora el contacto tiene uno solo.
- Workflows: **no se pueden listar por API** (`401 · The token is not authorized for this scope`): la Private
  Integration no tiene el permiso `workflows.readonly`. No se ha tocado ningún workflow.
- No se ha enviado ningún mensaje ni email, ni importado contactos, ni borrado nada.

**Queda para Maikel:** (1) añadir `DENTALMARIN_AVISO_EMAIL` al entorno que usa Automatización (en este no aparece; quizá
se guardó en otro entorno o hace falta una sesión nueva) y repetir el script para crear el valor 18; (2) opcional: dar
el permiso *View Workflows* a la Private Integration para poder comprobarlos por API; (3) los workflows (bloques 4.1-4.8),
en *Draft* y con el filtro `prueba`.

Mismo sistema que CANCOMAR (`automatizaciones/cancomar/`): valores, campos y etiquetas por API con
`automatizaciones/plataforma/ghl-alta-subcuenta.js`; subcuenta, embudo, usuarios y workflows a mano con los bloques de
`chrome-workflows.md`.

> **Reglas que no cambian**
> - **Hasta que la clínica firme el Anexo I no entra ningún dato de pacientes**: ni importar los contactos antiguos de
>   los formularios de Meta, ni conectar el formulario, ni WhatsApp real. Se monta todo vacío y en modo prueba.
> - **Todos** los workflows llevan el filtro de la etiqueta `prueba` y se quedan en *Draft* hasta que Maikel diga lo contrario.
> - Ningún dato personal en este repositorio, que es público: ni teléfonos, ni emails, ni pacientes. El email de avisos
>   se carga en GHL desde una variable de entorno (`env:DENTALMARIN_AVISO_EMAIL`).
> - **Sin datos clínicos en el CRM:** solo el tratamiento que le interesa, la cita, el importe y el estado del presupuesto.
>   Nada de diagnósticos ni historia clínica (eso vive en Clinic).
> - Publicidad y mensajes sanitarios: sin promesas de resultado y sin precios que no haya confirmado la clínica.
> - No se tocan las subcuentas de Qualivo (`bHGMuZEGUESZmVoNv9HT`), CANCOMAR, Aula Inmobiliaria, Al Milímetro ni Escola
>   Aeronàutica. El script se niega a tocar la de Qualivo.

**Orden:** A1-A2 (Maikel, bloque 1 de Chrome, 10 min) → B (Automatización por API, 5 min) → A3 y C (Maikel, bloques 2 y
4.1-4.8 de Chrome, 60-90 min) → D (prueba con contactos `prueba`) → A4-A5 cuando la clínica firme y pase sus datos.

---

## Cambio del 4-dic · un embudo y un WhatsApp por centro

La clínica trabaja con **un WhatsApp por centro** (cada recepción con su móvil), así que se queda **una sola subcuenta** con:

- **Dos embudos** con las mismas 8 etapas: «Marín · Patraix (Jesús)» (el que existía, renombrado) y «Marín · Torrent».
- **Reparto automático** en W1: cada campaña y formulario va asociado a su centro (campo `sede`), el trato se crea en el embudo de su centro y se asigna a su recepción. Sin sede → tarea para asignarla.
- **Cada recepción ve solo lo suyo** (usuarios con «solo lo asignado»); Carlos y Lorena ven los dos.
- **Dos números de WhatsApp**, uno por centro. Pendiente de confirmar con Wazzap si admite dos números en la misma subcuenta y elegir el número de origen en cada envío. Si no: API oficial de WhatsApp (los dos números en la misma subcuenta) o, como último recurso, segunda subcuenta creada desde una plantilla (snapshot) de esta.
- Campos, etiquetas y valores no cambian. Cambian los bloques 2 y 4.x de `chrome-workflows.md` (versión 2).

## Decisión: una subcuenta para los dos centros

**Una sola subcuenta «Marín Clínica Dental»**, con la sede como campo (`sede`) y etiqueta (`sede-patraix` /
`sede-torrent`):

- Es **una sola empresa** (un CIF), con **una sola página de Facebook** y **una sola cuenta publicitaria**: los
  formularios de Meta de las dos sedes entran por la misma integración.
- **Un solo embudo y un solo panel** para Carlos, con filtro por sede; el resumen semanal compara Patraix y Torrent sin
  juntar dos cuentas.
- Cada recepción ve solo lo suyo con el permiso **«Only assigned data»** (bloque 3), y los avisos llevan la sede en el
  asunto.
- La mitad de mantenimiento: un juego de workflows, valores y plantillas.

**Cuándo habría que partirla en dos:** si cada centro quiere **su propio número de WhatsApp** y se conecta por
**Wazzap**, que da un número por subcuenta. Con la **API oficial de WhatsApp** (la clínica ya tiene Business Manager
propio) una subcuenta puede tener los dos números. Se decide cuando la clínica diga qué número usa cada centro (A5).
Si hiciera falta partirla, `cliente.json` vale para las dos cambiando el nombre y las variables (`DENTALMARIN_PATRAIX_*`
y `DENTALMARIN_TORRENT_*`).

---

## A · Lo que hace Maikel

### A1 · Subcuenta y A2 · Private Integration (10 min) · bloque 1 de `chrome-workflows.md`

- Subcuenta **en blanco** (sin plantilla), nombre exacto **`Marín Clínica Dental`**, España, Europe/Madrid.
- Private Integration **«Qualivo · web e Intelligence»** con los **16 permisos** de la guía general (8 para la web e
  Intelligence y 8 para el montaje). Cuando acabe el montaje se pueden quitar los `.write` de `locations/…`.
- El token se copia **una sola vez, directamente desde la pantalla de GHL**. En claude.ai/code → entorno **«Qualivo»** →
  *Environment variables*:
  - **`DENTALMARIN_GHL_API_KEY`** = el token;
  - **`DENTALMARIN_GHL_LOCATION_ID`** = el ID de la subcuenta;
  - opcional: **`DENTALMARIN_AVISO_EMAIL`** = el email que recibe los avisos durante las pruebas (el de Maikel).
- **Nunca pegues el token en un chat.** Escribe «ya está» en el chat de Dental Marín.

### A3 · Embudo · bloque 2

`Marín · Pacientes nuevos`: **Petición nueva → Contactado → Cita agendada → Vino a primera visita → Presupuesto entregado
→ Aceptado → Más adelante → Perdido.** La API de GHL no crea embudos.

### A4 · Usuarios · bloque 3 (cuando la clínica pase los emails; sin invitar hasta la formación)

| Usuario | Permisos |
|---|---|
| Carlos (dirección) | Contactos, Conversaciones, Oportunidades, Tareas, Dashboard y Reporting |
| Lorena (coordinación) | Contactos, Conversaciones, Oportunidades, Tareas y Dashboard |
| Recepción Patraix | Contactos, Conversaciones, Oportunidades y Tareas · **solo lo asignado** |
| Recepción Torrent | Contactos, Conversaciones, Oportunidades y Tareas · **solo lo asignado** |

### A5 · WhatsApp (decisión con la clínica)

| | **API oficial (WhatsApp Business Platform)** · recomendado | **Wazzap** |
|---|---|---|
| Qué hace falta | El Business Manager de la clínica (ya existe) y dar de alta los números | El móvil de cada centro delante para escanear un QR |
| Dos centros | Los dos números en la misma subcuenta | Un número por subcuenta (habría que partirla) |
| Mensajes fuera de 24 h | Solo **plantillas aprobadas por Meta**: W3, W4 (días 1, 3 y 7), W5 y W7 | Sin plantillas, máximo unos 20 al día por número |
| Riesgo | Ninguno de restricción. Coste por conversación de Meta, a cargo de la clínica (cláusula 6) | No es oficial: el número se puede restringir si parece automático |

Para una clínica sanitaria con dos centros y volumen de leads de Meta, la **API oficial** es lo prudente. Los textos de C
valen para las dos opciones; con la API oficial, los mensajes de seguimiento se dan de alta como plantillas.

---

## B · Lo que hace Automatización por API (en cuanto estén las dos variables)

La lanza una **sesión remota nueva** en el entorno «Qualivo», en modo automático, sobre la rama
`claude/qualivo-automatizaciones-b7k2m9`: una sesión que ya estaba abierta no ve las variables nuevas.

```bash
# 0 · Pruebas sin red: todo con ✓
node automatizaciones/plataforma/pruebas/probar-alta-dentalmarin.js
node automatizaciones/plataforma/pruebas/probar-alta-cancomar.js
node automatizaciones/plataforma/pruebas/probar-alta.js

# 1 · Vista previa con la subcuenta real (solo lee) y después de verdad
node automatizaciones/plataforma/ghl-alta-subcuenta.js automatizaciones/dental-marin/cliente.json
node automatizaciones/plataforma/ghl-alta-subcuenta.js automatizaciones/dental-marin/cliente.json --aplicar

# 2 · Repetir: todo con ✓ y ninguna línea «+» (es idempotente)
node automatizaciones/plataforma/ghl-alta-subcuenta.js automatizaciones/dental-marin/cliente.json
```

| # | Qué | Cuántos |
|---|---|---|
| B3 | Valores personalizados (C1) | 18 (17 sin `DENTALMARIN_AVISO_EMAIL`) |
| B4 | Campos del contacto (C2) | 18 |
| B5 | Etiquetas (C3) | 25 |
| — | Calendario | ninguno: la agenda real es Clinic (ver C4) |

**Después, por API y solo con lectura salvo el contacto de prueba:** comprobar que existe el embudo con sus 8 etapas y
crear el contacto **`PRUEBA Qualivo`** con la etiqueta `prueba`, sin teléfono ni email, y un trato en «Petición nueva».

**Comprobar:** `✓ subcuenta existente · <id>` (no es la de Qualivo), sin `⚠ la subcuenta se llama…` ni
`⚠ GHL ha puesto otra clave…`. Si sale esta última, el campo se renombra en *Settings → Custom Fields*.

---

## C · Configuración

### C1 · Valores personalizados (los crea B3)

| `{{custom_values.…}}` | Valor | Estado |
|---|---|---|
| `negocio_nombre` | Marín Clínica Dental | ✅ |
| `persona_nombre` | Lorena | provisional: quien atiende la financiación y los casos que pasan a persona |
| `asistente_nombre` | Clara | propuesta (si hay asistente de IA) |
| `sedes_texto` | Patraix (Valencia) y Torrent | ✅ |
| `sede_patraix_nombre` · `sede_torrent_nombre` | Marín Clínica Dental Patraix / Torrent | ✅ |
| `sede_patraix_direccion` · `sede_torrent_direccion` | PENDIENTE | clínica |
| `horario_texto` · `horario_equipo_texto` | PENDIENTE | clínica (los ⏰ usan 9:00-20:00 provisional) |
| `enlace_web` | https://dentalmarin.es | ✅ |
| `enlace_resenas_patraix` · `enlace_resenas_torrent` | PENDIENTE (Google de cada centro) | clínica |
| `registro_sanitario_patraix` · `registro_sanitario_torrent` | PENDIENTE (obligatorio en publicidad y en el pie de los emails) | clínica |
| `financiacion_texto` | PENDIENTE (condiciones exactas que se pueden decir) | clínica |
| `aviso_email` | en pruebas, el de Maikel (variable de entorno, no en el repo) | ✅ en pruebas |
| `direccion_postal` | Plaza de Jesús, 6 B, 46007 Valencia (domicilio social) | ✅ |

### C2 · Campos del contacto (los crea B4)

`tratamiento` (Limpieza y revisión / Blanqueamiento / Implantes / Prótesis / Ortodoncia / Carillas / Otro) · `sede`
(Patraix / Torrent) · `cuando_puede` (Mañanas / Tardes / Indiferente) · `interes_financiacion` (Sí / No / No lo sé) ·
`fecha_cita` (fecha) · `hora_cita` · `importe_presupuesto` · `fecha_presupuesto` (fecha) · `estado_presupuesto`
(Pendiente / Aceptado / Rechazado) · `id_clinic` (para cruzar con Clinic) · `origen` (Meta formulario / Web / WhatsApp /
Teléfono / Reactivación / Recomendación) · `campana` · `consentimiento_comunicaciones` (Sí / No) · `utm_source` ·
`utm_campaign` · `click_id` · `landing` · `comentarios`.

### C3 · Etiquetas (las crea B5)

`prueba` (**la llave del modo prueba**) · `nuevo` · `no-bot` · `origen-meta` · `origen-web` · `origen-whatsapp` ·
`origen-telefono` · `origen-reactivacion` · `sede-patraix` · `sede-torrent` · `trat-limpieza` · `trat-blanqueamiento` ·
`trat-implantes` · `trat-protesis` · `trat-ortodoncia` · `trat-carillas` · `pide-persona` · `pregunta-financiacion` ·
`cita-confirmada` · `no-vino` · `presupuesto-pendiente` · `aceptado` · `sin-respuesta` · `mas-adelante` · `reactivar`
(para la campaña a los contactos antiguos, cuando esté firmado el Anexo I y confirmado el consentimiento).

### C4 · Agenda: Clinic manda

La agenda real de las dos sedes está en **Clinic**. Para no tener dos agendas, **no se crea calendario en GHL**: recepción
da la cita en Clinic y escribe la fecha y la hora en la ficha (`fecha_cita`, `hora_cita`), lo que dispara W2 y W3. Cuando
tengamos el acceso o la API de Clinic, la fecha llegará sola y se añadirá el recordatorio de 2 horas antes.

### C5 · Los 8 workflows (texto completo en `chrome-workflows.md`, bloques 4.1-4.8)

| # | Workflow | Disparo | Qué hace |
|---|---|---|---|
| W1 | Entrada | Formulario de Meta, formulario web o WhatsApp | Etiquetas de origen y sede, trato en «Petición nueva», aviso a la clínica y WhatsApp en minutos (en horario o fuera de horario) → «Contactado» |
| W2 | Cita agendada | Recepción escribe `fecha_cita` | Sale de W4, etapa «Cita agendada», confirmación por WhatsApp y email con la dirección y el registro sanitario de su sede |
| W3 | Recordatorio | 1 día antes de `fecha_cita` | Recordatorio con «SÍ / CAMBIAR»; si no contesta, tarea para llamar |
| W4 | Sin respuesta | Pasa a «Contactado» | Día 1 WhatsApp, día 3 email, día 7 último WhatsApp → `sin-respuesta` y «Más adelante» |
| W5 | No vino | Etiqueta `no-vino` | Un mensaje ofreciendo otro día y tarea a recepción |
| W6 | Pasar al equipo | `pide-persona` o `pregunta-financiacion` | Mensaje, aviso por email, `no-bot` y tarea; la financiación siempre la explica una persona |
| W7 | Presupuesto | Pasa a «Presupuesto entregado» | Día 1, 3 y 7 y tarea de llamada → «Más adelante» |
| W8 | Aceptado | Etiqueta `aceptado` | Sale de W4 y W7, etapa «Aceptado» (Won) y mensaje de gracias |

Comunes: filtro `prueba` + sin `no-bot` en cada trigger, «¿Lo lleva una persona?» antes de cada envío, ⏰ de lunes a
viernes de 9:00 a 20:00 (provisional), todo en *Draft*. **Sin precios ni promesas en ningún mensaje.**

Más adelante (no en este montaje): señal a Meta de cita, visita y presupuesto aceptado (API de conversiones), petición de
reseña al terminar el tratamiento y reactivación de contactos antiguos.

---

## D · Prueba punta a punta (Maikel, con su móvil como contacto `prueba`)

| # | Caso | Qué tiene que pasar |
|---|---|---|
| D-1 | Escribes «hola, quiero información» en horario | `nuevo` + `origen-whatsapp`, trato en Petición nueva, email de aviso, bienvenida → Contactado |
| D-2 | Lo mismo fuera de horario | Solo el mensaje de fuera de horario |
| D-3 | No contestas (esperas acortadas) | WhatsApp día 1, email día 3 solo si hay email, WhatsApp día 7 → Más adelante. Si contestas a mitad, se para |
| D-4 | Pones `fecha_cita` y `hora_cita` | Sale de W4, Cita agendada, confirmación (y email de su sede si hay email) |
| D-5 | `fecha_cita` = mañana | Recordatorio con SÍ/CAMBIAR; con «sí» → `cita-confirmada`; sin respuesta → tarea |
| D-6 | `no-vino` | Un mensaje y una tarea |
| D-7 | `pregunta-financiacion` | Mensaje de que te llaman + email + `no-bot` + tarea |
| D-8 | Mueves el trato a Presupuesto entregado | Día 1, 3 y 7 + tarea → Más adelante |
| D-9 | `aceptado` | Sale de W4 y W7, Aceptado (Won), mensaje de gracias |
| D-10 | Contacto **sin** `prueba` | **No le llega nada** |
| D-11 | Contacto con `prueba` + `no-bot` | **No le llega nada** |

---

## Pendiente de la clínica

| Qué | Para cuándo | Lo usa |
|---|---|---|
| **Contrato y Anexo I firmados** | antes del 4-dic | todo lo que toque datos reales |
| Qué número de WhatsApp usa cada centro y quién contesta | 4-dic | A5 y la decisión de una o dos subcuentas |
| Direcciones, horario y quién atiende la financiación | 4-dic | C1, ⏰, W6 |
| Registro sanitario de cada centro | 4-dic | emails y anuncios |
| Condiciones de financiación que se pueden decir | 4-dic | W6 y el documento para el equipo |
| Emails de los 4 usuarios | 14-dic | A4 |
| Acceso o API de Clinic | 14-dic | C4 |
| Enlaces de reseñas de Google de cada centro | más adelante | reseñas |
| OK para quitar el filtro `prueba` | Maikel, al activar | todos |
