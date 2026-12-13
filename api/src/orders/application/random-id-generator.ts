import { randomUUID } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import type { IdGenerator } from './ports/id-generator.port';

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Genera identificadores UUID v4 mediante el proveedor criptografico de Node.
 * La aplicacion solo conoce el puerto IdGenerator y puede sustituirlo en pruebas.
 */
@Injectable()
export class RandomIdGenerator implements IdGenerator {
  generate(): string {
    return randomUUID();
  }

  generateBatch(count: number): string[] {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new RangeError('count must be a non-negative safe integer');
    }

    return Array.from({ length: count }, () => this.generate());
  }

  isValid(value: string): boolean {
    return UUID_V4_PATTERN.test(value);
  }
}

export {
  RandomIdGenerator as RandomIdGeneratorAdapter,
  RandomIdGenerator as RandomIdGeneratorService,
  RandomIdGenerator as UuidGenerator,
};

export default RandomIdGenerator;