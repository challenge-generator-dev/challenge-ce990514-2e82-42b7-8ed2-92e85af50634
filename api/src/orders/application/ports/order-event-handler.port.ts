import type { OrderEvent } from '../../domain/order-event.model';

// Contrato de aplicacion para procesar eventos ya consumidos desde Kafka.
export interface OrderEventHandler {
  handle(event: OrderEvent): Promise<void> | void;
  handleEvent?(event: OrderEvent): Promise<void> | void;
  process?(event: OrderEvent): Promise<void> | void;
  onEvent?(event: OrderEvent): Promise<void> | void;
  consume?(event: OrderEvent): Promise<void> | void;
}

export type OrderEventHandlerPort = OrderEventHandler;

export const ORDER_EVENT_HANDLER = Symbol.for('orders.order-event-handler');

export type OrderEventHandlerToken = typeof ORDER_EVENT_HANDLER;

export function isOrderEventHandler(
  candidate: unknown,
): candidate is OrderEventHandler {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  return typeof (candidate as { handle?: unknown }).handle === 'function';
}