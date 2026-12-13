// Puerto de salida: desacopla los casos de uso del reloj del sistema operativo.
//
// El caso de uso que construye un OrderEvent necesita una marca temporal,
// pero no debe conocer Date ni new Date() directamente: si lo hiciera, dos
// ejecuciones del mismo flujo producirian valores distintos y las pruebas
// no podrian verificar occurredAt de forma determinista.
//
// La capa de aplicacion depende unicamente de esta interfaz. La
// infraestructura (o el modulo de composicion) decide que implementacion
// concreta se inyecta: el reloj real del sistema en produccion o un reloj
// fijo en las pruebas.
export interface Clock {
  // Devuelve el instante actual como objeto Date inmutable en la practica.
  // La conversion a texto ISO-8601 (occurredAt) es responsabilidad del
  // caso de uso, para que el puerto siga siendo pequeno y facil de doblar.
  now(): Date;
}

// Alias semantico usado por los adaptadores al declarar el implements.
export type ClockPort = Clock;

// Tokens de inyeccion de NestJS: se usan Symbol para que no colisionen con
// strings sueltos y para que el contenedor falle de forma explicita cuando
// nadie provee la dependencia en lugar de inyectar undefined en silencio.
export const CLOCK = Symbol('CLOCK');
export const CLOCK_PORT = CLOCK;

export type ClockToken = typeof CLOCK;

// Guard de tiempo de ejecucion: permite validar en el borde de la
// aplicacion que un colaborador inyectado cumple el contrato antes de
// usarlo. No reemplaza al tipado, pero protege los puntos donde el valor
// llega desde configuracion o desde un modulo dinamico.
export function isClock(candidate: unknown): candidate is Clock {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const now = (candidate as { now?: unknown }).now;

  return typeof now === 'function';
}