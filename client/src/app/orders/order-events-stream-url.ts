import {
  ORDER_EVENTS_API_ORIGIN,
  ORDER_EVENTS_STREAM_ENDPOINT,
} from './order-contract.model';

/** Ruta estable del flujo SSE dentro del API de órdenes. */
export const ORDER_EVENTS_STREAM_PATH = '/orders/events/stream';

/** URL usada cuando no existe una configuración explícita del entorno. */
export const DEFAULT_ORDER_EVENTS_STREAM_URL = ORDER_EVENTS_STREAM_ENDPOINT;

const RUNTIME_STREAM_URL_KEY = '__ORDER_EVENTS_STREAM_URL__';

type RuntimeOrderEventsConfiguration = typeof globalThis & {
  __ORDER_EVENTS_STREAM_URL__?: unknown;
};

/**
 * Resuelve la URL efectiva del stream. El valor explícito tiene prioridad sobre
 * la configuración global del navegador; ambos casos conservan el endpoint
 * local como respaldo seguro.
 */
export function resolveOrderEventsStreamUrl(
  configuredUrl?: string | null,
): string {
  const runtimeUrl = readRuntimeStreamUrl();
  return normalizeHttpUrl(configuredUrl ?? runtimeUrl);
}

/** Obtiene la configuración vigente en el momento de abrir la conexión. */
export function getOrderEventsStreamUrl(): string {
  return resolveOrderEventsStreamUrl();
}

/** Construye el endpoint SSE a partir del origen HTTP de una instalación. */
export function buildOrderEventsStreamUrl(apiOrigin: string): string {
  const normalizedOrigin = normalizeHttpUrl(apiOrigin);

  if (normalizedOrigin === DEFAULT_ORDER_EVENTS_STREAM_URL) {
    return normalizedOrigin;
  }

  try {
    return new URL(ORDER_EVENTS_STREAM_PATH, normalizedOrigin).toString();
  } catch {
    return DEFAULT_ORDER_EVENTS_STREAM_URL;
  }
}

/** Constante lista para el adaptador que crea la instancia de EventSource. */
export const ORDER_EVENTS_STREAM_URL = resolveOrderEventsStreamUrl();

function readRuntimeStreamUrl(): string | null {
  const runtimeValue = (globalThis as RuntimeOrderEventsConfiguration)[
    RUNTIME_STREAM_URL_KEY
  ];

  return typeof runtimeValue === 'string' ? runtimeValue : null;
}

function normalizeHttpUrl(candidate: string | null): string {
  const value = candidate?.trim();

  if (!value) {
    return DEFAULT_ORDER_EVENTS_STREAM_URL;
  }

  try {
    const parsedUrl = new URL(value, ORDER_EVENTS_API_ORIGIN);
    const isHttp = parsedUrl.protocol === 'http:';
    const isHttps = parsedUrl.protocol === 'https:';

    return isHttp || isHttps
      ? parsedUrl.toString()
      : DEFAULT_ORDER_EVENTS_STREAM_URL;
  } catch {
    return DEFAULT_ORDER_EVENTS_STREAM_URL;
  }
}

export default ORDER_EVENTS_STREAM_URL;