# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/orders/infrastructure/kafka/kafka-topic-provisioner.ts` — La pieza p1 (Aprovisionamiento idempotente de topics Kafka y manejo de fallos de administración, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p3 (Adaptación de eventos a registros Kafka y mapeo de errores de transporte, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts` — La pieza p4 (Suscripción a Kafka, deserialización y control del procesamiento de mensajes, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/infrastructure/http/order-events-sse-controller.ts` — La pieza p6 (Exposición de estado y eventos de aplicación mediante Server-Sent Events, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/application/ports/order-event-sink.port.ts` — absorbida: fuga de la pieza p3
- `api/src/orders/application/order-event-publisher.ts` — absorbida: fuga de la pieza p3
- `api/src/orders/application/order-events-feed.ts` — absorbida: fuga de la pieza p3
- `client/src/app/orders/orders-live.component.ts` — La pieza p7 (Estado reactivo y representación en Angular de eventos recibidos en tiempo real, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts` — `KafkaProducerClient.trim`: Se invoca `trim` sobre `KafkaProducerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts` — `KafkaConfig.trim`: Se invoca `trim` sobre `KafkaConfig`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e matriz-5)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de un sistema de eventos en tiempo real con Kafka
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración del entorno de Kafka — objetivo: Configurar un entorno de Kafka para la publicación y consumo de eventos. — entregable (NO resolver): El broker local lo aporta infra-local como plantilla de soporte y api incorpora un aprovisionador idempotente del topic de eventos, verificable sin un broker real.
- Fase 2: Publicación de eventos en Kafka — objetivo: Implementar la publicación de eventos de órdenes en el topic de Kafka. — entregable (NO resolver): Servicio que publica eventos de órdenes en el topic de Kafka.
- Fase 3: Consumo de eventos en Kafka — objetivo: Implementar la suscripción y consumo de eventos de órdenes desde el topic de Kafka. — entregable (NO resolver): Servicio que consume eventos de órdenes desde el topic de Kafka y actualiza la interfaz de usuario en tiempo real.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/cli": "12.0.15",
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2",
    "ts-node": "10.9.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/config/kafka.config.ts ===
import type { KafkaConfig as KafkaJsKafkaConfig, SASLOptions } from 'kafkajs';

// Configuracion tolerante: los valores ausentes o invalidos usan defaults locales.
export const KAFKA_DEFAULTS = {
  clientId: 'order-events-api',
  brokers: ['localhost:9092'] as readonly string[],
  topic: 'order-events',
  groupId: 'order-events-realtime-consumers',
  ssl: false,
  connectionTimeout: 3000,
  authenticationTimeout: 3000,
  requestTimeout: 30000,
  enforceRequestTimeout: true,
  retry: {
    retries: 5,
    initialRetryTime: 100,
    maxRetryTime: 30000,
    factor: 0.2,
    multiplier: 2,
  },
  consumer: {
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
    maxBytesPerPartition: 1048576,
    partitionsConsumedConcurrently: 1,
    fromBeginning: false,
    autoCommit: true,
  },
} as const;

export type KafkaSaslMechanism = 'plain' | 'scram-sha-256' | 'scram-sha-512';

export interface KafkaSaslConfig {
  readonly mechanism: KafkaSaslMechanism;
  readonly username: string;
  readonly password: string;
}

export interface KafkaRetryConfig {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaClientConfig {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly ssl: boolean;
  readonly connectionTimeout: number;
  readonly authenticationTimeout: number;
  readonly requestTimeout: number;
  readonly enforceRequestTimeout: boolean;
  readonly retry: KafkaRetryConfig;
  readonly sasl?: KafkaSaslConfig;
}

export interface KafkaConsumerConfig {
  readonly groupId: string;
  readonly sessionTimeout: number;
  readonly heartbeatInterval: number;
  readonly maxBytesPerPartition: number;
  readonly partitionsConsumedConcurrently: number;
  readonly fromBeginning: boolean;
  readonly autoCommit: boolean;
}

export interface KafkaConfig {
  readonly client: KafkaClientConfig;
  readonly consumer: KafkaConsumerConfig;
  readonly topic: string;
}

export interface KafkaJsConsumerClientConfig {
  readonly groupId: string;
  readonly sessionTimeout: number;
  readonly heartbeatInterval: number;
  readonly maxBytesPerPartition: number;
  readonly partitionsConsumedConcurrently: number;
  readonly autoCommit: boolean;
}

export interface KafkaJsSubscriptionConfig {
  readonly topic: string;
  readonly fromBeginning: boolean;
}

export type KafkaEnvironment = Record<string, string | undefined>;

export const KAFKA_CONFIG_TOKEN = Symbol('KAFKA_CONFIG_TOKEN');
export const KAFKA_CONFIG = KAFKA_CONFIG_TOKEN;

export function loadKafkaConfig(
  environment: KafkaEnvironment = process.env,
): KafkaConfig {
  const brokers = readBrokers(environment.KAFKA_BROKERS);
  const groupId = readNonEmptyString(
    environment.KAFKA_CONSUMER_GROUP_ID ?? environment.KAFKA_GROUP_ID,
    KAFKA_DEFAULTS.groupId,
  );
  const topic = readNonEmptyString(
    environment.KAFKA_ORDER_EVENTS_TOPIC ?? environment.KAFKA_TOPIC,
    KAFKA_DEFAULTS.topic,
  );
  const sasl = readSaslConfig(environment);

  const client: KafkaClientConfig = {
    clientId: readNonEmptyString(
      environment.KAFKA_CLIENT_ID,
      KAFKA_DEFAULTS.clientId,
    ),
    brokers,
    ssl: readBoolean(environment.KAFKA_SSL, KAFKA_DEFAULTS.ssl),
    connectionTimeout: readPositiveInteger(
      environment.KAFKA_CONNECTION_TIMEOUT_MS,
      KAFKA_DEFAULTS.connectionTimeout,
    ),
    authenticationTimeout: readPositiveInteger(
      environment.KAFKA_AUTHENTICATION_TIMEOUT_MS,
      KAFKA_DEFAULTS.authenticationTimeout,
    ),
    requestTimeout: readPositiveInteger(
      environment.KAFKA_REQUEST_TIMEOUT_MS,
      KAFKA_DEFAULTS.requestTimeout,
    ),
    enforceRequestTimeout: readBoolean(
      environment.KAFKA_ENFORCE_REQUEST_TIMEOUT,
      KAFKA_DEFAULTS.enforceRequestTimeout,
    ),
    retry: {
      retries: readNonNegativeInteger(
        environment.KAFKA_RETRY_RETRIES,
        KAFKA_DEFAULTS.retry.retries,
      ),
      initialRetryTime: readPositiveInteger(
        environment.KAFKA_RETRY_INITIAL_MS,
        KAFKA_DEFAULTS.retry.initialRetryTime,
      ),
      maxRetryTime: readPositiveInteger(
        environment.KAFKA_RETRY_MAX_MS,
        KAFKA_DEFAULTS.retry.maxRetryTime,
      ),
      factor: readPositiveNumber(
        environment.KAFKA_RETRY_FACTOR,
        KAFKA_DEFAULTS.retry.factor,
      ),
      multiplier: readPositiveNumber(
        environment.KAFKA_RETRY_MULTIPLIER,
        KAFKA_DEFAULTS.retry.multiplier,
      ),
    },
    ...(sasl ? { sasl } : {}),
  };

  return {
    client,
    topic,
    consumer: {
      groupId,
      sessionTimeout: readPositiveInteger(
        environment.KAFKA_SESSION_TIMEOUT_MS,
        KAFKA_DEFAULTS.consumer.sessionTimeout,
      ),
      heartbeatInterval: readPositiveInteger(
        environment.KAFKA_HEARTBEAT_INTERVAL_MS,
        KAFKA_DEFAULTS.consumer.heartbeatInterval,
      ),
      maxBytesPerPartition: readPositiveInteger(
        environment.KAFKA_MAX_BYTES_PER_PARTITION,
        KAFKA_DEFAULTS.consumer.maxBytesPerPartition,
      ),
      partitionsConsumedConcurrently: readPositiveInteger(
        environment.KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY,
        KAFKA_DEFAULTS.consumer.partitionsConsumedConcurrently,
      ),
      fromBeginning: readBoolean(
        environment.KAFKA_FROM_BEGINNING,
        KAFKA_DEFAULTS.consumer.fromBeginning,
      ),
      autoCommit: readBoolean(
        environment.KAFKA_AUTO_COMMIT,
        KAFKA_DEFAULTS.consumer.autoCommit,
      ),
    },
  };
}

export function createDefaultKafkaConfig(): KafkaConfig {
  return loadKafkaConfig({});
}

export function toKafkaJsClientConfig(
  configuration: KafkaConfig | KafkaClientConfig,
): KafkaJsKafkaConfig {
  const client =
    'client' in configuration ? configuration.client : configuration;

  const kafkaConfig: KafkaJsKafkaConfig = {
    clientId: client.clientId,
    brokers: [...client.brokers],
    ssl: client.ssl,
    connectionTimeout: client.connectionTimeout,
    authenticationTimeout: client.authenticationTimeout,
    requestTimeout: client.requestTimeout,
    enforceRequestTimeout: client.enforceRequestTimeout,
    retry: {
      retries: client.retry.retries,
      initialRetryTime: client.retry.initialRetryTime,
      maxRetryTime: client.retry.maxRetryTime,
      factor: client.retry.factor,
      multiplier: client.retry.multiplier,
    },
  };

  if (client.sasl) {
    kafkaConfig.sasl = toSaslOptions(client.sasl);
  }

  return kafkaConfig;
}

export function toKafkaJsConsumerConfig(
  configuration: KafkaConfig | KafkaConsumerConfig,
): KafkaJsConsumerClientConfig {
  const consumer =
    'consumer' in configuration ? configuration.consumer : configuration;

  return {
    groupId: consumer.groupId,
    sessionTimeout: consumer.sessionTimeout,
    heartbeatInterval: consumer.heartbeatInterval,
    maxBytesPerPartition: consumer.maxBytesPerPartition,
    partitionsConsumedConcurrently: consumer.partitionsConsumedConcurrently,
    autoCommit: consumer.autoCommit,
  };
}

export function toKafkaJsSubscription(
  configuration: KafkaConfig,
): KafkaJsSubscriptionConfig {
  return {
    topic: configuration.topic,
    fromBeginning: configuration.consumer.fromBeginning,
  };
}

function toSaslOptions(sasl: KafkaSaslConfig): SASLOptions {
  if (sasl.mechanism === 'plain') {
    return {
      mechanism: 'plain',
      username: sasl.username,
      password: sasl.password,
    };
  }

  return {
    mechanism: sasl.mechanism,
    username: sasl.username,
    password: sasl.password,
  };
}

function readSaslConfig(
  environment: KafkaEnvironment,
): KafkaSaslConfig | undefined {
  const username = readOptionalString(environment.KAFKA_SASL_USERNAME);
  const password = readOptionalString(environment.KAFKA_SASL_PASSWORD);

  if (!username || !password) {
    return undefined;
  }

  return {
    mechanism: readSaslMechanism(environment.KAFKA_SASL_MECHANISM),
    username,
    password,
  };
}

function readSaslMechanism(value: string | undefined): KafkaSaslMechanism {
  const normalized = value?.trim().toLowerCase();

  if (
    normalized === 'scram-sha-256' ||
    normalized === 'scram-sha-512' ||
    normalized === 'plain'
  ) {
    return normalized;
  }

  return 'plain';
}

function readBrokers(value: string | undefined): readonly string[] {
  const brokers = (value ?? '')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : [...KAFKA_DEFAULTS.brokers];
}

function readOptionalString(value: string | undefined): string | undefined {
  if (value === undefined || value.trim().length === 0) {
    return undefined;
  }

  return value;
}

function readNonEmptyString(
  value: string | undefined,
  fallback: string,
): string {
  const normalized = value?.trim();
  return normalized ? normalized : fallback;
}

function readPositiveInteger(
  value: string | undefined,
  fallback: number,
): number {
  if (value === undefined || value.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function readNonNegativeInteger(
  value: string | undefined,
  fallback: number,
): number {
  if (value === undefined || value.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

function readPositiveNumber(
  value: string | undefined,
  fallback: number,
): number {
  if (value === undefined || value.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return fallback;
}

export const DEFAULT_KAFKA_CONFIG: KafkaConfig = createDefaultKafkaConfig();
export const getKafkaConfig = loadKafkaConfig;

export default loadKafkaConfig;

// === ARCHIVO: api/src/orders/domain/order-event.model.ts ===
import { OrderEventValidationError } from './order-errors';

// Evento inmutable que representa un hecho ya ocurrido sobre una orden.
export const ORDER_EVENT_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'PAID',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
] as const;

export const ORDER_STATUS = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  PAID: 'PAID',
  PREPARING: 'PREPARING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const ORDER_EVENT_STATUS = ORDER_STATUS;

export type KnownOrderStatus = (typeof ORDER_EVENT_STATUSES)[number];
export type OrderStatus = string;

export const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<KnownOrderStatus, readonly KnownOrderStatus[]>
> = {
  CREATED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PAID', 'CANCELLED'],
  PAID: ['PREPARING', 'CANCELLED', 'REFUNDED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
};

export const TERMINAL_ORDER_STATUSES: readonly KnownOrderStatus[] = [
  'CANCELLED',
  'REFUNDED',
];

export interface OrderEventProps {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

export class OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;

  constructor(props: OrderEventProps);
  constructor(
    eventId: string,
    orderId: string,
    status: OrderStatus,
    occurredAt: string,
  );
  constructor(
    eventIdOrProps: string | OrderEventProps,
    orderId?: string,
    status?: OrderStatus,
    occurredAt?: string,
  ) {
    const props: OrderEventProps =
      typeof eventIdOrProps === 'string'
        ? {
            eventId: eventIdOrProps,
            orderId: orderId ?? '',
            status: status ?? '',
            occurredAt: occurredAt ?? '',
          }
        : eventIdOrProps;

    assertOrderEvent(props);

    this.eventId = props.eventId;
    this.orderId = props.orderId;
    this.status = props.status;
    this.occurredAt = props.occurredAt;
  }

  static from(props: OrderEventProps): OrderEvent {
    return new OrderEvent(props);
  }

  static is(value: unknown): value is OrderEvent {
    return isOrderEvent(value);
  }
}

export function createOrderEvent(props: OrderEventProps): OrderEvent {
  return new OrderEvent(props);
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  return collectOrderEventIssues(value).length === 0;
}

export function assertOrderEvent(
  value: unknown,
): asserts value is OrderEvent {
  const issues = collectOrderEventIssues(value);

  if (issues.length > 0) {
    throw new OrderEventValidationError(
      'The payload does not represent a valid order event.',
      issues,
    );
  }
}

export function toOrderEventProps(event: OrderEvent): OrderEventProps {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    occurredAt: event.occurredAt,
  };
}

export function isKnownOrderStatus(
  value: string,
): value is KnownOrderStatus {
  return (ORDER_EVENT_STATUSES as readonly string[]).includes(value);
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return (
    isKnownOrderStatus(status) &&
    TERMINAL_ORDER_STATUSES.includes(status)
  );
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  if (currentStatus === nextStatus) {
    return true;
  }

  if (isTerminalOrderStatus(currentStatus)) {
    return false;
  }

  if (
    !isKnownOrderStatus(currentStatus) ||
    !isKnownOrderStatus(nextStatus)
  ) {
    return true;
  }

  const allowedTransitions: readonly KnownOrderStatus[] =
    ORDER_STATUS_TRANSITIONS[currentStatus];

  return allowedTransitions.includes(nextStatus);
}

export function isOrderEventTimestamp(value: string): boolean {
  const iso8601Pattern =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

  return (
    iso8601Pattern.test(value) && !Number.isNaN(Date.parse(value))
  );
}

function collectOrderEventIssues(value: unknown): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return ['event must be a non-null object'];
  }

  const candidate = value as Record<string, unknown>;
  const issues: string[] = [];

  if (
    typeof candidate.eventId !== 'string' ||
    candidate.eventId.trim().length === 0
  ) {
    issues.push('eventId must be a non-empty string');
  }

  if (
    typeof candidate.orderId !== 'string' ||
    candidate.orderId.trim().length === 0
  ) {
    issues.push('orderId must be a non-empty string');
  }

  if (
    typeof candidate.status !== 'string' ||
    candidate.status.trim().length === 0
  ) {
    issues.push('status must be a non-empty string');
  }

  if (
    typeof candidate.occurredAt !== 'string' ||
    candidate.occurredAt.trim().length === 0
  ) {
    issues.push('occurredAt must be a non-empty string');
  } else if (!isOrderEventTimestamp(candidate.occurredAt)) {
    issues.push('occurredAt must be an ISO-8601 timestamp');
  }

  return issues;
}

// === ARCHIVO: api/src/orders/domain/order-view.model.ts ===
import { OrderEventValidationError } from './order-errors';
import { isOrderEventTimestamp } from './order-event.model';
import type { OrderEvent } from './order-event.model';

// Proyeccion de lectura: conserva el ultimo estado conocido de cada orden.
export interface OrderViewProps {
  readonly orderId: string;
  readonly status: string;
  readonly lastEventId: string;
  readonly occurredAt: string;
}

export class OrderView {
  readonly orderId: string;
  readonly status: string;
  readonly lastEventId: string;
  readonly occurredAt: string;

  constructor(props: OrderViewProps);
  constructor(
    orderId: string,
    status: string,
    lastEventId: string,
    occurredAt: string,
  );
  constructor(
    orderIdOrProps: string | OrderViewProps,
    status?: string,
    lastEventId?: string,
    occurredAt?: string,
  ) {
    const props: OrderViewProps =
      typeof orderIdOrProps === 'string'
        ? {
            orderId: orderIdOrProps,
            status: status ?? '',
            lastEventId: lastEventId ?? '',
            occurredAt: occurredAt ?? '',
          }
        : orderIdOrProps;

    assertOrderView(props);

    this.orderId = props.orderId;
    this.status = props.status;
    this.lastEventId = props.lastEventId;
    this.occurredAt = props.occurredAt;
  }

  static fromOrderEvent(event: OrderEvent): OrderView {
    return createOrderViewFromEvent(event);
  }

  static is(value: unknown): value is OrderView {
    return isOrderView(value);
  }
}

export function createOrderView(props: OrderViewProps): OrderView {
  return new OrderView(props);
}

export function createOrderViewFromEvent(event: OrderEvent): OrderView {
  return new OrderView({
    orderId: event.orderId,
    status: event.status,
    lastEventId: event.eventId,
    occurredAt: event.occurredAt,
  });
}

export function applyOrderEventToOrderView(
  currentView: OrderView | null | undefined,
  event: OrderEvent,
): OrderView {
  if (currentView && currentView.orderId !== event.orderId) {
    throw new OrderEventValidationError(
      'The event cannot be applied to an order view with a different orderId.',
      [
        `view orderId=${currentView.orderId}`,
        `event orderId=${event.orderId}`,
      ],
      {
        context: {
          viewOrderId: currentView.orderId,
          eventOrderId: event.orderId,
          eventId: event.eventId,
        },
      },
    );
  }

  return createOrderViewFromEvent(event);
}

export function projectOrderEvents(
  events: Iterable<OrderEvent>,
): OrderView[] {
  const projections = new Map<string, OrderView>();

  for (const event of events) {
    projections.set(
      event.orderId,
      applyOrderEventToOrderView(projections.get(event.orderId), event),
    );
  }

  return [...projections.values()];
}

export function toOrderViewProps(view: OrderView): OrderViewProps {
  return {
    orderId: view.orderId,
    status: view.status,
    lastEventId: view.lastEventId,
    occurredAt: view.occurredAt,
  };
}

export function isOrderView(value: unknown): value is OrderView {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0 &&
    typeof candidate.status === 'string' &&
    candidate.status.trim().length > 0 &&
    typeof candidate.lastEventId === 'string' &&
    candidate.lastEventId.trim().length > 0 &&
    typeof candidate.occurredAt === 'string' &&
    isOrderEventTimestamp(candidate.occurredAt)
  );
}

export function assertOrderView(value: unknown): asserts value is OrderView {
  if (!isOrderView(value)) {
    throw new OrderEventValidationError(
      'The order view projection is invalid.',
      ['orderId, status, lastEventId and occurredAt must be valid strings'],
    );
  }
}

export const orderViewFromEvent = createOrderViewFromEvent;
export const projectOrderEvent = applyOrderEventToOrderView;
export const orderViewsFromEvents = projectOrderEvents;

// === ARCHIVO: api/src/orders/domain/kafka-topic-spec.model.ts ===
// Especificacion de aprovisionamiento independiente del cliente Kafka elegido.
export const ORDER_EVENTS_TOPIC = 'order-events';
export const DEFAULT_ORDER_EVENTS_TOPIC = ORDER_EVENTS_TOPIC;
export const ORDER_EVENTS_TOPIC_PARTITIONS = 3;
export const DEFAULT_ORDER_EVENTS_REPLICATION_FACTOR = 1;
export const ORDER_EVENTS_TOPIC_RETENTION_MS = 604800000;

export const ORDER_EVENTS_TOPIC_CONFIG_ENTRIES: readonly KafkaTopicConfigEntry[] =
  [
    { name: 'cleanup.policy', value: 'delete' },
    {
      name: 'retention.ms',
      value: String(ORDER_EVENTS_TOPIC_RETENTION_MS),
    },
    { name: 'min.insync.replicas', value: '1' },
  ];

export interface KafkaTopicConfigEntry {
  readonly name: string;
  readonly value: string;
}

export interface KafkaTopicSpecProps {
  readonly topic: string;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly configEntries?: readonly KafkaTopicConfigEntry[];
}

export interface KafkaTopicAdminConfig {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: KafkaTopicConfigEntry[];
}

export class KafkaTopicSpec {
  readonly topic: string;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly KafkaTopicConfigEntry[];

  constructor(props: KafkaTopicSpecProps) {
    const topic = props.topic.trim();
    const partitions =
      props.partitions ?? ORDER_EVENTS_TOPIC_PARTITIONS;
    const replicationFactor =
      props.replicationFactor ?? DEFAULT_ORDER_EVENTS_REPLICATION_FACTOR;

    assertValidTopic(topic);
    assertPositiveInteger(partitions, 'partitions');
    assertPositiveInteger(replicationFactor, 'replicationFactor');

    this.topic = topic;
    this.partitions = partitions;
    this.replicationFactor = replicationFactor;
    this.configEntries = normalizeConfigEntries(props.configEntries ?? []);

    Object.freeze(this);
  }

  get name(): string {
    return this.topic;
  }

  get numPartitions(): number {
    return this.partitions;
  }

  static from(props: KafkaTopicSpecProps): KafkaTopicSpec {
    return new KafkaTopicSpec(props);
  }

  static orderEvents(
    overrides: Partial<KafkaTopicSpecProps> = {},
  ): KafkaTopicSpec {
    return createOrderEventsTopicSpec(overrides);
  }

  toAdminConfig(): KafkaTopicAdminConfig {
    return {
      topic: this.topic,
      numPartitions: this.partitions,
      replicationFactor: this.replicationFactor,
      configEntries: this.configEntries.map((entry) => ({
        name: entry.name,
        value: entry.value,
      })),
    };
  }
}

export function createKafkaTopicSpec(
  props: KafkaTopicSpecProps,
): KafkaTopicSpec {
  return new KafkaTopicSpec(props);
}

export function createOrderEventsTopicSpec(
  overrides: Partial<KafkaTopicSpecProps> = {},
): KafkaTopicSpec {
  return new KafkaTopicSpec({
    topic: overrides.topic ?? ORDER_EVENTS_TOPIC,
    partitions:
      overrides.partitions ?? ORDER_EVENTS_TOPIC_PARTITIONS,
    replicationFactor:
      overrides.replicationFactor ??
      DEFAULT_ORDER_EVENTS_REPLICATION_FACTOR,
    configEntries:
      overrides.configEntries ?? ORDER_EVENTS_TOPIC_CONFIG_ENTRIES,
  });
}

export function isKafkaTopicSpec(value: unknown): value is KafkaTopicSpec {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<KafkaTopicSpec>;

  return (
    typeof candidate.topic === 'string' &&
    typeof candidate.partitions === 'number' &&
    Number.isInteger(candidate.partitions) &&
    candidate.partitions > 0 &&
    typeof candidate.replicationFactor === 'number' &&
    Number.isInteger(candidate.replicationFactor) &&
    candidate.replicationFactor > 0 &&
    Array.isArray(candidate.configEntries)
  );
}

function assertValidTopic(topic: string): void {
  if (topic.length === 0 || topic.length > 249) {
    throw new RangeError('Kafka topic must contain between 1 and 249 characters.');
  }

  if (topic === '.' || topic === '..') {
    throw new RangeError(`Kafka topic "${topic}" is reserved.`);
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(topic)) {
    throw new RangeError(
      `Kafka topic "${topic}" contains unsupported characters.`,
    );
  }
}

function assertPositiveInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${field} must be a positive integer.`);
  }
}

