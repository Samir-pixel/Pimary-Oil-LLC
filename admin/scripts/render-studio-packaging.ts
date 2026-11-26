import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';
import { PrismaClient } from '@prisma/client';

interface IndexTileSpec {
  slug: string;
  code: string;
  brand: string;
  index: string;
  unit: string;
  accent: string;
  dark?: boolean;
}

const TILES: IndexTileSpec[] = [
  {
    slug: 'north-sea-wave-power-sm-5w-30',
    code: 'NL · 01',
    brand: 'NORTH SEA',
    index: '5W-30',
    unit: 'SAE SYNTHETIC',
    accent: '#D89B22',
  },
  {
    slug: 'north-sea-wave-power-sl-10w-40',
    code: 'NL · 02',
    brand: 'NORTH SEA',
    index: '10W-40',
    unit: 'SAE SEMI-SYNTH',
    accent: '#0284C7',
  },
  {
    slug: 'north-sea-tidal-power-uhpd-15w-40',
    code: 'NL · 03',
    brand: 'NORTH SEA · 200L',
    index: '15W-40',
    unit: 'UHPD HEAVY DIESEL',
    accent: '#D89B22',
    dark: true,
  },
  {
    slug: 'liqui-moly-optimal-synth-5w-40',
    code: 'DE · 04',
    brand: 'LIQUI MOLY',
    index: '5W-40',
    unit: 'HC-SYNTHESE',
    accent: '#DC2626',
  },
  {
    slug: 'mobil-1-advanced-fuel-economy-0w-20',
    code: 'US · 05',
    brand: 'MOBIL 1',
    index: '0W-20',
    unit: 'HYBRID SPEC',
    accent: '#16A34A',
  },
  {
    slug: 'motul-8100-x-cess-gen2-5w-40',
    code: 'FR · 06',
    brand: 'MOTUL 8100',
    index: '5W-40',
    unit: '100% SYNTHETIC',
    accent: '#BE123C',
  },
  {
    slug: 'north-sea-atf-power-dexron-vi',
    code: 'NL · 07',
    brand: 'NORTH SEA',
    index: 'ATF VI',
    unit: 'DEXRON VI FLUID',
    accent: '#E11D48',
  },
  {
    slug: 'north-sea-hydra-power-hlp-46',
    code: 'NL · 08',
    brand: 'NORTH SEA · 200L',
    index: 'VG 46',
    unit: 'ISO HLP HYDRAULIC',
    accent: '#0EA5E9',
    dark: true,
  },
  {
    slug: 'alco-oil-filter-sp-989',
    code: 'EU · 09',
    brand: 'ALCO FILTERS',
    index: 'SP-989',
    unit: 'OIL FILTRATION',
    accent: '#B91C1C',
  },
  {
    slug: 'alco-air-filter-md-8268',
    code: 'EU · 10',
    brand: 'ALCO FILTERS',
    index: 'MD-8268',
    unit: 'AIR FILTRATION',
    accent: '#EA580C',
  },
  {
    slug: 'biaobang-carb-throttle-cleaner',
    code: 'CN · 11',
    brand: 'BIAOBANG',
    index: '450 ML',
    unit: 'THROTTLE SOLVENT',
    accent: '#DC2626',
  },
  {
    slug: 'biaobang-tire-foam-cleaner',
    code: 'CN · 12',
    brand: 'BIAOBANG',
    index: '450 ML',
    unit: 'FOAM CARE',
    accent: '#D89B22',
    dark: true,
  },
];

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSwissTile(t: IndexTileSpec): string {
  const bg = t.dark ? '#0D1015' : '#F3F3F0';
  const frame = t.dark ? '#232933' : '#DCDCD6';
  const fg = t.dark ? '#F8FAFC' : '#0F1318';
  const muted = t.dark ? '#8A94A6' : '#666E7A';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="720" viewBox="0 0 900 720">
    <rect width="900" height="720" fill="${bg}"/>

    <!-- Architectural Inner Hairline Margin -->
    <rect x="44" y="44" width="812" height="632" fill="none" stroke="${frame}" stroke-width="1.5"/>

    <!-- Top Calibration Bar & Origin Code -->
    <rect x="44" y="44" width="76" height="5" fill="${t.accent}"/>
    <text x="84" y="106" font-family="JetBrains Mono, Consolas, monospace" font-size="20" font-weight="600" letter-spacing="2" fill="${muted}">${esc(t.code)}</text>
    <text x="816" y="106" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="1.6" fill="${fg}">${esc(t.brand)}</text>

    <line x1="44" y1="138" x2="856" y2="138" stroke="${frame}" stroke-width="1"/>

    <!-- Monumental Swiss Index -->
    <text x="80" y="438" font-family="Inter, Helvetica Neue, Arial, sans-serif" font-size="164" font-weight="800" letter-spacing="-7" fill="${fg}">${esc(t.index)}</text>

    <!-- Bottom Architectural Spec Footer -->
    <line x1="44" y1="582" x2="856" y2="582" stroke="${frame}" stroke-width="1"/>
    <circle cx="92" cy="629" r="5" fill="${t.accent}"/>
    <text x="112" y="636" font-family="JetBrains Mono, Consolas, monospace" font-size="20" font-weight="600" letter-spacing="2" fill="${muted}">${esc(t.unit)}</text>
  </svg>`;
}

function renderBannerPlate(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="520" viewBox="0 0 1400 520">
    <rect width="1400" height="520" fill="#0B0E13"/>
    <g stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1">
      <line x1="860" y1="0" x2="860" y2="520"/>
      <line x1="0" y1="96" x2="1400" y2="96"/>
      <line x1="0" y1="424" x2="1400" y2="424"/>
    </g>
    <rect x="860" y="96" width="110" height="4" fill="#D89B22"/>
    <text x="900" y="152" font-family="JetBrains Mono, Consolas, monospace" font-size="16" font-weight="600" letter-spacing="2" fill="#8A94A6">ROTTERDAM · NL</text>
    <text x="896" y="318" font-family="Inter, Arial, sans-serif" font-size="136" font-weight="800" letter-spacing="-6" fill="#FFFFFF">5W-30</text>
    <text x="900" y="382" font-family="JetBrains Mono, Consolas, monospace" font-size="16" font-weight="600" letter-spacing="2" fill="#D89B22">1L · 4L · 5L · 20L · 200L</text>
  </svg>`;
}

