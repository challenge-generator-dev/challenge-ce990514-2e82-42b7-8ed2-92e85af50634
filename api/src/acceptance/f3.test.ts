import { Logger } from '@nestjs/common';
import type { OrderEventHandler } from '../orders/application/ports/order-event-handler.port';
import type { OrderEventsFeed } from '../orders/application/ports/order-events-feed-port';
import {
  OrderEvent,
  type OrderEventProps,
} from '../orders/domain/order-event.model';
import { OrderView } from '../orders/domain/order-view.model';
import type {
  KafkaConsumerClient,
  KafkaConsumerMessage,
} from '../orders/infrastructure/kafka/kafka-consumer-client';
import {
  KafkaOrderEventsConsumer,
  OrderEventsConsumptionError,
} from '../orders/infrastructure/kafka/kafka-order-events-consumer';
import {
  OrderEventsSseController,
  type HttpResponse,
} from '../orders/infrastructure/http/order-events-sse-controller';

type MessageCallback = (
  message: KafkaConsumerMessage,
) => Promise<void>;

const EVENT_ID = '11111111-1111-4111-8111-111111111111';
const OCCURRED_AT = '2024-05-01T10:00:00.000Z';

function createEvent(overrides: Partial<OrderEventProps> = {}): OrderEvent {
  return new OrderEvent({
    eventId: EVENT_ID,
    orderId: 'order-1',
    status: 'CONFIRMED',
    occurredAt: OCCURRED_AT,
    ...overrides,
  });
}

function createOrderView(): OrderView {
  return new OrderView({
    orderId: 'order-1',
    status: 'CONFIRMED',
    lastEventId: EVENT_ID,
    occurredAt: OCCURRED_AT,
  });
}

function kafkaMessage(payload: unknown): KafkaConsumerMessage {
  let value: unknown;

  if (typeof payload === 'string' || Buffer.isBuffer(payload)) {
    value = payload;
  } else {
    value = JSON.stringify(payload);
  }

  return {
    topic: 'order-events',
    partition: 0,
    offset: '7',
    key: Buffer.from('order-1'),
    value,
  } as unknown as KafkaConsumerMessage;
}

function createConsumerHarness() {
  let callback: MessageCallback | undefined;

  const subscribe = jest.fn(
    async (_topic: string, handler: MessageCallback): Promise<void> => {
      callback = handler;
    },
  );

  const client = { subscribe } as unknown as KafkaConsumerClient;

  return {
    client,
    subscribe,
    receive: (): MessageCallback => {
      if (!callback) {
        throw new Error('El consumidor no registró el callback de mensajes.');
      }

      return callback;
    },
  };
}

function createHandlerHarness() {
  const handle = jest.fn(
    async (_event: OrderEvent): Promise<void> => undefined,
  );
  const handler = { handle } as unknown as OrderEventHandler;

  return { handler, handle };
}

class FakeHttpResponse implements HttpResponse {
  readonly headers = new Map<string, string>();
  readonly chunks: string[] = [];
  failWrites = false;

  private readonly listeners = new Map<
    string,
    Set<(...args: unknown[]) => void>
  >();

  setHeader(name: string, value: string): void {
    this.headers.set(name.toLowerCase(), value);
  }

  write(chunk: string): boolean {
    if (this.failWrites) {
      throw new Error('simulated response write failure');
    }

    this.chunks.push(chunk);
    return true;
  }

  on(
    event: string,
    listener: (...args: unknown[]) => void,
  ): this {
    const listeners = this.listeners.get(event) ?? new Set();
    listeners.add(listener);
    this.listeners.set(event, listeners);
    return this;
  }

  emit(event: string, ...args: unknown[]): void {
    const listeners = this.listeners.get(event);

    if (!listeners) {
      return;
    }

    for (const listener of [...listeners]) {
      listener(...args);
    }
  }

  text(): string {
    return this.chunks.join('');
  }
}

