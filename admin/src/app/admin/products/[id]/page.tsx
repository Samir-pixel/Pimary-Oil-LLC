import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ProductForm from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { orderBy: { sortOrder: 'asc' } },
    },
  });

  if (!product) {
    notFound();
  }

  return (
    <ProductForm
      initialData={{
        id: product.id,
        name: product.name,
        categoryId: product.categoryId,
        brandId: product.brandId,
        viscosityId: product.viscosityId,
        description: product.description,
        apiSpec: product.apiSpec,
        aceaSpec: product.aceaSpec,
        approvals: product.approvals,
        suitableFor: product.suitableFor,
        isPublished: product.isPublished,
        inStock: product.inStock,
        variants: product.variants.map((v) => ({
          id: v.id,
          volumeLabel: v.volumeLabel,
          sku: v.sku,
          regularPrice: Number(v.regularPrice),
          discountType: v.discountType,
          discountPercent: v.discountPercent !== null ? Number(v.discountPercent) : null,
          price: Number(v.price),
          oldPrice: v.oldPrice !== null ? Number(v.oldPrice) : null,
          inStock: v.inStock,
        })),
        images: product.images,
      }}
    />
  );
}
