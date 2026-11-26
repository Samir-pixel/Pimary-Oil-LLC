import { DiscountType } from '@prisma/client';

export interface VariantPriceInput {
  regularPrice: number;
  discountType: DiscountType;
  discountPercent?: number | null;
  customNewPrice?: number | null;
}

export interface ComputedVariantPrices {
  regularPrice: number;
  discountType: DiscountType;
  discountPercent: number | null;
  price: number;
  oldPrice: number | null;
}

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function computeVariantPrices(input: VariantPriceInput): ComputedVariantPrices {
  const regular = roundMoney(Math.max(0, Number(input.regularPrice) || 0));

  if (input.discountType === 'PERCENT') {
    const pct = Math.min(99, Math.max(0, Number(input.discountPercent) || 0));
    if (pct > 0 && regular > 0) {
      const discounted = roundMoney(regular * (1 - pct / 100));
      return {
        regularPrice: regular,
        discountType: 'PERCENT',
        discountPercent: roundMoney(pct),
        price: discounted,
        oldPrice: regular,
      };
    }
  }

  if (input.discountType === 'FIXED_PRICE') {
    const fixed = roundMoney(Math.max(0, Number(input.customNewPrice) || 0));
    if (fixed > 0 && fixed < regular) {
      const pct = regular > 0 ? roundMoney(((regular - fixed) / regular) * 100) : null;
      return {
        regularPrice: regular,
        discountType: 'FIXED_PRICE',
        discountPercent: pct,
        price: fixed,
        oldPrice: regular,
      };
    }
  }

  return {
    regularPrice: regular,
    discountType: 'NONE',
    discountPercent: null,
    price: regular,
    oldPrice: null,
  };
}
