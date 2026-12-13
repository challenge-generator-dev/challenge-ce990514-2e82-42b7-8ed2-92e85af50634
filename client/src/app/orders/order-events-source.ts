import { InjectionToken, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import {
  OrderConnectionError,
  OrderConnectionState,
} from './order-contract.model';
import { OrderEvent } from './order-event.model';
import { OrderView } from './order-view.model';

export interface OrderSnapshotMessage {
  readonly type: 'snapshot';
  readonly orders: readonly OrderView[];
}

export interface OrderEventMessage {
  readonly type: 'order';
  readonly event: OrderEvent;
}

/** Mensajes que preservan la semántica de los dos eventos del contrato SSE. */
export type OrderEventsMessage = OrderSnapshotMessage | OrderEventMessage;

/**
 * Puerto de entrada para el adaptador SSE. La implementación concreta se
 * registra en el componente para poder sustituirla por un doble en pruebas.
 */
export abstract class OrderEventsSource {
  abstract readonly events$: Observable<OrderEventsMessage>;
  abstract readonly connectionState: Signal<OrderConnectionState>;
  abstract readonly connectionError: Signal<OrderConnectionError | null>;

  abstract start(): void;
  abstract retry(): void;
  abstract close(): void;

  /** Vista de sólo eventos para consumidores que ya aplicaron su snapshot. */
  get orderEvents$(): Observable<OrderEvent> {
    return this.events$.pipe(
      filter(
        (message): message is OrderEventMessage => message.type === 'order',
      ),
      map((message) => message.event),
    );
  }
}

export const ORDER_EVENTS_SOURCE = new InjectionToken<OrderEventsSource>(
  'ORDER_EVENTS_SOURCE',
);