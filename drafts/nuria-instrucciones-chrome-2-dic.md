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

---

## 7 · Esta semana · Revisar automatizaciones antiguas (SOLO LECTURA, no apagar nada)

Kliking tiene 101 automatizaciones publicadas. Estas parecen de lanzamientos o pruebas antiguas y pueden mandar mensajes con información vieja:

```
Estás en Kliking, en Automatización › Workflows. NO desactives, borres ni edites nada: solo mira y anota.
Para cada workflow de esta lista, ábrelo y dime en una tabla: nombre, disparador (trigger), si en los últimos 30 días ha inscrito a alguien (pestaña «Enrollment history» / «Historial de ejecución»: número y fecha de la última) y si algún email o WhatsApp de dentro tiene fechas, precios o enlaces de antes de noviembre de 2026.

Lista:
- Webinar 3 claves
- Recordatorios - Tres claves
- 9_te_llamamos_nr_tres_trampas
- WA · W1 bienvenida, WA · W2 24 h, WA · W3 2 h, WA · W4 en directo, WA · W5 replay, WA · W6 pide llamada, WA · W7 últimas horas, WA · W8 cita confirmada
- W3. Secuencia mails
- W4. Secuencia API 1-1
- VIP Black Friday · etiqueta.
- LEADS MARZO > OPORTUNIDAD
- Gestion de Agendas Calendly
- 2.5. SIA - CONVERSANDO CON SIA y 2.6. SIA - AGENDA CITA
- Mensaje Recibido Test
- Onboarding Programa MR (Método Roure)
- 🔴 BONUS PFD y 🔴 Onboarding Programa PFD (editados el 17-nov y el 1-dic: dime qué hacen)

Al final, marca cuáles crees que ya no se usan y cuáles mandan información antigua. Maikel decide luego qué se apaga.
```

---

## 8 · Esta semana · Saber quién ve cada clase (el código ya está puesto en las páginas)

Las páginas de las clases 1, 2 y 3 ya llevan el código de seguimiento (instalado el 2-dic). Solo cuenta si el enlace del email lleva el identificador de la persona.

```
Estás en Kliking. Abre el workflow «W1. Registro Evento y MET (Evergreen - Correo)».
En cada email que lleve un enlace a una clase (https://nuriaroure.com/clase-1_v2, clase-2_v2 o clase-3_v2, con o sin barra final), añade al final del enlace: ?a={{contact.id}}
Ejemplo: https://nuriaroure.com/clase-1_v2/?a={{contact.id}}
Si encuentras enlaces a clase-1_v1 o clase-2_v1, dímelo sin cambiarlos (puede que sean de otra versión).
No cambies ningún texto. Guarda y publica el workflow. Dime cuántos enlaces has cambiado y en qué emails.
```

El lunes siguiente compruebo en Kliking las etiquetas «clase 1 · empieza · FECHA».

---

## 9 · Para la edición del 16-dic, solo con el OK de Nuria · Nueva estructura de Meta (dejar en PAUSA)

Según el informe de calidad del lead: más presupuesto a los vídeos de El Círculo (Ads 17 y 27), que traen el doble de citas, y menos al Ad 2 de Ganadores CBO.

```
Estás en el Administrador de anuncios de Meta, cuenta de Nuria Roure. NO publiques ni actives nada: todo se queda en pausa o en borrador.
1. Duplica la campaña «⭕️ MSC [L][TF] EL CÍRCULO 27/11/26 - ABO» y llámala «⭕️ MSC [L][TF] EL CÍRCULO 11/12/26 - ABO CALIDAD».
2. En la copia, deja solo los conjuntos [B] MECÁNICA y [C] AUTORIDAD, y dentro de cada uno solo los anuncios Ad 17, Ad 25 y Ad 27.
3. Presupuesto de cada conjunto: el mismo que tienen hoy. No lo cambies.
4. Comprueba que la URL de destino es https://nr.nuriaroure.com/regitro-el-circulo-l/ con los mismos parámetros UTM.
5. Deja la campaña EN PAUSA. Haz una captura del resumen y dime qué has creado.
```

Maikel decide con Nuria cuánto presupuesto pasar del Ad 2 a esta campaña y cuándo activarla.

---

## 10 · Para la edición del 9 o del 16-dic, solo con el OK de Nuria · Anuncios de apoyo (dejar en PAUSA)

```
Estás en el Administrador de anuncios de Meta, cuenta de Nuria Roure. NO publiques nada.
1. Ve a Públicos y crea un público personalizado de sitio web (píxel) «Registradas El Círculo 14 días»: personas que visitaron una URL que contiene «gracias-por-tu-registro-al-circulo» en los últimos 14 días.
2. Mira si la página https://nr.nuriaroure.com/el-circulo-grupo-vip tiene el píxel (en «Orígenes de datos» › píxel › actividad por URL). Si lo tiene, crea otro público «Pulsan grupo El Círculo 14 días» con las visitas a una URL que contiene «el-circulo-grupo-vip».
3. Crea una campaña nueva «⭕️ MSC [APOYO] El Círculo · grupo y directo» con objetivo Tráfico, presupuesto de 10 € al día, EN PAUSA, con dos conjuntos:
   a) «Registradas sin grupo»: público «Registradas El Círculo 14 días», excluyendo «Pulsan grupo El Círculo 14 días» (si existe). Destino: https://nr.nuriaroure.com/el-circulo-grupo-vip
   b) «Aviso del directo»: público «Registradas El Círculo 14 días». Programación: solo martes y miércoles hasta las 19:00. Destino: https://nr.nuriaroure.com/el-circulo-grupo-vip
4. Usa como creatividad un vídeo corto de Nuria que ya esté en la cuenta (por ejemplo, el del Ad 17) con este texto: «Ya tienes tu plaza en El Círculo. Todo pasa en el grupo de WhatsApp: entra para no perderte el directo del miércoles a las 19:00.»
5. Déjalo todo EN PAUSA y dime qué has creado.
```
