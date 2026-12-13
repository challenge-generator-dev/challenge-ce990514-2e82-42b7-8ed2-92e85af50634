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