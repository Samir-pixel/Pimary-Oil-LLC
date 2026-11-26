import path from 'path';
import sharp from 'sharp';

async function main() {
  const src = 'C:\\Users\\radzh\\.cursor\\projects\\d-AntigravityProjects-Primary-Oil-LLC\\assets\\primary-oil-logo-dark.jpg';
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  // Sample average corner background color
  const samples = [
    [4, 4],
    [width - 5, 4],
    [4, height - 5],
    [width - 5, height - 5],
    [Math.floor(width / 2), 4],
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const [sx, sy] of samples) {
    const idx = (sy * width + sx) * channels;
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR /= samples.length;
  bgG /= samples.length;
  bgB /= samples.length;
  console.log('bg color', Math.round(bgR), Math.round(bgG), Math.round(bgB));

  const out = Buffer.from(data);
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  // Smooth Euclidean distance from the uniform navy background.
  // Because foreground elements are white, silver-grey, and warm gold,
  // anything close to the dark navy background is pure background or edge anti-aliasing.
  const lowDist = 14;
  const highDist = 52;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= lowDist) {
        out[i + 3] = 0;
        continue;
      }

      if (dist < highDist) {
        const a = (dist - lowDist) / (highDist - lowDist);
        // Un-premultiply color slightly against bg so semi-transparent edges stay clean on #102033
        const inv = Math.max(0.25, a);
        out[i] = Math.min(255, Math.max(0, Math.round(bgR + dr / inv)));
        out[i + 1] = Math.min(255, Math.max(0, Math.round(bgG + dg / inv)));
        out[i + 2] = Math.min(255, Math.max(0, Math.round(bgB + db / inv)));
        out[i + 3] = Math.round(a * 255);
      } else {
        out[i + 3] = 255;
      }

      if (out[i + 3] > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 8;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.min(width - left, maxX - left + pad + 1);
  const cropH = Math.min(height - top, maxY - top + pad + 1);

  const transparent = await sharp(out, { raw: { width, height, channels } })
    .extract({ left, top, width: cropW, height: cropH })
    .webp({ quality: 96, alphaQuality: 100 })
    .toBuffer();

  const outPath = path.resolve(process.cwd(), '..', 'assets', 'logo-full-dark.webp');
  await sharp(transparent).toFile(outPath);

  const meta = await sharp(transparent).metadata();
  const preview = path.resolve(process.cwd(), '..', 'assets', 'logo-full-dark-preview.webp');
  await sharp({
    create: {
      width: (meta.width || 400) + 80,
      height: (meta.height || 400) + 80,
      channels: 4,
      background: '#102033',
    },
  })
    .composite([{ input: transparent, gravity: 'centre' }])
    .webp({ quality: 94 })
    .toFile(preview);

  console.log('wrote', outPath, meta.width, meta.height);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
