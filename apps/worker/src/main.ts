import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';

/**
 * Standalone NestJS Worker Bootstrap (CR-001)
 * Runs BullMQ processors and @nestjs/schedule cron jobs without exposing an HTTP server.
 */
async function bootstrap(): Promise<void> {
  const logger = new Logger('WorkerBootstrap');
  const app = await NestFactory.createApplicationContext(WorkerModule);
  app.enableShutdownHooks();
  logger.log('Versport Standalone Worker started successfully.');
}

bootstrap();