function normalizeConfigEntries(
  entries: readonly KafkaTopicConfigEntry[],
): readonly KafkaTopicConfigEntry[] {
  const seenNames = new Set<string>();

  const normalized = entries.map((entry) => {
    const name = entry.name.trim();
    const value = entry.value.trim();

    if (!name) {
      throw new RangeError('Kafka topic config entry name cannot be empty.');
    }

    if (seenNames.has(name)) {
      throw new RangeError(`Kafka topic config entry "${name}" is duplicated.`);
    }

    seenNames.add(name);

    return Object.freeze({ name, value });
  });

  return Object.freeze(normalized);
}

export const DEFAULT_ORDER_EVENTS_TOPIC_SPEC: KafkaTopicSpec =
  createOrderEventsTopicSpec();
export const ORDER_EVENTS_TOPIC_SPEC = DEFAULT_ORDER_EVENTS_TOPIC_SPEC;
export const buildOrderEventsTopicSpec = createOrderEventsTopicSpec;
export const buildKafkaTopicSpec = createKafkaTopicSpec;

// === ARCHIVO: api/src/orders/domain/order-errors.ts ===
// Jerarquía común de errores del dominio de eventos de órdenes.
// Conserva contexto y causa sin exponer detalles de Kafka hacia las capas internas.

export const ORDER_EVENT_ERROR_CODES = {
  VALIDATION: 'ORDER_EVENT_VALIDATION_ERROR',
  PUBLISH: 'ORDER_EVENT_PUBLISH_ERROR',
  PROCESSING: 'ORDER_EVENT_PROCESSING_ERROR',
  TOPIC_PROVISION: 'ORDER_EVENT_TOPIC_PROVISION_ERROR',
} as const;

export type OrderErrorContext = Readonly<Record<string, unknown>>;

export interface OrderEventErrorOptions extends ErrorOptions {
  readonly context?: OrderErrorContext;
}

export interface OrderEventPublishErrorOptions extends OrderEventErrorOptions {
  readonly eventId?: string;
  readonly orderId?: string;
  readonly topic?: string;
}

export interface OrderEventProcessingErrorOptions extends OrderEventErrorOptions {
  readonly eventId?: string;
  readonly orderId?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string;
}

export interface TopicProvisionErrorOptions extends OrderEventErrorOptions {
  readonly topic?: string;
}

export class OrderEventError extends Error {
  readonly code: string;
  readonly context?: OrderErrorContext;

