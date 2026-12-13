export type KafkaProducerHeaderValue =
  | string
  | Buffer
  | Array<string | Buffer>;

// Registro individual compatible con el mensaje que espera KafkaJS.
export interface KafkaProducerRecord {
  readonly key?: string | Buffer | null;
  readonly value: string | Buffer | null;
  readonly partition?: number;
  readonly headers?: Record<string, KafkaProducerHeaderValue>;
  readonly timestamp?: string;
}

// Admite tanto un evento plano como un lote ya agrupado por topic.
export interface KafkaProducerMessage {
  readonly topic: string;
  readonly key?: string | Buffer | null;
  readonly value?: string | Buffer | null;
  readonly messages?: KafkaProducerRecord[];
  readonly partition?: number;
  readonly headers?: Record<string, KafkaProducerHeaderValue>;
  readonly timestamp?: string;
  readonly acks?: number;
  readonly timeout?: number;
  readonly [key: string]: unknown;
}

// La abstraccion no expone tipos de KafkaJS al resto de la infraestructura.
export interface KafkaProducerClient {
  send(message: KafkaProducerMessage): Promise<unknown>;
  connect?(): Promise<void>;
  disconnect?(): Promise<void>;
}

export const KAFKA_PRODUCER_CLIENT = Symbol.for(
  'orders.kafka.producer-client',
);

// El mismo simbolo puede usarse como valor de inyeccion de la abstraccion.
export const KafkaProducerClient = KAFKA_PRODUCER_CLIENT;

export type KafkaProducerClientToken = typeof KAFKA_PRODUCER_CLIENT;

export function isKafkaProducerClient(
  candidate: unknown,
): candidate is KafkaProducerClient {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  return typeof (candidate as { send?: unknown }).send === 'function';
}