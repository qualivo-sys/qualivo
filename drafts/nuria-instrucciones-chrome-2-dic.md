# Nuria Roure · instrucciones para Claude en Chrome (2-dic)

Pega cada bloque en Claude en Chrome con la sesión de Kliking (y de ThriveCart, cuando toque) abierta. Van por orden de urgencia.
Regla para Chrome en todos: **no borres nada, no envíes campañas ni emails a nadie y, antes de guardar, haz una captura del antes y del después.**

---

## 1 · URGENTE, antes de las 18:30 · Asistencia al directo de hoy (2-dic, 19:00)

```
Estás en Kliking (GoHighLevel) de la cuenta de Nuria Roure. Objetivo: que hoy se registre quién pulsa el enlace del Zoom del directo de El Círculo y quién hace check-in.

Ya existen dos trigger links (Marketing › Trigger Links):
- «Directo El Círculo (Zoom)» → https://us02web.zoom.us/j/82466269883 · código {{trigger_link.rNU1yp0dOcqtmiep1dpq}}
- «Check-in directo El Círculo (estoy aquí)» → https://www.nuriaroure.com/llamada-admision · código {{trigger_link.sE7eNWR4sUE6v9Q2I3AJ}}

Paso 1. Ve a Automatización › Workflows y busca un workflow que empiece con «Trigger Link Clicked». Si no existe, crea uno nuevo llamado «Asistencia directo El Círculo» con dos ramas o dos workflows:
  a) Disparador: Trigger Link Clicked = «Directo El Círculo (Zoom)» → Acción: Add Tag «asiste directo 2026-12-02».
  b) Disparador: Trigger Link Clicked = «Check-in directo El Círculo (estoy aquí)» → Acción: Add Tag «check-in directo 2026-12-02».
  Si ya existe, solo cambia la fecha de la etiqueta a 2026-12-02. Permite que el contacto entre más de una vez. Guarda y PUBLICA.

Paso 2. Busca el workflow de El Círculo que envía los mensajes del día del directo (emails «Hoy a las 19:00» / «En media hora» y el WhatsApp del día). En cada mensaje, donde esté el enlace del Zoom escrito tal cual (https://us02web.zoom.us/j/82466269883 u otro enlace de Zoom), sustitúyelo por {{trigger_link.rNU1yp0dOcqtmiep1dpq}}. En los emails, si es un botón, pon ese código como URL del botón. No cambies ningún otro texto. Guarda y PUBLICA el workflow.

Paso 3. Abre la vista previa de un email y comprueba que el botón lleva a un enlace de Kliking (link.kliking.io/…) y no directamente a zoom.us.

Al terminar dime: nombre del workflow de asistencia, qué mensajes has cambiado y si alguno no tenía enlace de Zoom.
```

Mañana por la mañana compruebo desde aquí cuántas personas tienen cada etiqueta.

---

## 2 · Hoy · Página de gracias del 11 Pasos en ThriveCart (los dos productos)

La página ya está publicada en la web de Nuria: **https://nuriaroure.com/gracias-por-tu-compra-11-pasos/** (lleva el píxel de compra). No hace falta crear nada en Kliking.
Lo lleva el equipo de Nuria (Elisea). Si prefieres que lo haga ella, pásale solo la URL. Si lo haces tú:

```
Estás en ThriveCart (cuenta dranuriaroure). Ve a Products y edita «A 11 pasos del Sueño» (euros).
Pestaña Fulfillment › After purchase. En «Send students to a custom success page before accessing their course» pon:
https://nuriaroure.com/gracias-por-tu-compra-11-pasos/
No toques el curso ni las etiquetas. Pulsa Save.

Repite lo mismo en «A 11 pasos del Sueno Dolar». En ese producto mira además, y dímelo sin cambiar nada:
- qué curso tiene asignado (debe ser «A 11 Pasos del sueño (diciembre26)»),
- qué etiquetas pone (deben ser 11pasosdiciembre26 y bonus11pasos),
- qué precio tiene.

Por último, en ThriveCart Learn abre el curso «A 11 Pasos del sueño (diciembre26)» y dime cómo está programada la apertura de las lecciones (drip): si el Paso 1 se abre el 5 de diciembre y luego uno por día. No cambies nada.
```

