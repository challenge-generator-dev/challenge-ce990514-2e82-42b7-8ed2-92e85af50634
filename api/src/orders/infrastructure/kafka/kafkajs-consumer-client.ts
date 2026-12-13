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