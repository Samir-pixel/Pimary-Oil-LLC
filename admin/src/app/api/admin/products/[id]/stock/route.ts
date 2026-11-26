import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';

const patchSchema = z.object({
  inStock: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные параметры обновления' }, { status: 400 });
  }

  const { inStock, isPublished } = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    const product = await tx.product.update({
      where: { id },
      data: {
        ...(inStock !== undefined ? { inStock } : {}),
        ...(isPublished !== undefined ? { isPublished } : {}),
      },
      include: { variants: { orderBy: { sortOrder: 'asc' } } },
    });

    // Если товар включают «В наличии», а все его фасовки были выключены — включаем их тоже
    if (inStock === true && product.variants.every((v) => !v.inStock)) {
      await tx.productVariant.updateMany({
        where: { productId: id },
        data: { inStock: true },
      });
    }

    return tx.product.findUnique({
      where: { id },
      include: { variants: { orderBy: { sortOrder: 'asc' } } },
    });
  });

  return NextResponse.json({ item: updated });
}
