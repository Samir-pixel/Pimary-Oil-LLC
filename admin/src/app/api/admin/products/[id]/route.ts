import { NextRequest, NextResponse } from 'next/server';
import { DiscountType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';
import { sanitizePlainText, slugify } from '@/lib/slug';
import { computeVariantPrices } from '@/lib/pricing';
import { deleteStoredImagePair } from '@/lib/storage';
import { productPayloadSchema } from '../route';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { leadItems: true } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      ...product,
      leadsCount: product._count.leadItems,
      variants: product.variants.map((v) => ({
        ...v,
        regularPrice: Number(v.regularPrice),
        discountPercent: v.discountPercent !== null ? Number(v.discountPercent) : null,
        price: Number(v.price),
        oldPrice: v.oldPrice !== null ? Number(v.oldPrice) : null,
      })),
    },
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: true, variants: true },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  try {
    const raw = await req.json();
    const parsed = productPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Проверьте правильность заполнения полей' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanName = sanitizePlainText(data.name);

    let nextSlug = existing.slug;
    if (cleanName !== existing.name) {
      const base = slugify(cleanName);
      let candidate = base;
      let n = 2;
      while (true) {
        const found = await prisma.product.findUnique({ where: { slug: candidate } });
        if (!found || found.id === id) {
          nextSlug = candidate;
          break;
        }
        candidate = `${base}-${n}`;
        n += 1;
      }
    }

    // Очистка удалённых фото из хранилища
    const keptStorageKeys = new Set(data.images.map((i) => i.storageKey));
    const removedImages = existing.images.filter((i) => !keptStorageKeys.has(i.storageKey));

    // Определение главного фото
    const primaryIndex = Math.max(
      0,
      data.images.findIndex((img) => img.isPrimary)
    );

    // Сохраняем новые объёмы фасовки в справочник
    for (const v of data.variants) {
      const cleanVol = sanitizePlainText(v.volumeLabel);
      await prisma.volumePreset.upsert({
        where: { label: cleanVol },
        update: {},
        create: { label: cleanVol, sortOrder: 99 },
      });
    }

    const incomingVariantIds = new Set(
      data.variants.map((v) => v.id).filter((vId): vId is string => Boolean(vId))
    );
    const existingVariantIds = new Set(existing.variants.map((v) => v.id));

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: cleanName,
          slug: nextSlug,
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
        },
      });

      // Удаляем убранные фасовки
      const toDeleteVariantIds = existing.variants
        .filter((v) => !incomingVariantIds.has(v.id))
        .map((v) => v.id);

      if (toDeleteVariantIds.length > 0) {
        await tx.productVariant.deleteMany({
          where: { id: { in: toDeleteVariantIds }, productId: id },
        });
      }

      // Обновляем существующие и создаём новые фасовки
      for (let idx = 0; idx < data.variants.length; idx++) {
        const v = data.variants[idx];
        const computed = computeVariantPrices({
          regularPrice: v.regularPrice,
          discountType: v.discountType as DiscountType,
          discountPercent: v.discountPercent,
          customNewPrice: v.customNewPrice,
        });

        const variantPayload = {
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

        if (v.id && existingVariantIds.has(v.id)) {
          await tx.productVariant.update({
            where: { id: v.id },
            data: variantPayload,
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              ...variantPayload,
            },
          });
        }
      }

      // Перезаписываем порядок и состав фотографий
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (data.images.length > 0) {
        await tx.productImage.createMany({
          data: data.images.map((img, idx) => ({
            productId: id,
            url: img.url,
            thumbUrl: img.thumbUrl,
            storageKey: img.storageKey,
            thumbStorageKey: img.thumbStorageKey,
            alt: img.alt ? sanitizePlainText(img.alt) : cleanName,
            packageType: img.packageType ? sanitizePlainText(img.packageType) : null,
            isPrimary: idx === primaryIndex,
            sortOrder: idx,
          })),
        });
      }
    });

    for (const rem of removedImages) {
      await deleteStoredImagePair(rem.storageKey, rem.thumbStorageKey);
    }

    return NextResponse.json({ ok: true, slug: nextSlug });
  } catch (err) {
    console.error('Ошибка обновления товара:', err);
    return NextResponse.json(
      { error: 'Не удалось обновить товар. Проверьте введённые поля.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const forceDelete = searchParams.get('force') === 'true';

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: true,
      _count: { select: { leadItems: true } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  // Если у товара есть история заявок, предлагаем скрыть вместо удаления
  if (product._count.leadItems > 0 && !forceDelete) {
    return NextResponse.json(
      {
        hasLeads: true,
        leadsCount: product._count.leadItems,
        error: `По этому товару есть история заявок (${product._count.leadItems} шт.). Рекомендуем скрыть товар с сайта вместо удаления.`,
      },
      { status: 409 }
    );
  }

  await prisma.product.delete({ where: { id } });

  for (const img of product.images) {
    await deleteStoredImagePair(img.storageKey, img.thumbStorageKey);
  }

  return NextResponse.json({ ok: true });
}
