/** Contratos compartidos por el cliente HTTP y por la vista en tiempo real. */
export const ORDER_EVENTS_API_ORIGIN = 'http://localhost:3000';
export const ORDER_EVENTS_ENDPOINT = `${ORDER_EVENTS_API_ORIGIN}/orders/events`;
export const ORDER_EVENTS_STREAM_ENDPOINT = `${ORDER_EVENTS_ENDPOINT}/stream`;

export type OrderStatus = string;

export const KNOWN_ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof KNOWN_ORDER_STATUSES)[number];

export type OrderConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

export interface CreateOrderEventRequest {
  orderId: string;
  status: OrderStatus;
}

/** Error conservado para diagnosticar una respuesta HTTP fallida del API. */
export interface OrderHttpError {
  readonly status: number;
  readonly statusText: string;
  readonly message: string;
  readonly url: string;
  readonly body?: unknown;
}

/** Fallo observable por la interfaz; un error no implica cerrar el stream. */
export interface OrderConnectionError {
  readonly kind: 'http' | 'network' | 'protocol' | 'invalid-payload';
  readonly message: string;
  readonly occurredAt: string;
  readonly httpError: OrderHttpError | null;
}

/**
 * Comprueba si un texto de estado pertenece al catálogo conocido del dominio.
 * La normalización visual de etiquetas no vive aquí: la resuelve la vista que consume el estado.
 */
export function isKnownOrderStatus(status: string): status is KnownOrderStatus {
  return (KNOWN_ORDER_STATUSES as readonly string[]).includes(status);
}

export function isOrderConnectionState(value: unknown): value is OrderConnectionState {
  return (
    value === 'idle' ||
    value === 'connecting' ||
    value === 'connected' ||
    value === 'reconnecting' ||
    value === 'disconnected' ||
    value === 'error'
  );
}