// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  Signal,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Observable, Subject, Subscription } from 'rxjs';
import {
  ORDER_EVENTS_STREAM_ENDPOINT,
  OrderConnectionError,
  OrderConnectionState,
  getOrderStatusLabel,
} from './order-contract.model';
import { OrderEvent, parseOrderEvent } from './order-event.model';
import {
  OrderEventsMessage,
  OrderEventsSource,
} from './order-events-source';
import {
  OrderView,
  normalizeOrderViews,
  reduceOrderEvent,
} from './order-view.model';

/**
 * Adaptador SSE del puerto OrderEventsSource. El componente registra esta
 * implementación concreta; en pruebas se sustituye por un doble que no usa
 * EventSource ni red.
 */
class SseOrderEventsSource extends OrderEventsSource {
  private readonly messagesSubject = new Subject<OrderEventsMessage>();
  private readonly stateSignal = signal<OrderConnectionState>('idle');
  private readonly errorSignal = signal<OrderConnectionError | null>(null);
  private eventSource: EventSource | null = null;

  readonly events$: Observable<OrderEventsMessage> =
    this.messagesSubject.asObservable();
  readonly connectionState: Signal<OrderConnectionState> =
    this.stateSignal.asReadonly();
  readonly connectionError: Signal<OrderConnectionError | null> =
    this.errorSignal.asReadonly();

  start(): void {
    if (this.eventSource !== null) {
      return;
    }

    this.openConnection('connecting');
  }

  retry(): void {
    this.close();
    this.openConnection('reconnecting');
  }

  close(): void {
    const activeSource = this.eventSource;
    this.eventSource = null;

    if (activeSource !== null) {
      activeSource.onopen = null;
      activeSource.onerror = null;
      activeSource.close();
    }

    this.stateSignal.set('disconnected');
  }

  private openConnection(attempt: 'connecting' | 'reconnecting'): void {
    this.errorSignal.set(null);
    this.stateSignal.set(attempt);

    const source = new EventSource(ORDER_EVENTS_STREAM_ENDPOINT);
    this.eventSource = source;

    source.onopen = () => {
      if (this.eventSource !== source) {
        return;
      }

      this.errorSignal.set(null);
      this.stateSignal.set('connected');
    };

    source.addEventListener('snapshot', (event: Event) => {
      this.handleFrame(source, 'snapshot', event);
    });
    source.addEventListener('order', (event: Event) => {
      this.handleFrame(source, 'order', event);
    });

    source.onerror = () => {
      if (this.eventSource !== source) {
        return;
      }

      this.errorSignal.set({
        kind: 'network',
        message: 'Se perdió la conexión con el servicio de eventos.',
        occurredAt: new Date().toISOString(),
        httpError: null,
      });
      this.stateSignal.set('disconnected');
    };
  }

  private handleFrame(
    source: EventSource,
    type: 'snapshot' | 'order',
    event: Event,
  ): void {
    if (this.eventSource !== source) {
      return;
    }

    try {
      const rawPayload = (event as MessageEvent<unknown>).data;
      const payload: unknown =
        typeof rawPayload === 'string' ? JSON.parse(rawPayload) : rawPayload;

      if (type === 'snapshot') {
        this.messagesSubject.next({
          type: 'snapshot',
          orders: this.extractSnapshotOrders(payload),
        });
        return;
      }

      this.messagesSubject.next({
        type: 'order',
        event: this.extractOrderEvent(payload),
      });
    } catch (error: unknown) {
      this.errorSignal.set({
        kind: 'invalid-payload',
        message:
          error instanceof Error
            ? error.message
            : 'El servicio envió un payload con formato inválido.',
        occurredAt: new Date().toISOString(),
        httpError: null,
      });
    }
  }

  private extractSnapshotOrders(payload: unknown): readonly OrderView[] {
    if (Array.isArray(payload)) {
      return payload as OrderView[];
    }

    if (
      typeof payload === 'object' &&
      payload !== null &&
      Array.isArray((payload as { orders?: unknown }).orders)
    ) {
      return (payload as { orders: OrderView[] }).orders;
    }

    throw new TypeError(
      'El snapshot recibido no contiene una lista de pedidos.',
    );
  }

