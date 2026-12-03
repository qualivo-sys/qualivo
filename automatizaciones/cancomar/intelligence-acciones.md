# CANCOMAR · Intelligence como herramienta de trabajo diaria

Estado a 3-dic-2026: el panel `qualivo.io/intelligence/?cuenta=cancomar` es **solo lectura**. Tiene dos apartados: Interesados (embudo por etapa, quién necesita atención y la lista) y Conversaciones (la lista y el chat, sin responder).
El equipo de admisiones (Inma, Silvia, Marta y Fico) no va a entrar en GHL, así que todo lo que necesiten tiene que estar en Intelligence.
Este documento **no está construido**: es la lista de lo que haría falta como acciones contra la API de GHL.

## Reglas para todas las acciones

- **Confirmación antes de escribir:** cada acción enseña qué va a cambiar («Mover a Plaza reservada · Ana G.») y pide «Confirmar».
- **Registro de quién lo hizo:** cada escritura queda en un registro propio (Postgres, tabla `cc_registro`) con usuario, acción, contacto, antes/después y hora. En GHL se añade además una nota «Hecho desde Intelligence por <usuario>» cuando el cambio no deja rastro propio.
- **Un endpoint por acción:** `POST /api/intelligence-cancomar/?accion=<x>`, con sesión de usuario y token CSRF (cabecera propia y comprobación del `Origin`).
- **Lista blanca:** solo se pueden escribir las etapas del embudo «CANCOMAR · Formación marítima» y los campos de esta lista; cualquier otro valor se rechaza en el servidor.
- **Sin datos personales en el navegador:** se mantiene igual. Para responder no hace falta el teléfono, porque GHL envía por `contactId`.

## Acciones

| # | Acción | Prioridad | API de GHL | Permiso (scope) | Estimación |
|---|--------|-----------|------------|-----------------|------------|
| 1 | Ver la conversación de WhatsApp de cada interesado | **Hecha** (solo lectura) | `GET /conversations/search`, `GET /conversations/{id}/messages` | `conversations.readonly`, `conversations/message.readonly` | — |
| 2 | Mover de etapa (lista de espera, plaza reservada, matriculado…) | P1 | `PUT /opportunities/{id}` (`pipelineStageId`, `status`) | `opportunities.write` | 0,5 días |
| 3 | Tomar el control de una conversación (etiqueta `no-bot`) y devolvérsela al asistente | P1 | `POST /contacts/{id}/tags`, `DELETE /contacts/{id}/tags` | `contacts.write` | 0,5 días |
| 4 | Responder por WhatsApp desde el chat | P1 | `POST /conversations/messages` (`type: WhatsApp`, `contactId`) | `conversations/message.write` | 1 día (con plantillas fuera de la ventana de 24 h: +0,5) |
| 5 | Aprobar o editar la respuesta que propone el asistente | P1 | La propuesta sale del asistente (`api/wa-agente.js`); al aprobar, igual que la 4 | `conversations/message.write` | 1 día (cola de borradores + interfaz) |
| 6 | Avisos y tareas de «quiere hablar con una persona» | P1 | Leer: etiqueta o `GET /contacts/{id}/tasks`. Crear o cerrar: `POST` y `PUT /contacts/{id}/tasks/{taskId}` | `contacts.readonly`, `contacts.write` | 0,5 días |
| 7 | Rellenar campos: curso, convocatoria, estado del título, importe, importe pagado, certificado caduca, situación | P2 | `PUT /contacts/{id}` (`customFields`) | `contacts.write` | 0,5 días |
| 8 | Añadir notas | P2 | `POST /contacts/{id}/notes` (también `GET` para verlas) | `contacts.write` (`contacts.readonly` para leer) | 0,5 días |
| 9 | Marcar como leída | P3 | `PUT /conversations/{id}` (`unreadCount: 0`) | `conversations.write` | 0,25 días |
| 10 | Ver el registro de cambios (quién hizo qué) | P2 | Ninguna: tabla propia `cc_registro` | — | 0,5 días |

**Total estimado:** unos 5-6 días de trabajo, más 1 día para los usuarios por persona.

Orden propuesto:
1. Usuarios por persona.
2. Mover de etapa (2), tomar el control (3) y avisos (6).
3. Responder (4) y aprobar respuestas del asistente (5).
4. Campos (7), notas (8) y registro (10).

## Usuarios por persona (en lugar de la contraseña única)

- Hoy hay una sola contraseña (`INTELLIGENCE_CLAVE_CANCOMAR`). Para saber quién hizo cada cosa, cada persona necesita su propio usuario.
- **Propuesta:** entrada con enlace mágico por email (sin contraseñas que recordar). Lista blanca de 4 usuarios en una variable de entorno o en una tabla `cc_usuarios` (nombre, email, rol). La cookie de sesión firmada (como `api/_intel-sesion.js`) lleva el id de usuario.
- **Roles:** `admisiones` (todas las acciones) y `lectura` (solo ver, para dirección).
- La contraseña única puede seguir como acceso de solo lectura hasta que estén los usuarios.

## Permisos que hay que añadir a la integración privada de la subcuenta

Hoy (lectura): `opportunities.readonly`, `contacts.readonly`, `locations/customFields.readonly`, `conversations.readonly`, `conversations/message.readonly`.

Para escribir: `opportunities.write`, `contacts.write`, `conversations.write`, `conversations/message.write`.

Al ampliar los permisos se genera un token nuevo. Es buen momento para **rotar la clave de GHL de CANCOMAR**, que está pendiente, y actualizarla en Vercel (`CANCOMAR_GHL_API_KEY`).
