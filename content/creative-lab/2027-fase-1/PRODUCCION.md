# Creative Lab 2027 · Fase 3 · borradores (16-dic-2026)

Aprobado por Maikel el 16-dic: borradores de AD03 y AD01, en ese orden, y de los reels R01 y R02. AD02 queda en reserva. Tope: 255 créditos. Nada a calidad final hasta revisar los montajes.

**Gasto real: 242 créditos [C]** (16 planos de 5 s en borrador, 15 créditos cada uno, y 2 fotogramas). Saldo: 813,01 [C].

**Estado:** cuatro borradores montados a 720 × 1280 con locución provisional («Javier», sin acelerar) y música del catálogo ya usado. Sin publicar. Personas generadas. Funciones del sistema pendientes de confirmar con Growth.

## Cómo se montan

`motor/motor.py` monta cada pieza a partir de su ficha (`spec.json`): escenas, locución por bloques, capas del sistema y cierre. Los planos generados no se suben al repositorio.

```
ELEVENLABS_API_KEY=... python3 motor/motor.py voz <carpeta de la pieza>
python3 motor/motor.py montar <carpeta de la pieza> <carpeta de planos> <salida.mp4>
```

Fichas: `lab27-ad03/`, `lab27-ad01/`, `../../video/2026-12-15-reels-marca/r01/` y `r02/`.

## AD03 · Marketing vs. Admisiones (34,2 s)

Con los cambios de Maikel: campana, rótulo «Marketing vs. Admisiones», las dos frases en el ring, imagen congelada y locución que nombra a las escuelas de formación online.

| Plano | Job |
|---|---|
| Ring, campana | `68c9900d-2630-47d2-9fd4-cb15e69c0c46` |
| Marketing: «¡Te estoy consiguiendo solicitudes de alumnos!» | `f33c3332-e40b-45b1-803c-2cfb466ef39c` |
| Admisiones: «¡Pues nadie se matricula!» (fotograma `1f51156a-d499-4e3c-b47b-fb46eaf2d91b`) | `1ce413de-7166-4c3b-957d-ef935066e057` |
| Sin guantes, misma pantalla | `bb1315f7-3efa-4ca5-b8ae-32519208e8dc` |

Por comprobar de oído: la transcripción automática del plano de Admisiones devuelve «matula» en vez de «matricula». Puede ser la dicción del modelo o un fallo de la transcripción.

## AD01 · Dos escuelas (39,7 s)

Pantalla dividida al principio (Escuela A | Escuela B). Después, arriba la Escuela A en vídeo con lo que hace a mano y abajo la Escuela B con el sistema funcionando, en tres acciones: cualificar, gestionar oportunidades y conectar resultados con campañas.

| Plano | Job |
|---|---|
| A · asesora con herramientas sueltas | `5fea9723-f365-4ba3-a7ab-ac752e6a29d6` |
| B · asesora con una sola pantalla | `f9b21b43-2ccd-408d-a441-d5f2643f223d` |
| A · marketing solo con su informe (fotograma `f5f19a0f-9cf3-45cd-8a77-c85045e514ef`) | `e57a0e52-fea6-4a28-b23f-67f9ff102759` |
| B · marketing y admisiones juntos | `a5b63491-07db-44f5-817d-1df4e294adcd` |

## R01 · La empresa de 2027 (37,1 s)

| Plano | Job |
|---|---|
| Desbordado | `7cad6cbf-d9db-4942-ae13-241ad26fcd17` |
| Seis brazos | `3923d6b1-2b15-4c22-949a-f259914902e8` |
| Los papeles se ordenan solos | `e061bfa9-22a2-4595-9c16-4ff471e90bd0` |
| El equipo decide | `78e5e547-8d46-4ff3-9156-5c68b63d5c46` |

El último bloque vuelve al plano de los seis brazos («no serán las que tengan más empleados») y cierra con los rótulos Personas, Tecnología y Procesos: es el hueco para la voz o el plano de Maikel.

## R02 · El empresario que conduce a ciegas (33,1 s)

| Plano | Job |
|---|---|
| Cuadro apagado | `99eb662b-21cf-40f4-8853-2bcd6c82ad45` |
| «Conduciendo» el despacho | `fa289a65-d967-4ca3-b7d1-0291e9f8d14b` |
| Mesa de informes | `9dd5ee81-3c3b-481d-9676-6901a82f496b` |
| Amanecer con el cuadro encendido | `ae9d12da-c117-4660-965e-f39b54812b05` |

El plano del amanecer traía texto falso en la esquina inferior; se recorta con un 10 % de ampliación. El panel Intelligence es la captura real del entorno de demostración.

## Pendiente

- Revisión de Maikel de los cuatro montajes y elección de cuáles pasan a producción definitiva.
- Growth: confirmar las funciones enseñadas (origen de campaña, WhatsApp con preguntas, puntuación, etapas, prioridad, comparación de campañas).
- Versión final: planos a calidad completa, 1080 × 1920, recorte 4:5, sonido de ambiente y música definitiva. Se presupuesta por pieza.
