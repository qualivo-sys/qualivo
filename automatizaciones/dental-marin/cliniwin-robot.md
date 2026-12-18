# Marín · Robot Cliniwin → CRM

Objetivo: **cuando recepción da una cita en Cliniwin a un lead de anuncios, el CRM lo sabe solo**: le pone fecha y hora, pasa su trato a «Cita agendada», paran los seguimientos y Meta recibe la señal de cita. Después, lo mismo con presupuestos y aceptados.

## Piezas

| Archivo | Qué hace | Estado |
|---|---|---|
| `cliniwin-robot.js` | Entra en Cliniwin con el usuario «Qualivo», descarga «Citas pendientes» (y «Presupuestos») y llama al importador. Borra los Excel al acabar. Sin capturas ni HTML guardado | Hecho y probado con una pantalla simulada |
| `cliniwin-pasos.json` | Los clics de la pantalla de Cliniwin (selectores) | **Plantilla: falta rellenarla con Chrome** |
| `cliniwin-a-ghl.py` | Cruza por teléfono **solo con leads de anuncios (origen-meta)**, pone `fecha_cita`, `hora_cita`, `id_clinic`, etiquetas `cita-confirmada` y `cita-cliniwin`, y mueve el trato a «Cita agendada» (nunca hacia atrás). No repite lo que ya está. Vista previa por defecto; `--aplicar` para escribir | Hecho y probado con datos inventados |

## Hecho el 18-dic (Torrent)

- Creado en Cliniwin Torrent el nivel **«NUEVO NIVEL»** (Cliniwin no deja renombrarlo desde la web) con solo **Citas pendientes, Listados y Próximas citas** permitidas; las otras 42 pantallas (Historia clínica, Ficha paciente, Agenda, Facturas…) denegadas.
- Creado el usuario **QUALIVO** con ese nivel. Entra bien y abre los listados. La contraseña la tiene Maikel (no está en el repo).
- Mapeado el acceso: selectores de entrada y mosaicos del menú (ver `cliniwin-pasos.json`). «Citas pendientes» es la **lista de espera**; para las citas dadas se usará **Próximas citas**.
- No se ha abierto ninguna pantalla con pacientes. Falta mapear los filtros y el botón de exportar de «Próximas citas» y «Presupuestos», que ya enseñan pacientes: **con el Anexo I firmado**.

## Sincronización lead a lead: `cliniwin-sync.js` (la buena)

Con el usuario QUALIVO no hace falta bajar listados enteros: para cada lead de anuncios del CRM busca **su móvil** en Cliniwin → Listados → Pacientes y lee solo Código, Fecha alta, F.1.V. y F.U.V.

| En Cliniwin | En el CRM |
|---|---|
| Tiene ficha creada desde el día que entró como lead | «Cita agendada» · etiquetas `ficha-cliniwin`, `cita-cliniwin` · `id_clinic` |
| Ficha anterior al lead | Ya era paciente · etiqueta `ya-paciente` (no se mueve) |
| F.1.V. desde ese día | «Vino a primera visita» · etiqueta `vino` |
| Presupuesto (Listados → Presupuestos, últimos 120 días, por Código) | Importe, fecha y estado · «Presupuesto entregado» o «Aceptado» · `presupuesto-pendiente` / `aceptado` |

- Solo avanza tratos, nunca los mueve hacia atrás, y no repite lo que ya está.
- **No pone la fecha ni la hora de la cita**: Listados → Pacientes no las trae. Para eso haría falta permitir «Parte diario» al nivel de QUALIVO. Como no toca `fecha_cita`, tampoco dispara la confirmación del workflow 2.
- Probado contra Cliniwin Torrent el 18-dic: entrada, búsqueda por móvil y lectura de 290 presupuestos (sin extraer ninguno que no sea de un lead).
- `--silencioso` para las tareas programadas (solo totales). Plantilla de GitHub Actions para un repositorio privado: `plantillas/cliniwin-sync.yml`.

## Antes de encenderlo (bloqueantes)

1. **Anexo I firmado.**
2. **Usuario «Qualivo» en Cliniwin**, en cada instalación (Torrent es `dentalmarintorrent`; Patraix por confirmar): Configuración → Seguridad → nivel «Qualivo» solo con Agenda, Citas pendientes, Presupuestos y sus listados; sin Ficha paciente ni Historia clínica.
3. **Decidir la confirmación**: al poner la fecha de cita, el workflow 2 manda una confirmación por WhatsApp. Si Cliniwin ya manda la suya, en el W2 añadir «si tiene la etiqueta `cita-cliniwin` → no enviar» (solo cambia la etapa).

## Paso con Chrome (una vez por instalación, ~15 min)

> Entra en Cliniwin con el usuario «Qualivo» (no con el de Carlos). No copies nombres, teléfonos ni ningún dato de pacientes: solo la estructura de la pantalla.
> 1. Dime la URL de entrada y el selector (id, name o texto) del campo usuario, del campo contraseña y del botón de entrar, y algo que aparezca siempre al entrar.
> 2. Ve a Listados → Citas pendientes. Dime los clics para llegar, los selectores de los campos de fecha desde y hasta (y su formato), del botón de buscar y del botón de exportar a Excel. ¿Descarga un .xls, .xlsx o .csv? ¿El listado trae una columna de hora o la hora va dentro de la fecha?
> 3. Lo mismo con Listados → Presupuestos.
> 4. ¿Hay botón de cerrar sesión? Su selector.
> 5. Si algo está dentro de un iframe o abre una ventana nueva, dímelo.

Con eso se rellena `cliniwin-pasos.json` y se prueba con `--solo-descargar` y luego en vista previa.

## Dónde corre

Este repositorio es **público**: el robot no debe correr aquí con GitHub Actions (los registros serían públicos). Opciones:
- **Recomendado:** un repositorio **privado** solo para robots, con GitHub Actions programado cada hora de 8:00 a 21:00 (lunes a sábado) y las claves como secretos. Coste 0.
- Alternativa: un servidor pequeño (o Browserless llamado desde n8n).

Variables: `CLINIWIN_<SEDE>_URL`, `CLINIWIN_<SEDE>_USUARIO`, `CLINIWIN_<SEDE>_CLAVE`, y las de GHL de cada sede (`DENTALMARIN_GHL_API_KEY` / `DENTALMARIN_GHL_LOCATION_ID`, `DENTALMARIN_TORRENT_GHL_API_KEY` / `DENTALMARIN_TORRENT_GHL_LOCATION_ID`).

## Orden de puesta en marcha

1. Chrome: rellenar los pasos (Torrent primero).
2. `node cliniwin-robot.js --sede torrent --solo-descargar` → descarga bien.
3. `node cliniwin-robot.js --sede torrent` → vista previa: qué leads cruzan y qué se cambiaría.
4. Revisión con Maikel → `--aplicar` una vez a mano → programarlo.
5. Repetir con Patraix. Después: «vino» (listado de citas pasadas) y presupuestos.

Mientras tanto, recepción apunta la cita en el panel (Recorrido → «Cita agendada» con la hora).
