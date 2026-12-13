import { Injectable } from '@nestjs/common';

import type { Clock } from './ports/clock.port';

/**
 * Adaptador del reloj del sistema.
 *
 * Los casos de uso dependen del puerto Clock en lugar de instanciar Date
 * directamente, de modo que las pruebas puedan controlar el tiempo sin
 * modificar la logica de publicacion.
 */
@Injectable()
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }

  nowIso8601(): string {
    return this.now().toISOString();
  }

  currentTimeMillis(): number {
    return this.now().getTime();
  }

  hasReached(instant: Date): boolean {
    if (!(instant instanceof Date) || !Number.isFinite(instant.getTime())) {
      throw new TypeError('instant must be a valid Date');
    }

    return this.currentTimeMillis() >= instant.getTime();
  }
}

export {
  SystemClock as SystemClockAdapter,
  SystemClock as SystemClockService,
};

export default SystemClock;