  constructor(code: string, message: string, options: OrderEventErrorOptions = {}) {
    super(message, options);

    this.name = new.target.name;
    this.code = code;
    this.context = options.context;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class OrderEventValidationError extends OrderEventError {
  readonly issues: readonly string[];

  constructor(
    message: string,
    issues: readonly string[] = [],
    options: OrderEventErrorOptions = {},
  ) {
    super(ORDER_EVENT_ERROR_CODES.VALIDATION, message, options);

    this.name = 'OrderEventValidationError';
    this.issues = Object.freeze([...issues]);
  }
}

export class OrderEventPublishError extends OrderEventError {
  readonly eventId?: string;
  readonly orderId?: string;
  readonly topic?: string;

  constructor(message: string, options: OrderEventPublishErrorOptions = {}) {
    const { eventId, orderId, topic, ...baseOptions } = options;

    super(ORDER_EVENT_ERROR_CODES.PUBLISH, message, baseOptions);

    this.name = 'OrderEventPublishError';
    this.eventId = eventId;
    this.orderId = orderId;
    this.topic = topic;
  }
}

export class OrderEventPublicationError extends OrderEventPublishError {
  constructor(message: string, options: OrderEventPublishErrorOptions = {}) {
    super(message, options);

    this.name = 'OrderEventPublicationError';
  }
}

export class OrderEventProcessingError extends OrderEventError {
  readonly eventId?: string;
  readonly orderId?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string;

  constructor(message: string, options: OrderEventProcessingErrorOptions = {}) {
    const { eventId, orderId, topic, partition, offset, ...baseOptions } = options;

    super(ORDER_EVENT_ERROR_CODES.PROCESSING, message, baseOptions);

    this.name = 'OrderEventProcessingError';
    this.eventId = eventId;
    this.orderId = orderId;
    this.topic = topic;
    this.partition = partition;
    this.offset = offset;
  }
}

export class TopicProvisionError extends OrderEventError {
  readonly topic?: string;

  constructor(message: string, options: TopicProvisionErrorOptions = {}) {
    const { topic, ...baseOptions } = options;

    super(ORDER_EVENT_ERROR_CODES.TOPIC_PROVISION, message, baseOptions);

    this.name = 'TopicProvisionError';
    this.topic = topic;
  }
}

export function isOrderEventError(value: unknown): value is OrderEventError {
  return value instanceof OrderEventError;
}

export function asOrderEventCause(error: unknown): ErrorOptions {
  return error === undefined ? {} : { cause: error };
}

export {
  OrderEventError as OrderError,
  OrderEventValidationError as InvalidOrderEventError,
  OrderEventValidationError as OrderEventValidationException,
  OrderEventPublishError as OrderEventPublishingError,
  OrderEventProcessingError as OrderEventConsumptionError,
};

// === ARCHIVO: api/src/orders/application/ports/order-event-sink.port.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderEvent } from '../../domain/order-event.model';

// Puerto de salida: la aplicacion publica eventos sin conocer KafkaJS ni su API.
// La logica de publicacion vive en la pieza de infraestructura que implementa este contrato.
export interface OrderEventSink {
  publish(event: OrderEvent): Promise<void>;
}

export type OrderEventSinkPort = OrderEventSink;

export const ORDER_EVENT_SINK = Symbol('ORDER_EVENT_SINK');
export const ORDER_EVENT_SINK_PORT = ORDER_EVENT_SINK;

export type OrderEventSinkToken = typeof ORDER_EVENT_SINK;

// Verifica en tiempo de ejecucion que un objeto cumple el contrato de salida.
// Se usa al componer dependencias para detectar cableados incorrectos al arrancar.
export function isOrderEventSink(
  candidate: unknown,
): candidate is OrderEventSink {
  throw new Error('TODO(reto): isOrderEventSink');
}

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafka-topic-provisioner.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import {
  KafkaTopicSpec,
  type KafkaTopicAdminConfig,
} from '../../domain/kafka-topic-spec.model';
import { OrderEventError } from '../../domain/order-errors';
import { KAFKA_ADMIN_CLIENT } from '../../application/ports/injection-tokens';
import type { KafkaAdminClient } from './kafka-admin-client';

type UnknownRecord = Record<string, unknown>;

interface KafkaAdminClientOperations {
  listTopics?: () => Promise<unknown>;
  fetchTopicMetadata?: (request?: { topics: string[] }) => Promise<unknown>;
  getTopics?: () => Promise<unknown>;
  topicExists?: (topic: string) => Promise<boolean>;
  hasTopic?: (topic: string) => Promise<boolean>;
  createTopics?: (topics: KafkaTopicAdminConfig[]) => Promise<unknown>;
  createTopic?: (topic: KafkaTopicAdminConfig) => Promise<unknown>;
}

@Injectable()
export class KafkaTopicProvisioner {
  constructor(
    @Inject(KAFKA_ADMIN_CLIENT)
    private readonly adminClient: KafkaAdminClient,
  ) {}

  async ensureTopic(spec: KafkaTopicSpec): Promise<void> {
    throw new Error('TODO(reto): ensureTopic');
  }

  private validateSpec(spec: KafkaTopicSpec): KafkaTopicSpec {
    throw new Error('TODO(reto): validateSpec');
  }

  private async readExistingTopics(topic: string): Promise<Set<string>> {
    throw new Error('TODO(reto): readExistingTopics');
  }

  private async createTopic(spec: KafkaTopicSpec): Promise<void> {
    throw new Error('TODO(reto): createTopic');
  }

  private adminOperations(): KafkaAdminClientOperations {
    throw new Error('TODO(reto): adminOperations');
  }
}

function extractTopicNames(payload: unknown): Set<string> | null {
  if (Array.isArray(payload) || payload instanceof Set) {
    const names = new Set<string>();

    for (const entry of payload as Iterable<unknown>) {
      const name = extractTopicName(entry);
      if (name !== null) {
        names.add(name);
      }
    }

    return names;
  }

  if (!isRecord(payload)) {
    return null;
  }

  for (const key of ['topics', 'topicNames', 'names']) {
    if (key in payload) {
      const names = extractTopicNames(payload[key]);
      if (names !== null) {
        return names;
      }
    }
  }

  const directName = extractTopicName(payload);
  return directName === null ? null : new Set([directName]);
}

function extractTopicName(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }

  if (!isRecord(value)) {
    return null;
  }

  if (typeof value.name === 'string') {
    return value.name;
  }

  if (typeof value.topic === 'string') {
    return value.topic;
  }

  return null;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Igual que en el productor: las opciones pasan por variable para que el
// contrato real de OrderEventErrorOptions sea el que manda.
function createTopicProvisionError(
  message: string,
  cause: unknown,
  topic?: string,
): OrderEventError {
  const options = {
    cause,
    context: topic !== undefined ? { topic } : undefined,
  };

  return new OrderEventError('TOPIC_PROVISION_FAILED', message, options);
}

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafka-order-event-producer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import type { KafkaConfig } from '../../../config/kafka.config';
import type { OrderEventSink } from '../../application/ports/order-event-sink.port';
import { KAFKA_PRODUCER_CLIENT } from '../../application/ports/injection-tokens';
import {
  OrderEventPublishError,
  OrderEventValidationError,
} from '../../domain/order-errors';
import type { OrderEvent } from '../../domain/order-event.model';
import type {
  KafkaProducerClient,
  KafkaProducerMessage,
} from './kafka-producer-client';

type UnknownRecord = Record<string, unknown>;

interface KafkaProducerClientOperations {
  send?: (message: KafkaProducerMessage) => Promise<unknown>;
  produce?: (message: KafkaProducerMessage) => Promise<unknown>;
  publish?: (message: KafkaProducerMessage) => Promise<unknown>;
}

@Injectable()
export class KafkaOrderEventProducer implements OrderEventSink {
  private readonly producerClient: KafkaProducerClient;
  private readonly topic: string;

  constructor(producerClient: KafkaProducerClient, kafkaConfig: KafkaConfig);
  constructor(kafkaConfig: KafkaConfig, producerClient: KafkaProducerClient);
  constructor(producerClient: KafkaProducerClient, topic: string);
  constructor(topic: string, producerClient: KafkaProducerClient);
  constructor(producerClient: KafkaProducerClient);
  constructor(
    @Inject(KAFKA_PRODUCER_CLIENT)
    first: KafkaProducerClient | KafkaConfig | string,
    second?: KafkaProducerClient | KafkaConfig | string,
  ) {
    if (isProducerClient(first)) {
      this.producerClient = first;
      this.topic = resolveTopic(second);
      return;
    }

    if (isProducerClient(second)) {
      this.producerClient = second;
      this.topic = resolveTopic(first);
      return;
    }

    throw new TypeError(
      'KafkaOrderEventProducer requires a KafkaProducerClient.',
    );
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  private createMessage(event: OrderEvent): KafkaProducerMessage {
    throw new Error('TODO(reto): createMessage');
  }

  private async sendMessage(message: KafkaProducerMessage): Promise<void> {
    throw new Error('TODO(reto): sendMessage');
  }
}

function isProducerClient(
  value: KafkaProducerClient | KafkaConfig | string | undefined,
): value is KafkaProducerClient {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as UnknownRecord;

  return (
    typeof candidate.send === 'function' ||
    typeof candidate.produce === 'function' ||
    typeof candidate.publish === 'function'
  );
}

function resolveTopic(
  source: KafkaProducerClient | KafkaConfig | string | undefined,
): string {
  if (typeof source === 'string' && source.trim().length > 0) {
    return source.trim();
  }

  if (
    typeof source === 'object' &&
    source !== null &&
    typeof (source as KafkaConfig).topic === 'string' &&
    (source as KafkaConfig).topic.trim().length > 0
  ) {
    return (source as KafkaConfig).topic.trim();
  }

  const environmentTopic = process.env.KAFKA_ORDER_EVENTS_TOPIC?.trim();
  return environmentTopic && environmentTopic.length > 0
    ? environmentTopic
    : 'order-events';
}

// Las opciones se construyen en una variable para que el tipo real de
// OrderEventErrorOptions se valide por asignabilidad y no por literal.
function createInvalidOrderEventError(
  message: string,
  cause: unknown,
  event: OrderEvent,
  topic: string,
): OrderEventValidationError {
  const options = {
    cause,
    context: { eventId: event?.eventId, orderId: event?.orderId, topic },
  };

  return new OrderEventValidationError(message, [message], options);
}

function createOrderEventPublicationError(
  message: string,
  cause: unknown,
  event: OrderEvent,
  topic: string,
): OrderEventPublishError {
  const options = {
    cause,
    eventId: event.eventId,
    orderId: event.orderId,
    topic,
  };

  return new OrderEventPublishError(message, options);
}

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafka-order-events-consumer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import type { KafkaConfig } from '../../../config/kafka.config';
import { ORDER_EVENT_HANDLER } from '../../application/ports/injection-tokens';
import type { OrderEventHandler } from '../../application/ports/order-event-handler.port';
import { KafkaTopicSpec } from '../../domain/kafka-topic-spec.model';
import { OrderEvent } from '../../domain/order-event.model';
import type { OrderEventProps } from '../../domain/order-event.model';
import type {
  KafkaConsumerClient,
  KafkaConsumerMessage,
} from './kafka-consumer-client';

export type KafkaOrderMessageHandler = (
  message: KafkaConsumerMessage,
) => Promise<void>;

export interface OrderEventsConsumptionErrorOptions {
  readonly cause?: unknown;
  readonly topic?: string;
}

export class OrderEventsConsumptionError extends Error {
  readonly code = 'ORDER_EVENTS_CONSUMPTION_ERROR';
  readonly topic?: string;

  constructor(
    message: string,
    options: OrderEventsConsumptionErrorOptions | unknown = {},
    topic?: string,
  ) {
    const normalizedOptions = normalizeConsumptionErrorOptions(options, topic);

    super(
      message,
      normalizedOptions.cause === undefined
        ? undefined
        : { cause: normalizedOptions.cause },
    );

    this.name = 'OrderEventsConsumptionError';
    this.topic = normalizedOptions.topic;

    if (normalizedOptions.cause !== undefined) {
      this.cause = normalizedOptions.cause;
    }

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export { OrderEventsConsumptionError as OrderEventConsumptionError };

interface KafkaConsumerOperations {
  connect?: () => unknown;
  subscribe?: (
    topic: string,
    handler: KafkaOrderMessageHandler,
  ) => unknown;
  consume?: (...args: unknown[]) => unknown;
  run?: (...args: unknown[]) => unknown;
  onMessage?: (handler: KafkaOrderMessageHandler) => unknown;
}

interface EventHandlerOperations {
  handle?: (event: OrderEvent) => unknown;
  process?: (event: OrderEvent) => unknown;
  handleEvent?: (event: OrderEvent) => unknown;
  onEvent?: (event: OrderEvent) => unknown;
  consume?: (event: OrderEvent) => unknown;
}

@Injectable()
export class KafkaOrderEventsConsumer {
  private readonly logger = new Logger(KafkaOrderEventsConsumer.name);
  private readonly client: KafkaConsumerClient;
  private readonly handler: OrderEventHandler;
  private readonly configuredTopic?: string;

  constructor(
    client: KafkaConsumerClient,
    @Inject(ORDER_EVENT_HANDLER) handler: OrderEventHandler,
    @Optional()
    configOrTopic?: KafkaConfig | KafkaTopicSpec | string,
    @Optional() topicSpec?: KafkaTopicSpec,
  ) {
    this.client = client;
    this.handler = handler;
    this.configuredTopic =
      resolveConfiguredTopic(configOrTopic) ?? topicSpec?.topic;
  }

  async start(topic: string): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  private resolveTopic(topic: string): string {
    throw new Error('TODO(reto): resolveTopic');
  }
}

function resolveConfiguredTopic(
  configOrTopic: KafkaConfig | KafkaTopicSpec | string | undefined,
): string | undefined {
  if (typeof configOrTopic === 'string') {
    const normalized = configOrTopic.trim();
    return normalized.length > 0 ? normalized : undefined;
  }

  if (configOrTopic instanceof KafkaTopicSpec) {
    return configOrTopic.topic;
  }

  const record = asRecord(configOrTopic);
  const configuredTopic = readString(record?.topic);

  return configuredTopic && configuredTopic.trim().length > 0
    ? configuredTopic.trim()
    : undefined;
}

async function invokeTopicAndHandler(
  operation: (...args: unknown[]) => unknown,
  receiver: unknown,
  topic: string,
  handler: KafkaOrderMessageHandler,
): Promise<void> {
  if (operation.length <= 1) {
    await operation.call(receiver, {
      topic,
      handler,
      onMessage: handler,
    });
    return;
  }

  await operation.call(receiver, topic, handler);
}

function readMessageValue(message: KafkaConsumerMessage): unknown {
  const record = asRecord(message);
  const nestedMessage = asRecord(record?.message);

  return record?.value ?? nestedMessage?.value;
}

function parseMessagePayload(value: unknown): unknown {
  if (typeof value === 'string') {
    return JSON.parse(value);
  }

  if (Buffer.isBuffer(value)) {
    return JSON.parse(value.toString('utf8'));
  }

  if (value instanceof Uint8Array) {
    return JSON.parse(Buffer.from(value).toString('utf8'));
  }

  const record = asRecord(value);

  if (
    record?.type === 'Buffer' &&
    Array.isArray(record.data) &&
    record.data.every((item) => typeof item === 'number')
  ) {
    return JSON.parse(
      Buffer.from(record.data as number[]).toString('utf8'),
    );
  }

  if (typeof value === 'object' && value !== null) {
    return value;
  }

  throw new Error('El mensaje no contiene un payload JSON.');
}

function normalizeConsumptionErrorOptions(
  options: OrderEventsConsumptionErrorOptions | unknown,
  topic?: string,
): OrderEventsConsumptionErrorOptions {
  if (options instanceof Error) {
    return { cause: options, topic };
  }

  const record = asRecord(options);

  if (record && ('cause' in record || 'topic' in record)) {
    return {
      cause: record.cause,
      topic: readString(record.topic) ?? topic,
    };
  }

  return {
    cause: options,
    topic,
  };
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  return value as Record<string, unknown>;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

// === ARCHIVO: api/src/orders/infrastructure/http/order-events-sse-controller.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Controller,
  Get,
  Logger,
  Res,
} from '@nestjs/common';
import type { OrderEventsFeed } from '../../application/ports/order-events-feed-port';
import { OrderEvent } from '../../domain/order-event.model';
import { OrderView } from '../../domain/order-view.model';
import * as HttpContract from './create-order-event-request';

export interface HttpResponse {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): unknown;
  on(event: string, listener: (...args: unknown[]) => void): unknown;
  status?(statusCode: number): unknown;
  flushHeaders?(): void;
  end?(chunk?: string): unknown;
}

interface OrderEventPayload {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt: string;
}

interface OrderViewPayload {
  readonly orderId: string;
  readonly status: string;
  readonly lastEventId: string;
  readonly occurredAt: string;
}

interface SseStreamState {
  active: boolean;
  snapshotWritten: boolean;
  readonly pending: OrderViewPayload[] | OrderEventPayload[];
  cancel?: () => void;
  cancelInvoked: boolean;
}

type OrderEventListener = (event: OrderEvent) => void;

interface FeedOperations {
  [key: string]: unknown;
  subscribe?: (listener: OrderEventListener) => unknown;
  onEvent?: (listener: OrderEventListener) => unknown;
  listen?: (listener: OrderEventListener) => unknown;
  subscribeToEvents?: (listener: OrderEventListener) => unknown;
  observe?: (listener: OrderEventListener) => unknown;
  on?: (eventName: string, listener: OrderEventListener) => unknown;
  off?: (eventName: string, listener: OrderEventListener) => unknown;
  unsubscribe?: (listener: OrderEventListener) => unknown;
  removeListener?: (
    eventName: string,
    listener: OrderEventListener,
  ) => unknown;
  events?: unknown;
  orderEvents?: unknown;
  eventStream?: unknown;
  stream?: unknown;
}

const HTTP_EXPORT = (
  HttpContract as unknown as { HTTP?: unknown }
).HTTP;
const HTTP_RECORD = asRecord(HTTP_EXPORT);
const SSE_RETRY_MS = resolveSseRetry(HTTP_RECORD);

const SNAPSHOT_METHODS = [
  'snapshot',
  'getSnapshot',
  'currentSnapshot',
  'getCurrentSnapshot',
  'currentState',
  'getCurrentState',
  'list',
  'listOrders',
  'getViews',
  'views',
  'current',
] as const;

@Controller('orders/events')
export class OrderEventsSseController {
  private readonly logger = new Logger(OrderEventsSseController.name);

  constructor(private readonly feed: OrderEventsFeed) {}

  @Get('stream')
  stream(@Res() response: HttpResponse): void {
    throw new Error('TODO(reto): stream');
  }
}

function normalizeCancellation(
  subscription: unknown,
  fallback: () => void,
): () => void {
  if (typeof subscription === 'function') {
    return subscription as () => void;
  }

  const record = asRecord(subscription);

  if (record) {
    const cancelOperation =
      record.unsubscribe ??
      record.dispose ??
      record.cancel ??
      record.close;

    if (typeof cancelOperation === 'function') {
      return () => {
        (cancelOperation as () => unknown).call(subscription);
      };
    }
  }

  return fallback;
}

function normalizeSnapshot(value: unknown): OrderViewPayload[] {
  if (Array.isArray(value)) {
    return value.map((entry) => toOrderViewPayload(entry));
  }

  if (value instanceof Map) {
    return [...value.values()].map((entry) =>
      toOrderViewPayload(entry),
    );
  }

  const record = asRecord(value);

  if (record) {
    for (const key of ['orders', 'views', 'snapshot', 'items']) {
      const candidate = record[key];

      if (Array.isArray(candidate)) {
        return candidate.map((entry) => toOrderViewPayload(entry));
      }
    }
  }

  return [];
}

function toOrderViewPayload(value: unknown): OrderViewPayload {
  if (value instanceof OrderView) {
    return {
      orderId: value.orderId,
      status: value.status,
      lastEventId: value.lastEventId,
      occurredAt: value.occurredAt,
    };
  }

  const record = asRecord(value);

  return {
    orderId: readString(record?.orderId) ?? '',
    status: readString(record?.status) ?? '',
    lastEventId:
      readString(record?.lastEventId) ??
      readString(record?.eventId) ??
      '',
    occurredAt: readString(record?.occurredAt) ?? '',
  };
}

function toOrderEventPayload(value: unknown): OrderEventPayload {
  if (value instanceof OrderEvent) {
    return {
      eventId: value.eventId,
      orderId: value.orderId,
      status: value.status,
      occurredAt: value.occurredAt,
    };
  }

  const record = asRecord(value);

  return {
    eventId:
      readString(record?.eventId) ??
      readString(record?.lastEventId) ??
      '',
    orderId: readString(record?.orderId) ?? '',
    status: readString(record?.status) ?? '',
    occurredAt: readString(record?.occurredAt) ?? '',
  };
}

function resolveSseRetry(
  record: Record<string, unknown> | undefined,
): number {
  const nestedSse = asRecord(record?.sse);
  const nestedSseUpper = asRecord(record?.SSE);
  const candidates: unknown[] = [
    record?.retryMs,
    record?.retry,
    record?.SSE_RETRY_MS,
    record?.sseRetryMs,
    nestedSse?.retryMs,
    nestedSse?.retry,
    nestedSseUpper?.retryMs,
    nestedSseUpper?.retry,
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isFinite(candidate) &&
      candidate > 0
    ) {
      return candidate;
    }
  }

  return 3000;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  return value as Record<string, unknown>;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
// src/acceptance/f1.test.ts
import { KafkaTopicProvisioner } from '../orders/infrastructure/kafka/kafka-topic-provisioner';
import type { KafkaAdminClient } from '../orders/infrastructure/kafka/kafka-admin-client';
import { KafkaTopicSpec } from '../orders/domain/kafka-topic-spec.model';
import { OrderEventError } from '../orders/domain/order-errors';

function createValidSpec(): KafkaTopicSpec {
  return new KafkaTopicSpec({
    topic: 'order-events',
    partitions: 3,
    replicationFactor: 1,
    configEntries: [],
  });
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject.');
}

describe('KafkaTopicProvisioner', () => {
  it('crea el topic cuando no existe', async () => {
    const listTopics = jest.fn<Promise<string[]>, []>().mockResolvedValue([]);
    const createTopics = jest
      .fn<Promise<void>, [unknown[]]>()
      .mockResolvedValue(undefined);
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);
    const spec = createValidSpec();

    await provisioner.ensureTopic(spec);

    expect(listTopics).toHaveBeenCalledTimes(1);
    expect(createTopics).toHaveBeenCalledTimes(1);
    expect(createTopics).toHaveBeenCalledWith([spec.toAdminConfig()]);
  });

  it('no duplica un topic existente', async () => {
    const listTopics = jest
      .fn<Promise<string[]>, []>()
      .mockResolvedValue(['order-events']);
    const createTopics = jest
      .fn<Promise<void>, [unknown[]]>()
      .mockResolvedValue(undefined);
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);

    await provisioner.ensureTopic(createValidSpec());

    expect(createTopics).not.toHaveBeenCalled();
  });

  it('rechaza una configuración de topic inválida', async () => {
    const listTopics = jest.fn<Promise<string[]>, []>();
    const createTopics = jest.fn<Promise<void>, [unknown[]]>();
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);
    const invalidSpec = {
      topic: '',
      partitions: 0,
      replicationFactor: 1,
      configEntries: [],
    } as unknown as KafkaTopicSpec;

    const error = await captureError(provisioner.ensureTopic(invalidSpec));

    expect(error).toBeInstanceOf(OrderEventError);
    expect(listTopics).not.toHaveBeenCalled();
    expect(createTopics).not.toHaveBeenCalled();
  });

  it('expone un fallo del cliente de administración', async () => {
    const cause = new Error('Kafka metadata unavailable');
    const listTopics = jest
      .fn<Promise<string[]>, []>()
      .mockRejectedValue(cause);
    const createTopics = jest.fn<Promise<void>, [unknown[]]>();
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);

    const error = await captureError(
      provisioner.ensureTopic(createValidSpec()),
    );

    expect(error).toBeInstanceOf(OrderEventError);
    expect((error as { cause?: unknown }).cause).toBe(cause);
    expect(createTopics).not.toHaveBeenCalled();
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { KafkaOrderEventProducer } from '../orders/infrastructure/kafka/kafka-order-event-producer';
import type { KafkaProducerClient } from '../orders/infrastructure/kafka/kafka-producer-client';
import { OrderEvent } from '../orders/domain/order-event.model';
import {
  InvalidOrderEventError,
  OrderEventPublicationError,
} from '../orders/domain/order-errors';

function createEvent(): OrderEvent {
  return new OrderEvent({
    eventId: '5b4f9b2e-2f9c-4f2b-92d0-8d8a3b2c1e10',
    orderId: 'order-123',
    status: 'CREATED',
    occurredAt: '2025-01-15T10:30:00.000Z',
  });
}

function createProducer(send: jest.Mock<Promise<void>, [unknown]>): {
  producer: KafkaOrderEventProducer;
  send: jest.Mock<Promise<void>, [unknown]>;
} {
  const producerClient = { send } as unknown as KafkaProducerClient;

  return {
    producer: new KafkaOrderEventProducer(producerClient, 'order-events'),
    send,
  };
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject.');
}

describe('KafkaOrderEventProducer', () => {
  it('serializa y envía el evento con clave de orden', async () => {
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockResolvedValue(undefined);
    const { producer } = createProducer(send);
    const event = createEvent();

    await producer.publish(event);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toMatchObject({
      topic: 'order-events',
      key: event.orderId,
      value: JSON.stringify(event),
    });
  });

  it('resuelve la publicación solamente después de la confirmación', async () => {
    let confirmSend!: () => void;
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            confirmSend = resolve;
          }),
      );
    const { producer } = createProducer(send);
    let completed = false;

    const publishing = producer.publish(createEvent()).then(() => {
      completed = true;
    });

    await Promise.resolve();

    expect(send).toHaveBeenCalledTimes(1);
    expect(completed).toBe(false);

    confirmSend();
    await publishing;

    expect(completed).toBe(true);
  });

  it('rechaza un evento que no se puede serializar', async () => {
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockResolvedValue(undefined);
    const { producer } = createProducer(send);
    const event = createEvent();

    Object.defineProperty(event, 'circular', {
      configurable: true,
      enumerable: true,
      value: event,
      writable: true,
    });

    const error = await captureError(producer.publish(event));

    expect(error).toBeInstanceOf(InvalidOrderEventError);
    expect(send).not.toHaveBeenCalled();
  });

  it('mapea un fallo del productor conservando la causa', async () => {
    const cause = new Error('Kafka broker unavailable');
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockRejectedValue(cause);
    const { producer } = createProducer(send);

    const error = await captureError(producer.publish(createEvent()));

    expect(error).toBeInstanceOf(OrderEventPublicationError);
    expect((error as { cause?: unknown }).cause).toBe(cause);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { Logger } from '@nestjs/common';
import type { OrderEventHandler } from '../orders/application/ports/order-event-handler.port';
import type { OrderEventsFeed } from '../orders/application/ports/order-events-feed-port';
import {
  OrderEvent,
  type OrderEventProps,
} from '../orders/domain/order-event.model';
import { OrderView } from '../orders/domain/order-view.model';
import type {
  KafkaConsumerClient,
  KafkaConsumerMessage,
} from '../orders/infrastructure/kafka/kafka-consumer-client';
import {
  KafkaOrderEventsConsumer,
  OrderEventsConsumptionError,
} from '../orders/infrastructure/kafka/kafka-order-events-consumer';
import {
  OrderEventsSseController,
  type HttpResponse,
} from '../orders/infrastructure/http/order-events-sse-controller';

type MessageCallback = (
  message: KafkaConsumerMessage,
) => Promise<void>;

const EVENT_ID = '11111111-1111-4111-8111-111111111111';
const OCCURRED_AT = '2024-05-01T10:00:00.000Z';

function createEvent(overrides: Partial<OrderEventProps> = {}): OrderEvent {
  return new OrderEvent({
    eventId: EVENT_ID,
    orderId: 'order-1',
    status: 'CONFIRMED',
    occurredAt: OCCURRED_AT,
    ...overrides,
  });
}

function createOrderView(): OrderView {
  return new OrderView({
    orderId: 'order-1',
    status: 'CONFIRMED',
    lastEventId: EVENT_ID,
    occurredAt: OCCURRED_AT,
  });
}

function kafkaMessage(payload: unknown): KafkaConsumerMessage {
  let value: unknown;

  if (typeof payload === 'string' || Buffer.isBuffer(payload)) {
    value = payload;
  } else {
    value = JSON.stringify(payload);
  }

  return {
    topic: 'order-events',
    partition: 0,
    offset: '7',
    key: Buffer.from('order-1'),
    value,
  } as unknown as KafkaConsumerMessage;
}

function createConsumerHarness() {
  let callback: MessageCallback | undefined;

  const subscribe = jest.fn(
    async (_topic: string, handler: MessageCallback): Promise<void> => {
      callback = handler;
    },
  );

  const client = { subscribe } as unknown as KafkaConsumerClient;

  return {
    client,
    subscribe,
    receive: (): MessageCallback => {
      if (!callback) {
        throw new Error('El consumidor no registró el callback de mensajes.');
      }

      return callback;
    },
  };
}

function createHandlerHarness() {
  const handle = jest.fn(
    async (_event: OrderEvent): Promise<void> => undefined,
  );
  const handler = { handle } as unknown as OrderEventHandler;

  return { handler, handle };
}

class FakeHttpResponse implements HttpResponse {
  readonly headers = new Map<string, string>();
  readonly chunks: string[] = [];
  failWrites = false;

  private readonly listeners = new Map<
    string,
    Set<(...args: unknown[]) => void>
  >();

  setHeader(name: string, value: string): void {
    this.headers.set(name.toLowerCase(), value);
  }

  write(chunk: string): boolean {
    if (this.failWrites) {
      throw new Error('simulated response write failure');
    }

    this.chunks.push(chunk);
    return true;
  }

  on(
    event: string,
    listener: (...args: unknown[]) => void,
  ): this {
    const listeners = this.listeners.get(event) ?? new Set();
    listeners.add(listener);
    this.listeners.set(event, listeners);
    return this;
  }

  emit(event: string, ...args: unknown[]): void {
    const listeners = this.listeners.get(event);

    if (!listeners) {
      return;
    }

    for (const listener of [...listeners]) {
      listener(...args);
    }
  }

  text(): string {
    return this.chunks.join('');
  }
}

function createFeedHarness(snapshot: OrderView[]) {
  const listeners = new Set<(event: OrderEvent) => void>();
  const cancellations: jest.Mock[] = [];

  const subscribe = jest.fn((listener: (event: OrderEvent) => void) => {
    listeners.add(listener);

    const cancel = jest.fn(() => {
      listeners.delete(listener);
    });

    cancellations.push(cancel);
    return cancel;
  });

  const feed = {
    snapshot: jest.fn(() => snapshot),
    subscribe,
  } as unknown as OrderEventsFeed;

  return {
    feed,
    listeners,
    subscribe,
    cancellations,
  };
}

function onlyListener(
  listeners: Set<(event: OrderEvent) => void>,
): (event: OrderEvent) => void {
  const activeListeners = [...listeners];

  if (activeListeners.length !== 1) {
    throw new Error(
      `Se esperaba una suscripción activa y hay ${activeListeners.length}.`,
    );
  }

  return activeListeners[0];
}

interface SseRecord {
  readonly event: string;
  readonly data: string;
}

function parseSse(payload: string): SseRecord[] {
  const records: SseRecord[] = [];

  for (const block of payload.split('\n\n')) {
    const lines = block
      .split('\n')
      .map((line) => line.trimEnd())
      .filter((line) => line.length > 0);
    const eventLine = lines.find((line) => line.startsWith('event:'));
    const dataLines = lines.filter((line) => line.startsWith('data:'));

    if (!eventLine || dataLines.length === 0) {
      continue;
    }

    records.push({
      event: eventLine.slice('event:'.length).trim(),
      data: dataLines
        .map((line) => line.slice('data:'.length).trimStart())
        .join('\n'),
    });
  }

  return records;
}

function findSseRecord(records: SseRecord[], event: string): SseRecord {
  const record = records.find((candidate) => candidate.event === event);

  if (!record) {
    throw new Error(`No se encontró el evento SSE ${event}.`);
  }

  return record;
}

describe('KafkaOrderEventsConsumer', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('entrega un evento válido al manejador', async () => {
    const consumerHarness = createConsumerHarness();
    let releaseHandler: (() => void) | undefined;

    const handle = jest.fn(
      (_event: OrderEvent): Promise<void> =>
        new Promise<void>((resolve) => {
          releaseHandler = resolve;
        }),
    );
    const handler = { handle } as unknown as OrderEventHandler;
    const consumer = new KafkaOrderEventsConsumer(
      consumerHarness.client,
      handler,
    );

    await consumer.start('order-events');

    expect(consumerHarness.subscribe).toHaveBeenCalledWith(
      'order-events',
      expect.any(Function),
    );

    const callback = consumerHarness.receive();
    let completed = false;

    const processing = callback(kafkaMessage(createEvent())).then(() => {
      completed = true;
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(handle).toHaveBeenCalledTimes(1);
    expect(handle.mock.calls[0][0]).toBeInstanceOf(OrderEvent);
    expect(handle.mock.calls[0][0].eventId).toBe(EVENT_ID);
    expect(completed).toBe(false);

    if (!releaseHandler) {
      throw new Error('El manejador no quedó pendiente de resolución.');
    }

    releaseHandler();
    await processing;

    expect(completed).toBe(true);
  });

  it('un mensaje malformado no llega al dominio', async () => {
    const consumerHarness = createConsumerHarness();
    const { handler, handle } = createHandlerHarness();
    const consumer = new KafkaOrderEventsConsumer(
      consumerHarness.client,
      handler,
    );

    await consumer.start('order-events');
    const callback = consumerHarness.receive();

    await expect(
      callback(kafkaMessage('{json-invalido')),
    ).resolves.toBeUndefined();

    expect(handle).not.toHaveBeenCalled();
    expect(Logger.prototype.warn).toHaveBeenCalled();

    await callback(kafkaMessage(createEvent()));

    expect(handle).toHaveBeenCalledTimes(1);
  });

  it('un fallo del manejador no completa el mensaje', async () => {
    const consumerHarness = createConsumerHarness();
    const failure = new Error('fallo de proyección');
    const handle = jest.fn(
      async (_event: OrderEvent): Promise<void> => {
        throw failure;
      },
    );
    const handler = { handle } as unknown as OrderEventHandler;
    const consumer = new KafkaOrderEventsConsumer(
      consumerHarness.client,
      handler,
    );

    await consumer.start('order-events');
    const callback = consumerHarness.receive();

    let completedSuccessfully = false;
    const processing = callback(kafkaMessage(createEvent())).then(() => {
      completedSuccessfully = true;
    });

    await expect(processing).rejects.toBe(failure);
    expect(completedSuccessfully).toBe(false);
  });

  it('expone un fallo de suscripción', async () => {
    const cause = new Error('broker no disponible');
    const subscribe = jest.fn(
      async (
        _topic: string,
        _handler: MessageCallback,
      ): Promise<void> => {
        throw cause;
      },
    );
    const client = { subscribe } as unknown as KafkaConsumerClient;
    const { handler } = createHandlerHarness();
    const consumer = new KafkaOrderEventsConsumer(client, handler);

    let thrown: unknown;

    try {
      await consumer.start('order-events');
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(OrderEventsConsumptionError);
    expect((thrown as { cause?: unknown }).cause).toBe(cause);
  });
});

describe('OrderEventsSseController', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('envía snapshot y eventos en formato SSE', () => {
    const snapshot = [createOrderView()];
    const feedHarness = createFeedHarness(snapshot);
    const controller = new OrderEventsSseController(feedHarness.feed);
    const response = new FakeHttpResponse();

    controller.stream(response);

    expect(response.headers.get('content-type')).toBe('text/event-stream');

    const initialRecords = parseSse(response.text());
    const snapshotRecord = findSseRecord(initialRecords, 'snapshot');

    expect(JSON.parse(snapshotRecord.data)).toEqual([
      {
        orderId: 'order-1',
        status: 'CONFIRMED',
        lastEventId: EVENT_ID,
        occurredAt: OCCURRED_AT,
      },
    ]);

    const emit = onlyListener(feedHarness.listeners);
    const event = createEvent({
      eventId: '22222222-2222-4222-8222-222222222222',
      status: 'PAID',
    });

    emit(event);

    const records = parseSse(response.text());
    const orderRecord = findSseRecord(records, 'order');

    expect(JSON.parse(orderRecord.data)).toEqual({
      eventId: '22222222-2222-4222-8222-222222222222',
      orderId: 'order-1',
      status: 'PAID',
      occurredAt: OCCURRED_AT,
    });
  });

  it('libera la suscripción al cerrar la respuesta', () => {
    const feedHarness = createFeedHarness([createOrderView()]);
    const controller = new OrderEventsSseController(feedHarness.feed);
    const response = new FakeHttpResponse();

    controller.stream(response);

    const emit = onlyListener(feedHarness.listeners);
    response.emit('close');

    expect(feedHarness.cancellations).toHaveLength(1);
    expect(feedHarness.cancellations[0]).toHaveBeenCalledTimes(1);
    expect(feedHarness.listeners.size).toBe(0);

    const chunkCount = response.chunks.length;
    emit(createEvent());

    expect(response.chunks).toHaveLength(chunkCount);

    response.emit('close');
    expect(feedHarness.cancellations[0]).toHaveBeenCalledTimes(1);
  });

  it('limpia la suscripción si falla una escritura', () => {
    const feedHarness = createFeedHarness([createOrderView()]);
    const controller = new OrderEventsSseController(feedHarness.feed);
    const response = new FakeHttpResponse();

    controller.stream(response);

    const emit = onlyListener(feedHarness.listeners);
    const chunkCount = response.chunks.length;
    response.failWrites = true;

    expect(() => emit(createEvent())).not.toThrow();

    expect(feedHarness.cancellations[0]).toHaveBeenCalledTimes(1);
    expect(feedHarness.listeners.size).toBe(0);
    expect(response.chunks).toHaveLength(chunkCount);

    emit(createEvent());
    expect(response.chunks).toHaveLength(chunkCount);
  });
});

// === ARCHIVO: api/src/orders/application/ports/clock.port.ts ===
// Puerto de salida: desacopla los casos de uso del reloj del sistema operativo.
//
// El caso de uso que construye un OrderEvent necesita una marca temporal,
// pero no debe conocer Date ni new Date() directamente: si lo hiciera, dos
// ejecuciones del mismo flujo producirian valores distintos y las pruebas
// no podrian verificar occurredAt de forma determinista.
//
// La capa de aplicacion depende unicamente de esta interfaz. La
// infraestructura (o el modulo de composicion) decide que implementacion
// concreta se inyecta: el reloj real del sistema en produccion o un reloj
// fijo en las pruebas.
export interface Clock {
  // Devuelve el instante actual como objeto Date inmutable en la practica.
  // La conversion a texto ISO-8601 (occurredAt) es responsabilidad del
  // caso de uso, para que el puerto siga siendo pequeno y facil de doblar.
  now(): Date;
}

// Alias semantico usado por los adaptadores al declarar el implements.
export type ClockPort = Clock;

// Tokens de inyeccion de NestJS: se usan Symbol para que no colisionen con
// strings sueltos y para que el contenedor falle de forma explicita cuando
// nadie provee la dependencia en lugar de inyectar undefined en silencio.
export const CLOCK = Symbol('CLOCK');
export const CLOCK_PORT = CLOCK;

export type ClockToken = typeof CLOCK;

// Guard de tiempo de ejecucion: permite validar en el borde de la
// aplicacion que un colaborador inyectado cumple el contrato antes de
// usarlo. No reemplaza al tipado, pero protege los puntos donde el valor
// llega desde configuracion o desde un modulo dinamico.
export function isClock(candidate: unknown): candidate is Clock {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const now = (candidate as { now?: unknown }).now;

  return typeof now === 'function';
}

// === ARCHIVO: api/src/orders/application/ports/id-generator.port.ts ===
// Puerto de salida: la generacion de identificadores queda fuera del nucleo.
//
// Los casos de uso necesitan identificadores para los eventos (eventId) y
// para las ordenes cuando el flujo los origina. Pedirlos a traves de este
// contrato evita importar funciones concretas del runtime dentro de la
// capa de aplicacion y permite sustituir el generador por uno determinista
// durante las pruebas, donde un UUID aleatorio haria fragiles las aserciones.
//
// La aplicacion solo exige que el identificador sea un string no vacio; el
// formato concreto (UUID v4, secuencia, prefijo por entorno) lo decide la
// implementacion inyectada en el modulo de composicion.
export interface IdGenerator {
  // Genera un identificador nuevo en cada invocacion.
  generate(): string;
}

// Alias semantico para los adaptadores que implementan el puerto.
export type IdGeneratorPort = IdGenerator;

// Tokens de inyeccion de NestJS: simbolos estables para registrar y resolver
// la implementacion concreta sin acoplar los casos de uso al nombre de la
// clase de infraestructura.
export const ID_GENERATOR = Symbol('ID_GENERATOR');
export const ID_GENERATOR_PORT = ID_GENERATOR;

export type IdGeneratorToken = typeof ID_GENERATOR;

// Guard de tiempo de ejecucion para los puntos de composicion donde el
// colaborador llega como unknown (modulos dinamicos, factories, pruebas).
// Verifica la forma minima del contrato antes de entregar el generador al
// caso de uso, de modo que un proveedor mal registrado falle con un mensaje
// claro en lugar de romper en la primera publicacion.
export function isIdGenerator(candidate: unknown): candidate is IdGenerator {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const generate = (candidate as { generate?: unknown }).generate;

  return typeof generate === 'function';
}

// === ARCHIVO: api/src/orders/application/ports/order-event-handler.port.ts ===
import type { OrderEvent } from '../../domain/order-event.model';

// Contrato de aplicacion para procesar eventos ya consumidos desde Kafka.
export interface OrderEventHandler {
  handle(event: OrderEvent): Promise<void> | void;
  handleEvent?(event: OrderEvent): Promise<void> | void;
  process?(event: OrderEvent): Promise<void> | void;
  onEvent?(event: OrderEvent): Promise<void> | void;
  consume?(event: OrderEvent): Promise<void> | void;
}

export type OrderEventHandlerPort = OrderEventHandler;

export const ORDER_EVENT_HANDLER = Symbol.for('orders.order-event-handler');

export type OrderEventHandlerToken = typeof ORDER_EVENT_HANDLER;

export function isOrderEventHandler(
  candidate: unknown,
): candidate is OrderEventHandler {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  return typeof (candidate as { handle?: unknown }).handle === 'function';
}

// === ARCHIVO: api/src/orders/application/ports/injection-tokens.ts ===
import { ORDER_EVENT_HANDLER } from './order-event-handler.port';
import { ORDER_EVENT_SINK } from './order-event-sink.port';

export { ORDER_EVENT_HANDLER } from './order-event-handler.port';
export { ORDER_EVENT_SINK, ORDER_EVENT_SINK_PORT } from './order-event-sink.port';

// Tokens compartidos por la composicion del modulo y los adaptadores.
export const CLOCK = Symbol.for('orders.clock');
export const ID_GENERATOR = Symbol.for('orders.id-generator');
export const ORDER_EVENTS_FEED = Symbol.for('orders.order-events-feed');
export const ORDER_EVENT_PUBLISHER = Symbol.for('orders.order-event-publisher');

export const KAFKA_PRODUCER_CLIENT = Symbol.for(
  'orders.kafka.producer-client',
);
export const KAFKA_CONSUMER_CLIENT = Symbol.for(
  'orders.kafka.consumer-client',
);
export const KAFKA_ADMIN_CLIENT = Symbol.for('orders.kafka.admin-client');

// Alias explicitos para mantener una sola identidad por puerto.
export const CLOCK_PORT = CLOCK;
export const CLOCK_TOKEN = CLOCK;
export const ID_GENERATOR_PORT = ID_GENERATOR;
export const ID_GENERATOR_TOKEN = ID_GENERATOR;
export const ORDER_EVENT_HANDLER_PORT = ORDER_EVENT_HANDLER;
export const ORDER_EVENT_HANDLER_TOKEN = ORDER_EVENT_HANDLER;
export const ORDER_EVENTS_FEED_PORT = ORDER_EVENTS_FEED;
export const ORDER_EVENTS_FEED_TOKEN = ORDER_EVENTS_FEED;
export const ORDER_EVENT_SINK_TOKEN = ORDER_EVENT_SINK;
export const ORDER_EVENT_PUBLICATION_PORT = ORDER_EVENT_SINK;
export const ORDER_EVENT_PUBLISHER_TOKEN = ORDER_EVENT_PUBLISHER;

export const ORDER_INJECTION_TOKENS = Object.freeze({
  orderEventSink: ORDER_EVENT_SINK,
  clock: CLOCK,
  idGenerator: ID_GENERATOR,
  orderEventHandler: ORDER_EVENT_HANDLER,
  orderEventsFeed: ORDER_EVENTS_FEED,
  orderEventPublisher: ORDER_EVENT_PUBLISHER,
  kafkaProducerClient: KAFKA_PRODUCER_CLIENT,
  kafkaConsumerClient: KAFKA_CONSUMER_CLIENT,
  kafkaAdminClient: KAFKA_ADMIN_CLIENT,
});

export type ClockToken = typeof CLOCK;
export type IdGeneratorToken = typeof ID_GENERATOR;
export type OrderEventHandlerToken = typeof ORDER_EVENT_HANDLER;
export type OrderEventsFeedToken = typeof ORDER_EVENTS_FEED;
export type OrderEventPublisherToken = typeof ORDER_EVENT_PUBLISHER;
export type KafkaProducerClientToken = typeof KAFKA_PRODUCER_CLIENT;
export type KafkaConsumerClientToken = typeof KAFKA_CONSUMER_CLIENT;
export type KafkaAdminClientToken = typeof KAFKA_ADMIN_CLIENT;

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafka-producer-client.ts ===
export type KafkaProducerHeaderValue =
  | string
  | Buffer
  | Array<string | Buffer>;

// Registro individual compatible con el mensaje que espera KafkaJS.
export interface KafkaProducerRecord {
  readonly key?: string | Buffer | null;
  readonly value: string | Buffer | null;
  readonly partition?: number;
  readonly headers?: Record<string, KafkaProducerHeaderValue>;
  readonly timestamp?: string;
}

// Admite tanto un evento plano como un lote ya agrupado por topic.
export interface KafkaProducerMessage {
  readonly topic: string;
  readonly key?: string | Buffer | null;
  readonly value?: string | Buffer | null;
  readonly messages?: KafkaProducerRecord[];
  readonly partition?: number;
  readonly headers?: Record<string, KafkaProducerHeaderValue>;
  readonly timestamp?: string;
  readonly acks?: number;
  readonly timeout?: number;
  readonly [key: string]: unknown;
}

// La abstraccion no expone tipos de KafkaJS al resto de la infraestructura.
export interface KafkaProducerClient {
  send(message: KafkaProducerMessage): Promise<unknown>;
  connect?(): Promise<void>;
  disconnect?(): Promise<void>;
}

export const KAFKA_PRODUCER_CLIENT = Symbol.for(
  'orders.kafka.producer-client',
);

// El mismo simbolo puede usarse como valor de inyeccion de la abstraccion.
export const KafkaProducerClient = KAFKA_PRODUCER_CLIENT;

export type KafkaProducerClientToken = typeof KAFKA_PRODUCER_CLIENT;

export function isKafkaProducerClient(
  candidate: unknown,
): candidate is KafkaProducerClient {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  return typeof (candidate as { send?: unknown }).send === 'function';
}

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafkajs-producer-client.ts ===
import {
  Injectable,
  Logger,
  Optional,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import {
  Kafka,
  type KafkaConfig as KafkaJsClientOptions,
  type Message,
  type Producer,
  type ProducerRecord,
  type SASLOptions,
} from 'kafkajs';

import type { KafkaConfig } from '../../../config/kafka.config';
import type {
  KafkaProducerClient,
  KafkaProducerMessage,
} from './kafka-producer-client';

const FALLBACK_KAFKA_CONFIG: KafkaConfig = {
  client: {
    clientId: 'order-events-service',
    brokers: ['localhost:9092'],
    ssl: false,
    connectionTimeout: 3000,
    authenticationTimeout: 3000,
    requestTimeout: 30000,
    enforceRequestTimeout: true,
    retry: {
      retries: 5,
      initialRetryTime: 300,
      maxRetryTime: 30000,
      factor: 0.2,
      multiplier: 2,
    },
  },
  consumer: {
    groupId: 'order-events-projection',
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
    maxBytesPerPartition: 1048576,
    partitionsConsumedConcurrently: 1,
    fromBeginning: false,
    autoCommit: true,
  },
  topic: 'order-events',
};

// Adaptador de salida: encapsula la conexion y el envio confirmado de KafkaJS.
// No conoce el dominio de ordenes; solo transporta mensajes ya construidos.
@Injectable()
export class KafkaJsProducerClient
  implements KafkaProducerClient, OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(KafkaJsProducerClient.name);
  private readonly config: KafkaConfig;
  private kafka?: Kafka;
  private producer?: Producer;
  private connectPromise?: Promise<void>;
  private destroyed = false;

  constructor(@Optional() config?: KafkaConfig) {
    this.config = config ?? FALLBACK_KAFKA_CONFIG;
  }

  onModuleInit(): void {
    this.maintainConnection().catch((error: unknown) => {
      this.logger.error(
        `Kafka producer background connection failed: ${this.errorMessage(error)}`,
      );
    });
  }

  async onModuleDestroy(): Promise<void> {
    this.destroyed = true;
    await this.disconnect();
  }

  async connect(): Promise<void> {
    if (this.producer) {
      return;
    }

    if (!this.connectPromise) {
      this.connectPromise = this.openProducer().catch((error: unknown) => {
        this.connectPromise = undefined;
        throw error;
      });
    }

    await this.connectPromise;
  }

  async disconnect(): Promise<void> {
    const activeProducer = this.producer;
    this.producer = undefined;
    this.connectPromise = undefined;

    if (activeProducer) {
      await activeProducer.disconnect();
    }
  }

  async send(message: KafkaProducerMessage): Promise<void> {
    const producer = await this.ensureProducer();
    const record = this.toProducerRecord(message);

    await producer.send(record);
  }

  async produce(message: KafkaProducerMessage): Promise<void> {
    await this.send(message);
  }

  async publish(message: KafkaProducerMessage): Promise<void> {
    await this.send(message);
  }

  private async ensureProducer(): Promise<Producer> {
    await this.connect();

    if (!this.producer) {
      throw new Error('Kafka producer is not available after connecting.');
    }

    return this.producer;
  }

  private async openProducer(): Promise<void> {
    const producer = this.kafkaClient().producer({
      allowAutoTopicCreation: false,
    });

    await producer.connect();
    this.producer = producer;
  }

  private kafkaClient(): Kafka {
    if (!this.kafka) {
      this.kafka = new Kafka(this.buildKafkaOptions());
    }

    return this.kafka;
  }

  private buildKafkaOptions(): KafkaJsClientOptions {
    const client = this.config.client;
    const options: KafkaJsClientOptions = {
      clientId: client.clientId,
      brokers: [...client.brokers],
      ssl: client.ssl,
      connectionTimeout: client.connectionTimeout,
      authenticationTimeout: client.authenticationTimeout,
      requestTimeout: client.requestTimeout,
      enforceRequestTimeout: client.enforceRequestTimeout,
      retry: {
        retries: client.retry.retries,
        initialRetryTime: client.retry.initialRetryTime,
        maxRetryTime: client.retry.maxRetryTime,
        factor: client.retry.factor,
        multiplier: client.retry.multiplier,
      },
    };

    if (client.sasl) {
      options.sasl = {
        mechanism: client.sasl.mechanism,
        username: client.sasl.username,
        password: client.sasl.password,
      } as SASLOptions;
    }

    return options;
  }

  private toProducerRecord(message: KafkaProducerMessage): ProducerRecord {
    const candidate = message as unknown as Record<string, unknown>;
    const topic = this.resolveTopic(candidate);

    if (Array.isArray(candidate.messages)) {
      return {
        ...candidate,
        topic,
      } as unknown as ProducerRecord;
    }

    const nestedMessage = this.asRecord(candidate.message);
    const source = nestedMessage ?? candidate;
    const rawValue =
      source.value ?? candidate.value ?? candidate.payload ?? candidate.body;

    if (rawValue === undefined || rawValue === null) {
      throw new Error('Kafka producer message does not contain a value.');
    }

    const kafkaMessage: Record<string, unknown> = {
      value: this.serializeValue(rawValue),
    };

    const rawKey = source.key ?? candidate.key ?? candidate.partitionKey;
    if (rawKey !== undefined && rawKey !== null) {
      kafkaMessage.key = this.normalizeKey(rawKey);
    }

    const headers = source.headers ?? candidate.headers;
    if (headers !== undefined) {
      kafkaMessage.headers = headers;
    }

    const partition = source.partition ?? candidate.partition;
    if (typeof partition === 'number' && Number.isInteger(partition)) {
      kafkaMessage.partition = partition;
    }

    return {
      topic,
      messages: [kafkaMessage as unknown as Message],
    };
  }

  private resolveTopic(candidate: Record<string, unknown>): string {
    const messageTopic = candidate.topic ?? candidate.topicName;

    if (typeof messageTopic === 'string' && messageTopic.trim().length > 0) {
      return messageTopic.trim();
    }

    return this.config.topic;
  }

  private serializeValue(value: unknown): string | Buffer {
    if (typeof value === 'string' || Buffer.isBuffer(value)) {
      return value;
    }

    if (value instanceof Uint8Array) {
      return Buffer.from(value);
    }

    const serialized = JSON.stringify(value);
    if (serialized === undefined) {
      throw new Error('Kafka producer message value is not serializable.');
    }

    return serialized;
  }

  private normalizeKey(key: unknown): string | Buffer {
    if (typeof key === 'string' || Buffer.isBuffer(key)) {
      return key;
    }

    return JSON.stringify(key);
  }

  private async maintainConnection(): Promise<void> {
    let attempt = 0;

    while (!this.destroyed) {
      try {
        await this.connect();
        this.logger.log('Kafka producer connected.');
        return;
      } catch (error) {
        attempt += 1;
        this.logger.warn(
          `Kafka producer is not available yet (attempt ${attempt}): ${this.errorMessage(error)}`,
        );
        await this.delay(Math.min(1000 * attempt, 5000));
      }
    }
  }

  private asRecord(value: unknown): Record<string, unknown> | undefined {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : undefined;
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

export { KafkaJsProducerClient as KafkajsProducerClient };
export default KafkaJsProducerClient;

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafka-consumer-client.ts ===
export interface KafkaConsumerMessagePayload {
  readonly offset?: string;
  readonly key?: Buffer | string | null;
  readonly value?: unknown;
  readonly headers?: Record<string, unknown>;
  readonly timestamp?: string;
}

// Mensaje normalizado que el adaptador entrega a la capa de aplicacion.
export interface KafkaConsumerMessage extends KafkaConsumerMessagePayload {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: Buffer | string | null;
  readonly value: unknown;
  readonly headers: Record<string, unknown>;
  readonly timestamp: string;
  readonly message?: KafkaConsumerMessagePayload;
}

export type KafkaMessageHandler = (
  message: any,
) => void | Promise<void>;

export type KafkaConsumerMessageHandler = KafkaMessageHandler;
export type KafkaConsumedMessage = KafkaConsumerMessage;
export type KafkaMessage = KafkaConsumerMessage;

// Puerto de infraestructura: suscripcion y recepcion sin exponer KafkaJS.
export interface KafkaConsumerClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  subscribe(topic: string, handler: KafkaMessageHandler): Promise<void>;
}

export type KafkaConsumerClientPort = KafkaConsumerClient;

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafkajs-consumer-client.ts ===
import {
  Injectable,
  Logger,
  Optional,
  type OnModuleDestroy,
} from '@nestjs/common';
import {
  Kafka,
  type Consumer,
  type KafkaConfig as KafkaJsClientOptions,
  type KafkaMessage as KafkaJsMessage,
  type SASLOptions,
} from 'kafkajs';

import type { KafkaConfig } from '../../../config/kafka.config';
import type {
  KafkaConsumerClient,
  KafkaConsumerMessage,
  KafkaMessageHandler,
} from './kafka-consumer-client';

const FALLBACK_KAFKA_CONFIG: KafkaConfig = {
  client: {
    clientId: 'order-events-service',
    brokers: ['localhost:9092'],
    ssl: false,
    connectionTimeout: 3000,
    authenticationTimeout: 3000,
    requestTimeout: 30000,
    enforceRequestTimeout: true,
    retry: {
      retries: 5,
      initialRetryTime: 300,
      maxRetryTime: 30000,
      factor: 0.2,
      multiplier: 2,
    },
  },
  consumer: {
    groupId: 'order-events-projection',
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
    maxBytesPerPartition: 1048576,
    partitionsConsumedConcurrently: 1,
    fromBeginning: false,
    autoCommit: true,
  },
  topic: 'order-events',
};

// Adaptador de entrada: mantiene la suscripcion KafkaJS fuera del dominio.
// Entrega cada mensaje a los manejadores registrados y espera a que terminen.
@Injectable()
export class KafkaJsConsumerClient
  implements KafkaConsumerClient, OnModuleDestroy
{
  private readonly logger = new Logger(KafkaJsConsumerClient.name);
  private readonly config: KafkaConfig;
  private readonly subscriptions = new Map<string, Set<KafkaMessageHandler>>();
  private readonly fallbackHandlers = new Set<KafkaMessageHandler>();
  private kafka?: Kafka;
  private consumer?: Consumer;
  private connectPromise?: Promise<void>;
  private startPromise?: Promise<void>;
  private running = false;
  private closed = false;

  constructor(@Optional() config?: KafkaConfig) {
    this.config = config ?? FALLBACK_KAFKA_CONFIG;
  }

  async onModuleDestroy(): Promise<void> {
    this.closed = true;
    await this.disconnect();
  }

  async connect(): Promise<void> {
    if (this.consumer) {
      return;
    }

    if (!this.connectPromise) {
      this.connectPromise = this.openConsumer().catch((error: unknown) => {
        this.connectPromise = undefined;
        throw error;
      });
    }

    await this.connectPromise;
  }

  async disconnect(): Promise<void> {
    const activeConsumer = this.consumer;
    this.consumer = undefined;
    this.connectPromise = undefined;
    this.startPromise = undefined;
    this.running = false;

    if (activeConsumer) {
      await activeConsumer.disconnect();
    }
  }

  async subscribe(
    topic: string,
    handler: KafkaMessageHandler,
  ): Promise<void> {
    const resolvedTopic = this.resolveTopic(topic);

    if (typeof handler !== 'function') {
      throw new Error('A Kafka message handler is required.');
    }

    let handlers = this.subscriptions.get(resolvedTopic);
    if (!handlers) {
      handlers = new Set<KafkaMessageHandler>();
      this.subscriptions.set(resolvedTopic, handlers);
    }
    handlers.add(handler);

    this.ensureBackgroundStart();
  }

  onMessage(handler: KafkaMessageHandler): void {
    if (typeof handler !== 'function') {
      throw new Error('A Kafka message handler is required.');
    }

    this.fallbackHandlers.add(handler);
    this.ensureBackgroundStart();
  }

  private resolveTopic(topic: string): string {
    const resolved = typeof topic === 'string' ? topic.trim() : '';

    if (resolved.length > 0) {
      return resolved;
    }

    if (this.config.topic.trim().length === 0) {
      throw new Error('Kafka topic is not configured.');
    }

    return this.config.topic;
  }

  private ensureBackgroundStart(): void {
    if (this.closed || this.startPromise || this.subscriptions.size === 0) {
      return;
    }

    this.startPromise = this.startWithRetry()
      .catch((error: unknown) => {
        this.logger.error(
          `Kafka consumer background start stopped: ${this.errorMessage(error)}`,
        );
      })
      .finally(() => {
        this.startPromise = undefined;
      });
  }

  private async startWithRetry(): Promise<void> {
    let attempt = 0;

    while (!this.closed) {
      try {
        await this.connect();
        await this.startConsumer();
        this.logger.log('Kafka consumer subscription is running.');
        return;
      } catch (error) {
        attempt += 1;
        this.running = false;
        this.logger.warn(
          `Kafka consumer could not start (attempt ${attempt}): ${this.errorMessage(error)}`,
        );
        await this.safeDisconnect();
        await this.delay(Math.min(1000 * attempt, 5000));
      }
    }
  }

  private async openConsumer(): Promise<void> {
    const consumerConfig = this.config.consumer;
    const consumer = this.kafkaClient().consumer({
      groupId: consumerConfig.groupId,
      sessionTimeout: consumerConfig.sessionTimeout,
      heartbeatInterval: consumerConfig.heartbeatInterval,
      maxBytesPerPartition: consumerConfig.maxBytesPerPartition,
    });

    await consumer.connect();
    this.consumer = consumer;
  }

  private async startConsumer(): Promise<void> {
    if (this.running) {
      return;
    }

    const consumer = this.consumer;
    if (!consumer) {
      throw new Error('Kafka consumer is not connected.');
    }

    const topics = [...this.subscriptions.keys()];
    if (topics.length === 0) {
      return;
    }

    for (const topic of topics) {
      await consumer.subscribe({
        topic,
        fromBeginning: this.config.consumer.fromBeginning,
      });
    }

    const autoCommit = this.config.consumer.autoCommit;
    await consumer.run({
      autoCommit,
      partitionsConsumedConcurrently:
        this.config.consumer.partitionsConsumedConcurrently,
      eachMessage: async ({ topic, partition, message }) => {
        await this.dispatch(topic, partition, message);
      },
    });

    this.running = true;
  }

  private async dispatch(
    topic: string,
    partition: number,
    rawMessage: KafkaJsMessage,
  ): Promise<void> {
    const handlers = this.subscriptions.get(topic);
    const recipients =
      handlers && handlers.size > 0
        ? [...handlers]
        : [...this.fallbackHandlers];

    if (recipients.length === 0) {
      return;
    }

    const message = this.toConsumerMessage(topic, partition, rawMessage);

    for (const handler of recipients) {
      await handler(message);
    }

    if (!this.config.consumer.autoCommit && this.consumer) {
      await this.consumer.commitOffsets([
        {
          topic,
          partition,
          offset: (BigInt(rawMessage.offset) + 1n).toString(),
        },
      ]);
    }
  }

  private toConsumerMessage(
    topic: string,
    partition: number,
    message: KafkaJsMessage,
  ): KafkaConsumerMessage {
    const headers = this.normalizeHeaders(message.headers);
    const payload = {
      offset: message.offset,
      key: message.key,
      value: message.value,
      headers,
      timestamp: message.timestamp,
    };

    return {
      topic,
      partition,
      offset: message.offset,
      key: message.key,
      value: message.value,
      headers,
      timestamp: message.timestamp,
      message: payload,
    };
  }

  private normalizeHeaders(
    headers: KafkaJsMessage['headers'],
  ): Record<string, unknown> {
    if (!headers) {
      return {};
    }

    return { ...headers };
  }

  private kafkaClient(): Kafka {
    if (!this.kafka) {
      this.kafka = new Kafka(this.buildKafkaOptions());
    }

    return this.kafka;
  }

  private buildKafkaOptions(): KafkaJsClientOptions {
    const client = this.config.client;
    const options: KafkaJsClientOptions = {
      clientId: client.clientId,
      brokers: [...client.brokers],
      ssl: client.ssl,
      connectionTimeout: client.connectionTimeout,
      authenticationTimeout: client.authenticationTimeout,
      requestTimeout: client.requestTimeout,
      enforceRequestTimeout: client.enforceRequestTimeout,
      retry: {
        retries: client.retry.retries,
        initialRetryTime: client.retry.initialRetryTime,
        maxRetryTime: client.retry.maxRetryTime,
        factor: client.retry.factor,
        multiplier: client.retry.multiplier,
      },
    };

    if (client.sasl) {
      options.sasl = {
        mechanism: client.sasl.mechanism,
        username: client.sasl.username,
        password: client.sasl.password,
      } as SASLOptions;
    }

    return options;
  }

  private async safeDisconnect(): Promise<void> {
    const activeConsumer = this.consumer;
    this.consumer = undefined;
    this.connectPromise = undefined;
    this.running = false;

    if (!activeConsumer) {
      return;
    }

    try {
      await activeConsumer.disconnect();
    } catch (error) {
      this.logger.warn(
        `Error while resetting Kafka consumer: ${this.errorMessage(error)}`,
      );
    }
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

export { KafkaJsConsumerClient as KafkajsConsumerClient };
export default KafkaJsConsumerClient;

// === ARCHIVO: api/src/orders/application/ports/order-events-feed-port.ts ===
import type { OrderEvent } from '../../domain/order-event.model';
import type { OrderView } from '../../domain/order-view.model';

// El feed entrega hechos inmutables y una proyeccion del estado actual de las ordenes.
export type OrderEventListener = (event: OrderEvent) => void;
export type OrderEventsSnapshot = OrderView[] | Promise<OrderView[]>;
export type OrderEventSubscription = unknown;

// Puerto de entrada para los adaptadores que consultan y observan el feed en memoria.
export interface OrderEventsFeed {
  snapshot(): OrderEventsSnapshot;
  subscribe(listener: OrderEventListener): OrderEventSubscription;
}

export type OrderEventsFeedPort = OrderEventsFeed;

export const ORDER_EVENTS_FEED = Symbol('ORDER_EVENTS_FEED');
export const ORDER_EVENTS_FEED_PORT = ORDER_EVENTS_FEED;

export type OrderEventsFeedToken = typeof ORDER_EVENTS_FEED;

export function isOrderEventsFeed(
  candidate: unknown,
): candidate is OrderEventsFeed {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const possibleFeed = candidate as {
    snapshot?: unknown;
    subscribe?: unknown;
  };

  return (
    typeof possibleFeed.snapshot === 'function' &&
    typeof possibleFeed.subscribe === 'function'
  );
}

// === ARCHIVO: api/src/orders/infrastructure/http/create-order-event-request.ts ===
import { Transform, plainToInstance } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidationError,
  validateSync,
} from 'class-validator';
import { OrderEventValidationError } from '../../domain/order-errors';
import type { OrderStatus } from '../../domain/order-event.model';

export interface PublishOrderEventCommand {
  readonly orderId: string;
  readonly status: OrderStatus;
}

// Solo se aceptan los datos necesarios para registrar un nuevo hecho de la orden.
export class CreateOrderEventRequest {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'orderId must be a string' })
  @IsNotEmpty({ message: 'orderId must not be empty' })
  @MaxLength(128, { message: 'orderId must not exceed 128 characters' })
  orderId!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'status must be a string' })
  @IsNotEmpty({ message: 'status must not be empty' })
  @MaxLength(64, { message: 'status must not exceed 64 characters' })
  status!: OrderStatus;

  constructor(orderId?: string, status?: OrderStatus) {
    if (orderId !== undefined) {
      this.orderId = orderId;
    }

    if (status !== undefined) {
      this.status = status;
    }
  }

  static from(payload: unknown): CreateOrderEventRequest {
    if (!isPlainObject(payload)) {
      throw new OrderEventValidationError(
        'The order event request body is invalid.',
        ['body must be a JSON object with orderId and status'],
      );
    }

    const request = plainToInstance(CreateOrderEventRequest, payload);
    const validationErrors = validateSync(request, {
      whitelist: true,
      forbidNonWhitelisted: false,
      forbidUnknownValues: true,
      validationError: {
        target: false,
        value: false,
      },
    });

    if (validationErrors.length > 0) {
      throw new OrderEventValidationError(
        'The order event request body is invalid.',
        flattenValidationErrors(validationErrors),
      );
    }

    return request;
  }

  toCommand(): PublishOrderEventCommand {
    return {
      orderId: this.orderId,
      status: this.status,
    };
  }
}

export function validateCreateOrderEventRequest(
  payload: unknown,
): CreateOrderEventRequest {
  return CreateOrderEventRequest.from(payload);
}

export function isCreateOrderEventRequest(
  value: unknown,
): value is CreateOrderEventRequest {
  return value instanceof CreateOrderEventRequest;
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath?: string,
): string[] {
  const issues: string[] = [];

  for (const error of errors) {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const constraints = Object.values(error.constraints ?? {});
    const children = flattenValidationErrors(
      error.children ?? [],
      path,
    );

    for (const constraint of constraints) {
      issues.push(`${path}: ${constraint}`);
    }

    issues.push(...children);

    if (constraints.length === 0 && children.length === 0) {
      issues.push(`${path}: invalid value`);
    }
  }

  return issues;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

// === ARCHIVO: api/src/orders/infrastructure/http/order-events-command.controller.ts ===
import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Post,
} from '@nestjs/common';
import { OrderEventPublisher } from '../../application/order-event-publisher';
import { OrderEvent } from '../../domain/order-event.model';
import * as OrderErrors from '../../domain/order-errors';
import {
  CreateOrderEventRequest,
  PublishOrderEventCommand,
} from './create-order-event-request';

type UnknownRecord = Record<string, unknown>;
type PublisherOperation = (...args: unknown[]) => unknown;

const PUBLISHER_OPERATION_NAMES = [
  'publish',
  'publishOrderEvent',
  'publishEvent',
  'publishOrder',
  'execute',
  'handle',
  'createOrderEvent',
  'create',
  'process',
  'emit',
] as const;

// Adaptador HTTP: valida la entrada, delega el caso de uso y traduce sus errores.
@Controller('orders/events')
export class OrderEventsCommandController {
  constructor(
    private readonly orderEventPublisher: OrderEventPublisher,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async publishOrderEvent(
    @Body() body: unknown,
  ): Promise<OrderEvent> {
    try {
      const request = CreateOrderEventRequest.from(body);
      const result = await this.invokePublisher(request.toCommand());

      return this.extractOrderEvent(result);
    } catch (error) {
      throw this.translateError(error);
    }
  }

  private async invokePublisher(
    command: PublishOrderEventCommand,
  ): Promise<unknown> {
    const publisher: unknown = this.orderEventPublisher;

    if (
      (typeof publisher !== 'object' &&
        typeof publisher !== 'function') ||
      publisher === null
    ) {
      throw new InternalServerErrorException(
        'The order event publisher is not available.',
      );
    }

    const publisherRecord = publisher as UnknownRecord;

    for (const operationName of PUBLISHER_OPERATION_NAMES) {
      const candidate = publisherRecord[operationName];

      if (typeof candidate !== 'function') {
        continue;
      }

      const operation = candidate as PublisherOperation;
      const args: unknown[] =
        operation.length >= 2
          ? [command.orderId, command.status]
          : [
              {
                orderId: command.orderId,
                status: command.status,
              },
            ];

      return await Reflect.apply(operation, publisher, args);
    }

    throw new InternalServerErrorException(
      'The order event publisher does not expose a publish operation.',
    );
  }

  private extractOrderEvent(result: unknown): OrderEvent {
    const event = findOrderEvent(result, 0);

    if (event) {
      return event;
    }

    throw new BadGatewayException(
      'The order event publisher returned an invalid response.',
    );
  }

  private translateError(error: unknown): Error {
    if (error instanceof HttpException) {
      return error;
    }

    if (isOrderValidationFailure(error)) {
      return new BadRequestException({
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'The order event request is invalid.',
        issues: extractValidationIssues(error),
      });
    }

    if (isOrderPublicationFailure(error)) {
      return new BadGatewayException({
        statusCode: HttpStatus.BAD_GATEWAY,
        error: 'Bad Gateway',
        message: 'The order event could not be published to Kafka.',
        detail: errorMessage(error),
      });
    }

    if (error instanceof Error) {
      return error;
    }

    return new InternalServerErrorException(
      'An unexpected error occurred while publishing the order event.',
    );
  }
}

function findOrderEvent(
  value: unknown,
  depth: number,
): OrderEvent | null {
  if (depth > 3 || value === null || value === undefined) {
    return null;
  }

  if (value instanceof OrderEvent) {
    return value;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const event = findOrderEvent(item, depth + 1);

      if (event) {
        return event;
      }
    }

    return null;
  }

  if (!isRecord(value)) {
    return null;
  }

  const directEvent = buildOrderEvent(value);

  if (directEvent) {
    return directEvent;
  }

  for (const key of [
    'event',
    'orderEvent',
    'data',
    'payload',
    'result',
  ]) {
    const nestedEvent = findOrderEvent(value[key], depth + 1);

    if (nestedEvent) {
      return nestedEvent;
    }
  }

  return null;
}

function buildOrderEvent(record: UnknownRecord): OrderEvent | null {
  const eventId = readFirstString(
    record.eventId,
    record.event_id,
    record.id,
  );
  const orderId = readFirstString(
    record.orderId,
    record.order_id,
  );
  const status = readFirstString(record.status, record.estado);
  const occurredAt = readFirstString(
    record.occurredAt,
    record.occurred_at,
    record.timestamp,
  );

  if (!eventId || !orderId || !status || !occurredAt) {
    return null;
  }

  try {
    return new OrderEvent({
      eventId,
      orderId,
      status,
      occurredAt,
    });
  } catch {
    return null;
  }
}

function readFirstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

function isOrderValidationFailure(error: unknown): boolean {
  if (error instanceof OrderErrors.OrderEventValidationError) {
    return true;
  }

  const exportedErrors = OrderErrors as unknown as UnknownRecord;
  const validationAlias = exportedErrors.OrderValidationError;

  if (
    typeof validationAlias === 'function' &&
    error instanceof validationAlias
  ) {
    return true;
  }

  if (!isRecord(error)) {
    return false;
  }

  const code = error.code;
  const name = error.name;

  return (
    (typeof code === 'string' &&
      /VALIDATION|INVALID_(?:ORDER|STATUS|REQUEST)/i.test(code)) ||
    (typeof name === 'string' && /Validation/i.test(name))
  );
}

function isOrderPublicationFailure(error: unknown): boolean {
  if (error instanceof OrderErrors.OrderEventPublishError) {
    return true;
  }

  if (!isRecord(error)) {
    return false;
  }

  const code = error.code;
  const name = error.name;

  return (
    (typeof name === 'string' &&
      name === 'OrderEventPublicationError') ||
    (typeof code === 'string' &&
      /PUBLICATION|PUBLISH/i.test(code))
  );
}

function extractValidationIssues(error: unknown): string[] {
  if (isRecord(error) && Array.isArray(error.issues)) {
    const issues = error.issues.filter(
      (issue): issue is string => typeof issue === 'string',
    );

    if (issues.length > 0) {
      return issues;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return [error.message];
  }

  return ['The order event payload is invalid.'];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is UnknownRecord {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafka-admin-client.ts ===
import type { KafkaTopicAdminConfig } from '../../domain/kafka-topic-spec.model';

// Token de inyeccion para que la composicion del modulo no dependa de KafkaJS.
export const KAFKA_ADMIN_CLIENT = Symbol('KAFKA_ADMIN_CLIENT');
export const KAFKA_ADMIN_CLIENT_TOKEN = KAFKA_ADMIN_CLIENT;

// Abstraccion minima de administracion: el aprovisionador solo necesita
// consultar topics existentes y crear el topic configurado cuando falta.
export interface KafkaAdminClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  listTopics(): Promise<string[]>;
  topicExists(topic: string): Promise<boolean>;
  createTopic(spec: KafkaTopicAdminConfig): Promise<boolean>;
  createTopics(
    specs: readonly KafkaTopicAdminConfig[],
  ): Promise<boolean>;
  fetchTopicMetadata?(request?: { topics?: string[] }): Promise<string[]>;
}

// Permite validar adaptadores inyectados sin acoplarse a una implementacion.
export function isKafkaAdminClient(
  candidate: unknown,
): candidate is KafkaAdminClient {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const operations = candidate as Record<string, unknown>;

  return (
    typeof operations.listTopics === 'function' &&
    typeof operations.createTopics === 'function'
  );
}

// === ARCHIVO: api/src/orders/infrastructure/kafka/kafkajs-admin-client.ts ===
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  Optional,
} from '@nestjs/common';
import { Kafka, logLevel } from 'kafkajs';
import type {
  Admin,
  ITopicConfig,
  KafkaConfig as KafkaJsClientOptions,
} from 'kafkajs';

import type { KafkaConfig } from '../../../config/kafka.config';
import type { KafkaTopicAdminConfig } from '../../domain/kafka-topic-spec.model';
import type { KafkaAdminClient } from './kafka-admin-client';

// Adaptador de infraestructura: traduce la abstraccion de administracion a la
// API admin de KafkaJS. La conexion es perezosa para que el arranque de Nest no
// dependa de que el broker este disponible en ese instante.
@Injectable()
export class KafkajsAdminClient
  implements KafkaAdminClient, OnModuleDestroy
{
  private readonly logger = new Logger(KafkajsAdminClient.name);
  private admin?: Admin;
  private connected = false;
  private connecting?: Promise<void>;

  constructor(@Optional() private readonly kafkaConfig?: KafkaConfig) {}

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    if (this.connecting) {
      await this.connecting;
      return;
    }

    const connection = this.openConnection();
    this.connecting = connection;

    try {
      await connection;
    } finally {
      if (this.connecting === connection) {
        this.connecting = undefined;
      }
    }
  }

  async disconnect(): Promise<void> {
    if (!this.admin) {
      this.connected = false;
      return;
    }

    try {
      await this.admin.disconnect();
    } catch (error) {
      this.logger.warn(
        'Kafka admin disconnect failed: ' + errorMessage(error),
      );
    } finally {
      this.connected = false;
    }
  }

  async listTopics(): Promise<string[]> {
    const admin = await this.ensureConnected();
    const topics = await admin.listTopics();

    return [...topics].sort((left, right) => left.localeCompare(right));
  }

  async topicExists(topic: string): Promise<boolean> {
    const normalized = normalizeTopicName(topic);
    const topics = await this.listTopics();

    return topics.includes(normalized);
  }

  async createTopic(spec: KafkaTopicAdminConfig): Promise<boolean> {
    return this.createTopics([spec]);
  }

  async createTopics(
    specs: readonly KafkaTopicAdminConfig[],
  ): Promise<boolean> {
    if (!Array.isArray(specs) || specs.length === 0) {
      return false;
    }

    const admin = await this.ensureConnected();
    const topics = specs.map(toKafkaTopicConfig);

    try {
      const created = await admin.createTopics({
        topics,
        waitForLeaders: true,
      });

      if (created) {
        this.logger.log(
          'Kafka topics created: ' +
            topics.map((topic) => topic.topic).join(', '),
        );
      } else {
        this.logger.log(
          'Kafka topics already existed: ' +
            topics.map((topic) => topic.topic).join(', '),
        );
      }

      return created;
    } catch (error) {
      // Una carrera entre consumidores del mismo grupo puede producir
      // TOPIC_ALREADY_EXISTS; el estado deseado ya esta satisfecho.
      if (isTopicAlreadyExistsError(error)) {
        this.logger.warn(
          'Kafka topic already created by a concurrent provisioner: ' +
            topics.map((topic) => topic.topic).join(', '),
        );
        return false;
      }

      throw new Error(
        'Kafka admin could not create the configured topics.',
        { cause: error },
      );
    }
  }

  async fetchTopicMetadata(request?: {
    topics?: string[];
  }): Promise<string[]> {
    const admin = await this.ensureConnected();
    const requestedTopics = request?.topics?.filter(
      (topic) => topic.trim().length > 0,
    );
    const metadata = await admin.fetchTopicMetadata(
      requestedTopics && requestedTopics.length > 0
        ? { topics: requestedTopics }
        : undefined,
    );

    return metadata.topics
      .map((topic) => topic.name)
      .filter((name): name is string => typeof name === 'string')
      .sort((left, right) => left.localeCompare(right));
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  private async openConnection(): Promise<void> {
    const admin = this.resolveAdmin();
    const brokers = this.resolveBrokers();
    const maxAttempts = 3;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await admin.connect();
        this.connected = true;
        this.logger.log(
          'Kafka admin connected to ' + brokers.join(', '),
        );
        return;
      } catch (error) {
        lastError = error;
        this.connected = false;
        this.logger.warn(
          'Kafka admin connection attempt ' +
            attempt +
            '/' +
            maxAttempts +
            ' failed: ' +
            errorMessage(error),
        );

        if (attempt < maxAttempts) {
          await delay(250 * attempt);
        }
      }
    }

    throw new Error(
      'Kafka admin could not connect to ' + brokers.join(', ') + '.',
      { cause: lastError },
    );
  }

  private async ensureConnected(): Promise<Admin> {
    if (!this.connected) {
      await this.connect();
    }

    if (!this.admin || !this.connected) {
      throw new Error('Kafka admin client is not connected.');
    }

    return this.admin;
  }

  private resolveAdmin(): Admin {
    if (!this.admin) {
      const kafka = new Kafka({
        ...this.resolveClientOptions(),
        logLevel: resolveLogLevel(),
      });

      this.admin = kafka.admin();
    }

    return this.admin;
  }

  private resolveClientOptions(): KafkaJsClientOptions {
    const configured = this.kafkaConfig?.client;

    if (configured) {
      return {
        clientId: configured.clientId,
        brokers: [...configured.brokers],
        ssl: configured.ssl,
        connectionTimeout: configured.connectionTimeout,
        authenticationTimeout: configured.authenticationTimeout,
        requestTimeout: configured.requestTimeout,
        enforceRequestTimeout: configured.enforceRequestTimeout,
        retry: {
          retries: configured.retry.retries,
          initialRetryTime: configured.retry.initialRetryTime,
          maxRetryTime: configured.retry.maxRetryTime,
          factor: configured.retry.factor,
          multiplier: configured.retry.multiplier,
        },
        ...(configured.sasl
          ? {
              sasl: {
                mechanism: configured.sasl.mechanism,
                username: configured.sasl.username,
                password: configured.sasl.password,
              },
            }
          : {}),
      };
    }

    return this.environmentClientOptions();
  }

  private environmentClientOptions(): KafkaJsClientOptions {
    const sasl = readSaslFromEnvironment();

    return {
      clientId: readText('KAFKA_CLIENT_ID', 'order-events-api'),
      brokers: this.resolveBrokers(),
      ssl: readBoolean('KAFKA_SSL', false),
      connectionTimeout: readPositiveInteger(
        'KAFKA_CONNECTION_TIMEOUT_MS',
        5000,
      ),
      authenticationTimeout: readPositiveInteger(
        'KAFKA_AUTHENTICATION_TIMEOUT_MS',
        5000,
      ),
      requestTimeout: readPositiveInteger(
        'KAFKA_REQUEST_TIMEOUT_MS',
        30000,
      ),
      enforceRequestTimeout: readBoolean(
        'KAFKA_ENFORCE_REQUEST_TIMEOUT',
        true,
      ),
      retry: {
        retries: readPositiveInteger('KAFKA_RETRIES', 5),
        initialRetryTime: readPositiveInteger(
          'KAFKA_INITIAL_RETRY_TIME_MS',
          300,
        ),
        maxRetryTime: readPositiveInteger(
          'KAFKA_MAX_RETRY_TIME_MS',
          30000,
        ),
        factor: 0.2,
        multiplier: 2,
      },
      ...(sasl ? { sasl } : {}),
    };
  }

  private resolveBrokers(): string[] {
    const configured = this.kafkaConfig?.client.brokers;

    if (configured && configured.length > 0) {
      return [...configured];
    }

    return readBrokers(process.env.KAFKA_BROKERS);
  }
}

export { KafkajsAdminClient as KafkaJsAdminClient };

function toKafkaTopicConfig(spec: KafkaTopicAdminConfig): ITopicConfig {
  if (!spec || typeof spec.topic !== 'string' || spec.topic.length === 0) {
    throw new Error('A valid KafkaTopicAdminConfig is required.');
  }

  return {
    topic: spec.topic,
    numPartitions: spec.numPartitions,
    replicationFactor: spec.replicationFactor,
    configEntries: spec.configEntries.map((entry) => ({
      name: entry.name,
      value: entry.value,
    })),
  };
}

function readBrokers(rawValue: string | undefined): string[] {
  if (!rawValue) {
    return ['localhost:9092'];
  }

  const brokers = rawValue
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : ['localhost:9092'];
}

function readSaslFromEnvironment():
  | {
      mechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512';
      username: string;
      password: string;
    }
  | undefined {
  const username = process.env.KAFKA_SASL_USERNAME?.trim();
  const password = process.env.KAFKA_SASL_PASSWORD?.trim();

  if (!username || !password) {
    return undefined;
  }

  const rawMechanism = (
    process.env.KAFKA_SASL_MECHANISM ?? 'plain'
  )
    .trim()
    .toLowerCase();
  const mechanism =
    rawMechanism === 'scram-sha-256' ||
    rawMechanism === 'scram-sha-512' ||
    rawMechanism === 'plain'
      ? rawMechanism
      : 'plain';

  return { mechanism, username, password };
}

function normalizeTopicName(topic: string): string {
  if (typeof topic !== 'string' || topic.trim().length === 0) {
    throw new Error('Kafka topic name must be a non-empty string.');
  }

  return topic.trim();
}

function readText(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value && value.length > 0 ? value : fallback;
}

function readBoolean(name: string, fallback: boolean): boolean {
  const value = process.env[name]?.trim().toLowerCase();

  if (value === undefined || value.length === 0) {
    return fallback;
  }

  return ['true', '1', 'yes', 'on'].includes(value);
}

function readPositiveInteger(name: string, fallback: number): number {
  const value = process.env[name]?.trim();

  if (value === undefined || value.length === 0) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function resolveLogLevel(): logLevel {
  const raw = (process.env.KAFKA_LOG_LEVEL ?? '').trim().toLowerCase();

  switch (raw) {
    case 'debug':
      return logLevel.DEBUG;
    case 'info':
      return logLevel.INFO;
    case 'error':
      return logLevel.ERROR;
    case 'nothing':
      return logLevel.NOTHING;
    case 'warn':
    default:
      return logLevel.WARN;
  }
}

function isTopicAlreadyExistsError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const candidate = error as {
    code?: unknown;
    type?: unknown;
    message?: unknown;
  };

  return (
    candidate.code === 36 ||
    candidate.type === 'TOPIC_ALREADY_EXISTS' ||
    (typeof candidate.message === 'string' &&
      candidate.message.includes('TOPIC_ALREADY_EXISTS'))
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

// === ARCHIVO: api/src/main.ts ===
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;

function resolvePort(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return DEFAULT_PORT;
  }

  const parsed = Number(rawValue);

  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535
    ? parsed
    : DEFAULT_PORT;
}

export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('OrderEventsApi');

  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Last-Event-ID',
  });
  app.enableShutdownHooks();

  const port = resolvePort(process.env.PORT);

  await app.listen(port, '0.0.0.0');

  logger.log(`Order events API listening on http://localhost:${port}`);
}

void bootstrap().catch((error: unknown) => {
  const reason =
    error instanceof Error ? error.stack ?? error.message : String(error);

  console.error(`Order events API could not start: ${reason}`);
  process.exitCode = 1;
});

// === ARCHIVO: api/src/app.module.ts ===
import { Module, type Provider } from '@nestjs/common';
import type {
  KafkaConfig,
  KafkaSaslMechanism,
} from './config/kafka.config';
import { OrdersModule } from './orders/orders.module';

const KAFKA_CONFIG = Symbol.for('order-events.kafka-config');
const DEFAULT_BROKERS = ['localhost:9092'] as const;

function readText(value: string | undefined, fallback: string): string {
  const normalized = value?.trim();

  return normalized ? normalized : fallback;
}

function readInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
): number {
  if (value === undefined || value.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed >= minimum ? parsed : fallback;
}

function readBoolean(
  value: string | undefined,
  fallback: boolean,
): boolean {
  if (value === undefined) {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return fallback;
}

function readBrokers(value: string | undefined): string[] {
  if (value === undefined || value.trim().length === 0) {
    return [...DEFAULT_BROKERS];
  }

  const brokers = value
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : [...DEFAULT_BROKERS];
}

function resolveSasl(
  environment: NodeJS.ProcessEnv,
): KafkaConfig['client']['sasl'] {
  const username = environment.KAFKA_SASL_USERNAME?.trim();
  const password = environment.KAFKA_SASL_PASSWORD;

  if (!username || password === undefined || password.length === 0) {
    return undefined;
  }

  const configuredMechanism = readText(
    environment.KAFKA_SASL_MECHANISM,
    'plain',
  ).toLowerCase();

  const mechanism: KafkaSaslMechanism =
    configuredMechanism === 'scram-sha-256' ||
    configuredMechanism === 'scram-sha-512'
      ? configuredMechanism
      : 'plain';

  return { mechanism, username, password };
}

function buildKafkaConfig(): KafkaConfig {
  const environment = process.env;
  const sasl = resolveSasl(environment);

  return {
    client: {
      clientId: readText(environment.KAFKA_CLIENT_ID, 'order-events-api'),
      brokers: readBrokers(environment.KAFKA_BROKERS),
      ssl: readBoolean(environment.KAFKA_SSL, false),
      connectionTimeout: readInteger(
        environment.KAFKA_CONNECTION_TIMEOUT_MS,
        10_000,
        1,
      ),
      authenticationTimeout: readInteger(
        environment.KAFKA_AUTHENTICATION_TIMEOUT_MS,
        10_000,
        1,
      ),
      requestTimeout: readInteger(
        environment.KAFKA_REQUEST_TIMEOUT_MS,
        30_000,
        1,
      ),
      enforceRequestTimeout: readBoolean(
        environment.KAFKA_ENFORCE_REQUEST_TIMEOUT,
        true,
      ),
      retry: {
        retries: readInteger(environment.KAFKA_RETRIES, 8, 0),
        initialRetryTime: readInteger(
          environment.KAFKA_INITIAL_RETRY_TIME_MS,
          300,
          1,
        ),
        maxRetryTime: readInteger(
          environment.KAFKA_MAX_RETRY_TIME_MS,
          30_000,
          1,
        ),
        factor: 0.2,
        multiplier: 2,
      },
      ...(sasl ? { sasl } : {}),
    },
    consumer: {
      groupId: readText(
        environment.KAFKA_CONSUMER_GROUP_ID ?? environment.KAFKA_GROUP_ID,
        'order-events-realtime-group',
      ),
      sessionTimeout: readInteger(
        environment.KAFKA_SESSION_TIMEOUT_MS,
        30_000,
        1,
      ),
      heartbeatInterval: readInteger(
        environment.KAFKA_HEARTBEAT_INTERVAL_MS,
        3_000,
        1,
      ),
      maxBytesPerPartition: readInteger(
        environment.KAFKA_MAX_BYTES_PER_PARTITION,
        1_048_576,
        1,
      ),
      partitionsConsumedConcurrently: readInteger(
        environment.KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY,
        1,
        1,
      ),
      fromBeginning: readBoolean(environment.KAFKA_FROM_BEGINNING, true),
      autoCommit: readBoolean(environment.KAFKA_AUTO_COMMIT, true),
    },
    topic: readText(
      environment.KAFKA_ORDER_EVENTS_TOPIC ?? environment.KAFKA_TOPIC,
      'order-events',
    ),
  };
}

const kafkaConfigProviders: Provider[] = [
  {
    provide: KAFKA_CONFIG,
    useFactory: (): KafkaConfig => buildKafkaConfig(),
  },
  {
    provide: 'KAFKA_CONFIG',
    useExisting: KAFKA_CONFIG,
  },
  {
    provide: 'KafkaConfig',
    useExisting: KAFKA_CONFIG,
  },
  {
    provide: 'KAFKA_CONFIG_TOKEN',
    useExisting: KAFKA_CONFIG,
  },
];

@Module({
  imports: [OrdersModule],
  providers: kafkaConfigProviders,
  exports: [
    KAFKA_CONFIG,
    'KAFKA_CONFIG',
    'KafkaConfig',
    'KAFKA_CONFIG_TOKEN',
  ],
})
export class AppModule {}

// === ARCHIVO: api/src/orders/orders.module.ts ===
import 'reflect-metadata';

import { Module, type Provider } from '@nestjs/common';
import type {
  KafkaConfig,
  KafkaSaslMechanism,
} from '../config/kafka.config';
import { OrderEventPublisher } from './application/order-event-publisher';
import { OrderEventsFeedService } from './application/order-events-feed';
import type { OrderEventHandler } from './application/ports/order-event-handler.port';
import {
  CLOCK,
  ID_GENERATOR,
  ORDER_EVENT_HANDLER,
  ORDER_EVENT_SINK,
  ORDER_EVENTS_FEED,
} from './application/ports/injection-tokens';
import { RandomIdGenerator } from './application/random-id-generator';
import { SystemClock } from './application/system-clock';
import { OrderEventsCommandController } from './infrastructure/http/order-events-command.controller';
import { OrderEventsSseController } from './infrastructure/http/order-events-sse-controller';
import { KafkaOrderEventProducer } from './infrastructure/kafka/kafka-order-event-producer';
import { KafkaOrderEventsConsumer } from './infrastructure/kafka/kafka-order-events-consumer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import { KafkajsAdminClient } from './infrastructure/kafka/kafkajs-admin-client';
import { KafkajsConsumerClient } from './infrastructure/kafka/kafkajs-consumer-client';
import { KafkajsProducerClient } from './infrastructure/kafka/kafkajs-producer-client';
import { OrderEventsBootstrap } from './order-events.bootstrap';

const KAFKA_CONFIG = Symbol.for('order-events.kafka-config');
const DEFAULT_BROKERS = ['localhost:9092'] as const;

function readText(value: string | undefined, fallback: string): string {
  const normalized = value?.trim();

  return normalized ? normalized : fallback;
}

function readInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
): number {
  if (value === undefined || value.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed >= minimum ? parsed : fallback;
}

function readBoolean(
  value: string | undefined,
  fallback: boolean,
): boolean {
  if (value === undefined) {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return fallback;
}

function readBrokers(value: string | undefined): string[] {
  if (value === undefined || value.trim().length === 0) {
    return [...DEFAULT_BROKERS];
  }

  const brokers = value
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : [...DEFAULT_BROKERS];
}

function resolveSasl(
  environment: NodeJS.ProcessEnv,
): KafkaConfig['client']['sasl'] {
  const username = environment.KAFKA_SASL_USERNAME?.trim();
  const password = environment.KAFKA_SASL_PASSWORD;

  if (!username || password === undefined || password.length === 0) {
    return undefined;
  }

  const configuredMechanism = readText(
    environment.KAFKA_SASL_MECHANISM,
    'plain',
  ).toLowerCase();

  const mechanism: KafkaSaslMechanism =
    configuredMechanism === 'scram-sha-256' ||
    configuredMechanism === 'scram-sha-512'
      ? configuredMechanism
      : 'plain';

  return { mechanism, username, password };
}

function resolveKafkaConfig(
  environment: NodeJS.ProcessEnv = process.env,
): KafkaConfig {
  const sasl = resolveSasl(environment);

  return {
    client: {
      clientId: readText(environment.KAFKA_CLIENT_ID, 'order-events-api'),
      brokers: readBrokers(environment.KAFKA_BROKERS),
      ssl: readBoolean(environment.KAFKA_SSL, false),
      connectionTimeout: readInteger(
        environment.KAFKA_CONNECTION_TIMEOUT_MS,
        10_000,
        1,
      ),
      authenticationTimeout: readInteger(
        environment.KAFKA_AUTHENTICATION_TIMEOUT_MS,
        10_000,
        1,
      ),
      requestTimeout: readInteger(
        environment.KAFKA_REQUEST_TIMEOUT_MS,
        30_000,
        1,
      ),
      enforceRequestTimeout: readBoolean(
        environment.KAFKA_ENFORCE_REQUEST_TIMEOUT,
        true,
      ),
      retry: {
        retries: readInteger(environment.KAFKA_RETRIES, 8, 0),
        initialRetryTime: readInteger(
          environment.KAFKA_INITIAL_RETRY_TIME_MS,
          300,
          1,
        ),
        maxRetryTime: readInteger(
          environment.KAFKA_MAX_RETRY_TIME_MS,
          30_000,
          1,
        ),
        factor: 0.2,
        multiplier: 2,
      },
      ...(sasl ? { sasl } : {}),
    },
    consumer: {
      groupId: readText(
        environment.KAFKA_CONSUMER_GROUP_ID ?? environment.KAFKA_GROUP_ID,
        'order-events-realtime-group',
      ),
      sessionTimeout: readInteger(
        environment.KAFKA_SESSION_TIMEOUT_MS,
        30_000,
        1,
      ),
      heartbeatInterval: readInteger(
        environment.KAFKA_HEARTBEAT_INTERVAL_MS,
        3_000,
        1,
      ),
      maxBytesPerPartition: readInteger(
        environment.KAFKA_MAX_BYTES_PER_PARTITION,
        1_048_576,
        1,
      ),
      partitionsConsumedConcurrently: readInteger(
        environment.KAFKA_PARTITIONS_CONSUMED_CONCURRENTLY,
        1,
        1,
      ),
      fromBeginning: readBoolean(environment.KAFKA_FROM_BEGINNING, true),
      autoCommit: readBoolean(environment.KAFKA_AUTO_COMMIT, true),
    },
    topic: readText(
      environment.KAFKA_ORDER_EVENTS_TOPIC ?? environment.KAFKA_TOPIC,
      'order-events',
    ),
  };
}

// Los controladores reciben puertos en sus constructores. Se fijan aquí las
// implementaciones concretas para que Nest no intente resolver el tipo Object
// que TypeScript emite cuando el parámetro es una interfaz.
function bindControllerDependencies(): void {
  Reflect.defineMetadata(
    'design:paramtypes',
    [OrderEventPublisher],
    OrderEventsCommandController,
  );
  Reflect.defineMetadata(
    'design:paramtypes',
    [OrderEventsFeedService],
    OrderEventsSseController,
  );
}

bindControllerDependencies();

const kafkaConfigProviders: Provider[] = [
  {
    provide: KAFKA_CONFIG,
    useFactory: (): KafkaConfig => resolveKafkaConfig(),
  },
  {
    provide: 'KAFKA_CONFIG',
    useExisting: KAFKA_CONFIG,
  },
  {
    provide: 'KafkaConfig',
    useExisting: KAFKA_CONFIG,
  },
  {
    provide: 'KAFKA_CONFIG_TOKEN',
    useExisting: KAFKA_CONFIG,
  },
];

const applicationProviders: Provider[] = [
  {
    provide: SystemClock,
    useClass: SystemClock,
  },
  {
    provide: CLOCK,
    useExisting: SystemClock,
  },
  {
    provide: RandomIdGenerator,
    useClass: RandomIdGenerator,
  },
  {
    provide: ID_GENERATOR,
    useExisting: RandomIdGenerator,
  },
  {
    provide: OrderEventsFeedService,
    useClass: OrderEventsFeedService,
  },
  {
    provide: ORDER_EVENTS_FEED,
    useExisting: OrderEventsFeedService,
  },
  {
    provide: ORDER_EVENT_HANDLER,
    useExisting: OrderEventsFeedService,
  },
  {
    provide: OrderEventPublisher,
    useClass: OrderEventPublisher,
  },
];

const infrastructureProviders: Provider[] = [
  {
    provide: KafkajsProducerClient,
    useFactory: (config: KafkaConfig): KafkajsProducerClient =>
      new KafkajsProducerClient(config),
    inject: [KAFKA_CONFIG],
  },
  {
    provide: KafkajsConsumerClient,
    useFactory: (config: KafkaConfig): KafkajsConsumerClient =>
      new KafkajsConsumerClient(config),
    inject: [KAFKA_CONFIG],
  },
  {
    provide: KafkajsAdminClient,
    useFactory: (config: KafkaConfig): KafkajsAdminClient =>
      new KafkajsAdminClient(config),
    inject: [KAFKA_CONFIG],
  },
  {
    provide: KafkaOrderEventProducer,
    useFactory: (
      producerClient: KafkajsProducerClient,
      config: KafkaConfig,
    ): KafkaOrderEventProducer =>
      new KafkaOrderEventProducer(producerClient, config),
    inject: [KafkajsProducerClient, KAFKA_CONFIG],
  },
  {
    provide: ORDER_EVENT_SINK,
    useExisting: KafkaOrderEventProducer,
  },
  {
    provide: KafkaOrderEventsConsumer,
    useFactory: (
      consumerClient: KafkajsConsumerClient,
      handler: OrderEventHandler,
      config: KafkaConfig,
    ): KafkaOrderEventsConsumer =>
      new KafkaOrderEventsConsumer(consumerClient, handler, config),
    inject: [
      KafkajsConsumerClient,
      ORDER_EVENT_HANDLER,
      KAFKA_CONFIG,
    ],
  },
  {
    provide: KafkaTopicProvisioner,
    useFactory: (
      adminClient: KafkajsAdminClient,
    ): KafkaTopicProvisioner => new KafkaTopicProvisioner(adminClient),
    inject: [KafkajsAdminClient],
  },
  {
    provide: OrderEventsBootstrap,
    useClass: OrderEventsBootstrap,
  },
];

@Module({
  controllers: [
    OrderEventsCommandController,
    OrderEventsSseController,
  ],
  providers: [
    ...kafkaConfigProviders,
    ...applicationProviders,
    ...infrastructureProviders,
  ],
  exports: [
    OrderEventPublisher,
    OrderEventsFeedService,
    ORDER_EVENTS_FEED,
    CLOCK,
    ID_GENERATOR,
  ],
})
export class OrdersModule {}

// === ARCHIVO: api/src/orders/application/system-clock.ts ===
import { Injectable } from '@nestjs/common';

import type { Clock } from './ports/clock.port';

/**
 * Adaptador del reloj del sistema.
 *
 * Los casos de uso dependen del puerto Clock en lugar de instanciar Date
 * directamente, de modo que las pruebas puedan controlar el tiempo sin
 * modificar la logica de publicacion.
 */
@Injectable()
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }

  nowIso8601(): string {
    return this.now().toISOString();
  }

  currentTimeMillis(): number {
    return this.now().getTime();
  }

  hasReached(instant: Date): boolean {
    if (!(instant instanceof Date) || !Number.isFinite(instant.getTime())) {
      throw new TypeError('instant must be a valid Date');
    }

    return this.currentTimeMillis() >= instant.getTime();
  }
}

export {
  SystemClock as SystemClockAdapter,
  SystemClock as SystemClockService,
};

export default SystemClock;

// === ARCHIVO: api/src/orders/application/random-id-generator.ts ===
import { randomUUID } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import type { IdGenerator } from './ports/id-generator.port';

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Genera identificadores UUID v4 mediante el proveedor criptografico de Node.
 * La aplicacion solo conoce el puerto IdGenerator y puede sustituirlo en pruebas.
 */
@Injectable()
export class RandomIdGenerator implements IdGenerator {
  generate(): string {
    return randomUUID();
  }

  generateBatch(count: number): string[] {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new RangeError('count must be a non-negative safe integer');
    }

    return Array.from({ length: count }, () => this.generate());
  }

  isValid(value: string): boolean {
    return UUID_V4_PATTERN.test(value);
  }
}

