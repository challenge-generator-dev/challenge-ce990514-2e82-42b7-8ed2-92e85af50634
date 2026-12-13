// El aprovisionamiento y la suscripción se ejecutan fuera del ciclo de arranque
// de Nest para que la API pueda escuchar aunque Kafka todavía no esté disponible.
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import type { KafkaConfig } from '../config/kafka.config';
import { KafkaTopicSpec } from './domain/kafka-topic-spec.model';
import { KafkaOrderEventsConsumer } from './infrastructure/kafka/kafka-order-events-consumer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';

const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';
const INITIAL_RETRY_DELAY_MS = 1_000;
const MAX_RETRY_DELAY_MS = 30_000;

export const KAFKA_CONFIG_TOKEN = 'KAFKA_CONFIG';

// Orquesta el arranque del pipeline de eventos en segundo plano: aprovisiona el
// topic y suscribe el consumidor, reintentando con backoff si la dependencia falla.
@Injectable()
export class OrderEventsBootstrap
  implements OnModuleInit, OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(OrderEventsBootstrap.name);
  private retryTimer?: NodeJS.Timeout;
  private retryAttempt = 0;
  private started = false;
  private stopped = false;

  constructor(
    private readonly topicProvisioner: KafkaTopicProvisioner,
    private readonly orderEventsConsumer: KafkaOrderEventsConsumer,
    @Optional() @Inject(KAFKA_CONFIG_TOKEN) private readonly kafkaConfig?: KafkaConfig,
  ) {}

  onModuleInit(): void {
    this.requestStart();
  }

  onApplicationBootstrap(): void {
    this.requestStart();
  }

  onModuleDestroy(): void {
    this.stopped = true;

    if (this.retryTimer !== undefined) {
      clearTimeout(this.retryTimer);
      this.retryTimer = undefined;
    }
  }

  private requestStart(): void {
    if (this.started || this.stopped) {
      return;
    }

    this.started = true;
    this.scheduleAttempt(0);
  }

  private scheduleAttempt(delayInMilliseconds: number): void {
    if (this.stopped || this.retryTimer !== undefined) {
      return;
    }

    this.retryTimer = setTimeout(() => {
      this.retryTimer = undefined;
      this.startPipeline().catch((error: unknown) => {
        this.handleStartupFailure(error);
      });
    }, Math.max(0, delayInMilliseconds));

    this.retryTimer.unref?.();
  }

  private async startPipeline(): Promise<void> {
    if (this.stopped) {
      return;
    }

    const topicSpec = this.resolveTopicSpec();

    await this.topicProvisioner.ensureTopic(topicSpec);

    if (this.stopped) {
      return;
    }

    this.logger.log(`Order events topic "${topicSpec.topic}" is available.`);

    await this.orderEventsConsumer.start(topicSpec.topic);

    if (this.stopped) {
      return;
    }

    this.retryAttempt = 0;
    this.logger.log(`Order events consumer subscribed to topic "${topicSpec.topic}".`);
  }

  private handleStartupFailure(error: unknown): void {
    if (this.stopped) {
      return;
    }

    const retryDelay = this.nextRetryDelay();
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    this.logger.error(
      `Kafka order events pipeline failed: ${message}. Retrying in ${retryDelay} ms.`,
      stack,
    );

    this.scheduleAttempt(retryDelay);
  }

  private nextRetryDelay(): number {
    const exponent = Math.min(this.retryAttempt, 5);
    this.retryAttempt += 1;

    return Math.min(MAX_RETRY_DELAY_MS, INITIAL_RETRY_DELAY_MS * 2 ** exponent);
  }

  private resolveTopicSpec(): KafkaTopicSpec {
    return KafkaTopicSpec.orderEvents({
      topic: this.resolveTopic(),
    });
  }

  private resolveTopic(): string {
    const configuredTopic = this.kafkaConfig?.topic;

    if (typeof configuredTopic === 'string' && configuredTopic.trim().length > 0) {
      return configuredTopic.trim();
    }

    const environmentTopic = process.env.KAFKA_ORDER_EVENTS_TOPIC;

    if (typeof environmentTopic === 'string' && environmentTopic.trim().length > 0) {
      return environmentTopic.trim();
    }

    return DEFAULT_ORDER_EVENTS_TOPIC;
  }
}

export { OrderEventsBootstrap as OrderEventsBootstrapService };
export default OrderEventsBootstrap;