// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import {
  KafkaTopicSpec,
  type KafkaTopicAdminConfig,
} from '../../domain/kafka-topic-spec.model';
import { OrderEventError } from '../../domain/order-errors';
import { KAFKA_ADMIN_CLIENT } from '../../application/ports/injection-tokens';
import type { KafkaAdminClient } from './kafka-admin-client';

type UnknownRecord = Record<string, unknown>;

interface KafkaAdminClientOperations {
  listTopics?: () => Promise<unknown>;
  fetchTopicMetadata?: (request?: { topics: string[] }) => Promise<unknown>;
  getTopics?: () => Promise<unknown>;
  topicExists?: (topic: string) => Promise<boolean>;
  hasTopic?: (topic: string) => Promise<boolean>;
  createTopics?: (topics: KafkaTopicAdminConfig[]) => Promise<unknown>;
  createTopic?: (topic: KafkaTopicAdminConfig) => Promise<unknown>;
}

@Injectable()
export class KafkaTopicProvisioner {
  constructor(
    @Inject(KAFKA_ADMIN_CLIENT)
    private readonly adminClient: KafkaAdminClient,
  ) {}

  async ensureTopic(spec: KafkaTopicSpec): Promise<void> {
    throw new Error('TODO(reto): ensureTopic');
  }

  private validateSpec(spec: KafkaTopicSpec): KafkaTopicSpec {
    throw new Error('TODO(reto): validateSpec');
  }

  private async readExistingTopics(topic: string): Promise<Set<string>> {
    throw new Error('TODO(reto): readExistingTopics');
  }

  private async createTopic(spec: KafkaTopicSpec): Promise<void> {
    throw new Error('TODO(reto): createTopic');
  }

  private adminOperations(): KafkaAdminClientOperations {
    throw new Error('TODO(reto): adminOperations');
  }
}

function extractTopicNames(payload: unknown): Set<string> | null {
  if (Array.isArray(payload) || payload instanceof Set) {
    const names = new Set<string>();

    for (const entry of payload as Iterable<unknown>) {
      const name = extractTopicName(entry);
      if (name !== null) {
        names.add(name);
      }
    }

    return names;
  }

  if (!isRecord(payload)) {
    return null;
  }

  for (const key of ['topics', 'topicNames', 'names']) {
    if (key in payload) {
      const names = extractTopicNames(payload[key]);
      if (names !== null) {
        return names;
      }
    }
  }

  const directName = extractTopicName(payload);
  return directName === null ? null : new Set([directName]);
}

function extractTopicName(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }

  if (!isRecord(value)) {
    return null;
  }

  if (typeof value.name === 'string') {
    return value.name;
  }

  if (typeof value.topic === 'string') {
    return value.topic;
  }

  return null;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Igual que en el productor: las opciones pasan por variable para que el
// contrato real de OrderEventErrorOptions sea el que manda.
function createTopicProvisionError(
  message: string,
  cause: unknown,
  topic?: string,
): OrderEventError {
  const options = {
    cause,
    context: topic !== undefined ? { topic } : undefined,
  };

  return new OrderEventError('TOPIC_PROVISION_FAILED', message, options);
}