export {
  RandomIdGenerator as RandomIdGeneratorAdapter,
  RandomIdGenerator as RandomIdGeneratorService,
  RandomIdGenerator as UuidGenerator,
};

export default RandomIdGenerator;

// === ARCHIVO: api/src/orders/application/order-event-publisher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import {
  CLOCK,
  ID_GENERATOR,
  ORDER_EVENT_SINK,
} from './ports/injection-tokens';
import type { Clock } from './ports/clock.port';
import type { IdGenerator } from './ports/id-generator.port';
import type { OrderEventSink } from './ports/order-event-sink.port';
import * as OrderErrors from '../domain/order-errors';
import {
  OrderEvent,
  type OrderStatus,
} from '../domain/order-event.model';
import { OrderView } from '../domain/order-view.model';

export interface PublishOrderEventCommand {
  readonly orderId: string;
  readonly status: OrderStatus;
}

export type OrderEventPublisherCommand = PublishOrderEventCommand;
export type PublishOrderEventInput = PublishOrderEventCommand;

/**
 * Resultado de una publicacion confirmada.
 *
 * Es una OrderView real para conservar la proyeccion de lectura, y ademas
 * expone el evento original como metadato no enumerable. Asi el adaptador HTTP
 * puede responder con el evento sin convertir la proyeccion en otro modelo.
 */
