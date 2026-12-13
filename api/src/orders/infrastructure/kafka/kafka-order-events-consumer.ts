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