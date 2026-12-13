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