export interface OrderEventPublication extends OrderView {
  readonly event: OrderEvent;
  readonly orderEvent: OrderEvent;
  readonly eventId: string;
  readonly view: OrderView;
  readonly projection: OrderView;
}

export type PublishedOrderEvent = OrderEventPublication;
export type PublishOrderEventResult = OrderEventPublication;
export type OrderEventPublisherResult = OrderEventPublication;

type PublisherDependency = Clock | IdGenerator | OrderEventSink;

type ValidationErrorConstructor = new (
  message: string,
  issues?: readonly string[],
  options?: OrderErrors.OrderEventErrorOptions,
) => Error;

// Caso de uso: construye el evento, lo entrega al puerto de salida y devuelve
// la publicacion solo cuando el sink ha confirmado la entrega.
@Injectable()
export class OrderEventPublisher {
  private readonly clock: Clock;
  private readonly idGenerator: IdGenerator;
  private readonly orderEventSink: OrderEventSink;

  constructor(
    @Inject(CLOCK) first: PublisherDependency,
    @Inject(ID_GENERATOR) second: PublisherDependency,
    @Inject(ORDER_EVENT_SINK) third: PublisherDependency,
  ) {
    const dependencies: readonly unknown[] = [first, second, third];
    const clock = dependencies.find(isClockDependency);
    const idGenerator = dependencies.find(isIdGeneratorDependency);
    const orderEventSink = dependencies.find(isOrderEventSinkDependency);

    if (!clock || !idGenerator || !orderEventSink) {
      throw new TypeError(
        'OrderEventPublisher requires a Clock, an IdGenerator and an OrderEventSink.',
      );
    }

    this.clock = clock;
    this.idGenerator = idGenerator;
    this.orderEventSink = orderEventSink;
  }

