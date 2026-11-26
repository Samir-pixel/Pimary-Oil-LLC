import path from 'path';
import sharp from 'sharp';

async function main() {
  const src = path.resolve(process.cwd(), '..', 'assets', 'logoil.webp');
  const meta = await sharp(src).metadata();
  console.log('size', meta.width, meta.height);

  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  const rowInk: number[] = new Array(height).fill(0);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      const whiteFringe = min > 186 && sat < 0.14;
      if (whiteFringe) {
        const fade = min > 228 ? 0 : Math.round(((228 - min) / 42) * 255);
        data[i + 3] = fade;
        if (fade === 0) continue;
      }
      rowInk[y] += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  console.log('bounds', { minX, minY, maxX, maxY });

  const gaps: number[] = [];
  for (let y = minY; y <= maxY; y++) {
    if (rowInk[y] < 8) gaps.push(y);
  }
  console.log('gap rows sample', gaps.slice(0, 40), 'count', gaps.length);

  const outDir = path.resolve(process.cwd(), '..', 'assets');
  const publicDir = path.resolve(process.cwd(), 'public');

  const full = await sharp(data, { raw: { width, height, channels } })
    .extract({
      left: Math.max(0, minX - 8),
      top: Math.max(0, minY - 8),
      width: Math.min(width - Math.max(0, minX - 8), maxX - minX + 17),
      height: Math.min(height - Math.max(0, minY - 8), maxY - minY + 17),
    })
    .webp({ quality: 92, alphaQuality: 100 })
    .toBuffer();

  await sharp(full).toFile(path.join(outDir, 'logo-full.webp'));
  await sharp(full).toFile(path.join(publicDir, 'logo-full.webp'));

  const markTop = Math.max(0, minY - 8);
  const markBottom = 600;
  const mark = await sharp(data, { raw: { width, height, channels } })
    .extract({
      left: Math.max(0, minX - 8),
      top: markTop,
      width: Math.min(width - Math.max(0, minX - 8), maxX - minX + 17),
      height: markBottom - markTop,
    })
    .webp({ quality: 92, alphaQuality: 100 })
    .toBuffer();

  await sharp(mark).toFile(path.join(outDir, 'logo-mark.webp'));
  await sharp(mark).toFile(path.join(publicDir, 'logo-mark.webp'));

  const markMeta = await sharp(mark).metadata();
  await sharp({
    create: {
      width: (markMeta.width || 400) + 80,
      height: (markMeta.height || 400) + 80,
      channels: 4,
      background: '#0A0C0F',
    },
  })
    .composite([{ input: mark, gravity: 'centre' }])
    .webp({ quality: 90 })
    .toFile(path.join(outDir, 'logo-mark-on-dark.webp'));

  console.log('wrote mark', markMeta.width, markMeta.height);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
