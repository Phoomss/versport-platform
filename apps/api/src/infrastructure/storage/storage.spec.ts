import { BadGatewayException, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { ApiEnv } from '../../config/env.schema';
import { FileValidationService } from './file-validation.service';
import { StorageService } from './storage.service';

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(async () => 'https://minio.local/presigned-download'),
}));

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const VALID_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const VALID_WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP'),
  Buffer.from('VP8 '),
]);
const VALID_PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');

describe('StorageModule (SRS-IF-SW-03, SRS-ERR-10, DEC-SEC-004)', () => {
  let fileValidation: FileValidationService;
  let storageService: StorageService;
  let sendSpy: jest.SpyInstance;

  beforeEach(() => {
    fileValidation = new FileValidationService();
    const configService = {
      get: jest.fn((key: keyof ApiEnv) => {
        const values: Partial<Record<keyof ApiEnv, unknown>> = {
          S3_ENDPOINT: 'http://localhost:9000',
          S3_REGION: 'auto',
          S3_ACCESS_KEY_ID: 'minioadmin',
          S3_SECRET_ACCESS_KEY: 'minioadmin',
          S3_BUCKET_PUBLIC: 'versport-public',
          S3_BUCKET_PRIVATE: 'versport-private',
          S3_PUBLIC_BASE_URL: 'http://localhost:9000/versport-public',
          S3_FORCE_PATH_STYLE: true,
        };
        return values[key];
      }),
    } as unknown as ConfigService<ApiEnv, true>;

    storageService = new StorageService(configService, fileValidation);
    sendSpy = jest.spyOn(S3Client.prototype, 'send').mockResolvedValue({} as never);
  });

  afterEach(() => {
    storageService.onModuleDestroy();
    jest.restoreAllMocks();
  });

  describe('FileValidationService (Magic Bytes)', () => {
    it('accepts valid PNG, JPEG, WebP for image profile and PDF for pdf/evidence profiles', async () => {
      await expect(fileValidation.validateBuffer(VALID_PNG, 'image')).resolves.toMatchObject({
        mimeType: 'image/png',
        extension: 'png',
      });
      await expect(fileValidation.validateBuffer(VALID_JPEG, 'image')).resolves.toMatchObject({
        mimeType: 'image/jpeg',
        extension: 'jpg',
      });
      await expect(fileValidation.validateBuffer(VALID_WEBP, 'image')).resolves.toMatchObject({
        mimeType: 'image/webp',
        extension: 'webp',
      });
      await expect(fileValidation.validateBuffer(VALID_PDF, 'pdf')).resolves.toMatchObject({
        mimeType: 'application/pdf',
        extension: 'pdf',
      });
      await expect(fileValidation.validateBuffer(VALID_PDF, 'evidence')).resolves.toMatchObject({
        mimeType: 'application/pdf',
        extension: 'pdf',
      });
    });

    it('rejects empty files, oversized files, spoofed SVG/HTML, executables, and mismatched profiles', async () => {
      await expect(fileValidation.validateBuffer(Buffer.alloc(0), 'image')).rejects.toThrow(
        UnprocessableEntityException,
      );

      // Oversized (> 2MB)
      const oversizedPng = Buffer.concat([VALID_PNG, Buffer.alloc(2 * 1024 * 1024 + 10)]);
      await expect(fileValidation.validateBuffer(oversizedPng, 'image')).rejects.toThrow(
        UnprocessableEntityException,
      );

      // Spoofed SVG disguised as image
      const svgPayload = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
      );
      await expect(fileValidation.validateBuffer(svgPayload, 'image')).rejects.toThrow(
        UnprocessableEntityException,
      );

      // Spoofed HTML
      const htmlPayload = Buffer.from('<!DOCTYPE html><html><script>alert(1)</script></html>');
      await expect(fileValidation.validateBuffer(htmlPayload, 'evidence')).rejects.toThrow(
        UnprocessableEntityException,
      );

      // Random executable bytes (ELF header)
      const elfPayload = Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]);
      await expect(fileValidation.validateBuffer(elfPayload, 'image')).rejects.toThrow(
        UnprocessableEntityException,
      );

      // PDF rejected under `image` profile
      await expect(fileValidation.validateBuffer(VALID_PDF, 'image')).rejects.toThrow(
        UnprocessableEntityException,
      );
    });
  });

  describe('StorageService (S3/R2/MinIO + Rollback)', () => {
    it('uploads validated public and private buffers with isolated buckets and headers', async () => {
      const pubRes = await storageService.uploadValidatedBuffer({
        buffer: VALID_PNG,
        profile: 'image',
        visibility: 'public',
        category: 'logos',
        eventId: 'evt-123',
      });

      expect(pubRes.bucket).toBe('versport-public');
      expect(pubRes.key).toMatch(/^events\/evt-123\/logos\/.+\.png$/);
      expect(pubRes.publicUrl).toBe(`http://localhost:9000/versport-public/${pubRes.key}`);
      expect(sendSpy).toHaveBeenCalledWith(expect.any(PutObjectCommand));

      const privRes = await storageService.uploadValidatedBuffer({
        buffer: VALID_PDF,
        profile: 'evidence',
        visibility: 'private',
        category: 'disputes',
        eventId: 'evt-123',
      });

      expect(privRes.bucket).toBe('versport-private');
      expect(privRes.publicUrl).toBeNull();
    });

    it('cleans up orphan objects automatically when DB commit fails in uploadWithRollback (SRS-ERR-10)', async () => {
      await expect(
        storageService.uploadWithRollback(
          {
            buffer: VALID_PNG,
            profile: 'image',
            visibility: 'private',
            category: 'athletes',
            eventId: 'evt-123',
          },
          async () => {
            throw new Error('DB unique constraint failed');
          },
        ),
      ).rejects.toThrow('DB unique constraint failed');

      expect(sendSpy).toHaveBeenCalledTimes(2);
      expect(sendSpy.mock.calls[0]?.[0]).toBeInstanceOf(PutObjectCommand);
      expect(sendSpy.mock.calls[1]?.[0]).toBeInstanceOf(DeleteObjectCommand);
    });

    it('generates short-lived presigned download URLs and wraps S3 errors as 502', async () => {
      const url = await storageService.getPresignedDownloadUrl('events/evt-1/athletes/a.png');
      expect(url).toBe('https://minio.local/presigned-download');
      expect(getSignedUrl).toHaveBeenCalled();

      sendSpy.mockRejectedValueOnce(new Error('MinIO unreachable'));
      await expect(
        storageService.uploadValidatedBuffer({
          buffer: VALID_PNG,
          profile: 'image',
          visibility: 'public',
          category: 'logos',
        }),
      ).rejects.toThrow(BadGatewayException);
    });
  });
});
