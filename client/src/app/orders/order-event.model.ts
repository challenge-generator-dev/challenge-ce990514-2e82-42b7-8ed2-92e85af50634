import { OrderStatus } from './order-contract.model';

/** Evento inmutable tal como lo publica el API después de procesarlo. */
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly occurredAt: string;
}

/**
 * Valida el payload en la frontera del navegador. Los datos que cruzan SSE
 * siguen siendo desconocidos hasta comprobar su forma y sus fechas.
 */
export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredText(value['eventId']) &&
    isRequiredText(value['orderId']) &&
    isRequiredText(value['status']) &&
    isValidDate(value['occurredAt'])
  );
}

export function parseOrderEvent(value: unknown): OrderEvent {
  if (!isOrderEvent(value)) {
    throw new TypeError('El payload recibido no es un evento de pedido válido.');
  }

  return {
    eventId: value.eventId.trim(),
    orderId: value.orderId.trim(),
    status: value.status.trim(),
    occurredAt: value.occurredAt,
  };
}

export function isSameOrderEvent(
  left: OrderEvent,
  right: OrderEvent,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.occurredAt === right.occurredAt
  );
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