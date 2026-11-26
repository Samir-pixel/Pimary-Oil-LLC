import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';
import { sanitizePlainText } from '@/lib/slug';

const updateLeadSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  managerNote: z.string().max(3000).optional().nullable(),
  isViewed: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  const parsed = updateLeadSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Проверьте переданные данные' }, { status: 400 });
  }

  const { status, managerNote, isViewed } = parsed.data;

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(status !== undefined ? { status } : {}),
      ...(managerNote !== undefined
        ? { managerNote: managerNote ? sanitizePlainText(managerNote) : null }
        : {}),
      // При смене статуса или добавлении заметки автоматически помечаем заявку просмотренной
      isViewed: isViewed !== undefined ? isViewed : true,
    },
  });

  return NextResponse.json({ item: updated });
}
