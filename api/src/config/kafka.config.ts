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