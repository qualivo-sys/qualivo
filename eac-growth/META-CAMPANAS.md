# EAC · Ajustes obligatorios para campañas nuevas en Meta

Regla de Maikel (9-dic-2026): **cada conjunto o campaña nueva copia los ajustes de las que ya funcionan.** No se crea nada con los valores por defecto de Meta.

Referencia viva: conjunto «Bloque 2 · Vídeos EAC dic» (`52671082772513`), corregido el 9-dic.

## Público (lo más importante)

- **Edad fija, no sugerida.**
  - TCP: 18 a 39 años.
  - Despachador: 22 a 45 años.
  - En la API: `age_min` y `age_max`, sin `age_range`.
- **Sin público automático de Meta (Advantage+ audience).** En la API va como `targeting_automation.advantage_audience = 0`.
  - Con el público automático, la edad es solo una sugerencia y Meta enseña los anuncios a mayores de 40.
  - Pasó con Vídeos y Tu momento entre el 2 y el 8 de diciembre de 2026, y la escuela recibió una ola de contactos de más de 40 años.
- **Zona:** Barcelona y 40 km alrededor, solo donde vive la persona (`location_types: home`).
  - Excluidas las demás comunidades autónomas y África.
  - Ojo: en los conjuntos creados desde diciembre de 2026, Meta impone `frequently_in` + `home` aunque mandes solo `home`. Los conjuntos antiguos conservan `home`. No es un error nuestro.
- **Idiomas:** español y catalán (`locales: [1, 23]`).
- **Excluir** el público personalizado «Matriculados EAC» (`6849659720309`).

## Conjunto

- **Objetivo:** clientes potenciales.
  - `optimization_goal: LEAD_GENERATION`, `billing_event: IMPRESSIONS`.
  - `destination_type: ON_AD`, `promoted_object.page_id = 211889582504693`.
- **Formulario:** TCP usa el v6 (`3140941539588199`). Despachador va a su landing.
- **No mandar** `attribution_spec` por la API: da error al crear el conjunto.
- **Presupuesto en el conjunto**, no en la campaña, dentro de la campaña «EAC_TCP_BLOQUES_IMG_Nov26».
- **Nombres:**
  - Conjunto: `Bloque N · <tema> · <tipo>`.
  - Anuncio: `[Vídeo] <tema> · Bloque N · FORM v6` o `[Img] …`.

## Conjuntos que llevan a la web (landing)

- **Optimización:** `optimization_goal: OFFSITE_CONVERSIONS`, `destination_type: WEBSITE`.
- **Evento:** `promoted_object = {pixel_id: 1160570164138261, custom_event_type: LEAD}`.
- **Enlace con UTM:** `utm_source=meta&utm_medium=paid&utm_campaign=<nombre>&utm_content=<anuncio>`, para poder separar esos leads en el CRM.
- **Antes de activar:** hacer un envío de prueba del formulario y comprobar que el píxel registra el evento `Lead`.
  - El formulario de la landing es un iframe de GHL (`52wKTOkn5N48fcNraG6p`, «Form Social Ads»).
- **Ejemplo:** conjunto «Bloque 3 · Landing scroll TCP · Web» (`52672986931313`), creado el 10-dic.

## Proceso

1. **Se crea todo en pausa.**
2. **Antes de activar,** se comprueba leyendo la configuración por la API: edad, público automático desactivado, zona y exclusiones.
3. **Solo se activa** con el «activa» de Maikel en el chat.
4. **Antes de cada cambio** se guarda la configuración anterior, para poder deshacerlo.

## Pendiente

- «Tarjeta de embarque» (`52668704075513`) sigue con el público automático y la edad de 18 a 65.
  - Solo el 10 % de sus leads pasa de 40.
  - No se ha tocado porque acaba de salir del aprendizaje y es el anuncio más barato.
  - Si sube el porcentaje de mayores de 40, se corrige igual que los otros.