  createEvent(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): OrderEvent {
    const command = normalizeCommand(commandOrOrderId, status);
    return this.buildEventFromCommand(command);
  }

  buildEvent(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): OrderEvent {
    return this.createEvent(commandOrOrderId, status);
  }

  createOrderEvent(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): OrderEvent {
    return this.createEvent(commandOrOrderId, status);
  }

  async publish(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): Promise<OrderEventPublication> {
    throw new Error('TODO(reto): publish');
  }

  async publishOrderEvent(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): Promise<OrderEventPublication> {
    return this.publish(commandOrOrderId, status);
  }

  async publishEvent(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): Promise<OrderEventPublication> {
    return this.publish(commandOrOrderId, status);
  }

  async execute(
    commandOrOrderId: PublishOrderEventCommand | string,
    status?: OrderStatus,
  ): Promise<OrderEventPublication> {
    return this.publish(commandOrOrderId, status);
  }

  project(event: OrderEvent): OrderView {
    return OrderView.fromOrderEvent(event);
  }

  private buildEventFromCommand(
    command: PublishOrderEventCommand,
  ): OrderEvent {
    const eventId = this.idGenerator.generate();
    const occurredAt = this.currentTimestamp();

    return new OrderEvent({
      eventId,
      orderId: command.orderId,
      status: command.status,
      occurredAt,
    });
  }

