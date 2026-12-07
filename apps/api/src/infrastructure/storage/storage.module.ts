import { Global, Module } from '@nestjs/common';

/**
 * Object Storage Module (SRS-IF-SW-03):
 * Uses @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner for
 * Cloudflare R2 / AWS S3 (Production) and MinIO (Development).
 */
@Global()
@Module({})
export class StorageModule {}