  private extractOrderEvent(payload: unknown): OrderEvent {
    if (
      typeof payload === 'object' &&
      payload !== null &&
      'event' in payload
    ) {
      return (payload as { event: OrderEvent }).event;
    }

    return payload as OrderEvent;
  }
}

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [],
  providers: [
    {
      provide: OrderEventsSource,
      useFactory: (): OrderEventsSource =>
        inject(OrderEventsSource, { optional: true, skipSelf: true }) ??
        new SseOrderEventsSource(),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <h2 class="orders-live__title" id="orders-live-title">
          Pedidos en tiempo real
        </h2>
        <p
          class="orders-live__connection"
          role="status"
          aria-live="polite"
          data-testid="connection-state"
          [attr.data-state]="connectionState()"
        >
          @switch (connectionState()) {
            @case ('connecting') {
              Conectando con el servicio de eventos…
            }
            @case ('live') {
              Conexión en vivo
            }
            @case ('disconnected') {
              Conexión interrumpida
            }
          }
        </p>
        <button
          class="orders-live__retry"
          type="button"
          (click)="retry()"
          [disabled]="connectionState() === 'connecting'"
        >
          Reintentar conexión
        </button>
      </header>

      @if (errorMessage(); as message) {
        <p
          class="orders-live__error"
          role="alert"
          aria-live="assertive"
          data-testid="connection-error"
        >
          {{ message }}
        </p>
      }

      @if (orders().length === 0) {
        <p class="orders-live__empty">
          Todavía no hay pedidos para mostrar.
        </p>
      } @else {
        <table class="orders-live__table">
          <caption class="visually-hidden">
            Último estado conocido de cada pedido
          </caption>
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Estado</th>
              <th scope="col">Última actualización</th>
            </tr>
          </thead>
          <tbody>
            @for (order of orders(); track order.orderId) {
              <tr
                [attr.data-order-id]="order.orderId"
                [attr.data-status]="order.status"
              >
                <td>{{ order.orderId }}</td>
                <td>{{ statusLabel(order.status) }}</td>
                <td>
                  <time [attr.datetime]="order.occurredAt">
                    {{ order.occurredAt }}
                  </time>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #172b4d;
        font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
      }

      .orders-live {
        display: grid;
        gap: 1rem;
        padding: 1.5rem;
      }

      .orders-live__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .orders-live__title {
        margin: 0;
        font-size: 1.25rem;
      }

      .orders-live__connection {
        margin: 0;
        font-weight: 600;
      }

      .orders-live__connection[data-state='live'] {
        color: #0b7a45;
      }

      .orders-live__connection[data-state='disconnected'] {
        color: #8a1c1c;
      }

      .orders-live__retry {
        padding: 0.5rem 0.9rem;
        border: 1px solid #172b4d;
        border-radius: 0.375rem;
        background: #ffffff;
        color: inherit;
        cursor: pointer;
      }

      .orders-live__retry:disabled {
        cursor: progress;
        opacity: 0.6;
      }

      .orders-live__error {
        margin: 0;
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        background: #fdecea;
        color: #8a1c1c;
      }

      .orders-live__empty {
        margin: 0;
        color: #52667a;
      }

      .orders-live__table {
        width: 100%;
        border-collapse: collapse;
      }

      .orders-live__table th,
      .orders-live__table td {
        padding: 0.6rem 0.75rem;
        border-bottom: 1px solid #d9e2ec;
        text-align: left;
      }

      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      @media (max-width: 640px) {
        .orders-live {
          padding: 1rem;
        }

        .orders-live__table th,
        .orders-live__table td {
          padding: 0.5rem;
        }
      }
    `,
  ],
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  private readonly orderEventsSource = inject(OrderEventsSource);
  private readonly ordersState = signal<OrderView[]>([]);
  private readonly connectionStateInternal = signal<
    'connecting' | 'live' | 'disconnected'
  >('connecting');
  private readonly errorMessageState = signal<string | null>(null);
  private subscription: Subscription | null = null;
  private started = false;
  private destroyed = false;

  readonly orders: Signal<OrderView[]> = this.ordersState.asReadonly();
  readonly connectionState: Signal<
    'connecting' | 'live' | 'disconnected'
  > = this.connectionStateInternal.asReadonly();
  readonly errorMessage: Signal<string | null> =
    this.errorMessageState.asReadonly();

  constructor() {
    effect(() => {
      this.applySourceConnectionState(
        this.orderEventsSource.connectionState(),
      );
    });

    effect(() => {
      const sourceError = this.orderEventsSource.connectionError();

      if (sourceError === null) {
        return;
      }

      this.errorMessageState.set(sourceError.message);

      if (sourceError.kind === 'http' || sourceError.kind === 'network') {
        this.connectionStateInternal.set('disconnected');
      }
    });
  }

  ngOnInit(): void {
    this.start();
  }

  start(): void {
    throw new Error('TODO(reto): start');
  }

  retry(): void {
    throw new Error('TODO(reto): retry');
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }

  statusLabel(status: string): string {
    throw new Error('TODO(reto): statusLabel');
  }

  private subscribeToEvents(): void {
    throw new Error('TODO(reto): subscribeToEvents');
  }

  private closeActiveSubscription(): void {
    throw new Error('TODO(reto): closeActiveSubscription');
  }

  private handleMessage(message: OrderEventsMessage): void {
    throw new Error('TODO(reto): handleMessage');
  }

  private acceptValidMessage(): void {
    throw new Error('TODO(reto): acceptValidMessage');
  }

  private handleStreamError(error: unknown): void {
    throw new Error('TODO(reto): handleStreamError');
  }

  private handleStreamCompletion(): void {
    throw new Error('TODO(reto): handleStreamCompletion');
  }

  private applySourceConnectionState(
    sourceState: OrderConnectionState,
  ): void {
    throw new Error('TODO(reto): applySourceConnectionState');
  }
}