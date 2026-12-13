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