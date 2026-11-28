import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { corsJson, getCorsHeaders } from '@/lib/cors';

export const dynamic = 'force-dynamic';

export async function OPTIONS(req: NextRequest) {
  return new Response(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category')?.trim();
  const brand = searchParams.get('brand')?.trim();
  const viscosity = searchParams.get('viscosity')?.trim();
  const inStockParam = searchParams.get('inStock')?.trim();
  const search = searchParams.get('q')?.trim() || searchParams.get('search')?.trim();

  const where: Prisma.ProductWhereInput = {
    isPublished: true,
  };

  if (category) {
    where.category = {
      OR: [{ slug: category }, { id: category }],
    };
  }

  if (brand) {
    where.brand = {
      OR: [{ slug: brand }, { id: brand }],
    };
  }

  if (viscosity) {
    where.viscosity = {
      OR: [
        { value: { equals: viscosity, mode: 'insensitive' } },
        { id: viscosity },
      ],
    };
  }

  if (inStockParam === 'true' || inStockParam === '1') {
    where.inStock = true;
    where.variants = { some: { inStock: true } };
  } else if (inStockParam === 'false' || inStockParam === '0') {
    where.OR = [
      { inStock: false },
      { variants: { none: { inStock: true } } },
    ];
  }

  if (search) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []),
      {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { approvals: { contains: search, mode: 'insensitive' } },
          { suitableFor: { has: search } },
          { variants: { some: { sku: { contains: search, mode: 'insensitive' } } } },
        ],
      },
    ];
  }

  const [products, categories, brands, viscosities] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [
        { inStock: 'desc' },
        { category: { sortOrder: 'asc' } },
        { createdAt: 'asc' },
      ],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true, country: true } },
        viscosity: { select: { id: true, value: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: { orderBy: { sortOrder: 'asc' } },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, slug: true },
    }),
    prisma.brand.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true, country: true },
    }),
    prisma.viscosity.findMany({
      orderBy: { sortOrder: 'asc' },
      select: { id: true, value: true },
    }),
  ]);

  const items = products.map((p) => {
    const variants = p.variants.map((v) => ({
      id: v.id,
      volume: v.volumeLabel,
      sku: v.sku,
      price: Number(v.price),
      oldPrice: v.oldPrice !== null ? Number(v.oldPrice) : null,
      discountType: v.discountType,
      discountPercent: v.discountPercent !== null ? Number(v.discountPercent) : null,
      inStock: p.inStock && v.inStock,
      currency: 'TJS',
    }));

    const effectiveInStock = p.inStock && variants.some((v) => v.inStock);
    const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0] || null;

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      brand: p.brand,
      viscosity: p.viscosity?.value || null,
      description: p.description,
      specifications: {
        api: p.apiSpec,
        acea: p.aceaSpec,
        approvals: p.approvals,
      },
      suitableFor: p.suitableFor,
      inStock: effectiveInStock,
      currency: 'TJS',
      primaryImage: primaryImg
        ? { url: primaryImg.url, thumbUrl: primaryImg.thumbUrl, alt: primaryImg.alt || p.name }
        : null,
      images: p.images.map((img) => ({
        id: img.id,
        url: img.url,
        thumbUrl: img.thumbUrl,
        alt: img.alt || p.name,
        packageType: img.packageType,
        isPrimary: img.isPrimary,
      })),
      variants,
    };
  });

  return corsJson({
    currency: 'TJS',
    total: items.length,
    items,
    filters: {
      categories,
      brands,
      viscosities: viscosities.map((v) => v.value),
    },
  }, { request: req });
}
