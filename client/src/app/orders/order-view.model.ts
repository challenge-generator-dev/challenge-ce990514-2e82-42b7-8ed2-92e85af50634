import { OrderStatus } from './order-contract.model';
import { OrderEvent, isOrderEvent } from './order-event.model';

/** Proyección del último estado conocido de una orden para la interfaz. */
export interface OrderView {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly lastEventId: string;
  readonly occurredAt: string;
}

export function isOrderView(value: unknown): value is OrderView {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredText(value['orderId']) &&
    isRequiredText(value['status']) &&
    isRequiredText(value['lastEventId']) &&
    isValidDate(value['occurredAt'])
  );
}

export function toOrderView(event: OrderEvent): OrderView {
  return {
    orderId: event.orderId,
    status: event.status,
    lastEventId: event.eventId,
    occurredAt: event.occurredAt,
  };
}

/**
 * Integra un evento y siempre devuelve una colección nueva. Así la señal que
 * alimenta la plantilla detecta el cambio aunque un pedido ya existiera.
 */
export function reduceOrderEvent(
  currentOrders: readonly OrderView[],
  event: OrderEvent,
): readonly OrderView[] {
  if (!isOrderEvent(event)) {
    throw new TypeError('No se puede reducir un evento de pedido inválido.');
  }

  const existingOrder = currentOrders.find(
    (order) => order.orderId === event.orderId,
  );

  if (existingOrder?.lastEventId === event.eventId) {
    return currentOrders;
  }

  const nextOrders = new Map(
    currentOrders.map((order) => [order.orderId, order] as const),
  );
  nextOrders.set(event.orderId, toOrderView(event));

  return sortOrdersByRecentActivity(Array.from(nextOrders.values()));
}

/** Reemplaza la proyección local con el snapshot inicial enviado por SSE. */
export function normalizeOrderViews(
  orders: readonly OrderView[],
): readonly OrderView[] {
  const ordersById = new Map<string, OrderView>();

  for (const order of orders) {
    if (!isOrderView(order)) {
      throw new TypeError('El snapshot contiene una orden con formato inválido.');
    }

    ordersById.set(order.orderId, {
      orderId: order.orderId.trim(),
      status: order.status.trim(),
      lastEventId: order.lastEventId.trim(),
      occurredAt: order.occurredAt,
    });
  }

  return sortOrdersByRecentActivity(Array.from(ordersById.values()));
}

export function sortOrdersByRecentActivity(
  orders: readonly OrderView[],
): readonly OrderView[] {
  return [...orders].sort((left, right) => {
    const dateDifference =
      Date.parse(right.occurredAt) - Date.parse(left.occurredAt);

    return dateDifference !== 0
      ? dateDifference
      : left.orderId.localeCompare(right.orderId);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRequiredText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Number.isFinite(Date.parse(value))
  );
}