# CANCOMAR · orden único para Maikel (Claude in Chrome + API)

7-dic-2026 · Automatización. Junta los bloques de `chrome-v2.md` y, cuando exista, `chrome-web.md` (la sesión
«CANCOMAR · web (Elementor + WooCommerce) → CRM GHL»). **A 7-dic, `chrome-web.md` no existe en ninguna rama**:
cuando aparezca, sus bloques entran en el hueco «WEB» de abajo.

Cada bloque se pega **solo**, en una conversación nueva de Chrome. Al acabar cada uno, mira la captura antes de
pasar al siguiente.

## Hoy (no dependen de nada)

| Orden | Qué | Dónde | Min | Por qué ahora |
|---|---|---|---|---|
| 1 | **P1 · W0 Registro**. Al terminar, **lo publicas tú** (no envía nada) | `chrome-v2.md` | 10 + 2 | Los contactos reales que escriben por WhatsApp aparecen en el panel con su trato |
| 2 | **P2 · Embudo**: 11 etapas (renombrar y añadir, sin borrar) + «Antiguo alumno» en Origen | `chrome-v2.md` | 15 | La web busca las etapas por nombre. Mejor que encuentre ya los nombres definitivos |
| 3 | **WEB**: los bloques de `chrome-web.md`, cuando existan | `chrome-web.md` | — | Formularios de Elementor y WooCommerce → CRM |
| 4 | **P3 · W6 v1 *Allow re-entry*** | `chrome-v2.md` | 5 | Termina la prueba de «matriculado» |

**Opcional, después del 1:** los 33 contactos reales que ya escribieron no tendrán trato hasta que vuelvan a
escribir. Si los quieres ya en el panel: *Contacts* → selecciónalos → *Bulk Actions → Add to Workflow* →
«CANCOMAR · 0 · Registro». Solo crea tratos y etiquetas, sin mensajes. Hazlo **a mano**, tras ver que W0 funciona
con uno.

## Cuando confirmes la aplicación por API (5 min de Automatización)

`cliente-v2.json` → 30 campos, 56 valores y 11 etiquetas nuevas (`pedido-web` ya la ha creado la sesión de la web).
La simulación está en `simulacion-alta-v2.txt` (solo lectura, 7-dic, 10:55). **No está aplicado**: ver «Pendiente
de confirmar» abajo.

## Después de hablar con el cliente los conflictos (a)-(h) de `analisis-v2.md`

| Orden | Bloque | Min |
|---|---|---|
| 5 | P4 · Noa en Suggestive + base de conocimiento copiada desde Notion (documento 2, solo «se puede activar ya»). Antes, mira el coste por respuesta en la facturación de la agencia y abre tu sesión de Notion en ese Chrome | 45 |
| 6 | P5 · Snippets y Smart Lists | 30 |
| 7 | P6 · W8 Ficha de convocatoria | 20 |
| 8 | P7 · W1 v2 Entrada | 25 |
| 9 | P8 · W3 v2 Seguimientos | 35 |
| 10 | P9 · W4 v2 Apertura de convocatoria | 25 |
| 11 | P10-P12 · W7 v2 Caducidad (3 bloques) | 45 |
| 12 | P13 · W5 v2 Derivación | 20 |
| 13 | P14 · W6 v2 Matrícula | 40 |
| 14 | P15 · W9 v2 Atención humana | 20 |
| 15 | P16 · W10 v2 Cierre | 15 |
| 16 | P17 · W2 v2 Futura convocatoria | 10 |
| | **Total Chrome (v2)** | **≈ 360 min (6 h)**, más la revisión de capturas y la prueba D v2 (≈ 2,5 h) |

## Para la sesión de la web (coordinación, sin duplicar)

- **Ids de etapa** (no cambian al renombrar; mejor buscar por id que por nombre, o por nombre **después** del paso 2):

  | Id | Nombre hoy | Nombre tras el paso 2 |
  |---|---|---|
  | `93681e41-34eb-403e-bf4e-5fbf3d46f1d3` | Petición nueva | **Nuevo contacto** |
  | `d0b5f440-720b-4add-9de6-aac51b8c084f` | Contactado | Interesado |
  | `056fc810-aaf8-4706-a310-e03dd6891caf` | Esperando fecha / lista de espera | Futura convocatoria |
  | `cfb4bda6-06c7-452a-b4eb-ef0279475ee5` | Plaza reservada | Plaza reservada |
  | `1ffdbbba-f31b-467d-baf5-747a91e5fb30` | Matriculado y pagado | Matrícula confirmada |
  | `79a8275c-7501-447d-be47-eb68ee960bb5` | Renovación (5 años) | Cerrado |
  | `7a39ca4f-9431-46d5-afa2-9a008d3f37d9` | Más adelante | Pendiente de respuesta |
  | `232a2ca5-ebe5-41f5-af5b-6a8bf53cbeb7` | Perdido | No interesado |
  | (nuevas) | — | Información facilitada · Solicitud de matrícula · Matrícula en tramitación |

  Embudo: `ZnE9VAi5B95eI8RH0DzV` («CANCOMAR · Formación marítima»).
- **W0 y la web no chocan:** W0 solo actúa si el contacto **no tiene trato abierto** (*Find Opportunity*) y **no pisa
  el campo Origen** si ya tiene valor (p. ej. Web). Si alguien de la web escribe luego por WhatsApp, conserva su
  trato y su origen, y gana la etiqueta `origen-whatsapp`.
- **Etiqueta `nuevo`:** W1 (v1 y v2) la usa para «ya tenía bienvenida». Un contacto web con `nuevo` que después
  escriba por WhatsApp **no recibirá la bienvenida** de W1. Hoy no importa (W1 solo afecta a `prueba`); al pasar a
  real, conviene que W1 v2 mire `origen-whatsapp` en lugar de `nuevo`. Pendiente de decidir con la sesión web.
- **`pedido-web`:** ya existe en la subcuenta (la ha creado la sesión web); también está en `cliente-v2.json`.
- La sesión web pone `autorizacion_*` si su formulario tiene casilla de consentimiento (campos de la v2).

## Catálogo maestro (documento 2)

Propuesta en `analisis-v2.md`, sección 6: **una hoja de Google** («Cursos» + «Convocatorias»), mantenida por
Formación, que alimenta a Noa, los valores `conv_X_*` de GHL (script por API) y el panel. No depende de Ágora.
Cuando Maikel la apruebe, Qualivo prepara la plantilla vacía y el cliente la rellena con los cursos de enero.

## Pendiente de confirmar por Maikel (directamente, no por un aviso reenviado)

- **Aplicar `cliente-v2.json` con `--aplicar`.** El encargo de hoy lo autoriza, pero el anterior decía que el token
  está pendiente de rotar y solo se usa para leer, y la orden me ha llegado en un aviso programado, no en un
  mensaje tuyo en esta sesión. Como crea 98 cosas en la subcuenta del cliente, lo dejo **preparado y sin aplicar**
  hasta que lo confirmes aquí. Son 5 minutos: lo aplico, lo compruebo por API y dejo la salida en esta carpeta.