async function main() {
  const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads', 'demo');
  await fs.mkdir(uploadsDir, { recursive: true });

  for (const t of TILES) {
    const buf = Buffer.from(renderSwissTile(t));
    await sharp(buf)
      .webp({ quality: 92 })
      .toFile(path.join(uploadsDir, `${t.slug}.webp`));

    await sharp(buf)
      .resize(500, 400, { fit: 'cover' })
      .webp({ quality: 90 })
      .toFile(path.join(uploadsDir, `${t.slug}_thumb.webp`));
  }

  const bannerBuf = Buffer.from(renderBannerPlate());
  await sharp(bannerBuf)
    .webp({ quality: 92 })
    .toFile(path.join(uploadsDir, 'banner-north-sea.webp'));
  await sharp(bannerBuf)
    .resize(480, 270, { fit: 'cover' })
    .webp({ quality: 88 })
    .toFile(path.join(uploadsDir, 'banner-north-sea_thumb.webp'));

  const prisma = new PrismaClient();
  try {
    const imgs = await prisma.productImage.findMany();
    for (const im of imgs) {
      const base = im.url.split('?')[0];
      const tbase = im.thumbUrl ? im.thumbUrl.split('?')[0] : undefined;
      await prisma.productImage.update({
        where: { id: im.id },
        data: {
          url: `${base}?v=swiss4`,
          thumbUrl: tbase ? `${tbase}?v=swiss4` : undefined,
        },
      });
    }
    const bans = await prisma.banner.findMany();
    for (const b of bans) {
      const base = b.imageUrl.split('?')[0];
      await prisma.banner.update({
        where: { id: b.id },
        data: { imageUrl: `${base}?v=swiss4` },
      });
    }
    console.log(`Updated ${imgs.length} DB product images & ${bans.length} banners with ?v=swiss4`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