  private currentTimestamp(): string {
    const current = this.clock.now();

    if (!(current instanceof Date) || !Number.isFinite(current.getTime())) {
      throw createValidationError('The clock returned an invalid date.', [
        'clock.now() must return a valid Date instance',
      ]);
    }

    return current.toISOString();
  }
}

function normalizeCommand(
  commandOrOrderId: PublishOrderEventCommand | string,
  status?: OrderStatus,
): PublishOrderEventCommand {
  let rawOrderId: unknown;
  let rawStatus: unknown;

  if (typeof commandOrOrderId === 'string') {
    rawOrderId = commandOrOrderId;
    rawStatus = status;
  } else if (isRecord(commandOrOrderId)) {
    rawOrderId = commandOrOrderId.orderId;
    rawStatus = commandOrOrderId.status;
  }

  const orderId = typeof rawOrderId === 'string' ? rawOrderId.trim() : '';
  const normalizedStatus =
    typeof rawStatus === 'string' ? rawStatus.trim() : '';
  const issues: string[] = [];

  if (orderId.length === 0) {
    issues.push('orderId must be a non-empty string');
  }

  if (normalizedStatus.length === 0) {
    issues.push('status must be a non-empty string');
  }

  if (issues.length > 0) {
    throw createValidationError(
      'The order event payload is invalid.',
      issues,
    );
  }

  return {
    orderId,
    status: normalizedStatus,
  };
}

function createPublication(event: OrderEvent): OrderEventPublication {
  const view = OrderView.fromOrderEvent(event);

  Object.defineProperties(view, {
    event: {
      value: event,
      enumerable: false,
    },
    orderEvent: {
      value: event,
      enumerable: false,
    },
    eventId: {
      value: event.eventId,
      enumerable: false,
    },
    view: {
      value: view,
      enumerable: false,
    },
    projection: {
      value: view,
      enumerable: false,
    },
  });

  return view as OrderEventPublication;
}

function isClockDependency(value: unknown): value is Clock {
  return isRecord(value) && typeof value.now === 'function';
}

function isIdGeneratorDependency(value: unknown): value is IdGenerator {
  return isRecord(value) && typeof value.generate === 'function';
}

function isOrderEventSinkDependency(
  value: unknown,
): value is OrderEventSink {
  return isRecord(value) && typeof value.publish === 'function';
}

function createValidationError(
  message: string,
  issues: readonly string[],
): Error {
  const ErrorConstructor = resolveValidationErrorConstructor();
  return new ErrorConstructor(message, issues);
}

function resolveValidationErrorConstructor(): ValidationErrorConstructor {
  const exportedErrors = OrderErrors as unknown as {
    OrderValidationError?: ValidationErrorConstructor;
  };

  return (
    exportedErrors.OrderValidationError ??
    OrderErrors.OrderEventValidationError
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export { OrderEventPublisher as OrderEventPublisherService };

export default OrderEventPublisher;

// === ARCHIVO: api/src/orders/application/order-events-feed.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// Proyección en memoria: cada orden conserva su último estado y cada suscriptor
// recibe los eventos después de que la proyección fue actualizada.
import { Injectable, Logger } from '@nestjs/common';
import { OrderEvent, assertOrderEvent } from '../domain/order-event.model';
import { OrderView, applyOrderEventToOrderView } from '../domain/order-view.model';
import type { OrderEventHandler } from './ports/order-event-handler.port';
import type {
  OrderEventListener,
  OrderEventsFeed as OrderEventsFeedPort,
} from './ports/order-events-feed-port';

@Injectable()
export class InMemoryOrderEventsFeed implements OrderEventsFeedPort, OrderEventHandler {
  private readonly logger = new Logger(InMemoryOrderEventsFeed.name);
  private readonly viewsByOrderId = new Map<string, OrderView>();
  private readonly listeners = new Map<number, OrderEventListener>();
  private nextSubscriptionId = 0;

  snapshot(): OrderView[] {
    return [...this.viewsByOrderId.values()].map(
      (view) =>
        new OrderView({
          orderId: view.orderId,
          status: view.status,
          lastEventId: view.lastEventId,
          occurredAt: view.occurredAt,
        }),
    );
  }

  subscribe(listener: OrderEventListener): () => void {
    if (typeof listener !== 'function') {
      throw new TypeError('The order event listener must be a function.');
    }

    const subscriptionId = this.nextSubscriptionId;
    this.nextSubscriptionId += 1;
    this.listeners.set(subscriptionId, listener);

    let active = true;

    return () => {
      if (!active) {
        return;
      }

      active = false;
      this.listeners.delete(subscriptionId);
    };
  }

  handle(event: OrderEvent): void {
    assertOrderEvent(event);

    const currentView = this.viewsByOrderId.get(event.orderId);
    const nextView = applyOrderEventToOrderView(currentView, event);

    this.viewsByOrderId.set(event.orderId, nextView);
    this.publish(event);
  }

  getSnapshot(): OrderView[] {
    return this.snapshot();
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  get size(): number {
    return this.viewsByOrderId.size;
  }

  private publish(event: OrderEvent): void {
    throw new Error('TODO(reto): publish');
  }

  private isPromiseLike(value: unknown): value is PromiseLike<unknown> {
    if ((typeof value !== 'object' && typeof value !== 'function') || value === null) {
      return false;
    }

    return typeof (value as { then?: unknown }).then === 'function';
  }

  private reportListenerFailure(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    this.logger.warn(`An order events feed listener failed: ${message}`);
  }
}

export { InMemoryOrderEventsFeed as OrderEventsFeedService };
export default InMemoryOrderEventsFeed;

// === ARCHIVO: api/src/orders/order-events.bootstrap.ts ===
// El aprovisionamiento y la suscripción se ejecutan fuera del ciclo de arranque
// de Nest para que la API pueda escuchar aunque Kafka todavía no esté disponible.
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import type { KafkaConfig } from '../config/kafka.config';
import { KafkaTopicSpec } from './domain/kafka-topic-spec.model';
import { KafkaOrderEventsConsumer } from './infrastructure/kafka/kafka-order-events-consumer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';

const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';
const INITIAL_RETRY_DELAY_MS = 1_000;
const MAX_RETRY_DELAY_MS = 30_000;

export const KAFKA_CONFIG_TOKEN = 'KAFKA_CONFIG';

// Orquesta el arranque del pipeline de eventos en segundo plano: aprovisiona el
// topic y suscribe el consumidor, reintentando con backoff si la dependencia falla.
@Injectable()
export class OrderEventsBootstrap
  implements OnModuleInit, OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(OrderEventsBootstrap.name);
  private retryTimer?: NodeJS.Timeout;
  private retryAttempt = 0;
  private started = false;
  private stopped = false;

  constructor(
    private readonly topicProvisioner: KafkaTopicProvisioner,
    private readonly orderEventsConsumer: KafkaOrderEventsConsumer,
    @Optional() @Inject(KAFKA_CONFIG_TOKEN) private readonly kafkaConfig?: KafkaConfig,
  ) {}

  onModuleInit(): void {
    this.requestStart();
  }

  onApplicationBootstrap(): void {
    this.requestStart();
  }

  onModuleDestroy(): void {
    this.stopped = true;

    if (this.retryTimer !== undefined) {
      clearTimeout(this.retryTimer);
      this.retryTimer = undefined;
    }
  }

  private requestStart(): void {
    if (this.started || this.stopped) {
      return;
    }

    this.started = true;
    this.scheduleAttempt(0);
  }

  private scheduleAttempt(delayInMilliseconds: number): void {
    if (this.stopped || this.retryTimer !== undefined) {
      return;
    }

    this.retryTimer = setTimeout(() => {
      this.retryTimer = undefined;
      this.startPipeline().catch((error: unknown) => {
        this.handleStartupFailure(error);
      });
    }, Math.max(0, delayInMilliseconds));

    this.retryTimer.unref?.();
  }

  private async startPipeline(): Promise<void> {
    if (this.stopped) {
      return;
    }

    const topicSpec = this.resolveTopicSpec();

    await this.topicProvisioner.ensureTopic(topicSpec);

    if (this.stopped) {
      return;
    }

    this.logger.log(`Order events topic "${topicSpec.topic}" is available.`);

    await this.orderEventsConsumer.start(topicSpec.topic);

    if (this.stopped) {
      return;
    }

    this.retryAttempt = 0;
    this.logger.log(`Order events consumer subscribed to topic "${topicSpec.topic}".`);
  }

  private handleStartupFailure(error: unknown): void {
    if (this.stopped) {
      return;
    }

    const retryDelay = this.nextRetryDelay();
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    this.logger.error(
      `Kafka order events pipeline failed: ${message}. Retrying in ${retryDelay} ms.`,
      stack,
    );

    this.scheduleAttempt(retryDelay);
  }

  private nextRetryDelay(): number {
    const exponent = Math.min(this.retryAttempt, 5);
    this.retryAttempt += 1;

    return Math.min(MAX_RETRY_DELAY_MS, INITIAL_RETRY_DELAY_MS * 2 ** exponent);
  }

  private resolveTopicSpec(): KafkaTopicSpec {
    return KafkaTopicSpec.orderEvents({
      topic: this.resolveTopic(),
    });
  }

  private resolveTopic(): string {
    const configuredTopic = this.kafkaConfig?.topic;

    if (typeof configuredTopic === 'string' && configuredTopic.trim().length > 0) {
      return configuredTopic.trim();
    }

    const environmentTopic = process.env.KAFKA_ORDER_EVENTS_TOPIC;

    if (typeof environmentTopic === 'string' && environmentTopic.trim().length > 0) {
      return environmentTopic.trim();
    }

    return DEFAULT_ORDER_EVENTS_TOPIC;
  }
}

export { OrderEventsBootstrap as OrderEventsBootstrapService };
export default OrderEventsBootstrap;

// === ARCHIVO: client/src/app/app.component.ts ===
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html'
})
export class AppComponent {}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "@types/jasmine": "7.0.0",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/orders/order-contract.model.ts ===
/** Contratos compartidos por el cliente HTTP y por la vista en tiempo real. */
export const ORDER_EVENTS_API_ORIGIN = 'http://localhost:3000';
export const ORDER_EVENTS_ENDPOINT = `${ORDER_EVENTS_API_ORIGIN}/orders/events`;
export const ORDER_EVENTS_STREAM_ENDPOINT = `${ORDER_EVENTS_ENDPOINT}/stream`;

