#!/usr/bin/env node
/**
 * Idempotent MinIO bucket initializer.
 * Waits for MinIO readiness, ensures public & private buckets exist,
 * and configures public-read policy on the public bucket.
 *
 * Runs both inside the api Docker image (mounted at /app/infra/minio) and on
 * the host for local dev (`pnpm infra:init`). In both cases @aws-sdk/client-s3
 * is resolved from apps/api relative to this file.
 */
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Load root .env when present (host dev). Existing env vars are never overridden,
// so Docker Compose `environment:` values still take precedence.
const envFile = resolve(repoRoot, '.env');
if (existsSync(envFile) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envFile);
}

const require = createRequire(resolve(repoRoot, 'apps', 'api', 'package.json'));
const {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  S3Client,
} = require('@aws-sdk/client-s3');

const endpoint = (process.env.S3_ENDPOINT || 'http://minio:9000').replace(/\/+$/, '');
const region = process.env.S3_REGION || 'auto';
const accessKeyId = process.env.S3_ACCESS_KEY_ID || 'minioadmin';
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || 'minioadmin_change_me';
const publicBucket = process.env.S3_BUCKET_PUBLIC || 'versport-public';
const privateBucket = process.env.S3_BUCKET_PRIVATE || 'versport-private';

async function waitForMinio(maxAttempts = 30, delayMs = 1000) {
  const healthUrl = `${endpoint}/minio/health/live`;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(healthUrl);
      if (response.ok) {
        console.log(`[minio-init] MinIO is ready at ${endpoint}`);
        return;
      }
    } catch {
      // Retry while MinIO boots
    }
    console.log(`[minio-init] Waiting for MinIO (${attempt}/${maxAttempts})...`);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw new Error(`MinIO did not become ready at ${healthUrl} after ${maxAttempts} attempts`);
}

async function ensureBucket(client, bucketName) {
  try {
    await client.send(new HeadBucketCommand({ Bucket: bucketName }));
    console.log(`[minio-init] Bucket already exists: ${bucketName}`);
  } catch (error) {
    const status = error?.$metadata?.httpStatusCode;
    if (status === 404 || error?.name === 'NotFound' || error?.name === 'NoSuchBucket') {
      await client.send(new CreateBucketCommand({ Bucket: bucketName }));
      console.log(`[minio-init] Created bucket: ${bucketName}`);
    } else {
      throw error;
    }
  }
}

async function ensurePublicReadPolicy(client, bucketName) {
  const policy = {
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${bucketName}/*`],
      },
    ],
  };

  await client.send(
    new PutBucketPolicyCommand({
      Bucket: bucketName,
      Policy: JSON.stringify(policy),
    }),
  );
  console.log(`[minio-init] Applied public-read policy to bucket: ${bucketName}`);
}

async function main() {
  await waitForMinio();

  const client = new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  await ensureBucket(client, publicBucket);
  await ensurePublicReadPolicy(client, publicBucket);
  await ensureBucket(client, privateBucket);

  client.destroy();
  console.log('[minio-init] Bucket initialization complete.');
}

main().catch((error) => {
  console.error('[minio-init] Failed:', error);
  process.exit(1);
});
