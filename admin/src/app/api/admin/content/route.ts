import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { LocationType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';
import { sanitizePlainText } from '@/lib/slug';
import { deleteStoredImagePair } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const ALLOWED_TEXT_KEYS = [
  'home_hero_title',
  'home_hero_subtitle',
  'about_title',
  'about_text',
  'delivery_info',
  'wholesale_info',
  'contact_phones',
  'whatsapp_phone',
  'contact_emails',
] as const;

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const [settings, banners, promotions, addresses] = await Promise.all([
    prisma.siteSetting.findMany({
      where: { key: { in: [...ALLOWED_TEXT_KEYS] } },
    }),
    prisma.banner.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
    prisma.promotion.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
    prisma.storeAddress.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
  ]);

  const settingsMap: Record<string, string> = {};
  for (const s of settings) {
    settingsMap[s.key] = s.value;
  }

  return NextResponse.json({
    settings: settingsMap,
    banners,
    promotions,
    addresses,
  });
}

const updateTextsSchema = z.object({
  entity: z.literal('settings'),
  values: z.record(z.string().max(10000)),
});

const bannerSchema = z.object({
  entity: z.literal('banner'),
  id: z.string().optional(),
  title: z.string().trim().min(2, 'Введите заголовок баннера').max(180),
  subtitle: z.string().max(300).optional().nullable(),
  imageUrl: z.string().min(1, 'Загрузите картинку баннера'),
  thumbUrl: z.string().optional().nullable(),
  storageKey: z.string().optional().nullable(),
  thumbStorageKey: z.string().optional().nullable(),
  linkUrl: z.string().max(500).optional().nullable(),
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

const promotionSchema = z.object({
  entity: z.literal('promotion'),
  id: z.string().optional(),
  title: z.string().trim().min(2, 'Введите название акции').max(180),
  description: z.string().trim().min(2, 'Опишите условия акции').max(3000),
  badgeText: z.string().max(60).optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  thumbUrl: z.string().optional().nullable(),
  storageKey: z.string().optional().nullable(),
  thumbStorageKey: z.string().optional().nullable(),
  linkUrl: z.string().max(500).optional().nullable(),
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

const addressSchema = z.object({
  entity: z.literal('address'),
  id: z.string().optional(),
  name: z.string().trim().min(2, 'Укажите название склада или магазина').max(160),
  type: z.enum(['WAREHOUSE', 'STORE', 'OFFICE']).default('WAREHOUSE'),
  city: z.string().trim().min(2, 'Укажите город').max(80),
  address: z.string().trim().min(3, 'Укажите адрес').max(300),
  phones: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  workingHours: z.string().trim().min(2, 'Укажите часы работы').max(180),
  mapLink: z.string().max(600).optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

const reorderSchema = z.object({
  entity: z.literal('reorder'),
  target: z.enum(['banner', 'promotion', 'address']),
  orderedIds: z.array(z.string()),
});

function parseOptionalDate(val?: string | null): Date | null {
  if (!val || !val.trim()) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function POST(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  try {
    const raw = await req.json();

    if (raw.entity === 'settings') {
      const parsed = updateTextsSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Проверьте текстовые поля' }, { status: 400 });
      }
      for (const key of ALLOWED_TEXT_KEYS) {
        if (parsed.data.values[key] !== undefined) {
          const group = key.startsWith('contact_') || key === 'whatsapp_phone' ? 'contacts' : 'texts';
          const cleanVal = sanitizePlainText(parsed.data.values[key]);
          await prisma.siteSetting.upsert({
            where: { key },
            update: { value: cleanVal, group },
            create: { key, value: cleanVal, group },
          });
        }
      }
      return NextResponse.json({ ok: true });
    }

    if (raw.entity === 'banner') {
      const parsed = bannerSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Проверьте поля баннера' },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const payload = {
        title: sanitizePlainText(d.title),
        subtitle: d.subtitle ? sanitizePlainText(d.subtitle) : null,
        imageUrl: d.imageUrl,
        thumbUrl: d.thumbUrl || null,
        storageKey: d.storageKey || null,
        thumbStorageKey: d.thumbStorageKey || null,
        linkUrl: d.linkUrl ? d.linkUrl.trim() : null,
        startsAt: parseOptionalDate(d.startsAt),
        endsAt: parseOptionalDate(d.endsAt),
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      };

      const saved = d.id
        ? await prisma.banner.update({ where: { id: d.id }, data: payload })
        : await prisma.banner.create({ data: payload });

      return NextResponse.json({ item: saved });
    }

    if (raw.entity === 'promotion') {
      const parsed = promotionSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Проверьте поля акции' },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const payload = {
        title: sanitizePlainText(d.title),
        description: sanitizePlainText(d.description),
        badgeText: d.badgeText ? sanitizePlainText(d.badgeText) : null,
        imageUrl: d.imageUrl || null,
        thumbUrl: d.thumbUrl || null,
        storageKey: d.storageKey || null,
        thumbStorageKey: d.thumbStorageKey || null,
        linkUrl: d.linkUrl ? d.linkUrl.trim() : null,
        startsAt: parseOptionalDate(d.startsAt),
        endsAt: parseOptionalDate(d.endsAt),
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      };

      const saved = d.id
        ? await prisma.promotion.update({ where: { id: d.id }, data: payload })
        : await prisma.promotion.create({ data: payload });

      return NextResponse.json({ item: saved });
    }

    if (raw.entity === 'address') {
      const parsed = addressSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Проверьте поля адреса' },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const payload = {
        name: sanitizePlainText(d.name),
        type: d.type as LocationType,
        city: sanitizePlainText(d.city),
        address: sanitizePlainText(d.address),
        phones: d.phones.map((p) => sanitizePlainText(p)).filter(Boolean),
        workingHours: sanitizePlainText(d.workingHours),
        mapLink: d.mapLink ? d.mapLink.trim() : null,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      };

      const saved = d.id
        ? await prisma.storeAddress.update({ where: { id: d.id }, data: payload })
        : await prisma.storeAddress.create({ data: payload });

      return NextResponse.json({ item: saved });
    }

    if (raw.entity === 'reorder') {
      const parsed = reorderSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Некорректный порядок элементов' }, { status: 400 });
      }
      const { target, orderedIds } = parsed.data;
      await prisma.$transaction(
        orderedIds.map((id, idx) => {
          if (target === 'banner') {
            return prisma.banner.update({ where: { id }, data: { sortOrder: idx + 1 } });
          }
          if (target === 'promotion') {
            return prisma.promotion.update({ where: { id }, data: { sortOrder: idx + 1 } });
          }
          return prisma.storeAddress.update({ where: { id }, data: { sortOrder: idx + 1 } });
        })
      );
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Неизвестный тип данных' }, { status: 400 });
  } catch (err) {
    console.error('Ошибка сохранения контента:', err);
    return NextResponse.json({ error: 'Не удалось сохранить изменения' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const entity = searchParams.get('entity');
  const id = searchParams.get('id');

  if (!entity || !id) {
    return NextResponse.json({ error: 'Не указана запись для удаления' }, { status: 400 });
  }

  if (entity === 'banner') {
    const found = await prisma.banner.findUnique({ where: { id } });
    if (found) {
      await prisma.banner.delete({ where: { id } });
      await deleteStoredImagePair(found.storageKey, found.thumbStorageKey);
    }
    return NextResponse.json({ ok: true });
  }

  if (entity === 'promotion') {
    const found = await prisma.promotion.findUnique({ where: { id } });
    if (found) {
      await prisma.promotion.delete({ where: { id } });
      await deleteStoredImagePair(found.storageKey, found.thumbStorageKey);
    }
    return NextResponse.json({ ok: true });
  }

  if (entity === 'address') {
    await prisma.storeAddress.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Неизвестный тип элемента' }, { status: 400 });
}