---

## 3 · Hoy · Precio antiguo en la página antigua del 11 Pasos

`nr.nuriaroure.com/programa-a-11-pasos-del-sueno` dice «Inversión: Solo 175€», pero el pago cobra 185 €.

```
Estás en Kliking. Ve a Sites › Funnels y busca la página con la ruta «programa-a-11-pasos-del-sueno». Ábrela en el editor.
Busca el texto «Inversión: Solo 175€» (y cualquier otro «175») y cámbialo por 185 €. No cambies nada más. Guarda y publica.
Comprueba la página en vivo en https://nr.nuriaroure.com/programa-a-11-pasos-del-sueno
```

---

## 4 · Antes del sábado · Flujo de compra del 11 Pasos

```
Estás en Kliking. Ve a Automatización › Workflows y abre «Onboarding Programa A 11 Pasos del Sueño». Solo revisa y dime, sin cambiar nada salvo el punto c:
a) Qué plantilla usa el Email #1 y si el texto dice «5 de diciembre» y «3 sesiones».
b) Qué plantilla usa el Email #2.
c) El paso de espera antes del Email #2: si dice «15 días», cámbialo a «Esperar hasta una fecha»: 17 de diciembre de 2026 a las 10:00 (Europe/Madrid). Guarda y publica.
```

---

## 5 · Esta semana · Página «tu llamada» en el recordatorio de la sesión

```
Estás en Kliking. Ve a Automatización › Workflows y busca el workflow que envía los recordatorios por WhatsApp de la sesión o llamada agendada con el equipo de Nuria (el del día antes o el mismo día de la cita).
En el WhatsApp de recordatorio, añade al final esta línea, sin borrar nada:
«Aquí tienes qué esperar y cómo prepararte (2 minutos): https://nr.nuriaroure.com/tu-llamada»
Guarda y publica. Dime el nombre del workflow y en qué mensaje lo has puesto.
```

---

## 6 · Esta semana · Publicar el test nuevo (pide email antes del resultado)

El código está en **https://qualivo.io/nuria/codigo/test-patrones.txt**. Envía los datos a nuestra API (comprobada hoy: responde).

```
Estás en Kliking. Ve a Sites › Funnels y abre la página «test-patrones» (https://nr.nuriaroure.com/test-patrones) en el editor.
Antes de nada, duplica la página como copia de seguridad («test-patrones copia 2-dic»).
Abre https://qualivo.io/nuria/codigo/test-patrones.txt en otra pestaña y copia TODO el texto.
En la página original, sustituye el contenido del bloque de código personalizado (Custom HTML/Code) por el texto copiado. Si hay varias secciones antiguas del test, ocúltalas en vez de borrarlas. Guarda y publica.
Prueba el test en vivo con datos de prueba (nombre «Prueba Qualivo», email de prueba) y dime si al final pide los datos y muestra el resultado.
```

Después de la prueba compruebo que el contacto de prueba entró en el pipeline y lo borro yo.

---

## Lo que NO hace falta tocar

- **Contactos con origen «Registro Taller ADS - Semana Sueño».** Vienen de la página de WordPress `nuriaroure.com/registro-el-circulo-c/`, que usa el formulario antiguo. La usan los anuncios «Ad 17 … ESCALADO» y «Ad 33 … ESCALADO» de la campaña TT. Esas personas **sí reciben la etiqueta de la edición** (20 de 20 en la del 9-dic), así que no se pierde ningún registro: solo cambia el nombre del origen. Si queréis unificarlo, se cambia el formulario de esa página por «REGISTRO ADS - EL CÍRCULO»; lo puedo hacer yo en WordPress cuando me digas.
- **Ofertas 5 y 6 del Black Friday:** la oferta ya acabó.
