import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { RequestIdInterceptor } from './common/interceptors';
import { initSentryIfConfigured } from './infrastructure/observability/sentry.init';
import { RedisIoAdapter } from './modules/realtime/adapters/redis-io.adapter';

async function bootstrap(): Promise<void> {
  initSentryIfConfigured();

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true,
  });

  const logger = app.get(Logger);
  app.useLogger(logger);
  app.use(helmet());
  app.use(cookieParser());

  const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim());

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-CSRF-Token',
      'Idempotency-Key',
      'X-Request-Id',
    ],
  });

  const redisIoAdapter = new RedisIoAdapter(app, corsOrigins);
  if (process.env.REDIS_URL && process.env.NODE_ENV !== 'test') {
    try {
      await redisIoAdapter.connectToRedis(process.env.REDIS_URL);
    } catch (error) {
      logger.warn(
        `RedisIoAdapter failed to connect; falling back to single-node Socket.IO adapter: ${
          (error as Error).message
        }`,
      );
    }
  }
  app.useWebSocketAdapter(redisIoAdapter);

  app.setGlobalPrefix('api/v1', {
    exclude: ['health', 'metrics', 'obs/overlay/:token', 'verify/:verify_code'],
  });

  app.useGlobalInterceptors(new RequestIdInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());

  if (process.env.NODE_ENV !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Versport API')
      .setDescription('Central Sports Competition Management System — OpenAPI 3.1 (SRS v1.1.0)')
      .setVersion('1.1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port);
}

bootstrap();
