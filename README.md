# Implementación de un sistema de eventos en tiempo real con Kafka

El sistema debe publicar y consumir eventos en un topic de Kafka y mostrarlos en tiempo real en la interfaz de usuario. Los eventos representan el estado de las órdenes en un sistema de comercio electrónico. El sistema debe manejar la publicación y suscripción a eventos de Kafka, y actualizar la interfaz de usuario en tiempo real con los cambios en el estado de las órdenes.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración del entorno de Kafka

**Objetivo:** Configurar un entorno de Kafka para la publicación y consumo de eventos.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Usa infra-local únicamente para disponer del broker Kafka local; no conviertas su plantilla en una pieza evaluada.
- Implementa en api la validación, comprobación y creación idempotente del topic mediante un cliente de administración inyectado.
- Verifica con dobles del cliente los casos de topic ausente, topic existente, configuración inválida y fallo del broker.

**Entregable:** El broker local lo aporta infra-local como plantilla de soporte y api incorpora un aprovisionador idempotente del topic de eventos, verificable sin un broker real.

<details>
<summary>Pistas de conocimiento</summary>

- Considera la configuración de los brokers de Kafka y la creación de topics.
- Explora las opciones de configuración para asegurar la disponibilidad y el rendimiento del topic.

</details>

### Fase 2: Publicación de eventos en Kafka

**Objetivo:** Implementar la publicación de eventos de órdenes en el topic de Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementa un servicio que publique eventos de órdenes en el topic de Kafka.
- Asegúrate de que los eventos contengan la información necesaria sobre el estado de las órdenes.
- Verifica que los eventos se publiquen correctamente en el topic.

**Entregable:** Servicio que publica eventos de órdenes en el topic de Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Considera la estructura de los eventos y la información que deben contener.
- Explora las opciones para asegurar la consistencia y la entrega de los eventos.

</details>

### Fase 3: Consumo de eventos en Kafka

**Objetivo:** Implementar la suscripción y consumo de eventos de órdenes desde el topic de Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementa un servicio que se suscriba y consuma eventos de órdenes desde el topic de Kafka.
- Asegúrate de que el servicio actualice la interfaz de usuario en tiempo real con los cambios en el estado de las órdenes.
- Verifica que los eventos se consuman y procesen correctamente.

**Entregable:** Servicio que consume eventos de órdenes desde el topic de Kafka y actualiza la interfaz de usuario en tiempo real.

<details>
<summary>Pistas de conocimiento</summary>

- Considera la implementación de un consumidor de Kafka y la actualización de la interfaz de usuario.
- Explora las opciones para manejar errores y recuperarse de fallos en el consumo de eventos.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es Kafka y para qué se utiliza en este reto?
- **paraQueSirve**: ¿Para qué sirve la publicación y consumo de eventos en Kafka en este sistema?
- **comoSeUsa**: ¿Cómo se usa Kafka para publicar y consumir eventos en este reto?
- **erroresComunes**: ¿Qué errores comunes pueden ocurrir al publicar y consumir eventos en Kafka y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica la implementación de un sistema de eventos en tiempo real con Kafka?

## Criterios de Evaluacion

- Configuración correcta del entorno de Kafka y creación del topic de eventos.
- Implementación correcta del servicio que publica eventos de órdenes en Kafka.
- Implementación correcta del servicio que consume eventos de órdenes desde Kafka y actualiza la interfaz de usuario en tiempo real.
- Manejo adecuado de errores y recuperación de fallos en la publicación y consumo de eventos.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del entorno de Kafka | Aprovisionamiento idempotente de topics Kafka y manejo de fallos de administración | `api/src/orders/infrastructure/kafka/kafka-topic-provisioner.ts:KafkaTopicProvisioner` | Con un doble de KafkaAdminClient, un topic ausente se crea una sola vez con el nombre y las particiones configurados; si ya existe, no se vuelve a crear.; Una configuración inválida o un fallo del cliente de administración produce un error identificable y nunca un falso éxito.; La lógica evaluada de aprovisionamiento reside en api, mientras infra-local conserva exclusivamente su papel de soporte. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Publicación de eventos en Kafka | Construcción y validación de eventos de dominio antes de su publicación | — | Un cambio válido de estado produce exactamente un evento con eventId, orderId, estado y occurredAt, y el adaptador lo envía al topic configurado usando orderId como clave.; Las entradas inválidas y los fallos de serialización o del productor producen errores observables y nunca confirmaciones falsas. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | Adaptación de eventos a registros Kafka y mapeo de errores de transporte | `api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts:KafkaOrderEventProducer` | Un cambio válido de estado produce exactamente un evento con eventId, orderId, estado y occurredAt, y el adaptador lo envía al topic configurado usando orderId como clave.; Las entradas inválidas y los fallos de serialización o del productor producen errores observables y nunca confirmaciones falsas. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Consumo de eventos en Kafka | Suscripción a Kafka, deserialización y control del procesamiento de mensajes | `api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts:KafkaOrderEventsConsumer` | Cada mensaje válido se deserializa y entrega al manejador de aplicación; un fallo del manejador no se registra como procesamiento exitoso.; El feed conserva el último estado por orden, evita duplicados y eventos atrasados, y distribuye los eventos aceptados mediante SSE.; El componente Angular refleja altas y cambios de estado sin recargar, conserva la última vista válida ante eventos inválidos y permite reintentar sin duplicar suscripciones. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Reducción de eventos a estado vivo con deduplicación y control de orden temporal | — | Cada mensaje válido se deserializa y entrega al manejador de aplicación; un fallo del manejador no se registra como procesamiento exitoso.; El feed conserva el último estado por orden, evita duplicados y eventos atrasados, y distribuye los eventos aceptados mediante SSE.; El componente Angular refleja altas y cambios de estado sin recargar, conserva la última vista válida ante eventos inválidos y permite reintentar sin duplicar suscripciones. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Exposición de estado y eventos de aplicación mediante Server-Sent Events | `api/src/orders/infrastructure/http/order-events-sse-controller.ts:OrderEventsSseController` | Cada mensaje válido se deserializa y entrega al manejador de aplicación; un fallo del manejador no se registra como procesamiento exitoso.; El feed conserva el último estado por orden, evita duplicados y eventos atrasados, y distribuye los eventos aceptados mediante SSE.; El componente Angular refleja altas y cambios de estado sin recargar, conserva la última vista válida ante eventos inválidos y permite reintentar sin duplicar suscripciones. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Estado reactivo y representación en Angular de eventos recibidos en tiempo real | `client/src/app/orders/orders-live.component.ts:OrdersLiveComponent` | Cada mensaje válido se deserializa y entrega al manejador de aplicación; un fallo del manejador no se registra como procesamiento exitoso.; El feed conserva el último estado por orden, evita duplicados y eventos atrasados, y distribuye los eventos aceptados mediante SSE.; El componente Angular refleja altas y cambios de estado sin recargar, conserva la última vista válida ante eventos inválidos y permite reintentar sin duplicar suscripciones. | — | — |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /orders/events`
  - `GET /orders/events/stream`
- `client` expone http (api: http://localhost:3000):
  - `POST /orders/events`
  - `GET /orders/events/stream`

## Verificacion

El proyecto esta listo para trabajar cuando este comando corre sin errores:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
