import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import sharp from 'sharp';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 МБ
const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_SHARP_FORMATS = new Set(['jpeg', 'png', 'webp']);

function getS3Client(): S3Client | null {
  if (process.env.STORAGE_DRIVER !== 's3') return null;
  if (!process.env.S3_BUCKET || !process.env.S3_ACCESS_KEY_ID || !process.env.S3_SECRET_ACCESS_KEY) {
    throw new Error('Для S3-хранилища заполните S3_BUCKET, S3_ACCESS_KEY_ID и S3_SECRET_ACCESS_KEY');
  }
  return new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: Boolean(process.env.S3_ENDPOINT),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  });
}

export interface ProcessedUploadResult {
  url: string;
  thumbUrl: string;
  storageKey: string;
  thumbStorageKey: string;
}

export async function processAndStoreImage(
  fileBuffer: Buffer,
  mimeType: string,
  folder: 'products' | 'banners' | 'promotions' = 'products',
  options?: { maxWidth?: number; maxHeight?: number; thumbWidth?: number; thumbHeight?: number }
): Promise<ProcessedUploadResult> {
  if (fileBuffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('Файл превышает допустимый размер 5 МБ. Выберите фото меньшего размера.');
  }

  if (mimeType && !ALLOWED_MIME.has(mimeType.toLowerCase())) {
    throw new Error('Допустимы только фотографии в форматах JPG, PNG или WebP.');
  }

  let metadata: sharp.Metadata;
  try {
    metadata = await sharp(fileBuffer).metadata();
  } catch {
    throw new Error('Не удалось прочитать изображение. Загрузите корректный файл JPG, PNG или WebP.');
  }

  if (!metadata.format || !ALLOWED_SHARP_FORMATS.has(metadata.format)) {
    throw new Error('Допустимы только фотографии в форматах JPG, PNG или WebP.');
  }

  const maxWidth = options?.maxWidth ?? (folder === 'banners' ? 1600 : 1280);
  const maxHeight = options?.maxHeight ?? (folder === 'banners' ? 900 : 1280);
  const thumbWidth = options?.thumbWidth ?? (folder === 'banners' ? 480 : 360);
  const thumbHeight = options?.thumbHeight ?? (folder === 'banners' ? 270 : 360);

  const [mainWebp, thumbWebp] = await Promise.all([
    sharp(fileBuffer)
      .rotate() // учёт ориентации камеры телефона (EXIF)
      .resize(maxWidth, maxHeight, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer(),
    sharp(fileBuffer)
      .rotate()
      .resize(thumbWidth, thumbHeight, { fit: 'cover' })
      .webp({ quality: 76 })
      .toBuffer(),
  ]);

  const id = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const storageKey = `${folder}/${id}.webp`;
  const thumbStorageKey = `${folder}/${id}_thumb.webp`;

  const s3 = getS3Client();
  if (s3) {
    const bucket = process.env.S3_BUCKET!;
    await Promise.all([
      s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: storageKey,
          Body: mainWebp,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        })
      ),
      s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: thumbStorageKey,
          Body: thumbWebp,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        })
      ),
    ]);

    const base = (process.env.S3_PUBLIC_BASE_URL || '').replace(/\/+$/, '');
    return {
      url: `${base}/${storageKey}`,
      thumbUrl: `${base}/${thumbStorageKey}`,
      storageKey,
      thumbStorageKey,
    };
  }

  const uploadsRoot = path.join(process.cwd(), 'public', 'uploads');
  const fullMainPath = path.join(uploadsRoot, storageKey);
  const fullThumbPath = path.join(uploadsRoot, thumbStorageKey);

  await fs.mkdir(path.dirname(fullMainPath), { recursive: true });
  await Promise.all([
    fs.writeFile(fullMainPath, mainWebp),
    fs.writeFile(fullThumbPath, thumbWebp),
  ]);

  return {
    url: `/api/media/${storageKey}`,
    thumbUrl: `/api/media/${thumbStorageKey}`,
    storageKey,
    thumbStorageKey,
  };
}

export async function deleteStoredImagePair(
  storageKey?: string | null,
  thumbStorageKey?: string | null
): Promise<void> {
  const keys = [storageKey, thumbStorageKey].filter(
    (k): k is string => Boolean(k) && !k!.startsWith('demo/')
  );
  if (keys.length === 0) return;

  const s3 = getS3Client();
  if (s3) {
    const bucket = process.env.S3_BUCKET!;
    await Promise.allSettled(
      keys.map((Key) => s3.send(new DeleteObjectCommand({ Bucket: bucket, Key })))
    );
    return;
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  await Promise.allSettled(
    keys.map(async (relKey) => {
      const target = path.resolve(uploadsRoot, relKey);
      if (target.startsWith(uploadsRoot + path.sep)) {
        await fs.unlink(target);
      }
    })
  );
}
