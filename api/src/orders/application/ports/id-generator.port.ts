// Puerto de salida: la generacion de identificadores queda fuera del nucleo.
//
// Los casos de uso necesitan identificadores para los eventos (eventId) y
// para las ordenes cuando el flujo los origina. Pedirlos a traves de este
// contrato evita importar funciones concretas del runtime dentro de la
// capa de aplicacion y permite sustituir el generador por uno determinista
// durante las pruebas, donde un UUID aleatorio haria fragiles las aserciones.
//
// La aplicacion solo exige que el identificador sea un string no vacio; el
// formato concreto (UUID v4, secuencia, prefijo por entorno) lo decide la
// implementacion inyectada en el modulo de composicion.
export interface IdGenerator {
  // Genera un identificador nuevo en cada invocacion.
  generate(): string;
}

// Alias semantico para los adaptadores que implementan el puerto.
export type IdGeneratorPort = IdGenerator;

// Tokens de inyeccion de NestJS: simbolos estables para registrar y resolver
// la implementacion concreta sin acoplar los casos de uso al nombre de la
// clase de infraestructura.
export const ID_GENERATOR = Symbol('ID_GENERATOR');
export const ID_GENERATOR_PORT = ID_GENERATOR;

export type IdGeneratorToken = typeof ID_GENERATOR;

// Guard de tiempo de ejecucion para los puntos de composicion donde el
// colaborador llega como unknown (modulos dinamicos, factories, pruebas).
// Verifica la forma minima del contrato antes de entregar el generador al
// caso de uso, de modo que un proveedor mal registrado falle con un mensaje
// claro en lugar de romper en la primera publicacion.
export function isIdGenerator(candidate: unknown): candidate is IdGenerator {
  if (
    typeof candidate !== 'object' ||
    candidate === null ||
    Array.isArray(candidate)
  ) {
    return false;
  }

  const generate = (candidate as { generate?: unknown }).generate;

  return typeof generate === 'function';
}