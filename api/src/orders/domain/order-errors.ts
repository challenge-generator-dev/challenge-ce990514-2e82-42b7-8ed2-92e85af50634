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