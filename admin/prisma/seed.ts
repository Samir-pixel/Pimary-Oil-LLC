import path from 'path';
import fs from 'fs/promises';
import bcrypt from 'bcryptjs';
import sharp from 'sharp';
import { PrismaClient, DiscountType, LocationType, LeadStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function generateDemoImage(
  fileNameBase: string,
  title: string,
  subtitle: string,
  accentHex: string,
  width = 800,
  height = 800
): Promise<{ url: string; thumbUrl: string; storageKey: string; thumbStorageKey: string }> {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'demo');
  await fs.mkdir(uploadsDir, { recursive: true });

  const mainKey = `demo/${fileNameBase}.webp`;
  const thumbKey = `demo/${fileNameBase}_thumb.webp`;
  const mainFullPath = path.join(process.cwd(), 'public', 'uploads', mainKey);
  const thumbFullPath = path.join(process.cwd(), 'public', 'uploads', thumbKey);

  // Если студийная техпластина уже сгенерирована — сохраняем её без перезаписи
  try {
    await fs.access(mainFullPath);
    await fs.access(thumbFullPath);
    return {
      url: `/uploads/${mainKey}`,
      thumbUrl: `/uploads/${thumbKey}`,
      storageKey: mainKey,
      thumbStorageKey: thumbKey,
    };
  } catch {
    // генерируем швейцарскую техническую этикетку
  }

  const safeTitle = title.replace(/[&<>"]/g, '');
  const safeSub = subtitle.replace(/[&<>"]/g, '');

  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="#F3F3F0"/>
    <rect x="40" y="40" width="${width - 80}" height="${height - 80}" fill="#FFFFFF" stroke="#DCDFE4" stroke-width="2"/>
    <rect x="40" y="132" width="${Math.round((width - 80) * 0.72)}" height="12" fill="#0F172A"/>
    <rect x="${40 + Math.round((width - 80) * 0.72)}" y="132" width="${width - 80 - Math.round((width - 80) * 0.72)}" height="12" fill="${accentHex}"/>
    <text x="80" y="98" fill="#0F172A" font-family="Helvetica Neue, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="2">PRIMARY OIL</text>
    <text x="80" y="${Math.round(height * 0.52)}" fill="#0F172A" font-family="Helvetica Neue, Arial, sans-serif" font-size="${height >= 700 ? 96 : 56}" font-weight="700" letter-spacing="-2">${safeSub}</text>
    <text x="80" y="${Math.round(height * 0.68)}" fill="#475569" font-family="Helvetica Neue, Arial, sans-serif" font-size="28" font-weight="600">${safeTitle}</text>
  </svg>`;

  await sharp(Buffer.from(svg))
    .webp({ quality: 88 })
    .toFile(mainFullPath);

  await sharp(Buffer.from(svg))
    .resize(400, 400, { fit: 'cover' })
    .webp({ quality: 84 })
    .toFile(thumbFullPath);

  return {
    url: `/uploads/${mainKey}`,
    thumbUrl: `/uploads/${thumbKey}`,
    storageKey: mainKey,
    thumbStorageKey: thumbKey,
  };
}

async function main() {
  console.log('Запуск заполнения демонстрационными данными Primary Oil LLC...');

  // 1. Администратор
  const adminLogin = (process.env.INITIAL_ADMIN_LOGIN || 'admin').trim().toLowerCase();
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD?.trim();
  if (!adminPassword) {
    throw new Error('Задайте INITIAL_ADMIN_PASSWORD в окружении перед заполнением базы');
  }
  const adminName = process.env.INITIAL_ADMIN_NAME || 'Владелец Primary Oil';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { login: adminLogin },
    update: { name: adminName, isActive: true },
    create: {
      login: adminLogin,
      passwordHash,
      name: adminName,
      role: 'OWNER',
      isActive: true,
    },
  });

  // 2. Категории (масла / фильтры / автохимия)
  const categoriesData = [
    { name: 'Масла', slug: 'oils', sortOrder: 1, translations: { tj: { name: 'Равғанҳо' } } },
    { name: 'Фильтры', slug: 'filters', sortOrder: 2, translations: { tj: { name: 'Филтрҳо' } } },
    { name: 'Автохимия', slug: 'autochemistry', sortOrder: 3, translations: { tj: { name: 'Автокимиё' } } },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder, translations: cat.translations },
      create: cat,
    });
    categoryMap[cat.slug] = saved.id;
  }

  // 3. Бренды
  const brandsData = [
    { name: 'North Sea Lubricants', slug: 'north-sea-lubricants', country: 'Нидерланды' },
    { name: 'Liqui Moly', slug: 'liqui-moly', country: 'Германия' },
    { name: 'Mobil 1', slug: 'mobil-1', country: 'США' },
    { name: 'Motul', slug: 'motul', country: 'Франция' },
    { name: 'ALCO Filters', slug: 'alco-filters', country: 'Кипр / ЕС' },
    { name: 'Biaobang', slug: 'biaobang', country: 'Китай' },
  ];

  const brandMap: Record<string, string> = {};
  for (const b of brandsData) {
    const saved = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name, country: b.country },
      create: b,
    });
    brandMap[b.slug] = saved.id;
  }

  // 4. Вязкости
  const viscositiesData = [
    '0W-20',
    '5W-30',
    '5W-40',
    '10W-40',
    '15W-40',
    '75W-90',
    'ATF Dexron VI',
    'ISO VG 46',
  ];

  const viscosityMap: Record<string, string> = {};
  for (let i = 0; i < viscositiesData.length; i++) {
    const val = viscositiesData[i];
    const saved = await prisma.viscosity.upsert({
      where: { value: val },
      update: { sortOrder: i + 1 },
      create: { value: val, sortOrder: i + 1 },
    });
    viscosityMap[val] = saved.id;
  }

  // 5. Стандартные фасовки
  const volumePresets = ['450 мл', '1 л', '4 л', '5 л', '20 л', 'Бочка 60 л', 'Бочка 200 л', '1 шт.'];
  for (let i = 0; i < volumePresets.length; i++) {
    await prisma.volumePreset.upsert({
      where: { label: volumePresets[i] },
      update: { sortOrder: i + 1 },
      create: { label: volumePresets[i], sortOrder: i + 1 },
    });
  }

  // 6. Задел под оптовые группы клиентов (расширяемость схемы БД)
  await prisma.customerGroup.upsert({
    where: { code: 'STO_PARTNER' },
    update: {},
    create: {
      code: 'STO_PARTNER',
      name: 'СТО и автомагазины',
      defaultDiscountPercent: 10,
      minOrderAmount: 2500,
      description: 'Базовая оптовая группа для партнёрских СТО и магазинов',
    },
  });

  // 7. 12 демонстрационных товаров с фасовками, скидками и фото
  const demoProducts = [
    {
      name: 'North Sea Wave Power SM 5W-30',
      slug: 'north-sea-wave-power-sm-5w-30',
      categorySlug: 'oils',
      brandSlug: 'north-sea-lubricants',
      viscosity: '5W-30',
      apiSpec: 'API SP / CF',
      aceaSpec: 'ACEA C3',
      approvals: 'MB 229.51, VW 504.00 / 507.00, BMW LL-04',
      suitableFor: ['Toyota', 'Hyundai', 'Kia', 'Mercedes-Benz', 'Volkswagen'],
      description:
        'Полностью синтетическое моторное масло голландского производства для современных бензиновых и дизельных двигателей с турбонаддувом. Отлично защищает двигатель в условиях жаркого климата и горных дорог Таджикистана.',
      inStock: true,
      accent: '#D99A12',
      variants: [
        { volumeLabel: '1 л', sku: 'NSL-5W30-1L', regularPrice: 95, discountType: DiscountType.NONE, price: 95, oldPrice: null, inStock: true },
        { volumeLabel: '4 л', sku: 'NSL-5W30-4L', regularPrice: 360, discountType: DiscountType.PERCENT, discountPercent: 10, price: 324, oldPrice: 360, inStock: true },
        { volumeLabel: '20 л', sku: 'NSL-5W30-20L', regularPrice: 1680, discountType: DiscountType.NONE, price: 1680, oldPrice: null, inStock: true },
        { volumeLabel: 'Бочка 200 л', sku: 'NSL-5W30-200L', regularPrice: 15800, discountType: DiscountType.FIXED_PRICE, price: 14900, oldPrice: 15800, inStock: true },
      ],
    },
    {
      name: 'North Sea Wave Power SL 10W-40',
      slug: 'north-sea-wave-power-sl-10w-40',
      categorySlug: 'oils',
      brandSlug: 'north-sea-lubricants',
      viscosity: '10W-40',
      apiSpec: 'API SL / CF',
      aceaSpec: 'ACEA A3/B4',
      approvals: 'MB 229.1, VW 501.01 / 505.00',
      suitableFor: ['Opel', 'Daewoo', 'ВАЗ / Lada', 'Mercedes-Benz', 'Коммерческий транспорт'],
      description:
        'Надёжное полусинтетическое моторное масло для легковых автомобилей и лёгкого коммерческого транспорта с пробегом. Обеспечивает чистоту двигателя и стабильное давление масла.',
      inStock: true,
      accent: '#38BDF8',
      variants: [
        { volumeLabel: '1 л', sku: 'NSL-10W40-1L', regularPrice: 78, discountType: DiscountType.NONE, price: 78, oldPrice: null, inStock: true },
        { volumeLabel: '4 л', sku: 'NSL-10W40-4L', regularPrice: 290, discountType: DiscountType.NONE, price: 290, oldPrice: null, inStock: true },
        { volumeLabel: '5 л', sku: 'NSL-10W40-5L', regularPrice: 355, discountType: DiscountType.PERCENT, discountPercent: 8, price: 326.6, oldPrice: 355, inStock: true },
        { volumeLabel: 'Бочка 200 л', sku: 'NSL-10W40-200L', regularPrice: 13200, discountType: DiscountType.NONE, price: 13200, oldPrice: null, inStock: true },
      ],
    },
    {
      name: 'North Sea Tidal Power UHPD 15W-40',
      slug: 'north-sea-tidal-power-uhpd-15w-40',
      categorySlug: 'oils',
      brandSlug: 'north-sea-lubricants',
      viscosity: '15W-40',
      apiSpec: 'API CI-4 / SL',
      aceaSpec: 'ACEA E7',
      approvals: 'Volvo VDS-3, MAN M 3275, Cummins CES 20078, Caterpillar ECF-2',
      suitableFor: ['Грузовики HOWO / Shacman', 'Volvo Trucks', 'MAN', 'Экскаваторы и спецтехника'],
      description:
        'Высоконагруженное дизельное масло для тяжёлых грузовиков, карьерной, строительной и горнодобывающей техники, работающей в условиях пыли и крутых подъёмов.',
      inStock: true,
      accent: '#F59E0B',
      variants: [
        { volumeLabel: '20 л', sku: 'NSL-15W40-20L', regularPrice: 1490, discountType: DiscountType.NONE, price: 1490, oldPrice: null, inStock: true },
        { volumeLabel: 'Бочка 200 л', sku: 'NSL-15W40-200L', regularPrice: 13900, discountType: DiscountType.PERCENT, discountPercent: 5, price: 13205, oldPrice: 13900, inStock: true },
      ],
    },
    {
      name: 'Liqui Moly Optimal Synth 5W-40',
      slug: 'liqui-moly-optimal-synth-5w-40',
      categorySlug: 'oils',
      brandSlug: 'liqui-moly',
      viscosity: '5W-40',
      apiSpec: 'API SN / CF',
      aceaSpec: 'ACEA A3/B4',
      approvals: 'MB 229.3, BMW Longlife-98, VW 502 00 / 505 00',
      suitableFor: ['BMW', 'Mercedes-Benz', 'Audi', 'Toyota', 'Lexus'],
      description:
        'Немецкое НС-синтетическое моторное масло для всесезонного применения. Гарантирует лёгкий холодный пуск зимой и прочную масляную плёнку при летней жаре свыше +40 °C.',
      inStock: true,
      accent: '#EF4444',
      variants: [
        { volumeLabel: '1 л', sku: 'LM-3925', regularPrice: 135, discountType: DiscountType.NONE, price: 135, oldPrice: null, inStock: true },
        { volumeLabel: '4 л', sku: 'LM-3926', regularPrice: 495, discountType: DiscountType.FIXED_PRICE, price: 450, oldPrice: 495, inStock: true },
        { volumeLabel: '5 л', sku: 'LM-2291', regularPrice: 610, discountType: DiscountType.NONE, price: 610, oldPrice: null, inStock: false },
      ],
    },
    {
      name: 'Mobil 1 Advanced Fuel Economy 0W-20',
      slug: 'mobil-1-advanced-fuel-economy-0w-20',
      categorySlug: 'oils',
      brandSlug: 'mobil-1',
      viscosity: '0W-20',
      apiSpec: 'API SP, ILSAC GF-6A',
      aceaSpec: '',
      approvals: 'GM dexos1 Gen 3, Ford WSS-M2C962-A1',
      suitableFor: ['Toyota Hybrid (Prius, Camry)', 'Lexus Hybrid', 'Honda', 'Hyundai / Kia GDI'],
      description:
        'Энергосберегающее синтетическое моторное масло специально для гибридных автомобилей и современных японских и корейских бензиновых двигателей.',
      inStock: true,
      accent: '#22C55E',
      variants: [
        { volumeLabel: '1 л', sku: 'MOB-0W20-1L', regularPrice: 145, discountType: DiscountType.NONE, price: 145, oldPrice: null, inStock: true },
        { volumeLabel: '4 л', sku: 'MOB-0W20-4L', regularPrice: 540, discountType: DiscountType.NONE, price: 540, oldPrice: null, inStock: true },
      ],
    },
    {
      name: 'Motul 8100 X-cess Gen2 5W-40',
      slug: 'motul-8100-x-cess-gen2-5w-40',
      categorySlug: 'oils',
      brandSlug: 'motul',
      viscosity: '5W-40',
      apiSpec: 'API SP',
      aceaSpec: 'ACEA A3/B4',
      approvals: 'BMW LL-01, MB-Approval 229.5, Porsche A40',
      suitableFor: ['BMW', 'Porsche', 'Mercedes-Benz AMG', 'Subaru'],
      description:
        '100% синтетическое высокоэффективное моторное масло для мощных современных двигателей большого объёма — бензиновых и дизельных.',
      inStock: true,
      accent: '#E11D48',
      variants: [
        { volumeLabel: '1 л', sku: 'MTL-109774', regularPrice: 140, discountType: DiscountType.NONE, price: 140, oldPrice: null, inStock: true },
        { volumeLabel: '5 л', sku: 'MTL-109776', regularPrice: 660, discountType: DiscountType.PERCENT, discountPercent: 10, price: 594, oldPrice: 660, inStock: true },
      ],
    },
    {
      name: 'North Sea ATF Power Dexron VI',
      slug: 'north-sea-atf-power-dexron-vi',
      categorySlug: 'oils',
      brandSlug: 'north-sea-lubricants',
      viscosity: 'ATF Dexron VI',
      apiSpec: '',
      aceaSpec: '',
      approvals: 'GM Dexron VI, Toyota WS, Hyundai/Kia SP-IV, MB 236.14',
      suitableFor: ['АКПП Toyota / Lexus', 'АКПП Hyundai / Kia', 'Chevrolet', 'Mercedes-Benz'],
      description:
        'Синтетическая трансмиссионная жидкость премиум-класса для 6- и 8-ступенчатых автоматических коробок передач. Обеспечивает плавное переключение без рывков.',
      inStock: true,
      accent: '#F97316',
      variants: [
        { volumeLabel: '1 л', sku: 'NSL-ATF6-1L', regularPrice: 105, discountType: DiscountType.NONE, price: 105, oldPrice: null, inStock: true },
        { volumeLabel: '20 л', sku: 'NSL-ATF6-20L', regularPrice: 1920, discountType: DiscountType.NONE, price: 1920, oldPrice: null, inStock: true },
      ],
    },
    {
      name: 'North Sea Hydra Power HLP ISO VG 46',
      slug: 'north-sea-hydra-power-hlp-46',
      categorySlug: 'oils',
      brandSlug: 'north-sea-lubricants',
      viscosity: 'ISO VG 46',
      apiSpec: '',
      aceaSpec: '',
      approvals: 'DIN 51524 Part 2 (HLP), Eaton Vickers, Denison HF-0',
      suitableFor: ['Экскаваторы', 'Погрузчики', 'Промышленные прессы и станки'],
      description:
        'Промышленное противоизносное гидравлическое масло для строительной, карьерной техники и заводских гидравлических линий.',
      inStock: true,
      accent: '#0EA5E9',
      variants: [
        { volumeLabel: '20 л', sku: 'NSL-HLP46-20L', regularPrice: 1150, discountType: DiscountType.NONE, price: 1150, oldPrice: null, inStock: true },
        { volumeLabel: 'Бочка 200 л', sku: 'NSL-HLP46-200L', regularPrice: 10400, discountType: DiscountType.FIXED_PRICE, price: 9850, oldPrice: 10400, inStock: true },
      ],
    },
    {
      name: 'Масляный фильтр ALCO SP-989 (Toyota / Lexus)',
      slug: 'alco-oil-filter-sp-989',
      categorySlug: 'filters',
      brandSlug: 'alco-filters',
      viscosity: null,
      apiSpec: '',
      aceaSpec: '',
      approvals: 'OEM 90915-YZZD2 / 90915-20003',
      suitableFor: ['Toyota Camry', 'Toyota Land Cruiser Prado', 'Toyota Hilux', 'Lexus RX / GX'],
      description:
        'Оригинальный европейский масляный фильтр ALCO с обратным противодренажным клапаном и усиленной фильтрующей шторой для надёжной очистки масла.',
      inStock: true,
      accent: '#2563EB',
      variants: [
        { volumeLabel: '1 шт.', sku: 'ALCO-SP989', regularPrice: 55, discountType: DiscountType.NONE, price: 55, oldPrice: null, inStock: true },
      ],
    },
    {
      name: 'Воздушный фильтр ALCO MD-8268 (Hyundai / Kia)',
      slug: 'alco-air-filter-md-8268',
      categorySlug: 'filters',
      brandSlug: 'alco-filters',
      viscosity: null,
      apiSpec: '',
      aceaSpec: '',
      approvals: 'OEM 28113-2S000',
      suitableFor: ['Hyundai Tucson / ix35', 'Hyundai Sonata', 'Kia Sportage'],
      description:
        'Высокоэффективный воздушный фильтр двигателя. Задерживает до 99,8% мелкой дорожной и горной пыли, защищая поршневую группу от абразивного износа.',
      inStock: true,
      accent: '#3B82F6',
      variants: [
        { volumeLabel: '1 шт.', sku: 'ALCO-MD8268', regularPrice: 75, discountType: DiscountType.PERCENT, discountPercent: 12, price: 66, oldPrice: 75, inStock: true },
      ],
    },
    {
      name: 'Очиститель карбюратора и дросселя Biaobang Carb Cleaner',
      slug: 'biaobang-carb-throttle-cleaner',
      categorySlug: 'autochemistry',
      brandSlug: 'biaobang',
      viscosity: null,
      apiSpec: '',
      aceaSpec: '',
      approvals: '',
      suitableFor: ['Все легковые авто', 'СТО и автосервисы'],
      description:
        'Мощный аэрозольный очиститель нагара, смол и масляных отложений в дроссельной заслонке, клапане холостого хода и карбюраторе. Восстанавливает ровные обороты двигателя.',
      inStock: true,
      accent: '#FACC15',
      variants: [
        { volumeLabel: '450 мл', sku: 'BB-CARB-450', regularPrice: 28, discountType: DiscountType.NONE, price: 28, oldPrice: null, inStock: true },
      ],
    },
    {
      name: 'Пенный чернитель и очиститель шин Biaobang Tire Foam',
      slug: 'biaobang-tire-foam-cleaner',
      categorySlug: 'autochemistry',
      brandSlug: 'biaobang',
      viscosity: null,
      apiSpec: '',
      aceaSpec: '',
      approvals: '',
      suitableFor: ['Легковые и внедорожные автомобили', 'Автомойки'],
      description:
        'Активная пена для быстрой очистки и чернения боковин шин. Придаёт глубокий ухоженный цвет и защищает резину от пересыхания и трещин под ярким солнцем.',
      inStock: false,
      accent: '#A855F7',
      variants: [
        { volumeLabel: '450 мл', sku: 'BB-TIRE-450', regularPrice: 35, discountType: DiscountType.NONE, price: 35, oldPrice: null, inStock: false },
      ],
    },
  ];

  const savedProducts: { id: string; name: string; variantId?: string; variantLabel?: string; price?: number }[] = [];

  for (let idx = 0; idx < demoProducts.length; idx++) {
    const item = demoProducts[idx];
    const existing = await prisma.product.findUnique({
      where: { slug: item.slug },
      include: { variants: true, images: true },
    });

    if (!existing) {
      const demoImg = await generateDemoImage(
        item.slug,
        item.name.slice(0, 28),
        item.viscosity || 'PRIMARY OIL TJS',
        item.accent
      );

      const created = await prisma.product.create({
        data: {
          name: item.name,
          slug: item.slug,
          categoryId: categoryMap[item.categorySlug],
          brandId: brandMap[item.brandSlug],
          viscosityId: item.viscosity ? viscosityMap[item.viscosity] : null,
          description: item.description,
          apiSpec: item.apiSpec || null,
          aceaSpec: item.aceaSpec || null,
          approvals: item.approvals || null,
          suitableFor: item.suitableFor,
          isPublished: true,
          inStock: item.inStock,
          variants: {
            create: item.variants.map((v, vIdx) => ({
              volumeLabel: v.volumeLabel,
              sku: v.sku,
              regularPrice: v.regularPrice,
              discountType: v.discountType,
              discountPercent: 'discountPercent' in v && v.discountPercent ? v.discountPercent : null,
              price: v.price,
              oldPrice: v.oldPrice,
              inStock: v.inStock,
              sortOrder: vIdx,
            })),
          },
          images: {
            create: [
              {
                url: demoImg.url,
                thumbUrl: demoImg.thumbUrl,
                storageKey: demoImg.storageKey,
                thumbStorageKey: demoImg.thumbStorageKey,
                alt: item.name,
                packageType: 'Канистра / упаковка',
                isPrimary: true,
                sortOrder: 0,
              },
            ],
          },
        },
        include: { variants: true },
      });

      savedProducts.push({
        id: created.id,
        name: created.name,
        variantId: created.variants[0]?.id,
        variantLabel: created.variants[0]?.volumeLabel,
        price: Number(created.variants[0]?.price || 0),
      });
    } else {
      savedProducts.push({
        id: existing.id,
        name: existing.name,
        variantId: existing.variants[0]?.id,
        variantLabel: existing.variants[0]?.volumeLabel,
        price: Number(existing.variants[0]?.price || 0),
      });
    }
  }

  // 8. Настройки сайта (тексты и контакты)
  const defaultSettings = [
    {
      key: 'home_hero_title',
      group: 'texts',
      label: 'Главный заголовок сайта',
      value: 'Импорт и дистрибуция смазочных материалов и спецхимии в Таджикистане',
    },
    {
      key: 'home_hero_subtitle',
      group: 'texts',
      label: 'Подзаголовок первого экрана',
      value:
        'Местный импортёр и поставщик индустриальных и моторных масел, специальных смазочных материалов, химических присадок и фильтров. Прямые поставки от канистры до партий в бочках 200 л со склада 1 000 м² в Душанбе.',
    },
    {
      key: 'about_title',
      group: 'texts',
      label: 'Заголовок блока О компании',
      value: 'О компании PRIMARY OIL L.L.C.',
    },
    {
      key: 'about_text',
      group: 'texts',
      label: 'Текст О компании',
      value:
        'PRIMARY OIL L.L.C. (ҶДММ «Равғанҳои Хушсифат») работает с 2005 года в Республике Таджикистан и выступает местным импортёром и поставщиком индустриальных и автомобильных смазочных материалов, специальных смазок, химических присадок и систем фильтрации. Собственный склад 1 000 м² в Душанбе обеспечивает поставки промышленным предприятиям, горнодобывающим и строительным организациям, производственным цехам, автопаркам и СТО в соответствии с техническими спецификациями производителей. В портфеле компании — Mobil 1, Liqui Moly, Motul, North Sea Lubricants и ALCO Filters.',
    },
    {
      key: 'delivery_info',
      group: 'texts',
      label: 'Условия доставки',
      value: 'Отгрузка со склада в Душанбе в день заявки. Доставка по регионам Таджикистана.',
    },
    {
      key: 'contact_phones',
      group: 'contacts',
      label: 'Телефоны на сайте',
      value: '+992 918 61 35 00\n+992 900 00 35 00',
    },
    {
      key: 'whatsapp_phone',
      group: 'contacts',
      label: 'Номер WhatsApp',
      value: '992918613500',
    },
    {
      key: 'contact_emails',
      group: 'contacts',
      label: 'Электронная почта',
      value: 'lubricants.tj@gmail.com',
    },
    {
      key: 'telegram_enabled',
      group: 'telegram',
      label: 'Отправка уведомлений в Telegram',
      value: 'true',
    },
    {
      key: 'telegram_chat_ids',
      group: 'telegram',
      label: 'Chat ID получателей',
      value: process.env.TELEGRAM_CHAT_IDS || '',
    },
  ];

  for (const s of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 9. Демонстрационные баннеры, акции и склады
  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    const bannerImg = await generateDemoImage(
      'banner-north-sea',
      'NORTH SEA LUBRICANTS',
      'Официальные поставки из Нидерландов в Душанбе',
      '#D99A12',
      1200,
      500
    );
    await prisma.banner.create({
      data: {
        title: 'Оригинальные масла North Sea Lubricants (Нидерланды)',
        subtitle: 'Полная линейка 5W-30, 10W-40 и бочки 200 л на складе в Душанбе',
        imageUrl: bannerImg.url,
        thumbUrl: bannerImg.thumbUrl,
        storageKey: bannerImg.storageKey,
        thumbStorageKey: bannerImg.thumbStorageKey,
        linkUrl: '#catalog',
        isActive: true,
        sortOrder: 1,
      },
    });
  }

  const promoCount = await prisma.promotion.count();
  if (promoCount === 0) {
    await prisma.promotion.createMany({
      data: [
        {
          title: 'Выгода 10% на канистры 4 л North Sea Wave Power 5W-30',
          badgeText: '-10%',
          description: 'Специальная сезонная цена при заказе с сайта: 324 сомони вместо 360 сомони.',
          isActive: true,
          sortOrder: 1,
        },
        {
          title: 'Оптовые условия на бочки 200 л для промпредприятий и автопарков',
          badgeText: 'Бочки 200 л',
          description: 'Партионные поставки индустриальных гидравлических, редукторных и дизельных масел в таре 200 литров.',
          isActive: true,
          sortOrder: 2,
        },
      ],
    });
  }

  const addressCount = await prisma.storeAddress.count();
  if (addressCount === 0) {
    await prisma.storeAddress.createMany({
      data: [
        {
          name: 'Центральный склад и офис продаж (Душанбе)',
          type: LocationType.WAREHOUSE,
          city: 'Душанбе',
          address: 'ул. Джаббора Расулова, 45',
          phones: ['+992 918 61 35 00'],
          workingHours: 'Пн–Сб: 08:30–18:00, Вс: выходной',
          isActive: true,
          sortOrder: 1,
        },
        {
          name: 'Фирменный пункт выдачи и магазин',
          type: LocationType.STORE,
          city: 'Душанбе',
          address: 'рынок «Кушониён», сектор автотоваров, павильон 14',
          phones: ['+992 900 00 35 00'],
          workingHours: 'Ежедневно: 08:00–17:30',
          isActive: true,
          sortOrder: 2,
        },
      ],
    });
  }

  // 10. Демонстрационные заявки (в т.ч. товар с историей заявок для проверки защиты удаления!)
  const leadsCount = await prisma.lead.count();
  if (leadsCount === 0 && savedProducts.length >= 2) {
    await prisma.lead.create({
      data: {
        name: 'Фарход Каримов (СТО АвтоМастер)',
        phone: '+992 93 555 12 34',
        comment: 'Нужно 6 канистр 5W-30 по 4 л и 10 фильтров на Toyota Camry. Есть доставка по Душанбе?',
        status: LeadStatus.NEW,
        isViewed: false,
        items: {
          create: [
            {
              productId: savedProducts[0].id,
              variantId: savedProducts[0].variantId,
              productName: savedProducts[0].name,
              variantLabel: savedProducts[0].variantLabel || '4 л',
              unitPrice: savedProducts[0].price || 324,
              quantity: 6,
            },
          ],
        },
      },
    });

    await prisma.lead.create({
      data: {
        name: 'Рустам Шарипов',
        phone: '+992 918 77 88 99',
        comment: 'Подберите масло в бочке 200 л для двух экскаваторов Hyundai.',
        status: LeadStatus.IN_PROGRESS,
        managerNote: 'Созвонились, отправили КП в WhatsApp, ждём подтверждение счёта.',
        isViewed: true,
        items: {
          create: [
            {
              productId: savedProducts[2]?.id,
              variantId: savedProducts[2]?.variantId,
              productName: savedProducts[2]?.name || 'North Sea Tidal Power UHPD 15W-40',
              variantLabel: 'Бочка 200 л',
              unitPrice: 13205,
              quantity: 2,
            },
          ],
        },
      },
    });
  }

  console.log(`Готово! Создано/проверено товаров: ${demoProducts.length}. Вход: логин "${adminLogin}".`);
}

main()
  .catch((e) => {
    console.error('Ошибка при заполнении БД:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
