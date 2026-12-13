// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderEvent } from '../../domain/order-event.model';

// Puerto de salida: la aplicacion publica eventos sin conocer KafkaJS ni su API.
// La logica de publicacion vive en la pieza de infraestructura que implementa este contrato.
export interface OrderEventSink {
  publish(event: OrderEvent): Promise<void>;
}

export type OrderEventSinkPort = OrderEventSink;

export const ORDER_EVENT_SINK = Symbol('ORDER_EVENT_SINK');
export const ORDER_EVENT_SINK_PORT = ORDER_EVENT_SINK;

export type OrderEventSinkToken = typeof ORDER_EVENT_SINK;

// Verifica en tiempo de ejecucion que un objeto cumple el contrato de salida.
// Se usa al componer dependencias para detectar cableados incorrectos al arrancar.
export function isOrderEventSink(
  candidate: unknown,
): candidate is OrderEventSink {
  throw new Error('TODO(reto): isOrderEventSink');
}