function createFeedHarness(snapshot: OrderView[]) {
  const listeners = new Set<(event: OrderEvent) => void>();
  const cancellations: jest.Mock[] = [];

  const subscribe = jest.fn((listener: (event: OrderEvent) => void) => {
    listeners.add(listener);

    const cancel = jest.fn(() => {
      listeners.delete(listener);
    });

    cancellations.push(cancel);
    return cancel;
  });

  const feed = {
    snapshot: jest.fn(() => snapshot),
    subscribe,
  } as unknown as OrderEventsFeed;

  return {
    feed,
    listeners,
    subscribe,
    cancellations,
  };
}

function onlyListener(
  listeners: Set<(event: OrderEvent) => void>,
): (event: OrderEvent) => void {
  const activeListeners = [...listeners];

  if (activeListeners.length !== 1) {
    throw new Error(
      `Se esperaba una suscripción activa y hay ${activeListeners.length}.`,
    );
  }

  return activeListeners[0];
}

interface SseRecord {
  readonly event: string;
  readonly data: string;
}

function parseSse(payload: string): SseRecord[] {
  const records: SseRecord[] = [];

  for (const block of payload.split('\n\n')) {
    const lines = block
      .split('\n')
      .map((line) => line.trimEnd())
      .filter((line) => line.length > 0);
    const eventLine = lines.find((line) => line.startsWith('event:'));
    const dataLines = lines.filter((line) => line.startsWith('data:'));

    if (!eventLine || dataLines.length === 0) {
      continue;
    }

    records.push({
      event: eventLine.slice('event:'.length).trim(),
      data: dataLines
        .map((line) => line.slice('data:'.length).trimStart())
        .join('\n'),
    });
  }

  return records;
}

function findSseRecord(records: SseRecord[], event: string): SseRecord {
  const record = records.find((candidate) => candidate.event === event);

  if (!record) {
    throw new Error(`No se encontró el evento SSE ${event}.`);
  }

  return record;
}

