import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Post,
} from '@nestjs/common';
import { OrderEventPublisher } from '../../application/order-event-publisher';
import { OrderEvent } from '../../domain/order-event.model';
import * as OrderErrors from '../../domain/order-errors';
import {
  CreateOrderEventRequest,
  PublishOrderEventCommand,
} from './create-order-event-request';

type UnknownRecord = Record<string, unknown>;
type PublisherOperation = (...args: unknown[]) => unknown;

const PUBLISHER_OPERATION_NAMES = [
  'publish',
  'publishOrderEvent',
  'publishEvent',
  'publishOrder',
  'execute',
  'handle',
  'createOrderEvent',
  'create',
  'process',
  'emit',
] as const;

// Adaptador HTTP: valida la entrada, delega el caso de uso y traduce sus errores.
@Controller('orders/events')
export class OrderEventsCommandController {
  constructor(
    private readonly orderEventPublisher: OrderEventPublisher,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async publishOrderEvent(
    @Body() body: unknown,
  ): Promise<OrderEvent> {
    try {
      const request = CreateOrderEventRequest.from(body);
      const result = await this.invokePublisher(request.toCommand());

      return this.extractOrderEvent(result);
    } catch (error) {
      throw this.translateError(error);
    }
  }

  private async invokePublisher(
    command: PublishOrderEventCommand,
  ): Promise<unknown> {
    const publisher: unknown = this.orderEventPublisher;

    if (
      (typeof publisher !== 'object' &&
        typeof publisher !== 'function') ||
      publisher === null
    ) {
      throw new InternalServerErrorException(
        'The order event publisher is not available.',
      );
    }

    const publisherRecord = publisher as UnknownRecord;

    for (const operationName of PUBLISHER_OPERATION_NAMES) {
      const candidate = publisherRecord[operationName];

      if (typeof candidate !== 'function') {
        continue;
      }

      const operation = candidate as PublisherOperation;
      const args: unknown[] =
        operation.length >= 2
          ? [command.orderId, command.status]
          : [
              {
                orderId: command.orderId,
                status: command.status,
              },
            ];

      return await Reflect.apply(operation, publisher, args);
    }

    throw new InternalServerErrorException(
      'The order event publisher does not expose a publish operation.',
    );
  }

  private extractOrderEvent(result: unknown): OrderEvent {
    const event = findOrderEvent(result, 0);

    if (event) {
      return event;
    }

    throw new BadGatewayException(
      'The order event publisher returned an invalid response.',
    );
  }

  private translateError(error: unknown): Error {
    if (error instanceof HttpException) {
      return error;
    }

    if (isOrderValidationFailure(error)) {
      return new BadRequestException({
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'The order event request is invalid.',
        issues: extractValidationIssues(error),
      });
    }

    if (isOrderPublicationFailure(error)) {
      return new BadGatewayException({
        statusCode: HttpStatus.BAD_GATEWAY,
        error: 'Bad Gateway',
        message: 'The order event could not be published to Kafka.',
        detail: errorMessage(error),
      });
    }

    if (error instanceof Error) {
      return error;
    }

    return new InternalServerErrorException(
      'An unexpected error occurred while publishing the order event.',
    );
  }
}

function findOrderEvent(
  value: unknown,
  depth: number,
): OrderEvent | null {
  if (depth > 3 || value === null || value === undefined) {
    return null;
  }

  if (value instanceof OrderEvent) {
    return value;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const event = findOrderEvent(item, depth + 1);

      if (event) {
        return event;
      }
    }

    return null;
  }

  if (!isRecord(value)) {
    return null;
  }

  const directEvent = buildOrderEvent(value);

  if (directEvent) {
    return directEvent;
  }

  for (const key of [
    'event',
    'orderEvent',
    'data',
    'payload',
    'result',
  ]) {
    const nestedEvent = findOrderEvent(value[key], depth + 1);

    if (nestedEvent) {
      return nestedEvent;
    }
  }

  return null;
}

function buildOrderEvent(record: UnknownRecord): OrderEvent | null {
  const eventId = readFirstString(
    record.eventId,
    record.event_id,
    record.id,
  );
  const orderId = readFirstString(
    record.orderId,
    record.order_id,
  );
  const status = readFirstString(record.status, record.estado);
  const occurredAt = readFirstString(
    record.occurredAt,
    record.occurred_at,
    record.timestamp,
  );

  if (!eventId || !orderId || !status || !occurredAt) {
    return null;
  }

  try {
    return new OrderEvent({
      eventId,
      orderId,
      status,
      occurredAt,
    });
  } catch {
    return null;
  }
}

function readFirstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

function isOrderValidationFailure(error: unknown): boolean {
  if (error instanceof OrderErrors.OrderEventValidationError) {
    return true;
  }

  const exportedErrors = OrderErrors as unknown as UnknownRecord;
  const validationAlias = exportedErrors.OrderValidationError;

  if (
    typeof validationAlias === 'function' &&
    error instanceof validationAlias
  ) {
    return true;
  }

  if (!isRecord(error)) {
    return false;
  }

  const code = error.code;
  const name = error.name;

  return (
    (typeof code === 'string' &&
      /VALIDATION|INVALID_(?:ORDER|STATUS|REQUEST)/i.test(code)) ||
    (typeof name === 'string' && /Validation/i.test(name))
  );
}

function isOrderPublicationFailure(error: unknown): boolean {
  if (error instanceof OrderErrors.OrderEventPublishError) {
    return true;
  }

  if (!isRecord(error)) {
    return false;
  }

  const code = error.code;
  const name = error.name;

  return (
    (typeof name === 'string' &&
      name === 'OrderEventPublicationError') ||
    (typeof code === 'string' &&
      /PUBLICATION|PUBLISH/i.test(code))
  );
}

function extractValidationIssues(error: unknown): string[] {
  if (isRecord(error) && Array.isArray(error.issues)) {
    const issues = error.issues.filter(
      (issue): issue is string => typeof issue === 'string',
    );

    if (issues.length > 0) {
      return issues;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return [error.message];
  }

  return ['The order event payload is invalid.'];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is UnknownRecord {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}