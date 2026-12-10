import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';
import sharp from 'sharp';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

export interface MediaCompressionJobData {
  eventId: string;
  sourceBucket: string;
  sourceKey: string;
  targetBucket: string;
  targetKey: string;
  targetTable: 'events' | 'teams' | 'news' | 'media_assets' | 'athletes' | 'venues' | 'sports';
  targetId: string;
  targetColumn: string;
  maxSizeKb?: number;
}

/**
 * Media Image Processor (SRS-IF-SW-03, NFR-02, FR-01.2, FR-02.2).
 * Downloads uploaded source image (<= 2MB) from S3/R2/MinIO, converts and compresses to
 * WebP <= 300KB using `sharp`, uploads the optimized WebP, updates the owning tenant row,
 * and cleans up the original unoptimized source object.
 */
@Processor(QUEUE_NAMES.MEDIA)
export class MediaProcessor extends WorkerHost implements OnModuleDestroy {
  private readonly logger = new Logger(MediaProcessor.name);
  private readonly s3Client: S3Client;
  private readonly publicBucket: string;
  private readonly publicBaseUrl: string | null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: WorkerPrismaService,
  ) {
    super();

    const endpoint = this.configService.get<string>('S3_ENDPOINT');
    const region = this.configService.get<string>('S3_REGION', 'auto');
    const accessKeyId = this.configService.get<string>('S3_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('S3_SECRET_ACCESS_KEY');
    const forcePathStyle =
      String(this.configService.get<string>('S3_FORCE_PATH_STYLE', 'true')).toLowerCase() ===
      'true';

    this.publicBucket = this.configService.get<string>('S3_BUCKET_PUBLIC', 'versport-public');
    const configuredBaseUrl = this.configService.get<string>('S3_PUBLIC_BASE_URL');
    this.publicBaseUrl = configuredBaseUrl ? configuredBaseUrl.replace(/\/+$/, '') : null;

    this.s3Client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      forcePathStyle,
      credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
    });
  }

  onModuleDestroy(): void {
    this.s3Client.destroy();
  }

  async process(job: Job<MediaCompressionJobData>): Promise<void> {
    const data = job.data;
    const maxBytes = (data.maxSizeKb ?? 300) * 1024;

    const sourceBuffer = await this.downloadObject(data.sourceBucket, data.sourceKey);
    const webpBuffer = await this.compressToWebp(sourceBuffer, maxBytes);

    const isPublic = data.targetBucket === this.publicBucket;
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: data.targetBucket,
        Key: data.targetKey,
        Body: webpBuffer,
        ContentType: 'image/webp',
        CacheControl: isPublic ? 'public, max-age=31536000, immutable' : 'private, no-store',
        ContentDisposition: isPublic ? 'inline' : 'attachment',
      }),
    );

    const storedUrl =
      isPublic && this.publicBaseUrl
        ? `${this.publicBaseUrl}/${data.targetKey.replace(/^\/+/, '')}`
        : data.targetKey;

    await this.updateOwningRecord(data, storedUrl, webpBuffer.length);

    if (data.sourceKey !== data.targetKey || data.sourceBucket !== data.targetBucket) {
      await this.s3Client
        .send(
          new DeleteObjectCommand({
            Bucket: data.sourceBucket,
            Key: data.sourceKey,
          }),
        )
        .catch((err: Error) => {
          this.logger.warn(
            `Failed to delete original source image ${data.sourceKey}: ${err.message}`,
          );
        });
    }

    this.logger.log(
      `Compressed ${data.sourceKey} -> ${data.targetKey} (${Math.ceil(webpBuffer.length / 1024)}KB WebP)`,
    );
  }

  async compressToWebp(inputBuffer: Buffer, maxBytes: number): Promise<Buffer> {
    const qualitySteps = [82, 70, 58, 45, 35];
    let currentWidth: number | undefined = 1920;

    for (let pass = 0; pass < 3; pass += 1) {
      for (const quality of qualitySteps) {
        const output = await sharp(inputBuffer)
          .rotate()
          .resize({ width: currentWidth, withoutEnlargement: true })
          .webp({ quality, effort: 4 })
          .toBuffer();

        if (output.length <= maxBytes) {
          return output;
        }
      }
      currentWidth = Math.floor((currentWidth ?? 1920) * 0.65);
    }

    return sharp(inputBuffer)
      .rotate()
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 30, effort: 4 })
      .toBuffer();
  }

  private async downloadObject(bucket: string, key: string): Promise<Buffer> {
    const response = await this.s3Client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );

    if (!response.Body) {
      throw new Error(`Empty object body for ${bucket}/${key}`);
    }

    const bytes = await response.Body.transformToByteArray();
    return Buffer.from(bytes);
  }

  private async updateOwningRecord(
    data: MediaCompressionJobData,
    url: string,
    sizeBytes: number,
  ): Promise<void> {
    await this.prisma.withTenant(data.eventId, async (tx) => {
      switch (data.targetTable) {
        case 'events': {
          if (data.targetColumn === 'logo_url') {
            await tx.event.update({ where: { id: data.targetId }, data: { logoUrl: url } });
          } else if (data.targetColumn === 'hero_banner_url') {
            await tx.event.update({ where: { id: data.targetId }, data: { heroBannerUrl: url } });
          } else if (data.targetColumn === 'favicon_url') {
            await tx.event.update({ where: { id: data.targetId }, data: { faviconUrl: url } });
          }
          break;
        }
        case 'venues': {
          await tx.venue.update({ where: { id: data.targetId }, data: { mapImageUrl: url } });
          break;
        }
        case 'sports': {
          await tx.sport.update({ where: { id: data.targetId }, data: { coverImage: url } });
          break;
        }
        case 'teams': {
          await tx.team.update({ where: { id: data.targetId }, data: { logoUrl: url } });
          break;
        }
        case 'news': {
          await tx.news.update({ where: { id: data.targetId }, data: { coverImage: url } });
          break;
        }
        case 'athletes': {
          await tx.athlete.update({ where: { id: data.targetId }, data: { photoUrl: url } });
          break;
        }
        case 'media_assets': {
          await tx.mediaAsset.update({
            where: { id: data.targetId },
            data: { fileUrl: url, mimeType: 'image/webp', fileSizeBytes: sizeBytes },
          });
          break;
        }
      }
    });
  }
}
