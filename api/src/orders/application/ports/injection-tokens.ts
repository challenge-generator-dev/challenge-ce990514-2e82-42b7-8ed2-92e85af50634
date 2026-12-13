import { ORDER_EVENT_HANDLER } from './order-event-handler.port';
import { ORDER_EVENT_SINK } from './order-event-sink.port';

export { ORDER_EVENT_HANDLER } from './order-event-handler.port';
export { ORDER_EVENT_SINK, ORDER_EVENT_SINK_PORT } from './order-event-sink.port';

// Tokens compartidos por la composicion del modulo y los adaptadores.
export const CLOCK = Symbol.for('orders.clock');
export const ID_GENERATOR = Symbol.for('orders.id-generator');
export const ORDER_EVENTS_FEED = Symbol.for('orders.order-events-feed');
export const ORDER_EVENT_PUBLISHER = Symbol.for('orders.order-event-publisher');

export const KAFKA_PRODUCER_CLIENT = Symbol.for(
  'orders.kafka.producer-client',
);
export const KAFKA_CONSUMER_CLIENT = Symbol.for(
  'orders.kafka.consumer-client',
);
export const KAFKA_ADMIN_CLIENT = Symbol.for('orders.kafka.admin-client');

// Alias explicitos para mantener una sola identidad por puerto.
export const CLOCK_PORT = CLOCK;
export const CLOCK_TOKEN = CLOCK;
export const ID_GENERATOR_PORT = ID_GENERATOR;
export const ID_GENERATOR_TOKEN = ID_GENERATOR;
export const ORDER_EVENT_HANDLER_PORT = ORDER_EVENT_HANDLER;
export const ORDER_EVENT_HANDLER_TOKEN = ORDER_EVENT_HANDLER;
export const ORDER_EVENTS_FEED_PORT = ORDER_EVENTS_FEED;
export const ORDER_EVENTS_FEED_TOKEN = ORDER_EVENTS_FEED;
export const ORDER_EVENT_SINK_TOKEN = ORDER_EVENT_SINK;
export const ORDER_EVENT_PUBLICATION_PORT = ORDER_EVENT_SINK;
export const ORDER_EVENT_PUBLISHER_TOKEN = ORDER_EVENT_PUBLISHER;

export const ORDER_INJECTION_TOKENS = Object.freeze({
  orderEventSink: ORDER_EVENT_SINK,
  clock: CLOCK,
  idGenerator: ID_GENERATOR,
  orderEventHandler: ORDER_EVENT_HANDLER,
  orderEventsFeed: ORDER_EVENTS_FEED,
  orderEventPublisher: ORDER_EVENT_PUBLISHER,
  kafkaProducerClient: KAFKA_PRODUCER_CLIENT,
  kafkaConsumerClient: KAFKA_CONSUMER_CLIENT,
  kafkaAdminClient: KAFKA_ADMIN_CLIENT,
});

export type ClockToken = typeof CLOCK;
export type IdGeneratorToken = typeof ID_GENERATOR;
export type OrderEventHandlerToken = typeof ORDER_EVENT_HANDLER;
export type OrderEventsFeedToken = typeof ORDER_EVENTS_FEED;
export type OrderEventPublisherToken = typeof ORDER_EVENT_PUBLISHER;
export type KafkaProducerClientToken = typeof KAFKA_PRODUCER_CLIENT;
export type KafkaConsumerClientToken = typeof KAFKA_CONSUMER_CLIENT;
export type KafkaAdminClientToken = typeof KAFKA_ADMIN_CLIENT;