import { BadGatewayException, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { generateUuidV7 } from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import type { ApiEnv } from '../../config/env.schema';
import { type FileValidationProfile, FileValidationService } from './file-validation.service';

export type StorageVisibility = 'public' | 'private';

export interface UploadValidatedParams {
  buffer: Buffer;
  profile: FileValidationProfile;
  visibility: StorageVisibility;
  category: string;
  eventId?: string;
  maxBytesOverride?: number;
  cacheControl?: string;
}

export interface StoredObjectResult {
  bucket: string;
  key: string;
  visibility: StorageVisibility;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  publicUrl: string | null;
}

/**
 * Object Storage Service (SRS-IF-SW-03, SRS-ERR-10, DEC-SEC-004).
 *
 * - Supports Cloudflare R2 / AWS S3 (Production) and MinIO (Development).
 * - Enforces magic-byte validation via FileValidationService before every upload.
 * - Isolates public assets (`S3_BUCKET_PUBLIC`) from PII / sensitive assets (`S3_BUCKET_PRIVATE`).
 * - Provides `uploadWithRollback` so DB failures never leave orphan objects in storage.
 */
@Injectable()
export class StorageService implements OnModuleDestroy {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: S3Client;
  private readonly publicBucket: string;
  private readonly privateBucket: string;
  private readonly publicBaseUrl: string | null;

  constructor(
    private readonly configService: ConfigService<ApiEnv, true>,
    private readonly fileValidation: FileValidationService,
  ) {
    const endpoint = this.configService.get('S3_ENDPOINT', { infer: true });
    const region = this.configService.get('S3_REGION', { infer: true });
    const accessKeyId = this.configService.get('S3_ACCESS_KEY_ID', { infer: true });
    const secretAccessKey = this.configService.get('S3_SECRET_ACCESS_KEY', { infer: true });
    const forcePathStyle = this.configService.get('S3_FORCE_PATH_STYLE', { infer: true });

    this.publicBucket = this.configService.get('S3_BUCKET_PUBLIC', { infer: true });
    this.privateBucket = this.configService.get('S3_BUCKET_PRIVATE', { infer: true });
    const configuredBaseUrl = this.configService.get('S3_PUBLIC_BASE_URL', { infer: true });
    this.publicBaseUrl = configuredBaseUrl ? configuredBaseUrl.replace(/\/+$/, '') : null;

    this.client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      forcePathStyle,
      credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
    });
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }

  getBucket(visibility: StorageVisibility): string {
    return visibility === 'public' ? this.publicBucket : this.privateBucket;
  }

  buildObjectKey(category: string, extension: string, eventId?: string): string {
    const safeCategory = category.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/+|\/+$/g, '');
    const safeExt = extension.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const fileId = generateUuidV7();
    const prefix = eventId ? `events/${eventId}/${safeCategory}` : `platform/${safeCategory}`;
    return `${prefix}/${fileId}.${safeExt}`;
  }

  buildPublicUrl(key: string): string | null {
    if (!this.publicBaseUrl) return null;
    const cleanKey = key.replace(/^\/+/, '');
    return `${this.publicBaseUrl}/${cleanKey}`;
  }

  extractPublicObjectKey(url: string | null | undefined): string | null {
    const trimmed = url?.trim();
    if (!trimmed) return null;

    if (this.publicBaseUrl && trimmed.startsWith(`${this.publicBaseUrl}/`)) {
      const raw = trimmed.slice(this.publicBaseUrl.length + 1).split(/[?#]/, 1)[0] ?? '';
      try {
        const decoded = decodeURIComponent(raw).replace(/^\/+/, '');
        return decoded || null;
      } catch {
        return null;
      }
    }

    try {
      const parsed = new URL(trimmed);
      const allowedHostnames = new Set(['localhost', '127.0.0.1', 'minio']);
      if (this.publicBaseUrl) {
        try {
          allowedHostnames.add(new URL(this.publicBaseUrl).hostname);
        } catch {
          // ignore malformed publicBaseUrl
        }
      }
      if (!allowedHostnames.has(parsed.hostname)) return null;

      const bucketPrefix = `/${this.publicBucket}/`;
      if (!parsed.pathname.startsWith(bucketPrefix)) return null;

      const rawKey = parsed.pathname.slice(bucketPrefix.length);
      const decoded = decodeURIComponent(rawKey).replace(/^\/+/, '');
      return decoded || null;
    } catch {
      return null;
    }
  }

  async getObjectBuffer(
    key: string,
    visibility: StorageVisibility = 'public',
    maxBytes = 5 * 1024 * 1024,
  ): Promise<Buffer | null> {
    const bucket = this.getBucket(visibility);
    try {
      const res = await this.client.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
        }),
      );
      if (!res.Body) return null;
      if (typeof res.ContentLength === 'number' && res.ContentLength > maxBytes) {
        return null;
      }
      const bytes = await res.Body.transformToByteArray();
      if (bytes.byteLength > maxBytes) return null;
      return Buffer.from(bytes);
    } catch (error) {
      this.logger.warn(
        `Best-effort object read failed (${bucket}/${key}): ${(error as Error).message}`,
      );
      return null;
    }
  }

  async uploadValidatedBuffer(params: UploadValidatedParams): Promise<StoredObjectResult> {
    const meta = await this.fileValidation.validateBuffer(
      params.buffer,
      params.profile,
      params.maxBytesOverride,
    );

    const bucket = this.getBucket(params.visibility);
    const key = this.buildObjectKey(params.category, meta.extension, params.eventId);

    const isPrivateOrPdf = params.visibility === 'private' || meta.mimeType === 'application/pdf';
    const cacheControl =
      params.cacheControl ??
      (params.visibility === 'public'
        ? 'public, max-age=31536000, immutable'
        : 'private, no-store');

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: params.buffer,
          ContentType: meta.mimeType,
          CacheControl: cacheControl,
          ContentDisposition: isPrivateOrPdf ? 'attachment' : 'inline',
        }),
      );
    } catch (error) {
      this.logger.error(
        `Object storage upload failed (${bucket}/${key}): ${(error as Error).message}`,
      );
      throw new BadGatewayException({
        code: ERROR_CODES.EXTERNAL_PROVIDER_ERROR,
        message: 'Failed to upload file to object storage',
      });
    }

    return {
      bucket,
      key,
      visibility: params.visibility,
      mimeType: meta.mimeType,
      extension: meta.extension,
      sizeBytes: meta.sizeBytes,
      publicUrl: params.visibility === 'public' ? this.buildPublicUrl(key) : null,
    };
  }

  /**
   * Upload-before-Commit with Automatic Orphan Cleanup (SRS-ERR-10).
   * If the database commit callback fails, the newly uploaded object is immediately removed.
   */
  async uploadWithRollback<T>(
    params: UploadValidatedParams,
    commitFn: (uploaded: StoredObjectResult) => Promise<T>,
  ): Promise<T> {
    const uploaded = await this.uploadValidatedBuffer(params);
    try {
      return await commitFn(uploaded);
    } catch (error) {
      await this.deleteObjectSafely(uploaded.key, uploaded.visibility);
      throw error;
    }
  }

  async getPresignedDownloadUrl(
    key: string,
    visibility: StorageVisibility = 'private',
    expiresInSeconds = 300,
  ): Promise<string> {
    const safeTtl = Math.min(Math.max(30, expiresInSeconds), 3600);
    const bucket = this.getBucket(visibility);

    try {
      return await getSignedUrl(
        this.client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
        }),
        { expiresIn: safeTtl },
      );
    } catch (error) {
      this.logger.error(
        `Failed to generate presigned URL (${bucket}/${key}): ${(error as Error).message}`,
      );
      throw new BadGatewayException({
        code: ERROR_CODES.EXTERNAL_PROVIDER_ERROR,
        message: 'Failed to generate download URL',
      });
    }
  }

  async deleteObjectSafely(key: string, visibility: StorageVisibility): Promise<void> {
    const bucket = this.getBucket(visibility);
    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: key,
        }),
      );
    } catch (error) {
      this.logger.warn(
        `Best-effort object deletion failed (${bucket}/${key}): ${(error as Error).message}`,
      );
    }
  }
}
