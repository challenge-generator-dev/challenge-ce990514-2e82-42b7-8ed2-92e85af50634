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