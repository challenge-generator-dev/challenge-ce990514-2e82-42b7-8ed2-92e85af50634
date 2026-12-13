// TODO(reto): archivo stubbeado; implementa los cuerpos.
// Proyección en memoria: cada orden conserva su último estado y cada suscriptor
// recibe los eventos después de que la proyección fue actualizada.
import { Injectable, Logger } from '@nestjs/common';
import { OrderEvent, assertOrderEvent } from '../domain/order-event.model';
import { OrderView, applyOrderEventToOrderView } from '../domain/order-view.model';
import type { OrderEventHandler } from './ports/order-event-handler.port';
import type {
  OrderEventListener,
  OrderEventsFeed as OrderEventsFeedPort,
} from './ports/order-events-feed-port';

@Injectable()
export class InMemoryOrderEventsFeed implements OrderEventsFeedPort, OrderEventHandler {
  private readonly logger = new Logger(InMemoryOrderEventsFeed.name);
  private readonly viewsByOrderId = new Map<string, OrderView>();
  private readonly listeners = new Map<number, OrderEventListener>();
  private nextSubscriptionId = 0;

  snapshot(): OrderView[] {
    return [...this.viewsByOrderId.values()].map(
      (view) =>
        new OrderView({
          orderId: view.orderId,
          status: view.status,
          lastEventId: view.lastEventId,
          occurredAt: view.occurredAt,
        }),
    );
  }

  subscribe(listener: OrderEventListener): () => void {
    if (typeof listener !== 'function') {
      throw new TypeError('The order event listener must be a function.');
    }

    const subscriptionId = this.nextSubscriptionId;
    this.nextSubscriptionId += 1;
    this.listeners.set(subscriptionId, listener);

    let active = true;

    return () => {
      if (!active) {
        return;
      }

      active = false;
      this.listeners.delete(subscriptionId);
    };
  }

  handle(event: OrderEvent): void {
    assertOrderEvent(event);

    const currentView = this.viewsByOrderId.get(event.orderId);
    const nextView = applyOrderEventToOrderView(currentView, event);

    this.viewsByOrderId.set(event.orderId, nextView);
    this.publish(event);
  }

  getSnapshot(): OrderView[] {
    return this.snapshot();
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  get size(): number {
    return this.viewsByOrderId.size;
  }

  private publish(event: OrderEvent): void {
    throw new Error('TODO(reto): publish');
  }

  private isPromiseLike(value: unknown): value is PromiseLike<unknown> {
    if ((typeof value !== 'object' && typeof value !== 'function') || value === null) {
      return false;
    }

    return typeof (value as { then?: unknown }).then === 'function';
  }

  private reportListenerFailure(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    this.logger.warn(`An order events feed listener failed: ${message}`);
  }
}

export { InMemoryOrderEventsFeed as OrderEventsFeedService };
export default InMemoryOrderEventsFeed;