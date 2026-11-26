import path from 'path';
import sharp from 'sharp';

async function main() {
  const src = path.resolve(process.cwd(), '..', 'assets', 'logoil.webp');
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const out = Buffer.from(data);

  const lowDist = 10;
  const highDist = 36;
  const rowInk: number[] = new Array(height).fill(0);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const dr = 255 - r;
      const dg = 255 - g;
      const db = 255 - b;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= lowDist) {
        out[i + 3] = 0;
        continue;
      }

      if (dist < highDist) {
        const a = (dist - lowDist) / (highDist - lowDist);
        const inv = Math.max(0.3, a);
        out[i] = Math.min(255, Math.max(0, Math.round(255 - dr / inv)));
        out[i + 1] = Math.min(255, Math.max(0, Math.round(255 - dg / inv)));
        out[i + 2] = Math.min(255, Math.max(0, Math.round(255 - db / inv)));
        out[i + 3] = Math.round(a * 255);
      } else {
        out[i + 3] = 255;
      }

      if (out[i + 3] > 28) rowInk[y] += 1;
    }
  }

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    if (rowInk[y] < 12) continue;
    for (let x = 0; x < width; x++) {
      const a = out[(y * width + x) * channels + 3];
      if (a < 28) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  // The wordmark starts after the first wide empty band under the symbol.
  let gapStart = -1;
  let gapEnd = -1;
  let run = 0;
  for (let y = Math.floor(height * 0.35); y < height; y++) {
    if (rowInk[y] < 8) {
      if (run === 0) gapStart = y;
      run += 1;
      if (run >= 14) {
        gapEnd = y;
        break;
      }
    } else {
      run = 0;
      gapStart = -1;
    }
  }

  const symbolBottom = gapStart > 0 ? gapStart - 1 : Math.floor(height * 0.62);
  console.log('bounds', { minX, minY, maxX, maxY, gapStart, gapEnd, symbolBottom, width, height });

  const pad = 8;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.min(width - left, maxX - left + pad + 1);
  const cropH = Math.min(height - top, symbolBottom - top + pad);

  const mark = await sharp(out, { raw: { width, height, channels } })
    .extract({ left, top, width: cropW, height: cropH })
    .webp({ quality: 96, alphaQuality: 100 })
    .toBuffer();

  const outPath = path.resolve(process.cwd(), '..', 'assets', 'logo-mark.webp');
  const publicPath = path.resolve(process.cwd(), 'public', 'logo-mark.webp');
  await sharp(mark).toFile(outPath);
  await sharp(mark).toFile(publicPath);

  const meta = await sharp(mark).metadata();
  const preview = path.resolve(process.cwd(), '..', 'assets', 'logo-mark-preview.webp');
  await sharp({
    create: {
      width: (meta.width || 400) + 48,
      height: (meta.height || 300) + 48,
      channels: 4,
      background: '#ffffff',
    },
  })
    .composite([{ input: mark, gravity: 'centre' }])
    .webp({ quality: 94 })
    .toFile(preview);

  console.log('wrote mark', meta.width, meta.height);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
