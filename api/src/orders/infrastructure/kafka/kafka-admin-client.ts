import type { KafkaTopicAdminConfig } from '../../domain/kafka-topic-spec.model';

// Token de inyeccion para que la composicion del modulo no dependa de KafkaJS.
export const KAFKA_ADMIN_CLIENT = Symbol('KAFKA_ADMIN_CLIENT');
export const KAFKA_ADMIN_CLIENT_TOKEN = KAFKA_ADMIN_CLIENT;

// Abstraccion minima de administracion: el aprovisionador solo necesita
// consultar topics existentes y crear el topic configurado cuando falta.
export interface KafkaAdminClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  listTopics(): Promise<string[]>;
  topicExists(topic: string): Promise<boolean>;
  createTopic(spec: KafkaTopicAdminConfig): Promise<boolean>;
  createTopics(
    specs: readonly KafkaTopicAdminConfig[],
  ): Promise<boolean>;
  fetchTopicMetadata?(request?: { topics?: string[] }): Promise<string[]>;
}

// Permite validar adaptadores inyectados sin acoplarse a una implementacion.
export function isKafkaAdminClient(
  candidate: unknown,
): candidate is KafkaAdminClient {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const operations = candidate as Record<string, unknown>;

  return (
    typeof operations.listTopics === 'function' &&
    typeof operations.createTopics === 'function'
  );
}