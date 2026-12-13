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