export type OrderStatus = string;

export const KNOWN_ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof KNOWN_ORDER_STATUSES)[number];

export type OrderConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

export interface CreateOrderEventRequest {
  orderId: string;
  status: OrderStatus;
}

/** Error conservado para diagnosticar una respuesta HTTP fallida del API. */
export interface OrderHttpError {
  readonly status: number;
  readonly statusText: string;
  readonly message: string;
  readonly url: string;
  readonly body?: unknown;
}

/** Fallo observable por la interfaz; un error no implica cerrar el stream. */
export interface OrderConnectionError {
  readonly kind: 'http' | 'network' | 'protocol' | 'invalid-payload';
  readonly message: string;
  readonly occurredAt: string;
  readonly httpError: OrderHttpError | null;
}

/**
 * Comprueba si un texto de estado pertenece al catálogo conocido del dominio.
 * La normalización visual de etiquetas no vive aquí: la resuelve la vista que consume el estado.
 */
export function isKnownOrderStatus(status: string): status is KnownOrderStatus {
  return (KNOWN_ORDER_STATUSES as readonly string[]).includes(status);
}

export function isOrderConnectionState(value: unknown): value is OrderConnectionState {
  return (
    value === 'idle' ||
    value === 'connecting' ||
    value === 'connected' ||
    value === 'reconnecting' ||
    value === 'disconnected' ||
    value === 'error'
  );
}

// === ARCHIVO: client/src/app/orders/order-event.model.ts ===
import { OrderStatus } from './order-contract.model';

/** Evento inmutable tal como lo publica el API después de procesarlo. */
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

/**
 * Valida el payload en la frontera del navegador. Los datos que cruzan SSE
 * siguen siendo desconocidos hasta comprobar su forma y sus fechas.
 */
export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredText(value['eventId']) &&
    isRequiredText(value['orderId']) &&
    isRequiredText(value['status']) &&
    isValidDate(value['occurredAt'])
  );
}

export function parseOrderEvent(value: unknown): OrderEvent {
  if (!isOrderEvent(value)) {
    throw new TypeError('El payload recibido no es un evento de pedido válido.');
  }

  return {
    eventId: value.eventId.trim(),
    orderId: value.orderId.trim(),
    status: value.status.trim(),
    occurredAt: value.occurredAt,
  };
}

export function isSameOrderEvent(
  left: OrderEvent,
  right: OrderEvent,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.occurredAt === right.occurredAt
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRequiredText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Number.isFinite(Date.parse(value))
  );
}

// === ARCHIVO: client/src/app/orders/order-view.model.ts ===
import { OrderStatus } from './order-contract.model';
import { OrderEvent, isOrderEvent } from './order-event.model';

/** Proyección del último estado conocido de una orden para la interfaz. */
export interface OrderView {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly lastEventId: string;
  readonly occurredAt: string;
}

export function isOrderView(value: unknown): value is OrderView {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredText(value['orderId']) &&
    isRequiredText(value['status']) &&
    isRequiredText(value['lastEventId']) &&
    isValidDate(value['occurredAt'])
  );
}

export function toOrderView(event: OrderEvent): OrderView {
  return {
    orderId: event.orderId,
    status: event.status,
    lastEventId: event.eventId,
    occurredAt: event.occurredAt,
  };
}

/**
 * Integra un evento y siempre devuelve una colección nueva. Así la señal que
 * alimenta la plantilla detecta el cambio aunque un pedido ya existiera.
 */
export function reduceOrderEvent(
  currentOrders: readonly OrderView[],
  event: OrderEvent,
): readonly OrderView[] {
  if (!isOrderEvent(event)) {
    throw new TypeError('No se puede reducir un evento de pedido inválido.');
  }

  const existingOrder = currentOrders.find(
    (order) => order.orderId === event.orderId,
  );

  if (existingOrder?.lastEventId === event.eventId) {
    return currentOrders;
  }

  const nextOrders = new Map(
    currentOrders.map((order) => [order.orderId, order] as const),
  );
  nextOrders.set(event.orderId, toOrderView(event));

  return sortOrdersByRecentActivity(Array.from(nextOrders.values()));
}

/** Reemplaza la proyección local con el snapshot inicial enviado por SSE. */
export function normalizeOrderViews(
  orders: readonly OrderView[],
): readonly OrderView[] {
  const ordersById = new Map<string, OrderView>();

  for (const order of orders) {
    if (!isOrderView(order)) {
      throw new TypeError('El snapshot contiene una orden con formato inválido.');
    }

    ordersById.set(order.orderId, {
      orderId: order.orderId.trim(),
      status: order.status.trim(),
      lastEventId: order.lastEventId.trim(),
      occurredAt: order.occurredAt,
    });
  }

  return sortOrdersByRecentActivity(Array.from(ordersById.values()));
}

export function sortOrdersByRecentActivity(
  orders: readonly OrderView[],
): readonly OrderView[] {
  return [...orders].sort((left, right) => {
    const dateDifference =
      Date.parse(right.occurredAt) - Date.parse(left.occurredAt);

    return dateDifference !== 0
      ? dateDifference
      : left.orderId.localeCompare(right.orderId);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRequiredText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Number.isFinite(Date.parse(value))
  );
}

// === ARCHIVO: client/src/app/orders/order-events-source.ts ===
import { InjectionToken, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import {
  OrderConnectionError,
  OrderConnectionState,
} from './order-contract.model';
import { OrderEvent } from './order-event.model';
import { OrderView } from './order-view.model';

export interface OrderSnapshotMessage {
  readonly type: 'snapshot';
  readonly orders: readonly OrderView[];
}

export interface OrderEventMessage {
  readonly type: 'order';
  readonly event: OrderEvent;
}

/** Mensajes que preservan la semántica de los dos eventos del contrato SSE. */
export type OrderEventsMessage = OrderSnapshotMessage | OrderEventMessage;

/**
 * Puerto de entrada para el adaptador SSE. La implementación concreta se
 * registra en el componente para poder sustituirla por un doble en pruebas.
 */
export abstract class OrderEventsSource {
  abstract readonly events$: Observable<OrderEventsMessage>;
  abstract readonly connectionState: Signal<OrderConnectionState>;
  abstract readonly connectionError: Signal<OrderConnectionError | null>;

  abstract start(): void;
  abstract retry(): void;
  abstract close(): void;

  /** Vista de sólo eventos para consumidores que ya aplicaron su snapshot. */
  get orderEvents$(): Observable<OrderEvent> {
    return this.events$.pipe(
      filter(
        (message): message is OrderEventMessage => message.type === 'order',
      ),
      map((message) => message.event),
    );
  }
}

export const ORDER_EVENTS_SOURCE = new InjectionToken<OrderEventsSource>(
  'ORDER_EVENTS_SOURCE',
);

// === ARCHIVO: client/src/app/orders/orders-live.component.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  Signal,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Observable, Subject, Subscription } from 'rxjs';
import {
  ORDER_EVENTS_STREAM_ENDPOINT,
  OrderConnectionError,
  OrderConnectionState,
  getOrderStatusLabel,
} from './order-contract.model';
import { OrderEvent, parseOrderEvent } from './order-event.model';
import {
  OrderEventsMessage,
  OrderEventsSource,
} from './order-events-source';
import {
  OrderView,
  normalizeOrderViews,
  reduceOrderEvent,
} from './order-view.model';

/**
 * Adaptador SSE del puerto OrderEventsSource. El componente registra esta
 * implementación concreta; en pruebas se sustituye por un doble que no usa
 * EventSource ni red.
 */
class SseOrderEventsSource extends OrderEventsSource {
  private readonly messagesSubject = new Subject<OrderEventsMessage>();
  private readonly stateSignal = signal<OrderConnectionState>('idle');
  private readonly errorSignal = signal<OrderConnectionError | null>(null);
  private eventSource: EventSource | null = null;

  readonly events$: Observable<OrderEventsMessage> =
    this.messagesSubject.asObservable();
  readonly connectionState: Signal<OrderConnectionState> =
    this.stateSignal.asReadonly();
  readonly connectionError: Signal<OrderConnectionError | null> =
    this.errorSignal.asReadonly();

  start(): void {
    if (this.eventSource !== null) {
      return;
    }

    this.openConnection('connecting');
  }

  retry(): void {
    this.close();
    this.openConnection('reconnecting');
  }

  close(): void {
    const activeSource = this.eventSource;
    this.eventSource = null;

    if (activeSource !== null) {
      activeSource.onopen = null;
      activeSource.onerror = null;
      activeSource.close();
    }

    this.stateSignal.set('disconnected');
  }

  private openConnection(attempt: 'connecting' | 'reconnecting'): void {
    this.errorSignal.set(null);
    this.stateSignal.set(attempt);

    const source = new EventSource(ORDER_EVENTS_STREAM_ENDPOINT);
    this.eventSource = source;

    source.onopen = () => {
      if (this.eventSource !== source) {
        return;
      }

      this.errorSignal.set(null);
      this.stateSignal.set('connected');
    };

    source.addEventListener('snapshot', (event: Event) => {
      this.handleFrame(source, 'snapshot', event);
    });
    source.addEventListener('order', (event: Event) => {
      this.handleFrame(source, 'order', event);
    });

    source.onerror = () => {
      if (this.eventSource !== source) {
        return;
      }

      this.errorSignal.set({
        kind: 'network',
        message: 'Se perdió la conexión con el servicio de eventos.',
        occurredAt: new Date().toISOString(),
        httpError: null,
      });
      this.stateSignal.set('disconnected');
    };
  }

  private handleFrame(
    source: EventSource,
    type: 'snapshot' | 'order',
    event: Event,
  ): void {
    if (this.eventSource !== source) {
      return;
    }

    try {
      const rawPayload = (event as MessageEvent<unknown>).data;
      const payload: unknown =
        typeof rawPayload === 'string' ? JSON.parse(rawPayload) : rawPayload;

      if (type === 'snapshot') {
        this.messagesSubject.next({
          type: 'snapshot',
          orders: this.extractSnapshotOrders(payload),
        });
        return;
      }

      this.messagesSubject.next({
        type: 'order',
        event: this.extractOrderEvent(payload),
      });
    } catch (error: unknown) {
      this.errorSignal.set({
        kind: 'invalid-payload',
        message:
          error instanceof Error
            ? error.message
            : 'El servicio envió un payload con formato inválido.',
        occurredAt: new Date().toISOString(),
        httpError: null,
      });
    }
  }

  private extractSnapshotOrders(payload: unknown): readonly OrderView[] {
    if (Array.isArray(payload)) {
      return payload as OrderView[];
    }

    if (
      typeof payload === 'object' &&
      payload !== null &&
      Array.isArray((payload as { orders?: unknown }).orders)
    ) {
      return (payload as { orders: OrderView[] }).orders;
    }

    throw new TypeError(
      'El snapshot recibido no contiene una lista de pedidos.',
    );
  }

  private extractOrderEvent(payload: unknown): OrderEvent {
    if (
      typeof payload === 'object' &&
      payload !== null &&
      'event' in payload
    ) {
      return (payload as { event: OrderEvent }).event;
    }

    return payload as OrderEvent;
  }
}

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [],
  providers: [
    {
      provide: OrderEventsSource,
      useFactory: (): OrderEventsSource =>
        inject(OrderEventsSource, { optional: true, skipSelf: true }) ??
        new SseOrderEventsSource(),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <h2 class="orders-live__title" id="orders-live-title">
          Pedidos en tiempo real
        </h2>
        <p
          class="orders-live__connection"
          role="status"
          aria-live="polite"
          data-testid="connection-state"
          [attr.data-state]="connectionState()"
        >
          @switch (connectionState()) {
            @case ('connecting') {
              Conectando con el servicio de eventos…
            }
            @case ('live') {
              Conexión en vivo
            }
            @case ('disconnected') {
              Conexión interrumpida
            }
          }
        </p>
        <button
          class="orders-live__retry"
          type="button"
          (click)="retry()"
          [disabled]="connectionState() === 'connecting'"
        >
          Reintentar conexión
        </button>
      </header>

      @if (errorMessage(); as message) {
        <p
          class="orders-live__error"
          role="alert"
          aria-live="assertive"
          data-testid="connection-error"
        >
          {{ message }}
        </p>
      }

      @if (orders().length === 0) {
        <p class="orders-live__empty">
          Todavía no hay pedidos para mostrar.
        </p>
      } @else {
        <table class="orders-live__table">
          <caption class="visually-hidden">
            Último estado conocido de cada pedido
          </caption>
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Estado</th>
              <th scope="col">Última actualización</th>
            </tr>
          </thead>
          <tbody>
            @for (order of orders(); track order.orderId) {
              <tr
                [attr.data-order-id]="order.orderId"
                [attr.data-status]="order.status"
              >
                <td>{{ order.orderId }}</td>
                <td>{{ statusLabel(order.status) }}</td>
                <td>
                  <time [attr.datetime]="order.occurredAt">
                    {{ order.occurredAt }}
                  </time>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #172b4d;
        font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
      }

      .orders-live {
        display: grid;
        gap: 1rem;
        padding: 1.5rem;
      }

      .orders-live__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .orders-live__title {
        margin: 0;
        font-size: 1.25rem;
      }

      .orders-live__connection {
        margin: 0;
        font-weight: 600;
      }

      .orders-live__connection[data-state='live'] {
        color: #0b7a45;
      }

      .orders-live__connection[data-state='disconnected'] {
        color: #8a1c1c;
      }

      .orders-live__retry {
        padding: 0.5rem 0.9rem;
        border: 1px solid #172b4d;
        border-radius: 0.375rem;
        background: #ffffff;
        color: inherit;
        cursor: pointer;
      }

      .orders-live__retry:disabled {
        cursor: progress;
        opacity: 0.6;
      }

      .orders-live__error {
        margin: 0;
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        background: #fdecea;
        color: #8a1c1c;
      }

      .orders-live__empty {
        margin: 0;
        color: #52667a;
      }

      .orders-live__table {
        width: 100%;
        border-collapse: collapse;
      }

      .orders-live__table th,
      .orders-live__table td {
        padding: 0.6rem 0.75rem;
        border-bottom: 1px solid #d9e2ec;
        text-align: left;
      }

      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      @media (max-width: 640px) {
        .orders-live {
          padding: 1rem;
        }

        .orders-live__table th,
        .orders-live__table td {
          padding: 0.5rem;
        }
      }
    `,
  ],
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  private readonly orderEventsSource = inject(OrderEventsSource);
  private readonly ordersState = signal<OrderView[]>([]);
  private readonly connectionStateInternal = signal<
    'connecting' | 'live' | 'disconnected'
  >('connecting');
  private readonly errorMessageState = signal<string | null>(null);
  private subscription: Subscription | null = null;
  private started = false;
  private destroyed = false;

  readonly orders: Signal<OrderView[]> = this.ordersState.asReadonly();
  readonly connectionState: Signal<
    'connecting' | 'live' | 'disconnected'
  > = this.connectionStateInternal.asReadonly();
  readonly errorMessage: Signal<string | null> =
    this.errorMessageState.asReadonly();

  constructor() {
    effect(() => {
      this.applySourceConnectionState(
        this.orderEventsSource.connectionState(),
      );
    });

    effect(() => {
      const sourceError = this.orderEventsSource.connectionError();

      if (sourceError === null) {
        return;
      }

      this.errorMessageState.set(sourceError.message);

      if (sourceError.kind === 'http' || sourceError.kind === 'network') {
        this.connectionStateInternal.set('disconnected');
      }
    });
  }

  ngOnInit(): void {
    this.start();
  }

  start(): void {
    throw new Error('TODO(reto): start');
  }

  retry(): void {
    throw new Error('TODO(reto): retry');
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }

  statusLabel(status: string): string {
    throw new Error('TODO(reto): statusLabel');
  }

  private subscribeToEvents(): void {
    throw new Error('TODO(reto): subscribeToEvents');
  }

  private closeActiveSubscription(): void {
    throw new Error('TODO(reto): closeActiveSubscription');
  }

  private handleMessage(message: OrderEventsMessage): void {
    throw new Error('TODO(reto): handleMessage');
  }

  private acceptValidMessage(): void {
    throw new Error('TODO(reto): acceptValidMessage');
  }

  private handleStreamError(error: unknown): void {
    throw new Error('TODO(reto): handleStreamError');
  }

  private handleStreamCompletion(): void {
    throw new Error('TODO(reto): handleStreamCompletion');
  }

  private applySourceConnectionState(
    sourceState: OrderConnectionState,
  ): void {
    throw new Error('TODO(reto): applySourceConnectionState');
  }
}

// === ARCHIVO: client/src/app/app.component.html ===
<div class="app-shell">
  <a class="skip-link" href="#contenido-principal">Saltar al contenido principal</a>

  <header class="app-header">
    <div class="app-header__content">
      <p class="app-header__eyebrow">Comercio electrónico · Operaciones</p>
      <h1>Centro de seguimiento de órdenes</h1>
      <p class="app-header__description">
        Consulta los cambios de estado publicados por el servicio de órdenes.
        La vista incorpora los nuevos eventos sin necesidad de recargar la página.
      </p>
    </div>
  </header>

  <main id="contenido-principal" class="app-main" tabindex="-1">
    <router-outlet></router-outlet>
  </main>

  <noscript>
    <p role="alert">
      Esta aplicación necesita JavaScript para mantener la conexión con el
      flujo de eventos de las órdenes.
    </p>
  </noscript>

  <footer class="app-footer">
    <p>
      Cada orden muestra el estado correspondiente al último evento válido recibido.
    </p>
  </footer>
</div>

// === ARCHIVO: client/src/app/orders/order-events-stream-url.ts ===
import {
  ORDER_EVENTS_API_ORIGIN,
  ORDER_EVENTS_STREAM_ENDPOINT,
} from './order-contract.model';

/** Ruta estable del flujo SSE dentro del API de órdenes. */
export const ORDER_EVENTS_STREAM_PATH = '/orders/events/stream';

/** URL usada cuando no existe una configuración explícita del entorno. */
export const DEFAULT_ORDER_EVENTS_STREAM_URL = ORDER_EVENTS_STREAM_ENDPOINT;

const RUNTIME_STREAM_URL_KEY = '__ORDER_EVENTS_STREAM_URL__';

type RuntimeOrderEventsConfiguration = typeof globalThis & {
  __ORDER_EVENTS_STREAM_URL__?: unknown;
};

/**
 * Resuelve la URL efectiva del stream. El valor explícito tiene prioridad sobre
 * la configuración global del navegador; ambos casos conservan el endpoint
 * local como respaldo seguro.
 */
export function resolveOrderEventsStreamUrl(
  configuredUrl?: string | null,
): string {
  const runtimeUrl = readRuntimeStreamUrl();
  return normalizeHttpUrl(configuredUrl ?? runtimeUrl);
}

/** Obtiene la configuración vigente en el momento de abrir la conexión. */
export function getOrderEventsStreamUrl(): string {
  return resolveOrderEventsStreamUrl();
}

/** Construye el endpoint SSE a partir del origen HTTP de una instalación. */
export function buildOrderEventsStreamUrl(apiOrigin: string): string {
  const normalizedOrigin = normalizeHttpUrl(apiOrigin);

  if (normalizedOrigin === DEFAULT_ORDER_EVENTS_STREAM_URL) {
    return normalizedOrigin;
  }

  try {
    return new URL(ORDER_EVENTS_STREAM_PATH, normalizedOrigin).toString();
  } catch {
    return DEFAULT_ORDER_EVENTS_STREAM_URL;
  }
}

/** Constante lista para el adaptador que crea la instancia de EventSource. */
export const ORDER_EVENTS_STREAM_URL = resolveOrderEventsStreamUrl();

function readRuntimeStreamUrl(): string | null {
  const runtimeValue = (globalThis as RuntimeOrderEventsConfiguration)[
    RUNTIME_STREAM_URL_KEY
  ];

  return typeof runtimeValue === 'string' ? runtimeValue : null;
}

function normalizeHttpUrl(candidate: string | null): string {
  const value = candidate?.trim();

  if (!value) {
    return DEFAULT_ORDER_EVENTS_STREAM_URL;
  }

  try {
    const parsedUrl = new URL(value, ORDER_EVENTS_API_ORIGIN);
    const isHttp = parsedUrl.protocol === 'http:';
    const isHttps = parsedUrl.protocol === 'https:';

    return isHttp || isHttps
      ? parsedUrl.toString()
      : DEFAULT_ORDER_EVENTS_STREAM_URL;
  } catch {
    return DEFAULT_ORDER_EVENTS_STREAM_URL;
  }
}

export default ORDER_EVENTS_STREAM_URL;

// === ARCHIVO: client/src/app/app.routes.ts ===
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'orders',
  },
  {
    path: 'orders',
    title: 'Pedidos en tiempo real',
    loadComponent: () =>
      import('./orders/orders-live.component').then(
        (module) => module.OrdersLiveComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'orders',
  },
];

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
