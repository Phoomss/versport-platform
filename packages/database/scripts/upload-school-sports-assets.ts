import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { schoolAssets } from '../prisma/school-sports-data.js';

async function upload() {
  if (process.env.SEED_SCHOOL_SPORTS !== 'true' || process.env.NODE_ENV === 'production') {
    throw new Error('Asset upload requires explicit local School Sports opt-in.');
  }
  const configuredEndpoint = process.env.S3_ENDPOINT;
  const bucket = process.env.S3_BUCKET_PUBLIC;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!configuredEndpoint || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      'Configure the local public object store before uploading School Sports assets.',
    );
  }
  const endpoint = new URL(configuredEndpoint);
  if (!['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)) {
    throw new Error('The School Sports uploader requires a loopback object store.');
  }
  const require = createRequire(new URL('../../../apps/api/package.json', import.meta.url));
  const {
    S3Client,
    PutObjectCommand,
  }: typeof import('@aws-sdk/client-s3') = require('@aws-sdk/client-s3');
  const s3 = new S3Client({
    endpoint: endpoint.href,
    region: process.env.S3_REGION ?? 'auto',
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
  try {
    for (const asset of [schoolAssets.banner, ...schoolAssets.teams]) {
      const body = await readFile(
        new URL(`../../../apps/web/public/${asset.path}`, import.meta.url),
      );
      try {
        await s3.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: asset.key,
            Body: body,
            IfNoneMatch: '*',
            ContentType: asset.path.endsWith('.webp') ? 'image/webp' : 'image/png',
          }),
        );
      } catch (cause) {
        if (!(cause instanceof Error) || cause.name !== 'PreconditionFailed') throw cause;
      }
    }
  } finally {
    s3.destroy();
  }
  console.log('[seed] School Sports public assets are available.');
}

upload().catch((error: unknown) => {
  console.error(
    '[seed] Asset upload failed.',
    error instanceof Error ? error.name : 'UnknownError',
  );
  process.exitCode = 1;
});
