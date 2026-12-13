// Especificacion de aprovisionamiento independiente del cliente Kafka elegido.
export const ORDER_EVENTS_TOPIC = 'order-events';
export const DEFAULT_ORDER_EVENTS_TOPIC = ORDER_EVENTS_TOPIC;
export const ORDER_EVENTS_TOPIC_PARTITIONS = 3;
export const DEFAULT_ORDER_EVENTS_REPLICATION_FACTOR = 1;
export const ORDER_EVENTS_TOPIC_RETENTION_MS = 604800000;

export const ORDER_EVENTS_TOPIC_CONFIG_ENTRIES: readonly KafkaTopicConfigEntry[] =
  [
    { name: 'cleanup.policy', value: 'delete' },
    {
      name: 'retention.ms',
      value: String(ORDER_EVENTS_TOPIC_RETENTION_MS),
    },
    { name: 'min.insync.replicas', value: '1' },
  ];

export interface KafkaTopicConfigEntry {
  readonly name: string;
  readonly value: string;
}

export interface KafkaTopicSpecProps {
  readonly topic: string;
  readonly partitions?: number;
  readonly replicationFactor?: number;
  readonly configEntries?: readonly KafkaTopicConfigEntry[];
}

export interface KafkaTopicAdminConfig {
  readonly topic: string;
  readonly numPartitions: number;
  readonly replicationFactor: number;
  readonly configEntries: KafkaTopicConfigEntry[];
}

export class KafkaTopicSpec {
  readonly topic: string;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly configEntries: readonly KafkaTopicConfigEntry[];

  constructor(props: KafkaTopicSpecProps) {
    const topic = props.topic.trim();
    const partitions =
      props.partitions ?? ORDER_EVENTS_TOPIC_PARTITIONS;
    const replicationFactor =
      props.replicationFactor ?? DEFAULT_ORDER_EVENTS_REPLICATION_FACTOR;

    assertValidTopic(topic);
    assertPositiveInteger(partitions, 'partitions');
    assertPositiveInteger(replicationFactor, 'replicationFactor');

    this.topic = topic;
    this.partitions = partitions;
    this.replicationFactor = replicationFactor;
    this.configEntries = normalizeConfigEntries(props.configEntries ?? []);

    Object.freeze(this);
  }

  get name(): string {
    return this.topic;
  }

  get numPartitions(): number {
    return this.partitions;
  }

  static from(props: KafkaTopicSpecProps): KafkaTopicSpec {
    return new KafkaTopicSpec(props);
  }

  static orderEvents(
    overrides: Partial<KafkaTopicSpecProps> = {},
  ): KafkaTopicSpec {
    return createOrderEventsTopicSpec(overrides);
  }

  toAdminConfig(): KafkaTopicAdminConfig {
    return {
      topic: this.topic,
      numPartitions: this.partitions,
      replicationFactor: this.replicationFactor,
      configEntries: this.configEntries.map((entry) => ({
        name: entry.name,
        value: entry.value,
      })),
    };
  }
}

export function createKafkaTopicSpec(
  props: KafkaTopicSpecProps,
): KafkaTopicSpec {
  return new KafkaTopicSpec(props);
}

export function createOrderEventsTopicSpec(
  overrides: Partial<KafkaTopicSpecProps> = {},
): KafkaTopicSpec {
  return new KafkaTopicSpec({
    topic: overrides.topic ?? ORDER_EVENTS_TOPIC,
    partitions:
      overrides.partitions ?? ORDER_EVENTS_TOPIC_PARTITIONS,
    replicationFactor:
      overrides.replicationFactor ??
      DEFAULT_ORDER_EVENTS_REPLICATION_FACTOR,
    configEntries:
      overrides.configEntries ?? ORDER_EVENTS_TOPIC_CONFIG_ENTRIES,
  });
}

export function isKafkaTopicSpec(value: unknown): value is KafkaTopicSpec {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<KafkaTopicSpec>;

  return (
    typeof candidate.topic === 'string' &&
    typeof candidate.partitions === 'number' &&
    Number.isInteger(candidate.partitions) &&
    candidate.partitions > 0 &&
    typeof candidate.replicationFactor === 'number' &&
    Number.isInteger(candidate.replicationFactor) &&
    candidate.replicationFactor > 0 &&
    Array.isArray(candidate.configEntries)
  );
}

function assertValidTopic(topic: string): void {
  if (topic.length === 0 || topic.length > 249) {
    throw new RangeError('Kafka topic must contain between 1 and 249 characters.');
  }

  if (topic === '.' || topic === '..') {
    throw new RangeError(`Kafka topic "${topic}" is reserved.`);
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(topic)) {
    throw new RangeError(
      `Kafka topic "${topic}" contains unsupported characters.`,
    );
  }
}

function assertPositiveInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${field} must be a positive integer.`);
  }
}

function normalizeConfigEntries(
  entries: readonly KafkaTopicConfigEntry[],
): readonly KafkaTopicConfigEntry[] {
  const seenNames = new Set<string>();

  const normalized = entries.map((entry) => {
    const name = entry.name.trim();
    const value = entry.value.trim();

    if (!name) {
      throw new RangeError('Kafka topic config entry name cannot be empty.');
    }

    if (seenNames.has(name)) {
      throw new RangeError(`Kafka topic config entry "${name}" is duplicated.`);
    }

    seenNames.add(name);

    return Object.freeze({ name, value });
  });

  return Object.freeze(normalized);
}

export const DEFAULT_ORDER_EVENTS_TOPIC_SPEC: KafkaTopicSpec =
  createOrderEventsTopicSpec();
export const ORDER_EVENTS_TOPIC_SPEC = DEFAULT_ORDER_EVENTS_TOPIC_SPEC;
export const buildOrderEventsTopicSpec = createOrderEventsTopicSpec;
export const buildKafkaTopicSpec = createKafkaTopicSpec;