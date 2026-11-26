import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';
import { slugify, sanitizePlainText } from '@/lib/slug';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const [categories, brands, viscosities, volumePresets] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    }),
    prisma.brand.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    }),
    prisma.viscosity.findMany({
      orderBy: [{ sortOrder: 'asc' }, { value: 'asc' }],
      include: { _count: { select: { products: true } } },
    }),
    prisma.volumePreset.findMany({
      orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
    }),
  ]);

  return NextResponse.json({ categories, brands, viscosities, volumePresets });
}

const createDictionarySchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('category'),
    name: z.string().trim().min(2, 'Введите название категории').max(80),
  }),
  z.object({
    kind: z.literal('brand'),
    name: z.string().trim().min(1, 'Введите название бренда').max(80),
    country: z.string().trim().max(60).optional(),
  }),
  z.object({
    kind: z.literal('viscosity'),
    value: z.string().trim().min(2, 'Введите значение вязкости (например 5W-30)').max(40),
  }),
  z.object({
    kind: z.literal('volume'),
    label: z.string().trim().min(1, 'Введите объём фасовки (например 10 л)').max(40),
  }),
]);

export async function POST(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  try {
    const json = await req.json();
    const parsed = createDictionarySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Проверьте введённые данные' },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.kind === 'category') {
      const cleanName = sanitizePlainText(data.name);
      const baseSlug = slugify(cleanName);
      const existing = await prisma.category.findUnique({ where: { slug: baseSlug } });
      if (existing) {
        return NextResponse.json(
          { error: 'Такая категория уже существует', item: existing },
          { status: 409 }
        );
      }
      const count = await prisma.category.count();
      const item = await prisma.category.create({
        data: { name: cleanName, slug: baseSlug, sortOrder: count + 1 },
      });
      return NextResponse.json({ item }, { status: 201 });
    }

    if (data.kind === 'brand') {
      const cleanName = sanitizePlainText(data.name);
      const existingByName = await prisma.brand.findFirst({
        where: { name: { equals: cleanName, mode: 'insensitive' } },
      });
      if (existingByName) {
        return NextResponse.json({ item: existingByName }, { status: 200 });
      }
      let slug = slugify(cleanName);
      const slugCollision = await prisma.brand.findUnique({ where: { slug } });
      if (slugCollision) slug = `${slug}-${Date.now().toString().slice(-4)}`;

      const item = await prisma.brand.create({
        data: {
          name: cleanName,
          slug,
          country: data.country ? sanitizePlainText(data.country) : null,
        },
      });
      return NextResponse.json({ item }, { status: 201 });
    }

    if (data.kind === 'viscosity') {
      const cleanVal = sanitizePlainText(data.value).toUpperCase();
      const existing = await prisma.viscosity.findFirst({
        where: { value: { equals: cleanVal, mode: 'insensitive' } },
      });
      if (existing) {
        return NextResponse.json({ item: existing }, { status: 200 });
      }
      const count = await prisma.viscosity.count();
      const item = await prisma.viscosity.create({
        data: { value: sanitizePlainText(data.value), sortOrder: count + 1 },
      });
      return NextResponse.json({ item }, { status: 201 });
    }

    const cleanLabel = sanitizePlainText(data.label);
    const existingVol = await prisma.volumePreset.findFirst({
      where: { label: { equals: cleanLabel, mode: 'insensitive' } },
    });
    if (existingVol) {
      return NextResponse.json({ item: existingVol }, { status: 200 });
    }
    const count = await prisma.volumePreset.count();
    const item = await prisma.volumePreset.create({
      data: { label: cleanLabel, sortOrder: count + 1 },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Не удалось сохранить запись в справочник' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get('kind');
  const id = searchParams.get('id');

  if (!kind || !id) {
    return NextResponse.json({ error: 'Не указан элемент для удаления' }, { status: 400 });
  }

  try {
    if (kind === 'category') {
      const used = await prisma.product.count({ where: { categoryId: id } });
      if (used > 0) {
        return NextResponse.json(
          { error: `В этой категории есть товары (${used} шт.). Сначала перенесите их в другую категорию.` },
          { status: 409 }
        );
      }
      await prisma.category.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    if (kind === 'brand') {
      const used = await prisma.product.count({ where: { brandId: id } });
      if (used > 0) {
        return NextResponse.json(
          { error: `Этот бренд указан у товаров (${used} шт.). Сначала смените бренд у этих товаров.` },
          { status: 409 }
        );
      }
      await prisma.brand.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    if (kind === 'viscosity') {
      await prisma.viscosity.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    if (kind === 'volume') {
      await prisma.volumePreset.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Неизвестный тип справочника' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Не удалось удалить запись' }, { status: 500 });
  }
}
