import { Transform, plainToInstance } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidationError,
  validateSync,
} from 'class-validator';
import { OrderEventValidationError } from '../../domain/order-errors';
import type { OrderStatus } from '../../domain/order-event.model';

export interface PublishOrderEventCommand {
  readonly orderId: string;
  readonly status: OrderStatus;
}

// Solo se aceptan los datos necesarios para registrar un nuevo hecho de la orden.
export class CreateOrderEventRequest {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'orderId must be a string' })
  @IsNotEmpty({ message: 'orderId must not be empty' })
  @MaxLength(128, { message: 'orderId must not exceed 128 characters' })
  orderId!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'status must be a string' })
  @IsNotEmpty({ message: 'status must not be empty' })
  @MaxLength(64, { message: 'status must not exceed 64 characters' })
  status!: OrderStatus;

  constructor(orderId?: string, status?: OrderStatus) {
    if (orderId !== undefined) {
      this.orderId = orderId;
    }

    if (status !== undefined) {
      this.status = status;
    }
  }

  static from(payload: unknown): CreateOrderEventRequest {
    if (!isPlainObject(payload)) {
      throw new OrderEventValidationError(
        'The order event request body is invalid.',
        ['body must be a JSON object with orderId and status'],
      );
    }

    const request = plainToInstance(CreateOrderEventRequest, payload);
    const validationErrors = validateSync(request, {
      whitelist: true,
      forbidNonWhitelisted: false,
      forbidUnknownValues: true,
      validationError: {
        target: false,
        value: false,
      },
    });

    if (validationErrors.length > 0) {
      throw new OrderEventValidationError(
        'The order event request body is invalid.',
        flattenValidationErrors(validationErrors),
      );
    }

    return request;
  }

  toCommand(): PublishOrderEventCommand {
    return {
      orderId: this.orderId,
      status: this.status,
    };
  }
}

export function validateCreateOrderEventRequest(
  payload: unknown,
): CreateOrderEventRequest {
  return CreateOrderEventRequest.from(payload);
}

export function isCreateOrderEventRequest(
  value: unknown,
): value is CreateOrderEventRequest {
  return value instanceof CreateOrderEventRequest;
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath?: string,
): string[] {
  const issues: string[] = [];

  for (const error of errors) {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const constraints = Object.values(error.constraints ?? {});
    const children = flattenValidationErrors(
      error.children ?? [],
      path,
    );

    for (const constraint of constraints) {
      issues.push(`${path}: ${constraint}`);
    }

    issues.push(...children);

    if (constraints.length === 0 && children.length === 0) {
      issues.push(`${path}: invalid value`);
    }
  }

  return issues;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}