import type { OrderEvent } from '../../domain/order-event.model';
import type { OrderView } from '../../domain/order-view.model';

// El feed entrega hechos inmutables y una proyeccion del estado actual de las ordenes.
export type OrderEventListener = (event: OrderEvent) => void;
export type OrderEventsSnapshot = OrderView[] | Promise<OrderView[]>;
export type OrderEventSubscription = unknown;

// Puerto de entrada para los adaptadores que consultan y observan el feed en memoria.
export interface OrderEventsFeed {
  snapshot(): OrderEventsSnapshot;
  subscribe(listener: OrderEventListener): OrderEventSubscription;
}

export type OrderEventsFeedPort = OrderEventsFeed;

export const ORDER_EVENTS_FEED = Symbol('ORDER_EVENTS_FEED');
export const ORDER_EVENTS_FEED_PORT = ORDER_EVENTS_FEED;

export type OrderEventsFeedToken = typeof ORDER_EVENTS_FEED;

export function isOrderEventsFeed(
  candidate: unknown,
): candidate is OrderEventsFeed {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const possibleFeed = candidate as {
    snapshot?: unknown;
    subscribe?: unknown;
  };

  return (
    typeof possibleFeed.snapshot === 'function' &&
    typeof possibleFeed.subscribe === 'function'
  );
}