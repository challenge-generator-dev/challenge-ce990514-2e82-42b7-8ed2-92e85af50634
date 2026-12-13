# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de un sistema de eventos en tiempo real con Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS 10 con KafkaJS |
| Patron arquitectonico | Arquitectura hexagonal por módulo: dominio y puertos en el núcleo, casos de uso en aplicación, adaptadores Kafka y HTTP en infraestructura, y composición de dependencias en OrdersModule. |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/cli 12.0.15
- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- class-transformer 0.5.1
- class-validator 0.15.1
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- ts-node 10.9.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración del entorno de Kafka**: El broker local lo aporta infra-local como plantilla de soporte y api incorpora un aprovisionador idempotente del topic de eventos, verificable sin un broker real.
- **Fase 2 — Publicación de eventos en Kafka**: Servicio que publica eventos de órdenes en el topic de Kafka.
- **Fase 3 — Consumo de eventos en Kafka**: Servicio que consume eventos de órdenes desde el topic de Kafka y actualiza la interfaz de usuario en tiempo real.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/orders/infrastructure/kafka/kafka-topic-provisioner.ts` — La pieza p1 (Aprovisionamiento idempotente de topics Kafka y manejo de fallos de administración, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p3 (Adaptación de eventos a registros Kafka y mapeo de errores de transporte, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts` — La pieza p4 (Suscripción a Kafka, deserialización y control del procesamiento de mensajes, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/infrastructure/http/order-events-sse-controller.ts` — La pieza p6 (Exposición de estado y eventos de aplicación mediante Server-Sent Events, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/application/ports/order-event-sink.port.ts` — absorbida: fuga de la pieza p3
- [ ] `api/src/orders/application/order-event-publisher.ts` — absorbida: fuga de la pieza p3
- [ ] `api/src/orders/application/order-events-feed.ts` — absorbida: fuga de la pieza p3
- [ ] `client/src/app/orders/orders-live.component.ts` — La pieza p7 (Estado reactivo y representación en Angular de eventos recibidos en tiempo real, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (2)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts` — `KafkaProducerClient.trim`
      Se invoca `trim` sobre `KafkaProducerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts` — `KafkaConfig.trim`
      Se invoca `trim` sobre `KafkaConfig`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (56)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/config/kafka.config.ts`
- `api/src/orders/domain/order-event.model.ts`
- `api/src/orders/domain/order-view.model.ts`
- `api/src/orders/domain/kafka-topic-spec.model.ts`
- `api/src/orders/domain/order-errors.ts`
- `api/src/orders/application/ports/order-event-sink.port.ts`
- `api/src/orders/infrastructure/kafka/kafka-topic-provisioner.ts`
- `api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts`
- `api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts`
- `api/src/orders/infrastructure/http/order-events-sse-controller.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/orders/application/ports/clock.port.ts`
- `api/src/orders/application/ports/id-generator.port.ts`
- `api/src/orders/application/ports/order-event-handler.port.ts`
- `api/src/orders/application/ports/injection-tokens.ts`
- `api/src/orders/infrastructure/kafka/kafka-producer-client.ts`
- `api/src/orders/infrastructure/kafka/kafkajs-producer-client.ts`
- `api/src/orders/infrastructure/kafka/kafka-consumer-client.ts`
- `api/src/orders/infrastructure/kafka/kafkajs-consumer-client.ts`
- `api/src/orders/application/ports/order-events-feed-port.ts`
- `api/src/orders/infrastructure/http/create-order-event-request.ts`
- `api/src/orders/infrastructure/http/order-events-command.controller.ts`
- `api/src/orders/infrastructure/kafka/kafka-admin-client.ts`
- `api/src/orders/infrastructure/kafka/kafkajs-admin-client.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `api/src/orders/orders.module.ts`
- `api/src/orders/application/system-clock.ts`
- `api/src/orders/application/random-id-generator.ts`
- `api/src/orders/application/order-event-publisher.ts`
- `api/src/orders/application/order-events-feed.ts`
- `api/src/orders/order-events.bootstrap.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/orders/order-contract.model.ts`
- `client/src/app/orders/order-event.model.ts`
- `client/src/app/orders/order-view.model.ts`
- `client/src/app/orders/order-events-source.ts`
- `client/src/app/orders/orders-live.component.ts`
- `client/src/app/app.component.html`
- `client/src/app/orders/order-events-stream-url.ts`
- `client/src/app/app.routes.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/config` (presente)
- `api/src/orders` (presente)
- `api/src/orders/domain` (presente)
- `api/src/orders/application` (presente)
- `api/src/orders/application/ports` (presente)
- `api/src/orders/infrastructure` (presente)
- `api/src/orders/infrastructure/kafka` (presente)
- `api/src/orders/infrastructure/http` (presente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/orders` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal por módulo: dominio y puertos en el núcleo, casos de uso en aplicación, adaptadores Kafka y HTTP en infraestructura, y composición de dependencias en OrdersModule.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e matriz-5)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
