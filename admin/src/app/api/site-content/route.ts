import { prisma } from '@/lib/prisma';
import { corsJson, getCorsHeaders } from '@/lib/cors';

export const dynamic = 'force-dynamic';

export async function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function GET(req: Request) {
  const now = new Date();

  const [settings, banners, promotions, addresses] = await Promise.all([
    // Строгий белый список групп: секреты Telegram никогда не попадают в публичный ответ
    prisma.siteSetting.findMany({
      where: { group: { in: ['texts', 'contacts'] } },
    }),
    prisma.banner.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        title: true,
        subtitle: true,
        imageUrl: true,
        thumbUrl: true,
        linkUrl: true,
        startsAt: true,
        endsAt: true,
        sortOrder: true,
      },
    }),
    prisma.promotion.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        title: true,
        description: true,
        badgeText: true,
        imageUrl: true,
        thumbUrl: true,
        linkUrl: true,
        startsAt: true,
        endsAt: true,
        sortOrder: true,
      },
    }),
    prisma.storeAddress.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        type: true,
        city: true,
        address: true,
        phones: true,
        workingHours: true,
        mapLink: true,
      },
    }),
  ]);

  const textsMap: Record<string, string> = {};
  for (const s of settings) {
    textsMap[s.key] = s.value;
  }

  const phones = (textsMap.contact_phones || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  const emails = (textsMap.contact_emails || '')
    .split('\n')
    .map((e) => e.trim())
    .filter(Boolean);

  return corsJson({
    texts: {
      homeHeroTitle: textsMap.home_hero_title || '',
      homeHeroSubtitle: textsMap.home_hero_subtitle || '',
      aboutTitle: textsMap.about_title || '',
      aboutText: textsMap.about_text || '',
      deliveryInfo: textsMap.delivery_info || '',
      wholesaleInfo: textsMap.wholesale_info || '',
    },
    contacts: {
      phones,
      whatsappPhone: textsMap.whatsapp_phone || '',
      emails,
    },
    banners,
    promotions,
    addresses,
  }, { request: req });
}
