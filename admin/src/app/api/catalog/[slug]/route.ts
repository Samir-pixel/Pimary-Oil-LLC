import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { corsJson, getCorsHeaders } from '@/lib/cors';

export const dynamic = 'force-dynamic';

export async function OPTIONS(req: NextRequest) {
  return new Response(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const product = await prisma.product.findFirst({
    where: {
      slug,
      isPublished: true,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true, country: true } },
      viscosity: { select: { id: true, value: true } },
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { orderBy: { sortOrder: 'asc' } },
    },
  });

  if (!product) {
    return corsJson(
      { error: 'Товар не найден или временно скрыт с сайта' },
      { status: 404, request: req }
    );
  }

  const variants = product.variants.map((v) => ({
    id: v.id,
    volume: v.volumeLabel,
    sku: v.sku,
    price: Number(v.price),
    oldPrice: v.oldPrice !== null ? Number(v.oldPrice) : null,
    discountType: v.discountType,
    discountPercent: v.discountPercent !== null ? Number(v.discountPercent) : null,
    inStock: product.inStock && v.inStock,
    currency: 'TJS',
  }));

  const primaryImg = product.images.find((img) => img.isPrimary) || product.images[0] || null;

  return corsJson({
    id: product.id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    brand: product.brand,
    viscosity: product.viscosity?.value || null,
    description: product.description,
    specifications: {
      api: product.apiSpec,
      acea: product.aceaSpec,
      approvals: product.approvals,
    },
    suitableFor: product.suitableFor,
    inStock: product.inStock && variants.some((v) => v.inStock),
    currency: 'TJS',
    primaryImage: primaryImg
      ? { url: primaryImg.url, thumbUrl: primaryImg.thumbUrl, alt: primaryImg.alt || product.name }
      : null,
    images: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      thumbUrl: img.thumbUrl,
      alt: img.alt || product.name,
      packageType: img.packageType,
      isPrimary: img.isPrimary,
    })),
    variants,
  }, { request: req });
}