describe('KafkaOrderEventsConsumer', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('entrega un evento válido al manejador', async () => {
    const consumerHarness = createConsumerHarness();
    let releaseHandler: (() => void) | undefined;

    const handle = jest.fn(
      (_event: OrderEvent): Promise<void> =>
        new Promise<void>((resolve) => {
          releaseHandler = resolve;
        }),
    );
    const handler = { handle } as unknown as OrderEventHandler;
    const consumer = new KafkaOrderEventsConsumer(
      consumerHarness.client,
      handler,
    );

    await consumer.start('order-events');

    expect(consumerHarness.subscribe).toHaveBeenCalledWith(
      'order-events',
      expect.any(Function),
    );

    const callback = consumerHarness.receive();
    let completed = false;

    const processing = callback(kafkaMessage(createEvent())).then(() => {
      completed = true;
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(handle).toHaveBeenCalledTimes(1);
    expect(handle.mock.calls[0][0]).toBeInstanceOf(OrderEvent);
    expect(handle.mock.calls[0][0].eventId).toBe(EVENT_ID);
    expect(completed).toBe(false);

    if (!releaseHandler) {
      throw new Error('El manejador no quedó pendiente de resolución.');
    }

    releaseHandler();
    await processing;

    expect(completed).toBe(true);
  });

  it('un mensaje malformado no llega al dominio', async () => {
    const consumerHarness = createConsumerHarness();
    const { handler, handle } = createHandlerHarness();
    const consumer = new KafkaOrderEventsConsumer(
      consumerHarness.client,
      handler,
    );

    await consumer.start('order-events');
    const callback = consumerHarness.receive();

    await expect(
      callback(kafkaMessage('{json-invalido')),
    ).resolves.toBeUndefined();

    expect(handle).not.toHaveBeenCalled();
    expect(Logger.prototype.warn).toHaveBeenCalled();

    await callback(kafkaMessage(createEvent()));

    expect(handle).toHaveBeenCalledTimes(1);
  });

  it('un fallo del manejador no completa el mensaje', async () => {
    const consumerHarness = createConsumerHarness();
    const failure = new Error('fallo de proyección');
    const handle = jest.fn(
      async (_event: OrderEvent): Promise<void> => {
        throw failure;
      },
    );
    const handler = { handle } as unknown as OrderEventHandler;
    const consumer = new KafkaOrderEventsConsumer(
      consumerHarness.client,
      handler,
    );

    await consumer.start('order-events');
    const callback = consumerHarness.receive();

    let completedSuccessfully = false;
    const processing = callback(kafkaMessage(createEvent())).then(() => {
      completedSuccessfully = true;
    });

    await expect(processing).rejects.toBe(failure);
    expect(completedSuccessfully).toBe(false);
  });

  it('expone un fallo de suscripción', async () => {
    const cause = new Error('broker no disponible');
    const subscribe = jest.fn(
      async (
        _topic: string,
        _handler: MessageCallback,
      ): Promise<void> => {
        throw cause;
      },
    );
    const client = { subscribe } as unknown as KafkaConsumerClient;
    const { handler } = createHandlerHarness();
    const consumer = new KafkaOrderEventsConsumer(client, handler);

    let thrown: unknown;

    try {
      await consumer.start('order-events');
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(OrderEventsConsumptionError);
    expect((thrown as { cause?: unknown }).cause).toBe(cause);
  });
});

describe('OrderEventsSseController', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('envía snapshot y eventos en formato SSE', () => {
    const snapshot = [createOrderView()];
    const feedHarness = createFeedHarness(snapshot);
    const controller = new OrderEventsSseController(feedHarness.feed);
    const response = new FakeHttpResponse();

    controller.stream(response);

    expect(response.headers.get('content-type')).toBe('text/event-stream');

    const initialRecords = parseSse(response.text());
    const snapshotRecord = findSseRecord(initialRecords, 'snapshot');

    expect(JSON.parse(snapshotRecord.data)).toEqual([
      {
        orderId: 'order-1',
        status: 'CONFIRMED',
        lastEventId: EVENT_ID,
        occurredAt: OCCURRED_AT,
      },
    ]);

    const emit = onlyListener(feedHarness.listeners);
    const event = createEvent({
      eventId: '22222222-2222-4222-8222-222222222222',
      status: 'PAID',
    });

    emit(event);

    const records = parseSse(response.text());
    const orderRecord = findSseRecord(records, 'order');

    expect(JSON.parse(orderRecord.data)).toEqual({
      eventId: '22222222-2222-4222-8222-222222222222',
      orderId: 'order-1',
      status: 'PAID',
      occurredAt: OCCURRED_AT,
    });
  });

  it('libera la suscripción al cerrar la respuesta', () => {
    const feedHarness = createFeedHarness([createOrderView()]);
    const controller = new OrderEventsSseController(feedHarness.feed);
    const response = new FakeHttpResponse();

    controller.stream(response);

    const emit = onlyListener(feedHarness.listeners);
    response.emit('close');

    expect(feedHarness.cancellations).toHaveLength(1);
    expect(feedHarness.cancellations[0]).toHaveBeenCalledTimes(1);
    expect(feedHarness.listeners.size).toBe(0);

    const chunkCount = response.chunks.length;
    emit(createEvent());

    expect(response.chunks).toHaveLength(chunkCount);

    response.emit('close');
    expect(feedHarness.cancellations[0]).toHaveBeenCalledTimes(1);
  });

  it('limpia la suscripción si falla una escritura', () => {
    const feedHarness = createFeedHarness([createOrderView()]);
    const controller = new OrderEventsSseController(feedHarness.feed);
    const response = new FakeHttpResponse();

    controller.stream(response);

    const emit = onlyListener(feedHarness.listeners);
    const chunkCount = response.chunks.length;
    response.failWrites = true;

    expect(() => emit(createEvent())).not.toThrow();

    expect(feedHarness.cancellations[0]).toHaveBeenCalledTimes(1);
    expect(feedHarness.listeners.size).toBe(0);
    expect(response.chunks).toHaveLength(chunkCount);

    emit(createEvent());
    expect(response.chunks).toHaveLength(chunkCount);
  });
});