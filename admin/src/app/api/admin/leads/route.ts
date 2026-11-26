import { NextRequest, NextResponse } from 'next/server';
import { Prisma, LeadStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';

export const dynamic = 'force-dynamic';

function escapeCsvCell(value: string): string {
  const clean = value.replace(/\r?\n/g, ' ').trim();
  // Защита от CSV-инъекций при открытии в Excel
  const safeFormula = /^[=+\-@]/.test(clean) ? `'${clean}` : clean;
  return `"${safeFormula.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('q')?.trim();
  const statusParam = searchParams.get('status')?.trim();
  const dateFrom = searchParams.get('dateFrom')?.trim();
  const dateTo = searchParams.get('dateTo')?.trim();
  const sort = searchParams.get('sort') === 'oldest' ? 'asc' : 'desc';
  const format = searchParams.get('format');

  const where: Prisma.LeadWhereInput = {};

  if (
    statusParam &&
    ['NEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(statusParam)
  ) {
    where.status = statusParam as LeadStatus;
  }

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) {
      const from = new Date(`${dateFrom}T00:00:00`);
      if (!Number.isNaN(from.getTime())) where.createdAt.gte = from;
    }
    if (dateTo) {
      const to = new Date(`${dateTo}T23:59:59.999`);
      if (!Number.isNaN(to.getTime())) where.createdAt.lte = to;
    }
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { comment: { contains: search, mode: 'insensitive' } },
      { managerNote: { contains: search, mode: 'insensitive' } },
      { items: { some: { productName: { contains: search, mode: 'insensitive' } } } },
    ];
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: sort },
    include: {
      items: true,
      notifications: {
        orderBy: { updatedAt: 'desc' },
      },
    },
  });

  if (format === 'csv') {
    const statusLabels: Record<LeadStatus, string> = {
      NEW: 'Новая',
      IN_PROGRESS: 'В работе',
      COMPLETED: 'Выполнена',
      CANCELLED: 'Отменена',
    };

    const header = [
      'Дата и время',
      'Имя клиента',
      'Телефон',
      'Статус',
      'Товары и фасовки',
      'Комментарий клиента',
      'Заметка менеджера',
    ]
      .map(escapeCsvCell)
      .join(';');

    const rows = leads.map((lead) => {
      const dt = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Asia/Dushanbe',
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(lead.createdAt);

      const itemsStr = lead.items
        .map(
          (i) =>
            `${i.productName}${i.variantLabel ? ` (${i.variantLabel})` : ''} x${i.quantity}`
        )
        .join(', ');

      return [
        dt,
        lead.name,
        lead.phone,
        statusLabels[lead.status],
        itemsStr,
        lead.comment || '',
        lead.managerNote || '',
      ]
        .map(escapeCsvCell)
        .join(';');
    });

    // UTF-8 BOM для корректного открытия русских и таджикских букв в Excel
    const csvContent = '\uFEFF' + [header, ...rows].join('\r\n');
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="leads-primary-oil-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  }

  const unviewedCount = await prisma.lead.count({ where: { isViewed: false } });

  return NextResponse.json({
    items: leads.map((l) => ({
      ...l,
      items: l.items.map((i) => ({
        ...i,
        unitPrice: i.unitPrice !== null ? Number(i.unitPrice) : null,
      })),
    })),
    unviewedCount,
  });
}

export async function POST(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const body = await req.json().catch(() => ({}));
  if (body.action === 'markAllViewed') {
    await prisma.lead.updateMany({
      where: { isViewed: false },
      data: { isViewed: true },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Неизвестное действие' }, { status: 400 });
}
