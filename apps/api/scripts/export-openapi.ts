import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { AppModule } from '../src/app.module';
import { TenantPrismaService } from '../src/infrastructure/database/tenant-prisma.service';
import { RedisService } from '../src/infrastructure/redis/redis.service';

/**
 * Exports the live NestJS OpenAPI 3.1 contract to `docs/documentation/backend/openapi.json`
 * without requiring live PostgreSQL or Redis connections (Phase 4 — T08, NFR-07).
 */
async function exportOpenApi(): Promise<void> {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL ??= 'postgresql://versport:versport@localhost:5432/versport';
  process.env.REDIS_URL ??= 'redis://localhost:6379';
  process.env.JWT_ACCESS_SECRET ??= 'openapi-export-access-secret-1234567890';
  process.env.JWT_REFRESH_SECRET ??= 'openapi-export-refresh-secret-1234567890';
  process.env.MFA_ENCRYPTION_KEY ??=
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  process.env.E_ID_JWT_SECRET ??= 'openapi-export-eid-secret-1234567890';
  process.env.S3_ACCESS_KEY_ID ??= 'minioadmin';
  process.env.S3_SECRET_ACCESS_KEY ??= 'minioadmin';

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn'],
    abortOnError: false,
  });
  app.setGlobalPrefix('api/v1', {
    exclude: ['health', 'metrics', 'obs/overlay/:token', 'verify/:verify_code'],
  });

  // Ensure external clients stay disconnected during metadata-only extraction
  const prisma = app.get(TenantPrismaService, { strict: false });
  const redis = app.get(RedisService, { strict: false });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Versport API')
    .setDescription(
      'Central Sports Competition Management System — OpenAPI 3.1 Contract (SRS v1.1.0 / CR-001)',
    )
    .setVersion('1.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const outPath = resolve(__dirname, '../../../docs/documentation/backend/openapi.json');
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');

  const pathCount = Object.keys(document.paths).length;
  console.log(`Exported OpenAPI contract (${pathCount} paths) -> ${outPath}`);

  await prisma?.onModuleDestroy?.().catch(() => undefined);
  await redis?.onModuleDestroy?.().catch(() => undefined);
  await app.close();
  process.exit(0);
}

exportOpenApi().catch((err) => {
  console.error('Failed to export OpenAPI document:', err);
  process.exit(1);
});
