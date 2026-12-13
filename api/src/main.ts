import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;

function resolvePort(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return DEFAULT_PORT;
  }

  const parsed = Number(rawValue);

  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535
    ? parsed
    : DEFAULT_PORT;
}

export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('OrderEventsApi');

  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Last-Event-ID',
  });
  app.enableShutdownHooks();

  const port = resolvePort(process.env.PORT);

  await app.listen(port, '0.0.0.0');

  logger.log(`Order events API listening on http://localhost:${port}`);
}

void bootstrap().catch((error: unknown) => {
  const reason =
    error instanceof Error ? error.stack ?? error.message : String(error);

  console.error(`Order events API could not start: ${reason}`);
  process.exitCode = 1;
});