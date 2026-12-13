// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Controller,
  Get,
  Logger,
  Res,
} from '@nestjs/common';
import type { OrderEventsFeed } from '../../application/ports/order-events-feed-port';
import { OrderEvent } from '../../domain/order-event.model';
import { OrderView } from '../../domain/order-view.model';
import * as HttpContract from './create-order-event-request';

export interface HttpResponse {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): unknown;
  on(event: string, listener: (...args: unknown[]) => void): unknown;
  status?(statusCode: number): unknown;
  flushHeaders?(): void;
  end?(chunk?: string): unknown;
}

interface OrderEventPayload {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt: string;
}

interface OrderViewPayload {
  readonly orderId: string;
  readonly status: string;
  readonly lastEventId: string;
  readonly occurredAt: string;
}

interface SseStreamState {
  active: boolean;
  snapshotWritten: boolean;
  readonly pending: OrderViewPayload[] | OrderEventPayload[];
  cancel?: () => void;
  cancelInvoked: boolean;
}

type OrderEventListener = (event: OrderEvent) => void;

interface FeedOperations {
  [key: string]: unknown;
  subscribe?: (listener: OrderEventListener) => unknown;
  onEvent?: (listener: OrderEventListener) => unknown;
  listen?: (listener: OrderEventListener) => unknown;
  subscribeToEvents?: (listener: OrderEventListener) => unknown;
  observe?: (listener: OrderEventListener) => unknown;
  on?: (eventName: string, listener: OrderEventListener) => unknown;
  off?: (eventName: string, listener: OrderEventListener) => unknown;
  unsubscribe?: (listener: OrderEventListener) => unknown;
  removeListener?: (
    eventName: string,
    listener: OrderEventListener,
  ) => unknown;
  events?: unknown;
  orderEvents?: unknown;
  eventStream?: unknown;
  stream?: unknown;
}

const HTTP_EXPORT = (
  HttpContract as unknown as { HTTP?: unknown }
).HTTP;
const HTTP_RECORD = asRecord(HTTP_EXPORT);
const SSE_RETRY_MS = resolveSseRetry(HTTP_RECORD);

const SNAPSHOT_METHODS = [
  'snapshot',
  'getSnapshot',
  'currentSnapshot',
  'getCurrentSnapshot',
  'currentState',
  'getCurrentState',
  'list',
  'listOrders',
  'getViews',
  'views',
  'current',
] as const;

@Controller('orders/events')
export class OrderEventsSseController {
  private readonly logger = new Logger(OrderEventsSseController.name);

  constructor(private readonly feed: OrderEventsFeed) {}

  @Get('stream')
  stream(@Res() response: HttpResponse): void {
    throw new Error('TODO(reto): stream');
  }
}

function normalizeCancellation(
  subscription: unknown,
  fallback: () => void,
): () => void {
  if (typeof subscription === 'function') {
    return subscription as () => void;
  }

  const record = asRecord(subscription);

  if (record) {
    const cancelOperation =
      record.unsubscribe ??
      record.dispose ??
      record.cancel ??
      record.close;

    if (typeof cancelOperation === 'function') {
      return () => {
        (cancelOperation as () => unknown).call(subscription);
      };
    }
  }

  return fallback;
}

function normalizeSnapshot(value: unknown): OrderViewPayload[] {
  if (Array.isArray(value)) {
    return value.map((entry) => toOrderViewPayload(entry));
  }

  if (value instanceof Map) {
    return [...value.values()].map((entry) =>
      toOrderViewPayload(entry),
    );
  }

  const record = asRecord(value);

  if (record) {
    for (const key of ['orders', 'views', 'snapshot', 'items']) {
      const candidate = record[key];

      if (Array.isArray(candidate)) {
        return candidate.map((entry) => toOrderViewPayload(entry));
      }
    }
  }

  return [];
}

function toOrderViewPayload(value: unknown): OrderViewPayload {
  if (value instanceof OrderView) {
    return {
      orderId: value.orderId,
      status: value.status,
      lastEventId: value.lastEventId,
      occurredAt: value.occurredAt,
    };
  }

  const record = asRecord(value);

  return {
    orderId: readString(record?.orderId) ?? '',
    status: readString(record?.status) ?? '',
    lastEventId:
      readString(record?.lastEventId) ??
      readString(record?.eventId) ??
      '',
    occurredAt: readString(record?.occurredAt) ?? '',
  };
}

function toOrderEventPayload(value: unknown): OrderEventPayload {
  if (value instanceof OrderEvent) {
    return {
      eventId: value.eventId,
      orderId: value.orderId,
      status: value.status,
      occurredAt: value.occurredAt,
    };
  }

  const record = asRecord(value);

  return {
    eventId:
      readString(record?.eventId) ??
      readString(record?.lastEventId) ??
      '',
    orderId: readString(record?.orderId) ?? '',
    status: readString(record?.status) ?? '',
    occurredAt: readString(record?.occurredAt) ?? '',
  };
}

function resolveSseRetry(
  record: Record<string, unknown> | undefined,
): number {
  const nestedSse = asRecord(record?.sse);
  const nestedSseUpper = asRecord(record?.SSE);
  const candidates: unknown[] = [
    record?.retryMs,
    record?.retry,
    record?.SSE_RETRY_MS,
    record?.sseRetryMs,
    nestedSse?.retryMs,
    nestedSse?.retry,
    nestedSseUpper?.retryMs,
    nestedSseUpper?.retry,
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isFinite(candidate) &&
      candidate > 0
    ) {
      return candidate;
    }
  }

  return 3000;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  return value as Record<string, unknown>;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}