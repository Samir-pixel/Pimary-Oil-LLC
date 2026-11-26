'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  EyeOff,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Package,
} from 'lucide-react';
import { ru } from '@/i18n';

interface VariantItem {
  id: string;
  volumeLabel: string;
  sku: string | null;
  price: number;
  oldPrice: number | null;
  inStock: boolean;
}

interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  isPublished: boolean;
  inStock: boolean;
  leadsCount: number;
  category: { id: string; name: string };
  brand: { id: string; name: string };
  viscosity: { id: string; value: string } | null;
  images: { id: string; thumbUrl: string; url: string; isPrimary: boolean }[];
  variants: VariantItem[];
}

interface FilterOption {
  id: string;
  name: string;
}

function ProductsPageInner() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<FilterOption[]>([]);
  const [brands, setBrands] = useState<FilterOption[]>([]);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [inStockFilter, setInStockFilter] = useState(searchParams.get('inStock') || '');
  const [loading, setLoading] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<ProductListItem | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const cancelModalBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetch('/api/admin/dictionaries', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setCategories(d.categories || []);
        setBrands(d.brands || []);
      })
      .catch(() => {});
  }, []);

  // Управление фокусом и клавишей Escape для модального окна удаления
  useEffect(() => {
    if (!deleteTarget) return;
    cancelModalBtnRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDeleteTarget(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteTarget]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('q', search.trim());
      if (categoryId) qs.set('categoryId', categoryId);
      if (brandId) qs.set('brandId', brandId);
      if (inStockFilter) qs.set('inStock', inStockFilter);

      const res = await fetch(`/api/admin/products?${qs.toString()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, brandId, inStockFilter]);

  useEffect(() => {
    const timer = setTimeout(loadProducts, 200);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  // Переключение наличия товара целиком в 1 клик прямо из списка
  async function toggleProductStock(product: ProductListItem) {
    const nextVal = !product.inStock;
    setActionBusyId(product.id);

    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id
          ? {
              ...p,
              inStock: nextVal,
              variants:
                nextVal && p.variants.every((v) => !v.inStock)
                  ? p.variants.map((v) => ({ ...v, inStock: true }))
                  : p.variants,
            }
          : p
      )
    );

    try {
      const res = await fetch(`/api/admin/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: nextVal }),
      });
      if (!res.ok) {
        await loadProducts();
      }
    } finally {
      setActionBusyId(null);
    }
  }

  // Переключение наличия конкретной фасовки в 1 клик прямо из списка
  async function toggleVariantStock(productId: string, variant: VariantItem) {
    const nextVal = !variant.inStock;
    setActionBusyId(variant.id);

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextVariants = p.variants.map((v) =>
          v.id === variant.id ? { ...v, inStock: nextVal } : v
        );
        return {
          ...p,
          variants: nextVariants,
          inStock: nextVariants.some((v) => v.inStock),
        };
      })
    );

    try {
      const res = await fetch(`/api/admin/variants/${variant.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: nextVal }),
      });
      if (!res.ok) {
        await loadProducts();
      }
    } finally {
      setActionBusyId(null);
    }
  }

  // Скрыть / показать товар на сайте
  async function toggleProductPublished(product: ProductListItem, forceValue?: boolean) {
    const nextVal = forceValue !== undefined ? forceValue : !product.isPublished;
    setActionBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: nextVal }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, isPublished: nextVal } : p))
        );
      }
    } finally {
      setActionBusyId(null);
      setDeleteTarget(null);
    }
  }

  async function confirmDeleteProduct(product: ProductListItem, force = false) {
    setActionBusyId(product.id);
    try {
      const res = await fetch(
        `/api/admin/products/${product.id}${force ? '?force=true' : ''}`,
        { method: 'DELETE' }
      );
      if (res.status === 409) {
        const data = await res.json();
        setDeleteTarget({ ...product, leadsCount: data.leadsCount || 1 });
        return;
      }
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        setDeleteTarget(null);
      }
    } finally {
      setActionBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Заголовок и кнопка добавления */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
            {ru.products.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{ru.products.subtitle}</p>
        </div>
        <Link href="/admin/products/new" className="btn-gold shrink-0">
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>{ru.products.addButton}</span>
        </Link>
      </div>

      {/* Поиск и фильтры */}
      <div className="card-panel p-3.5 sm:p-4 space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={ru.products.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ru.products.searchPlaceholder}
            className="input-field pl-11"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            aria-label={ru.products.filterCategory}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="input-field text-sm"
          >
            <option value="">
              {ru.products.filterCategory}: {ru.common.all}
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label={ru.products.filterBrand}
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="input-field text-sm"
          >
            <option value="">
              {ru.products.filterBrand}: {ru.common.all}
            </option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            aria-label={ru.products.filterStock}
            value={inStockFilter}
            onChange={(e) => setInStockFilter(e.target.value)}
            className="input-field text-sm"
          >
            <option value="">
              {ru.products.filterStock}: {ru.common.all}
            </option>
            <option value="true">{ru.common.inStock}</option>
            <option value="false">{ru.common.outOfStock}</option>
          </select>
        </div>
      </div>

      {/* Список карточек товаров */}
      {loading ? (
        <div className="card-panel p-10 text-center text-slate-600">{ru.common.loading}</div>
      ) : products.length === 0 ? (
        <div className="card-panel p-10 text-center space-y-3">
          <Package className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <p className="text-sm text-slate-600">{ru.products.emptyList}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => {
            const thumb = product.images[0]?.thumbUrl || product.images[0]?.url;
            const effectiveInStock =
              product.inStock && product.variants.some((v) => v.inStock);

            return (
              <div
                key={product.id}
                className={`card-panel p-3.5 sm:p-4 transition-colors ${
                  !product.isPublished ? 'opacity-75 bg-slate-50' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Миниатюра */}
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-[4px] border border-slate-200 bg-brand-navy flex items-center justify-center"
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-7 w-7 text-brand-warm" aria-hidden="true" />
                    )}
                  </Link>

                  {/* Информация и переключатель общего наличия */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-1">
                      <span className="font-semibold text-slate-800">{product.category.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.brand.name}</span>
                      {product.viscosity && (
                        <span className="rounded-[2px] border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono font-semibold tabular-nums text-slate-900">
                          {product.viscosity.value}
                        </span>
                      )}
                      {!product.isPublished && (
                        <span className="rounded-[2px] bg-slate-200 px-2 py-0.5 font-semibold text-slate-800">
                          {ru.common.hiddenFromSite}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-heading text-base sm:text-lg font-semibold tracking-tight text-slate-950 hover:text-[#8A5A00] line-clamp-2"
                    >
                      {product.name}
                    </Link>

                    {/* Фасовки с ценами и переключателем наличия в 1 клик (тач-зона >= 44px, отступ 8px) */}
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {product.variants.map((v) => {
                        const active = product.inStock && v.inStock;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            disabled={actionBusyId === v.id}
                            onClick={() => toggleVariantStock(product.id, v)}
                            title="Нажмите, чтобы переключить наличие этой фасовки"
                            className={`inline-flex items-center gap-2 rounded-[2px] border px-3 py-2 text-xs transition-colors min-h-[44px] ${
                              active
                                ? 'border-emerald-300 bg-emerald-50 text-slate-900 hover:bg-emerald-100'
                                : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                                active ? 'bg-emerald-600' : 'bg-slate-400'
                              }`}
                            />
                            <span className="font-mono font-semibold tabular-nums">
                              {v.volumeLabel}:
                            </span>
                            {v.oldPrice !== null && (
                              <span className="font-mono tabular-nums line-through text-slate-500">
                                {v.oldPrice}
                              </span>
                            )}
                            <span className="font-mono font-bold tabular-nums">
                              {v.price} {ru.common.currencyCode}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Панель быстрых действий внизу карточки (тач-зоны >= 44px, отступ 8px) */}
                <div className="mt-3.5 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={actionBusyId === product.id}
                    onClick={() => toggleProductStock(product)}
                    className={`inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors min-h-[44px] ${
                      effectiveInStock
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                        : 'border-red-300 bg-red-50 text-red-950 hover:bg-red-100'
                    }`}
                  >
                    {effectiveInStock ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span>{ru.common.inStock}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-700" aria-hidden="true" />
                        <span>{ru.common.outOfStock}</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleProductPublished(product)}
                      aria-label={product.isPublished ? ru.common.hideFromSite : ru.common.showOnSite}
                      title={product.isPublished ? ru.common.hideFromSite : ru.common.showOnSite}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-brand-navy min-h-[44px] min-w-[44px] justify-center"
                    >
                      {product.isPublished ? (
                        <>
                          <EyeOff className="h-4 w-4 text-slate-600" aria-hidden="true" />
                          <span className="hidden sm:inline">Скрыть</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 text-brand-goldDark" aria-hidden="true" />
                          <span className="hidden sm:inline">Показать</span>
                        </>
                      )}
                    </button>

                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-brand-navy hover:border-brand-navy min-h-[44px]"
                    >
                      <Edit3 className="h-4 w-4 text-brand-goldDark" aria-hidden="true" />
                      <span>{ru.common.edit}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      aria-label={`${ru.common.delete}: ${product.name}`}
                      className="icon-btn-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Модальное окно подтверждения удаления (WAI-ARIA dialog + Escape) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <div className="w-full max-w-md rounded-[4px] border border-slate-300 bg-white p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-red-50 text-red-700">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-product-dialog-title"
                  className="font-heading text-lg font-bold tracking-tight text-slate-950"
                >
                  {deleteTarget.leadsCount > 0
                    ? ru.products.deleteDialog.hasLeadsTitle
                    : ru.products.deleteDialog.confirmTitle}
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  «{deleteTarget.name}»
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {deleteTarget.leadsCount > 0
                    ? `${ru.products.deleteDialog.hasLeadsText} (Заявок в истории: ${deleteTarget.leadsCount})`
                    : ru.products.deleteDialog.confirmText}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              {deleteTarget.leadsCount > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => toggleProductPublished(deleteTarget, false)}
                    className="btn-gold w-full"
                  >
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                    <span>{ru.products.deleteDialog.hideInsteadButton}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDeleteProduct(deleteTarget, true)}
                    className="btn-danger w-full"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Всё равно удалить товар</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => confirmDeleteProduct(deleteTarget, false)}
                  className="btn-danger w-full"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Да, удалить навсегда</span>
                </button>
              )}

              <button
                ref={cancelModalBtnRef}
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary w-full"
              >
                {ru.common.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="card-panel p-10 text-center text-slate-600">
          {ru.common.loading}
        </div>
      }
    >
      <ProductsPageInner />
    </Suspense>
  );
}
