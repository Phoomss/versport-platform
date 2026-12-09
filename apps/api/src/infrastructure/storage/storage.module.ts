import { Global, Module } from '@nestjs/common';
import { FileValidationService } from './file-validation.service';
import { StorageService } from './storage.service';

/**
 * Object Storage Module (SRS-IF-SW-03, SRS-ERR-10, DEC-SEC-004):
 * Uses @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner for
 * Cloudflare R2 / AWS S3 (Production) and MinIO (Development) with Magic Bytes checks.
 */
@Global()
@Module({
  providers: [FileValidationService, StorageService],
  exports: [FileValidationService, StorageService],
})
export class StorageModule {}
