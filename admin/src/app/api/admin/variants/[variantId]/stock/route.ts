import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';

const variantStockSchema = z.object({
  inStock: z.boolean(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ variantId: string }> }
) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { variantId } = await context.params;
  const parsed = variantStockSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные параметры наличия' }, { status: 400 });
  }

  const { inStock } = parsed.data;

  const result = await prisma.$transaction(async (tx) => {
    const updatedVariant = await tx.productVariant.update({
      where: { id: variantId },
      data: { inStock },
    });

    const siblings = await tx.productVariant.findMany({
      where: { productId: updatedVariant.productId },
    });

    const anySiblingInStock = siblings.some((s) => s.inStock);

    // Синхронизируем общий флаг товара: если включили фасовку — товар снова в наличии; если все выключены — нет в наличии
    const updatedProduct = await tx.product.update({
      where: { id: updatedVariant.productId },
      data: { inStock: anySiblingInStock },
    });

    return {
      variant: updatedVariant,
      productInStock: updatedProduct.inStock,
    };
  });

  return NextResponse.json(result);
}
