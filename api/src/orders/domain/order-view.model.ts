import { OrderEventValidationError } from './order-errors';
import { isOrderEventTimestamp } from './order-event.model';
import type { OrderEvent } from './order-event.model';

// Proyeccion de lectura: conserva el ultimo estado conocido de cada orden.
export interface OrderViewProps {
  readonly orderId: string;
  readonly status: string;
  readonly lastEventId: string;
  readonly occurredAt: string;
}

export class OrderView {
  readonly orderId: string;
  readonly status: string;
  readonly lastEventId: string;
  readonly occurredAt: string;

  constructor(props: OrderViewProps);
  constructor(
    orderId: string,
    status: string,
    lastEventId: string,
    occurredAt: string,
  );
  constructor(
    orderIdOrProps: string | OrderViewProps,
    status?: string,
    lastEventId?: string,
    occurredAt?: string,
  ) {
    const props: OrderViewProps =
      typeof orderIdOrProps === 'string'
        ? {
            orderId: orderIdOrProps,
            status: status ?? '',
            lastEventId: lastEventId ?? '',
            occurredAt: occurredAt ?? '',
          }
        : orderIdOrProps;

    assertOrderView(props);

    this.orderId = props.orderId;
    this.status = props.status;
    this.lastEventId = props.lastEventId;
    this.occurredAt = props.occurredAt;
  }

  static fromOrderEvent(event: OrderEvent): OrderView {
    return createOrderViewFromEvent(event);
  }

  static is(value: unknown): value is OrderView {
    return isOrderView(value);
  }
}

export function createOrderView(props: OrderViewProps): OrderView {
  return new OrderView(props);
}

export function createOrderViewFromEvent(event: OrderEvent): OrderView {
  return new OrderView({
    orderId: event.orderId,
    status: event.status,
    lastEventId: event.eventId,
    occurredAt: event.occurredAt,
  });
}

export function applyOrderEventToOrderView(
  currentView: OrderView | null | undefined,
  event: OrderEvent,
): OrderView {
  if (currentView && currentView.orderId !== event.orderId) {
    throw new OrderEventValidationError(
      'The event cannot be applied to an order view with a different orderId.',
      [
        `view orderId=${currentView.orderId}`,
        `event orderId=${event.orderId}`,
      ],
      {
        context: {
          viewOrderId: currentView.orderId,
          eventOrderId: event.orderId,
          eventId: event.eventId,
        },
      },
    );
  }

  return createOrderViewFromEvent(event);
}

export function projectOrderEvents(
  events: Iterable<OrderEvent>,
): OrderView[] {
  const projections = new Map<string, OrderView>();

  for (const event of events) {
    projections.set(
      event.orderId,
      applyOrderEventToOrderView(projections.get(event.orderId), event),
    );
  }

  return [...projections.values()];
}

export function toOrderViewProps(view: OrderView): OrderViewProps {
  return {
    orderId: view.orderId,
    status: view.status,
    lastEventId: view.lastEventId,
    occurredAt: view.occurredAt,
  };
}

export function isOrderView(value: unknown): value is OrderView {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0 &&
    typeof candidate.status === 'string' &&
    candidate.status.trim().length > 0 &&
    typeof candidate.lastEventId === 'string' &&
    candidate.lastEventId.trim().length > 0 &&
    typeof candidate.occurredAt === 'string' &&
    isOrderEventTimestamp(candidate.occurredAt)
  );
}

export function assertOrderView(value: unknown): asserts value is OrderView {
  if (!isOrderView(value)) {
    throw new OrderEventValidationError(
      'The order view projection is invalid.',
      ['orderId, status, lastEventId and occurredAt must be valid strings'],
    );
  }
}

export const orderViewFromEvent = createOrderViewFromEvent;
export const projectOrderEvent = applyOrderEventToOrderView;
export const orderViewsFromEvents = projectOrderEvents;