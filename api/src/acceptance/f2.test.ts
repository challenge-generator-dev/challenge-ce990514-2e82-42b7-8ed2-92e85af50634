import { KafkaOrderEventProducer } from '../orders/infrastructure/kafka/kafka-order-event-producer';
import type { KafkaProducerClient } from '../orders/infrastructure/kafka/kafka-producer-client';
import { OrderEvent } from '../orders/domain/order-event.model';
import {
  InvalidOrderEventError,
  OrderEventPublicationError,
} from '../orders/domain/order-errors';

function createEvent(): OrderEvent {
  return new OrderEvent({
    eventId: '5b4f9b2e-2f9c-4f2b-92d0-8d8a3b2c1e10',
    orderId: 'order-123',
    status: 'CREATED',
    occurredAt: '2025-01-15T10:30:00.000Z',
  });
}

function createProducer(send: jest.Mock<Promise<void>, [unknown]>): {
  producer: KafkaOrderEventProducer;
  send: jest.Mock<Promise<void>, [unknown]>;
} {
  const producerClient = { send } as unknown as KafkaProducerClient;

  return {
    producer: new KafkaOrderEventProducer(producerClient, 'order-events'),
    send,
  };
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject.');
}

describe('KafkaOrderEventProducer', () => {
  it('serializa y envía el evento con clave de orden', async () => {
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockResolvedValue(undefined);
    const { producer } = createProducer(send);
    const event = createEvent();

    await producer.publish(event);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toMatchObject({
      topic: 'order-events',
      key: event.orderId,
      value: JSON.stringify(event),
    });
  });

  it('resuelve la publicación solamente después de la confirmación', async () => {
    let confirmSend!: () => void;
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            confirmSend = resolve;
          }),
      );
    const { producer } = createProducer(send);
    let completed = false;

    const publishing = producer.publish(createEvent()).then(() => {
      completed = true;
    });

    await Promise.resolve();

    expect(send).toHaveBeenCalledTimes(1);
    expect(completed).toBe(false);

    confirmSend();
    await publishing;

    expect(completed).toBe(true);
  });

  it('rechaza un evento que no se puede serializar', async () => {
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockResolvedValue(undefined);
    const { producer } = createProducer(send);
    const event = createEvent();

    Object.defineProperty(event, 'circular', {
      configurable: true,
      enumerable: true,
      value: event,
      writable: true,
    });

    const error = await captureError(producer.publish(event));

    expect(error).toBeInstanceOf(InvalidOrderEventError);
    expect(send).not.toHaveBeenCalled();
  });

  it('mapea un fallo del productor conservando la causa', async () => {
    const cause = new Error('Kafka broker unavailable');
    const send = jest
      .fn<Promise<void>, [unknown]>()
      .mockRejectedValue(cause);
    const { producer } = createProducer(send);

    const error = await captureError(producer.publish(createEvent()));

    expect(error).toBeInstanceOf(OrderEventPublicationError);
    expect((error as { cause?: unknown }).cause).toBe(cause);
  });
});