// src/acceptance/f1.test.ts
import { KafkaTopicProvisioner } from '../orders/infrastructure/kafka/kafka-topic-provisioner';
import type { KafkaAdminClient } from '../orders/infrastructure/kafka/kafka-admin-client';
import { KafkaTopicSpec } from '../orders/domain/kafka-topic-spec.model';
import { OrderEventError } from '../orders/domain/order-errors';

function createValidSpec(): KafkaTopicSpec {
  return new KafkaTopicSpec({
    topic: 'order-events',
    partitions: 3,
    replicationFactor: 1,
    configEntries: [],
  });
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Expected the operation to reject.');
}

describe('KafkaTopicProvisioner', () => {
  it('crea el topic cuando no existe', async () => {
    const listTopics = jest.fn<Promise<string[]>, []>().mockResolvedValue([]);
    const createTopics = jest
      .fn<Promise<void>, [unknown[]]>()
      .mockResolvedValue(undefined);
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);
    const spec = createValidSpec();

    await provisioner.ensureTopic(spec);

    expect(listTopics).toHaveBeenCalledTimes(1);
    expect(createTopics).toHaveBeenCalledTimes(1);
    expect(createTopics).toHaveBeenCalledWith([spec.toAdminConfig()]);
  });

  it('no duplica un topic existente', async () => {
    const listTopics = jest
      .fn<Promise<string[]>, []>()
      .mockResolvedValue(['order-events']);
    const createTopics = jest
      .fn<Promise<void>, [unknown[]]>()
      .mockResolvedValue(undefined);
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);

    await provisioner.ensureTopic(createValidSpec());

    expect(createTopics).not.toHaveBeenCalled();
  });

  it('rechaza una configuración de topic inválida', async () => {
    const listTopics = jest.fn<Promise<string[]>, []>();
    const createTopics = jest.fn<Promise<void>, [unknown[]]>();
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);
    const invalidSpec = {
      topic: '',
      partitions: 0,
      replicationFactor: 1,
      configEntries: [],
    } as unknown as KafkaTopicSpec;

    const error = await captureError(provisioner.ensureTopic(invalidSpec));

    expect(error).toBeInstanceOf(OrderEventError);
    expect(listTopics).not.toHaveBeenCalled();
    expect(createTopics).not.toHaveBeenCalled();
  });

  it('expone un fallo del cliente de administración', async () => {
    const cause = new Error('Kafka metadata unavailable');
    const listTopics = jest
      .fn<Promise<string[]>, []>()
      .mockRejectedValue(cause);
    const createTopics = jest.fn<Promise<void>, [unknown[]]>();
    const adminClient = {
      listTopics,
      createTopics,
    } as unknown as KafkaAdminClient;
    const provisioner = new KafkaTopicProvisioner(adminClient);

    const error = await captureError(
      provisioner.ensureTopic(createValidSpec()),
    );

    expect(error).toBeInstanceOf(OrderEventError);
    expect((error as { cause?: unknown }).cause).toBe(cause);
    expect(createTopics).not.toHaveBeenCalled();
  });
});