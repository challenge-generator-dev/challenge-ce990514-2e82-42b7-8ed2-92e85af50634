export interface KafkaConsumerMessagePayload {
  readonly offset?: string;
  readonly key?: Buffer | string | null;
  readonly value?: unknown;
  readonly headers?: Record<string, unknown>;
  readonly timestamp?: string;
}

// Mensaje normalizado que el adaptador entrega a la capa de aplicacion.
export interface KafkaConsumerMessage extends KafkaConsumerMessagePayload {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: Buffer | string | null;
  readonly value: unknown;
  readonly headers: Record<string, unknown>;
  readonly timestamp: string;
  readonly message?: KafkaConsumerMessagePayload;
}

export type KafkaMessageHandler = (
  message: any,
) => void | Promise<void>;

export type KafkaConsumerMessageHandler = KafkaMessageHandler;
export type KafkaConsumedMessage = KafkaConsumerMessage;
export type KafkaMessage = KafkaConsumerMessage;

// Puerto de infraestructura: suscripcion y recepcion sin exponer KafkaJS.
export interface KafkaConsumerClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  subscribe(topic: string, handler: KafkaMessageHandler): Promise<void>;
}

export type KafkaConsumerClientPort = KafkaConsumerClient;