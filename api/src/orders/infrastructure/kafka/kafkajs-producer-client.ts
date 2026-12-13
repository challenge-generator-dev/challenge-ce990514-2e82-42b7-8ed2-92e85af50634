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