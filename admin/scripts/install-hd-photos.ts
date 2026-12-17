import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { PrismaClient } from '@prisma/client';

const srcDir = 'C:\\Users\\radzh\\.cursor\\projects\\d-AntigravityProjects-Primary-Oil-LLC\\assets';
const siteAssets = path.resolve(__dirname, '..', '..', 'assets');
const demoDir = path.resolve(__dirname, '..', 'public', 'uploads', 'demo');

async function main() {
  fs.mkdirSync(demoDir, { recursive: true });

  const heroSrc = path.join(srcDir, 'hero-industrial-oil.jpg');
  const heroMeta = await sharp(heroSrc).metadata();
  console.log(`Source Hero: ${heroMeta.width}x${heroMeta.height}`);

  // 1. Hero — 2560x1440 Retina 2K master with optical micro-sharpening
  await sharp(heroSrc)
    .resize(2560, 1440, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.65, m1: 0.8, m2: 1.5 })
    .webp({ quality: 95, smartSubsample: true, effort: 6 })
    .toFile(path.join(siteAssets, 'hero-oil.webp'));

  await sharp(heroSrc)
    .resize(2560, 1440, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.65, m1: 0.8, m2: 1.5 })
    .jpeg({ quality: 94, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(path.join(siteAssets, 'hero-oil.jpg'));

  // 2. Warehouse Terminal — 1800x1350 Retina 4:3 master
  const whSrc = path.join(srcDir, 'warehouse-terminal-dushanbe.jpg');
  await sharp(whSrc)
    .resize(1800, 1350, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.65, m1: 0.8, m2: 1.5 })
    .webp({ quality: 95, smartSubsample: true, effort: 6 })
    .toFile(path.join(siteAssets, 'warehouse-drums.webp'));

  await sharp(whSrc)
    .resize(1800, 1350, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.65, m1: 0.8, m2: 1.5 })
    .jpeg({ quality: 94, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(path.join(siteAssets, 'warehouse-drums.jpg'));

  // 3. Promo Banner — 1920x1080 Retina 16:9 master
  const bannerSrc = path.join(srcDir, 'banner-north-sea-drums.jpg');
  await sharp(bannerSrc)
    .resize(1920, 1080, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.6, m1: 0.8, m2: 1.4 })
    .webp({ quality: 95, smartSubsample: true, effort: 6 })
    .toFile(path.join(demoDir, 'banner-north-sea.webp'));

  await sharp(bannerSrc)
    .resize(960, 540, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 92, smartSubsample: true })
    .toFile(path.join(demoDir, 'banner-north-sea_thumb.webp'));

  // 4. All 12 Catalog Studio Packshots — 1400x1050 modal master + 960x720 Retina card master
  const map: Record<string, string[]> = {
    'prod-ns-5w30.jpg': ['north-sea-wave-power-sm-5w-30', 'north-sea-5w30'],
    'prod-ns-10w40.jpg': ['north-sea-wave-power-sl-10w-40', 'north-sea-10w40'],
    'prod-ns-15w40-uhpd.jpg': ['north-sea-tidal-power-uhpd-15w-40', 'north-sea-15w40'],
    'prod-lm-5w40.jpg': ['liqui-moly-optimal-synth-5w-40', 'liqui-moly-5w40'],
    'prod-mobil-0w20.jpg': ['mobil-1-advanced-fuel-economy-0w-20', 'mobil1-0w20'],
    'prod-motul-5w40.jpg': ['motul-8100-x-cess-gen2-5w-40', 'motul-5w40'],
    'prod-ns-atf6.jpg': ['north-sea-atf-power-dexron-vi', 'north-sea-atf-vi'],
    'prod-ns-hlp46.jpg': ['north-sea-hydra-power-hlp-46', 'north-sea-hlp46'],
    'prod-alco-oil-filter-clean.jpg': ['alco-oil-filter-sp-989', 'alco-sp989'],
    'prod-alco-air-filter.jpg': ['alco-air-filter-md-8268', 'alco-md8268'],
    'prod-biaobang-carb.jpg': ['biaobang-carb-throttle-cleaner', 'biaobang-carb'],
    'prod-biaobang-tire.jpg': ['biaobang-tire-foam-cleaner', 'biaobang-tire'],
  };

  for (const [srcFile, bases] of Object.entries(map)) {
    const fullSrc = path.join(srcDir, srcFile);
    for (const base of bases) {
      await sharp(fullSrc)
        .resize(1400, 1050, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
        .sharpen({ sigma: 0.55, m1: 0.7, m2: 1.4 })
        .webp({ quality: 95, smartSubsample: true, effort: 6 })
        .toFile(path.join(demoDir, `${base}.webp`));

      await sharp(fullSrc)
        .resize(960, 720, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
        .sharpen({ sigma: 0.55, m1: 0.7, m2: 1.4 })
        .webp({ quality: 94, smartSubsample: true, effort: 6 })
        .toFile(path.join(demoDir, `${base}_thumb.webp`));
    }
    console.log(`Processed studio packshot: ${srcFile} -> ${bases.join(', ')}`);
  }

  // 5. Update PostgreSQL image URLs with fresh version cache-buster ?v=studio1
  const prisma = new PrismaClient();
  try {
    const imgs = await prisma.productImage.findMany();
    for (const img of imgs) {
      const cleanUrl = `${img.url.split('?')[0]}?v=studio1`;
      const cleanThumb = img.thumbUrl ? `${img.thumbUrl.split('?')[0]}?v=studio1` : null;
      await prisma.productImage.update({
        where: { id: img.id },
        data: { url: cleanUrl, thumbUrl: cleanThumb },
      });
    }

    const banners = await prisma.banner.findMany();
    for (const b of banners) {
      const cleanUrl = `${b.imageUrl.split('?')[0]}?v=studio1`;
      await prisma.banner.update({
        where: { id: b.id },
        data: { imageUrl: cleanUrl },
      });
    }
    console.log(`Updated ${imgs.length} product images and ${banners.length} banner(s) in DB.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
