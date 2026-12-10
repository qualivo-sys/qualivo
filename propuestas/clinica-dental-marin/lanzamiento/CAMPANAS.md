# Marín · Campañas de la cuenta nueva (lista para cargar)

Preparado el 10-dic. **Nada está creado en Meta.** Cuenta `act_2299688984147674` «Marín Clínica Dental»: activa, 0 € gastados y sin campañas (comprobado por API el 10-dic).
Se carga **en pausa** solo con el OK de Maikel. Se activa cuando estén firmados el contrato y el Anexo I y la clínica haya aprobado los textos.

Fuente del reparto: plan de medios enseñado el 27-nov (`arranque/detalle/`). Presupuesto [E]: 15 €/día ≈ 450 €/mes.

## Estructura

| Campaña | Conjunto | €/día | Público | Anuncios |
|---|---|---|---|---|
| MAR · C1 Primera visita · Lead | C1 · Patraix | 4 | Radio de 3-4 km desde la sede de Patraix, 25-65 años | Limpieza + TAC · Blanqueamiento + limpieza («vecinos de Patraix») |
| | C1 · Torrent | 3 | Radio de 3-4 km desde la sede de Torrent, 25-65 años | Las mismas ofertas, con «vecinos de Torrent» y la foto de Torrent |
| MAR · C2 Implantes · Lead | C2 · Patraix | 4 | Radio de 5-6 km desde Patraix, 40-70 años | Vídeo «Implante desde 1 € al día» · «Prótesis provisional fija» · «Lo vas dejando» (nuevo) |
| | C2 · Torrent | 4 | Radio de 5-6 km desde Torrent, 40-70 años | Los mismos, más una versión grabada en Torrent cuando exista |

- **Presupuesto por conjunto (ABO):** con tan poco dinero, sin un presupuesto fijo por sede Meta se lo daría todo a una de ellas.
- **Exclusión:** los radios de Patraix y de Torrent se solapan poco. Si se solaparan, se excluye el código postal de la otra sede.
- **Ortodoncia:** en pausa hasta tener un ángulo nuevo. El anuncio «¿Ortodoncia, a tu edad?» queda listo en `anuncios/`.
- **Categoría especial (por comprobar al cargarlas):** la salud no es una categoría especial, pero si un anuncio vende la financiación como oferta de crédito, Meta puede pedir la categoría de servicios financieros, que limita la edad y el radio. Por eso, en los textos, la financiación es «te lo explicamos en cuotas» y no una oferta de crédito. Nada de segmentar por condiciones médicas.

## Formulario (uno por sede: así llega la sede sin preguntarla)

1. Nombre · 2. Teléfono · 3. ¿Qué tratamiento te interesa? (implantes / limpieza / blanqueamiento / otro) · 4. ¿Cuándo te viene mejor venir? (mañanas / tardes / cuanto antes) · 5. ¿Te interesa conocer las opciones de financiación? (sí / no)
- Campo oculto `sede` = patraix | torrent → campo `sede` de GHL → etiqueta sede-* → embudo de su centro.
- Casilla de consentimiento para recibir comunicaciones (no premarcada) y enlace a la política de privacidad de la clínica.
- Pantalla final: «Te escribimos por WhatsApp desde el número de [Patraix | Torrent] en horario de clínica».

## Nombres y medición

- Anuncios: `MAR_C1_PAT_limpiezaTAC_v1`, `MAR_C2_TOR_implante1eur_v1`…
- UTM en el enlace del formulario: `utm_source=meta&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`
- Sin píxel por ahora: son formularios instantáneos. Los leads entran en GHL por la integración de formularios de Meta (con la sede del campo oculto).
- Lo que se mide de verdad: citas, visitas y presupuestos aceptados por sede en GHL, no el coste por formulario.

## Textos (pendientes de que los apruebe la clínica)

Base: `anuncios/index.html`. Reglas de cada anuncio:
- El **número de registro sanitario del centro** en el texto (Patraix y Torrent tienen el suyo).
- Sin «garantizado», «el mejor» ni «sin dolor», sin plazos prometidos, sin antes y después ni pacientes reconocibles.
- «Tratamiento tras valoración del especialista».
- Precios y financiación: solo los que confirme la clínica. Las ofertas históricas (limpieza + TAC 29,90 €, blanqueamiento + limpieza 99 €, «desde 1 € al día») **hay que reconfirmarlas** antes de usarlas.

## Lo que falta para cargarlas

| Falta | Quién | Bloquea |
|---|---|---|
| OK de Maikel para crearlas en pausa | Maikel | Crearlas |
| Direcciones exactas de las dos sedes (para los radios) | Clínica | Públicos |
| Nº de registro sanitario de cada centro | Clínica | Textos |
| Ofertas y condiciones de financiación vigentes | Clínica | Textos |
| OK a los textos | Clínica | Publicar |
| Contrato y Anexo I firmados | Clínica | Recibir leads en GHL |
| Los WhatsApp de cada sede conectados (o la decisión de Wazzap) | Clínica + Wazzap | Respuesta automática por sede |
