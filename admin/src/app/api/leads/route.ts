import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { corsJson, getCorsHeaders } from '@/lib/cors';
import { checkRateLimit } from '@/lib/rate-limit';
import { sanitizePlainText } from '@/lib/slug';
import { dispatchLeadTelegramNotifications } from '@/lib/telegram';

const leadItemInputSchema = z.object({
  productId: z.string().optional(),
  variantId: z.string().optional(),
  productName: z.string().max(180).optional(),
  volume: z.string().max(60).optional(),
  quantity: z.coerce.number().int().min(1).max(9999).default(1),
});

const createLeadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Пожалуйста, укажите ваше имя (минимум 2 буквы)')
    .max(100, 'Имя слишком длинное'),
  phone: z
    .string()
    .trim()
    .min(6, 'Пожалуйста, укажите корректный номер телефона')
    .max(30, 'Номер телефона слишком длинный')
    .refine((val) => /\d{6,}/.test(val.replace(/\D/g, '')), {
      message: 'Номер телефона должен содержать минимум 6 цифр',
    }),
  comment: z.string().max(2000, 'Комментарий слишком длинный').optional().nullable(),
  items: z.array(leadItemInputSchema).max(50).optional().default([]),
  // Honeypot-поля для защиты от спам-ботов (должны оставаться пустыми у живого человека)
  website: z.string().optional(),
  company_url: z.string().optional(),
  _hp: z.string().optional(),
});

export async function OPTIONS(req: NextRequest) {
  return new Response(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function POST(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const clientIp = forwarded ? forwarded.split(',')[0].trim() : 'local';

  // 1. Ограничение частоты запросов (Rate Limit)
  const rate = checkRateLimit(`leads:${clientIp}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return corsJson(
      {
        error:
          'Вы уже отправили несколько заявок подряд. Пожалуйста, подождите пару минут или позвоните нам напрямую.',
      },
      { status: 429, request: req }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return corsJson({ error: 'Некорректный формат запроса' }, { status: 400, request: req });
  }

  const parsed = createLeadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return corsJson(
      { error: parsed.error.issues[0]?.message || 'Пожалуйста, проверьте поля формы' },
      { status: 400, request: req }
    );
  }

  const data = parsed.data;

  // 2. Honeypot-проверка: если скрытое поле заполнено ботом — тихо завершаем без сохранения спама
  if (
    (data.website && data.website.trim().length > 0) ||
    (data.company_url && data.company_url.trim().length > 0) ||
    (data._hp && data._hp.trim().length > 0)
  ) {
    return corsJson({ ok: true, message: 'Заявка принята' }, { status: 200, request: req });
  }

  // 3. Подготовка выбранных товаров и фасовок (с подгрузкой актуальных названий и цен из БД)
  const resolvedItems: {
    productId: string | null;
    variantId: string | null;
    productName: string;
    variantLabel: string | null;
    sku: string | null;
    unitPrice: number | null;
    quantity: number;
  }[] = [];

  for (const rawItem of data.items) {
    let productId: string | null = null;
    let variantId: string | null = null;
    let productName = rawItem.productName ? sanitizePlainText(rawItem.productName) : '';
    let variantLabel: string | null = rawItem.volume ? sanitizePlainText(rawItem.volume) : null;
    let sku: string | null = null;
    let unitPrice: number | null = null;

    if (rawItem.variantId) {
      const foundVariant = await prisma.productVariant.findUnique({
        where: { id: rawItem.variantId },
        include: { product: true },
      });
      if (foundVariant) {
        productId = foundVariant.productId;
        variantId = foundVariant.id;
        productName = foundVariant.product.name;
        variantLabel = foundVariant.volumeLabel;
        sku = foundVariant.sku;
        unitPrice = Number(foundVariant.price);
      }
    } else if (rawItem.productId) {
      const foundProduct = await prisma.product.findUnique({
        where: { id: rawItem.productId },
        include: { variants: { orderBy: { sortOrder: 'asc' } } },
      });
      if (foundProduct) {
        productId = foundProduct.id;
        productName = foundProduct.name;
        const matchedVariant = rawItem.volume
          ? foundProduct.variants.find(
              (v) => v.volumeLabel.toLowerCase() === rawItem.volume!.trim().toLowerCase()
            )
          : foundProduct.variants[0];
        if (matchedVariant) {
          variantId = matchedVariant.id;
          variantLabel = matchedVariant.volumeLabel;
          sku = matchedVariant.sku;
          unitPrice = Number(matchedVariant.price);
        }
      }
    }

    if (productName) {
      resolvedItems.push({
        productId,
        variantId,
        productName,
        variantLabel,
        sku,
        unitPrice,
        quantity: rawItem.quantity,
      });
    }
  }

  // 4. Сначала гарантированно сохраняем заявку в БД (даже если Telegram недоступен)
  const createdLead = await prisma.lead.create({
    data: {
      name: sanitizePlainText(data.name),
      phone: sanitizePlainText(data.phone),
      comment: data.comment ? sanitizePlainText(data.comment) : null,
      status: 'NEW',
      isViewed: false,
      sourceIp: clientIp,
      items:
        resolvedItems.length > 0
          ? {
              create: resolvedItems,
            }
          : undefined,
    },
  });

  // 5. Отправляем уведомление в Telegram (любые сбои логируются в NotificationLog для автоповтора)
  await dispatchLeadTelegramNotifications(createdLead.id);

  return corsJson(
    {
      ok: true,
      leadId: createdLead.id,
      message: 'Спасибо! Ваша заявка принята. Менеджер свяжется с вами в ближайшее время.',
    },
    { status: 201, request: req }
  );
}
