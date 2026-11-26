import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma, DiscountType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';
import { slugify, sanitizePlainText } from '@/lib/slug';
import { computeVariantPrices } from '@/lib/pricing';

export const dynamic = 'force-dynamic';

export const productVariantInputSchema = z.object({
  id: z.string().optional(),
  volumeLabel: z.string().trim().min(1, 'Укажите объём фасовки (например 4 л)').max(60),
  sku: z.string().trim().max(80).optional().nullable(),
  regularPrice: z.coerce.number().min(0, 'Цена не может быть отрицательной').max(9999999),
  discountType: z.enum(['NONE', 'PERCENT', 'FIXED_PRICE']).default('NONE'),
  discountPercent: z.coerce.number().min(0).max(99).optional().nullable(),
  customNewPrice: z.coerce.number().min(0).max(9999999).optional().nullable(),
  inStock: z.boolean().default(true),
});

export const productImageInputSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1),
  thumbUrl: z.string().min(1),
  storageKey: z.string().min(1),
  thumbStorageKey: z.string().min(1),
  alt: z.string().max(160).optional().nullable(),
  packageType: z.string().max(80).optional().nullable(),
  isPrimary: z.boolean().default(false),
});

export const productPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Введите название товара (минимум 2 символа)').max(180),
  categoryId: z.string().min(1, 'Выберите категорию товара'),
  brandId: z.string().min(1, 'Выберите бренд товара'),
  viscosityId: z.string().optional().nullable(),
  description: z.string().max(10000).default(''),
  apiSpec: z.string().max(160).optional().nullable(),
  aceaSpec: z.string().max(160).optional().nullable(),
  approvals: z.string().max(400).optional().nullable(),
  suitableFor: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  isPublished: z.boolean().default(true),
  inStock: z.boolean().default(true),
  variants: z
    .array(productVariantInputSchema)
    .min(1, 'Добавьте хотя бы одну фасовку с ценой'),
  images: z.array(productImageInputSchema).max(20).default([]),
});

async function makeUniqueProductSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export async function GET(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('q')?.trim();
  const categoryId = searchParams.get('categoryId')?.trim();
  const brandId = searchParams.get('brandId')?.trim();
  const inStockParam = searchParams.get('inStock')?.trim();

  const where: Prisma.ProductWhereInput = {};

  if (categoryId) where.categoryId = categoryId;
  if (brandId) where.brandId = brandId;
  if (inStockParam === 'true') {
    where.inStock = true;
    where.variants = { some: { inStock: true } };
  } else if (inStockParam === 'false') {
    where.OR = [{ inStock: false }, { variants: { none: { inStock: true } } }];
  }

  if (search) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []),
      {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { variants: { some: { sku: { contains: search, mode: 'insensitive' } } } },
        ],
      },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ category: { sortOrder: 'asc' } }, { createdAt: 'asc' }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      viscosity: { select: { id: true, value: true } },
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { leadItems: true } },
    },
  });

  const serialized = products.map((p) => ({
    ...p,
    leadsCount: p._count.leadItems,
    variants: p.variants.map((v) => ({
      ...v,
      regularPrice: Number(v.regularPrice),
      discountPercent: v.discountPercent !== null ? Number(v.discountPercent) : null,
      price: Number(v.price),
      oldPrice: v.oldPrice !== null ? Number(v.oldPrice) : null,
    })),
  }));

  return NextResponse.json({ items: serialized });
}

export async function POST(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  try {
    const raw = await req.json();
    const parsed = productPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Проверьте правильность заполнения анкеты товара' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanName = sanitizePlainText(data.name);
    const slug = await makeUniqueProductSlug(cleanName);

    const normalizedImages = data.images.map((img, idx) => ({
      url: img.url,
      thumbUrl: img.thumbUrl,
      storageKey: img.storageKey,
      thumbStorageKey: img.thumbStorageKey,
      alt: img.alt ? sanitizePlainText(img.alt) : cleanName,
      packageType: img.packageType ? sanitizePlainText(img.packageType) : null,
      isPrimary: idx === 0 ? true : img.isPrimary,
      sortOrder: idx,
    }));

    // Оставляем ровно одно главное фото
    const primaryIdx = normalizedImages.findIndex((i) => i.isPrimary);
    normalizedImages.forEach((img, i) => {
      img.isPrimary = i === (primaryIdx >= 0 ? primaryIdx : 0);
    });

    // Автоматически сохраняем новые объёмы фасовки в справочник VolumePreset
    for (const v of data.variants) {
      const cleanVol = sanitizePlainText(v.volumeLabel);
      await prisma.volumePreset.upsert({
        where: { label: cleanVol },
        update: {},
        create: { label: cleanVol, sortOrder: 99 },
      });
    }

    const created = await prisma.product.create({
      data: {
        name: cleanName,
        slug,
        categoryId: data.categoryId,
        brandId: data.brandId,
        viscosityId: data.viscosityId || null,
        description: sanitizePlainText(data.description || ''),
        apiSpec: data.apiSpec ? sanitizePlainText(data.apiSpec) : null,
        aceaSpec: data.aceaSpec ? sanitizePlainText(data.aceaSpec) : null,
        approvals: data.approvals ? sanitizePlainText(data.approvals) : null,
        suitableFor: data.suitableFor.map((t) => sanitizePlainText(t)).filter(Boolean),
        isPublished: data.isPublished,
        inStock: data.inStock,
        variants: {
          create: data.variants.map((v, idx) => {
            const computed = computeVariantPrices({
              regularPrice: v.regularPrice,
              discountType: v.discountType as DiscountType,
              discountPercent: v.discountPercent,
              customNewPrice: v.customNewPrice,
            });
            return {
              volumeLabel: sanitizePlainText(v.volumeLabel),
              sku: v.sku ? sanitizePlainText(v.sku) : null,
              regularPrice: computed.regularPrice,
              discountType: computed.discountType,
              discountPercent: computed.discountPercent,
              price: computed.price,
              oldPrice: computed.oldPrice,
              inStock: v.inStock,
              sortOrder: idx,
            };
          }),
        },
        images: {
          create: normalizedImages,
        },
      },
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('Ошибка создания товара:', err);
    return NextResponse.json(
      { error: 'Не удалось сохранить товар. Проверьте введённые поля и попробуйте снова.' },
      { status: 500 }
    );
  }
}
