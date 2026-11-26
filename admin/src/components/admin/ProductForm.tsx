'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  Upload,
  Star,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Check,
  AlertCircle,
  X,
} from 'lucide-react';
import { ru } from '@/i18n';
import { computeVariantPrices } from '@/lib/pricing';

export interface VariantFormState {
  id?: string;
  volumeLabel: string;
  sku: string;
  regularPrice: string;
  discountType: 'NONE' | 'PERCENT' | 'FIXED_PRICE';
  discountPercent: string;
  customNewPrice: string;
  inStock: boolean;
}

export interface ImageFormState {
  id?: string;
  url: string;
  thumbUrl: string;
  storageKey: string;
  thumbStorageKey: string;
  alt: string;
  packageType: string;
  isPrimary: boolean;
}

export interface InitialProductData {
  id: string;
  name: string;
  categoryId: string;
  brandId: string;
  viscosityId: string | null;
  description: string;
  apiSpec: string | null;
  aceaSpec: string | null;
  approvals: string | null;
  suitableFor: string[];
  isPublished: boolean;
  inStock: boolean;
  variants: {
    id: string;
    volumeLabel: string;
    sku: string | null;
    regularPrice: number;
    discountType: 'NONE' | 'PERCENT' | 'FIXED_PRICE';
    discountPercent: number | null;
    price: number;
    oldPrice: number | null;
    inStock: boolean;
  }[];
  images: {
    id: string;
    url: string;
    thumbUrl: string;
    storageKey: string;
    thumbStorageKey: string;
    alt: string | null;
    packageType: string | null;
    isPrimary: boolean;
  }[];
}

interface DictOption {
  id: string;
  name?: string;
  value?: string;
  label?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ProductForm({
  initialData,
}: {
  initialData?: InitialProductData;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<DictOption[]>([]);
  const [brands, setBrands] = useState<DictOption[]>([]);
  const [viscosities, setViscosities] = useState<DictOption[]>([]);
  const [volumePresets, setVolumePresets] = useState<string[]>([
    '1 л',
    '4 л',
    '5 л',
    '20 л',
    'Бочка 200 л',
  ]);

  const [name, setName] = useState(initialData?.name || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '');
  const [brandId, setBrandId] = useState(initialData?.brandId || '');
  const [viscosityId, setViscosityId] = useState(initialData?.viscosityId || '');
  const [isPublished, setIsPublished] = useState(initialData?.isPublished ?? true);
  const [inStock, setInStock] = useState(initialData?.inStock ?? true);
  const [description, setDescription] = useState(initialData?.description || '');
  const [apiSpec, setApiSpec] = useState(initialData?.apiSpec || '');
  const [aceaSpec, setAceaSpec] = useState(initialData?.aceaSpec || '');
  const [approvals, setApprovals] = useState(initialData?.approvals || '');
  const [suitableTags, setSuitableTags] = useState<string[]>(initialData?.suitableFor || []);
  const [tagInput, setTagInput] = useState('');

  // Быстрое создание нового бренда или вязкости прямо из анкеты
  const [addingBrand, setAddingBrand] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [addingViscosity, setAddingViscosity] = useState(false);
  const [newViscosityVal, setNewViscosityVal] = useState('');

  const [images, setImages] = useState<ImageFormState[]>(
    initialData?.images.map((img) => ({
      id: img.id,
      url: img.url,
      thumbUrl: img.thumbUrl,
      storageKey: img.storageKey,
      thumbStorageKey: img.thumbStorageKey,
      alt: img.alt || '',
      packageType: img.packageType || 'Канистра',
      isPrimary: img.isPrimary,
    })) || []
  );

  const [variants, setVariants] = useState<VariantFormState[]>(
    initialData?.variants.length
      ? initialData.variants.map((v) => ({
          id: v.id,
          volumeLabel: v.volumeLabel,
          sku: v.sku || '',
          regularPrice: String(v.regularPrice),
          discountType: v.discountType,
          discountPercent: v.discountPercent !== null ? String(v.discountPercent) : '',
          customNewPrice: v.discountType === 'FIXED_PRICE' ? String(v.price) : '',
          inStock: v.inStock,
        }))
      : [
          {
            volumeLabel: '4 л',
            sku: '',
            regularPrice: '',
            discountType: 'NONE',
            discountPercent: '',
            customNewPrice: '',
            inStock: true,
          },
        ]
  );

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDictionaries() {
      const res = await fetch('/api/admin/dictionaries', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setCategories(data.categories || []);
      setBrands(data.brands || []);
      setViscosities(data.viscosities || []);
      if (Array.isArray(data.volumePresets) && data.volumePresets.length > 0) {
        setVolumePresets(data.volumePresets.map((vp: { label: string }) => vp.label));
      }
      if (!initialData) {
        if (data.categories?.[0]?.id) setCategoryId(data.categories[0].id);
        if (data.brands?.[0]?.id) setBrandId(data.brands[0].id);
      }
    }
    fetchDictionaries();
  }, [initialData]);

  async function handleQuickCreateBrand() {
    if (!newBrandName.trim()) return;
    setError('');
    const res = await fetch('/api/admin/dictionaries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'brand', name: newBrandName.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || ru.common.genericError);
      return;
    }
    setBrands((prev) => {
      const exists = prev.some((b) => b.id === data.item.id);
      return exists ? prev : [...prev, data.item];
    });
    setBrandId(data.item.id);
    setNewBrandName('');
    setAddingBrand(false);
  }

  async function handleQuickCreateViscosity() {
    if (!newViscosityVal.trim()) return;
    setError('');
    const res = await fetch('/api/admin/dictionaries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'viscosity', value: newViscosityVal.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || ru.common.genericError);
      return;
    }
    setViscosities((prev) => {
      const exists = prev.some((v) => v.id === data.item.id);
      return exists ? prev : [...prev, data.item];
    });
    setViscosityId(data.item.id);
    setNewViscosityVal('');
    setAddingViscosity(false);
  }

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError('');

    const validFiles: File[] = [];
    for (const file of Array.from(fileList)) {
      if (file.size > MAX_FILE_SIZE) {
        setError(`${ru.products.photos.fileTooLarge} (${file.name})`);
        return;
      }
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
        setError(`${ru.products.photos.invalidFormat} (${file.name})`);
        return;
      }
      validFiles.push(file);
    }

    setUploadingPhotos(true);
    try {
      const formData = new FormData();
      formData.append('folder', 'products');
      for (const f of validFiles) {
        formData.append('files', f);
      }

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || ru.common.genericError);
        return;
      }

      const added: ImageFormState[] = (data.items || []).map(
        (item: {
          url: string;
          thumbUrl: string;
          storageKey: string;
          thumbStorageKey: string;
        }) => ({
          url: item.url,
          thumbUrl: item.thumbUrl,
          storageKey: item.storageKey,
          thumbStorageKey: item.thumbStorageKey,
          alt: name || '',
          packageType: 'Канистра',
          isPrimary: false,
        })
      );

      setImages((prev) => {
        const next = [...prev, ...added];
        if (next.length > 0 && !next.some((i) => i.isPrimary)) {
          next[0].isPrimary = true;
        }
        return next;
      });
    } catch {
      setError('Не удалось загрузить фотографии. Проверьте подключение и попробуйте снова.');
    } finally {
      setUploadingPhotos(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  }

  function makePrimaryImage(index: number) {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      }))
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }

  function removeImage(index: number) {
    setImages((prev) => {
      const copy = prev.filter((_, i) => i !== index);
      if (copy.length > 0 && !copy.some((i) => i.isPrimary)) {
        copy[0].isPrimary = true;
      }
      return copy;
    });
  }

  function addVariant(presetVolume = '') {
    setVariants((prev) => [
      ...prev,
      {
        volumeLabel: presetVolume,
        sku: '',
        regularPrice: '',
        discountType: 'NONE',
        discountPercent: '',
        customNewPrice: '',
        inStock: true,
      },
    ]);
  }

  function updateVariant(index: number, patch: Partial<VariantFormState>) {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, ...patch } : v))
    );
  }

  function removeVariant(index: number) {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }

  function handleAddTag() {
    const parts = tagInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSuitableTags((prev) => Array.from(new Set([...prev, ...parts])));
    setTagInput('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Пожалуйста, укажите название товара');
      return;
    }

    for (const v of variants) {
      if (!v.volumeLabel.trim()) {
        setError('Укажите объём (фасовку) для каждого варианта товара');
        return;
      }
      const priceNum = Number(v.regularPrice);
      if (!v.regularPrice || Number.isNaN(priceNum) || priceNum <= 0) {
        setError(`Укажите корректную цену в сомони для фасовки «${v.volumeLabel}»`);
        return;
      }
      if (v.discountType === 'FIXED_PRICE') {
        const newPriceNum = Number(v.customNewPrice);
        if (!v.customNewPrice || Number.isNaN(newPriceNum) || newPriceNum <= 0 || newPriceNum >= priceNum) {
          setError(
            `Новая цена со скидкой для «${v.volumeLabel}» должна быть меньше обычной цены (${priceNum} сомони)`
          );
          return;
        }
      }
    }

    // Если в поле «Для каких машин подходит» остался недобавленный текст — добавим его автоматически
    const finalTags = [...suitableTags];
    if (tagInput.trim()) {
      for (const part of tagInput.split(',').map((s) => s.trim()).filter(Boolean)) {
        if (!finalTags.includes(part)) finalTags.push(part);
      }
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        categoryId,
        brandId,
        viscosityId: viscosityId || null,
        description: description.trim(),
        apiSpec: apiSpec.trim() || null,
        aceaSpec: aceaSpec.trim() || null,
        approvals: approvals.trim() || null,
        suitableFor: finalTags,
        isPublished,
        inStock,
        variants: variants.map((v) => ({
          id: v.id,
          volumeLabel: v.volumeLabel.trim(),
          sku: v.sku.trim() || null,
          regularPrice: Number(v.regularPrice),
          discountType: v.discountType,
          discountPercent: v.discountPercent ? Number(v.discountPercent) : null,
          customNewPrice: v.customNewPrice ? Number(v.customNewPrice) : null,
          inStock: v.inStock,
        })),
        images,
      };

      const res = await fetch(
        isEdit ? `/api/admin/products/${initialData!.id}` : '/api/admin/products',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || ru.common.genericError);
        setSaving(false);
        return;
      }

      router.push('/admin/products');
      router.refresh();
    } catch {
      setError(ru.common.genericError);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-8">
      {/* Шапка анкеты */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            aria-label="Вернуться к списку товаров"
            className="icon-btn shrink-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
              {isEdit ? ru.products.editTitle : ru.products.createTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Все цены указываются в сомони ({ru.common.currencyCode})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/admin/products" className="btn-secondary flex-1 sm:flex-none">
            {ru.common.cancel}
          </Link>
          <button type="submit" disabled={saving || uploadingPhotos} className="btn-gold flex-1 sm:flex-none">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? ru.common.saving : 'Сохранить карточку товара'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Основная информация */}
      <section className="card-panel p-4 sm:p-6 space-y-5">
        <h2 className="heading-industrial text-lg font-bold border-b border-slate-200 pb-3">
          1. Основная информация о товаре
        </h2>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            {ru.products.fields.name} *
          </label>
          <p className="text-xs text-slate-500 mb-2">{ru.products.fields.nameHint}</p>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например: North Sea Wave Power SM 5W-30"
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Категория */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              {ru.products.fields.category} *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="input-field"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Бренд + добавление прямо из анкеты */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-800">
                {ru.products.fields.brand} *
              </label>
              <button
                type="button"
                onClick={() => setAddingBrand((v) => !v)}
                className="text-xs font-semibold text-amber-700 hover:text-amber-600"
              >
                {ru.products.fields.addNewBrand}
              </button>
            </div>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              required
              className="input-field"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            {addingBrand && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder={ru.products.fields.newBrandPlaceholder}
                  className="input-field text-sm py-2"
                />
                <button
                  type="button"
                  onClick={handleQuickCreateBrand}
                  className="btn-gold px-3 shrink-0"
                >
                  ОК
                </button>
              </div>
            )}
          </div>

          {/* Вязкость + добавление прямо из анкеты */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-800">
                {ru.products.fields.viscosity}
              </label>
              <button
                type="button"
                onClick={() => setAddingViscosity((v) => !v)}
                className="text-xs font-semibold text-amber-700 hover:text-amber-600"
              >
                {ru.products.fields.addNewViscosity}
              </button>
            </div>
            <select
              value={viscosityId}
              onChange={(e) => setViscosityId(e.target.value)}
              className="input-field"
            >
              <option value="">{ru.products.fields.noViscosity}</option>
              {viscosities.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.value}
                </option>
              ))}
            </select>

            {addingViscosity && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newViscosityVal}
                  onChange={(e) => setNewViscosityVal(e.target.value)}
                  placeholder={ru.products.fields.newViscosityPlaceholder}
                  className="input-field text-sm py-2"
                />
                <button
                  type="button"
                  onClick={handleQuickCreateViscosity}
                  className="btn-gold px-3 shrink-0"
                >
                  ОК
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Переключатели показа на сайте и общего наличия */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-sm text-slate-900">
                {ru.products.fields.isPublished}
              </div>
              <div className="text-xs text-slate-500">{ru.products.fields.isPublishedHint}</div>
            </div>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-6 w-6 accent-amber-500 rounded shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-sm text-slate-900">
                {ru.products.fields.inStock}
              </div>
              <div className="text-xs text-slate-500">
                Можно переключать и одним кликом прямо из списка товаров
              </div>
            </div>
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="h-6 w-6 accent-emerald-600 rounded shrink-0"
            />
          </label>
        </div>
      </section>

      {/* 2. Фасовки, цены (TJS) и скидки */}
      <section className="card-panel p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="heading-industrial text-lg font-bold">
            2. {ru.products.variants.sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {ru.products.variants.sectionHint}
          </p>
        </div>

        {/* Быстрые кнопки добавления популярных объёмов (тач-зоны >= 44px, отступ 8px) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Быстро добавить объём:</span>
          {volumePresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                if (variants.length === 1 && !variants[0].regularPrice && !variants[0].volumeLabel) {
                  updateVariant(0, { volumeLabel: preset });
                } else {
                  addVariant(preset);
                }
              }}
              className="rounded-[3px] border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-semibold tabular-nums text-slate-900 hover:border-[#0A0C0F] hover:bg-slate-50 min-h-[44px]"
            >
              + {preset}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {variants.map((variant, idx) => {
            const preview = computeVariantPrices({
              regularPrice: Number(variant.regularPrice) || 0,
              discountType: variant.discountType,
              discountPercent: Number(variant.discountPercent) || 0,
              customNewPrice: Number(variant.customNewPrice) || 0,
            });

            return (
              <div
                key={variant.id || `new-${idx}`}
                className="rounded-[4px] border border-slate-200 bg-brand-surface p-3.5 sm:p-4 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-semibold text-slate-950">
                    Фасовка №{idx + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer min-h-[44px]">
                      <input
                        type="checkbox"
                        checked={variant.inStock}
                        onChange={(e) => updateVariant(idx, { inStock: e.target.checked })}
                        className="h-5 w-5 accent-emerald-600 rounded-[2px]"
                      />
                      <span>{ru.products.variants.inStockToggle}</span>
                    </label>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVariant(idx)}
                        className="inline-flex items-center gap-1.5 rounded-[2px] border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 min-h-[44px]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Убрать</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ru.products.variants.volumeLabel} *
                    </label>
                    <input
                      type="text"
                      list="volume-presets-list"
                      required
                      value={variant.volumeLabel}
                      onChange={(e) => updateVariant(idx, { volumeLabel: e.target.value })}
                      placeholder={ru.products.variants.volumePlaceholder}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ru.products.variants.regularPriceLabel} *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={variant.regularPrice}
                      onChange={(e) => updateVariant(idx, { regularPrice: e.target.value })}
                      placeholder="Например: 360"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ru.products.variants.skuLabel}
                    </label>
                    <input
                      type="text"
                      value={variant.sku}
                      onChange={(e) => updateVariant(idx, { sku: e.target.value })}
                      placeholder={ru.products.variants.skuPlaceholder}
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Настройка скидки */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {ru.products.variants.discountTypeLabel}
                    </label>
                    <select
                      value={variant.discountType}
                      onChange={(e) =>
                        updateVariant(idx, {
                          discountType: e.target.value as 'NONE' | 'PERCENT' | 'FIXED_PRICE',
                        })
                      }
                      className="input-field"
                    >
                      <option value="NONE">{ru.products.variants.discountNone}</option>
                      <option value="PERCENT">{ru.products.variants.discountPercent}</option>
                      <option value="FIXED_PRICE">{ru.products.variants.discountFixed}</option>
                    </select>
                  </div>

                  {variant.discountType === 'PERCENT' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {ru.products.variants.discountPercentValue}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        max="95"
                        value={variant.discountPercent}
                        onChange={(e) => updateVariant(idx, { discountPercent: e.target.value })}
                        placeholder="Например: 10"
                        className="input-field"
                      />
                    </div>
                  )}

                  {variant.discountType === 'FIXED_PRICE' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {ru.products.variants.newPriceValue}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={variant.customNewPrice}
                        onChange={(e) => updateVariant(idx, { customNewPrice: e.target.value })}
                        placeholder="Например: 320"
                        className="input-field"
                      />
                    </div>
                  )}

                  {Number(variant.regularPrice) > 0 && (
                    <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm">
                      <span className="text-xs text-slate-500 block">
                        {ru.products.variants.finalPricePreview}
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        {preview.oldPrice !== null && (
                          <span className="text-slate-400 line-through text-xs">
                            {preview.oldPrice} {ru.common.currency}
                          </span>
                        )}
                        <span className="font-bold text-slate-900">
                          {preview.price} {ru.common.currency}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <datalist id="volume-presets-list">
          {volumePresets.map((vp) => (
            <option key={vp} value={vp} />
          ))}
        </datalist>

        <button
          type="button"
          onClick={() => addVariant('')}
          className="btn-secondary w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{ru.products.variants.addVariant}</span>
        </button>
      </section>

      {/* 3. Фотографии канистр, бочек и этикеток */}
      <section className="card-panel p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="heading-industrial text-lg font-bold">
            3. {ru.products.photos.sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {ru.products.photos.sectionHint}
          </p>
        </div>

        <input
          ref={galleryInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={uploadingPhotos}
            onClick={() => galleryInputRef.current?.click()}
            className="btn-gold"
          >
            <Upload className="h-4 w-4" />
            <span>
              {uploadingPhotos
                ? ru.products.photos.uploading
                : ru.products.photos.uploadFromGallery}
            </span>
          </button>

          <button
            type="button"
            disabled={uploadingPhotos}
            onClick={() => cameraInputRef.current?.click()}
            className="btn-secondary"
          >
            <Camera className="h-4 w-4 text-amber-600" />
            <span>{ru.products.photos.takePhotoCamera}</span>
          </button>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
            {images.map((img, idx) => (
              <div
                key={img.storageKey}
                className={`rounded-xl border p-3 bg-white space-y-2.5 ${
                  img.isPrimary ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-slate-200'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-100">
                  <img
                    src={img.thumbUrl || img.url}
                    alt={img.alt || name || 'Фото товара'}
                    className="h-full w-full object-cover"
                  />
                  {img.isPrimary && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-1 text-xs font-bold text-slate-950 shadow">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {ru.products.photos.primaryBadge}
                    </span>
                  )}
                </div>

                <select
                  aria-label="Тип фотографии"
                  value={img.packageType}
                  onChange={(e) =>
                    setImages((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, packageType: e.target.value } : item
                      )
                    )
                  }
                  className="input-field py-2 text-sm min-h-[44px]"
                >
                  <option value="Канистра">Фото канистры</option>
                  <option value="Бочка">Фото бочки</option>
                  <option value="Этикетка / допуски">Фото этикетки</option>
                  <option value="Упаковка / фильтр">Фото упаковки / фильтра</option>
                </select>

                <div className="flex items-center justify-between gap-2">
                  {!img.isPrimary ? (
                    <button
                      type="button"
                      onClick={() => makePrimaryImage(idx)}
                      className="rounded-[2px] border border-slate-300 px-3 py-2 text-xs font-semibold text-brand-navy hover:bg-amber-50 hover:border-brand-gold min-h-[44px]"
                    >
                      {ru.products.photos.makePrimary}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-brand-goldDark px-1">
                      Показывается первым
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, -1)}
                      aria-label={ru.common.moveUp}
                      className="icon-btn"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, 1)}
                      aria-label={ru.common.moveDown}
                      className="icon-btn"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label={ru.common.delete}
                      className="icon-btn-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Характеристики и описание */}
      <section className="card-panel p-4 sm:p-6 space-y-4">
        <h2 className="heading-industrial text-lg font-bold border-b border-slate-200 pb-3">
          4. Характеристики, допуски и описание
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              {ru.products.fields.apiSpec}
            </label>
            <input
              type="text"
              value={apiSpec}
              onChange={(e) => setApiSpec(e.target.value)}
              placeholder={ru.products.fields.apiSpecHint}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              {ru.products.fields.aceaSpec}
            </label>
            <input
              type="text"
              value={aceaSpec}
              onChange={(e) => setAceaSpec(e.target.value)}
              placeholder={ru.products.fields.aceaSpecHint}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              {ru.products.fields.approvals}
            </label>
            <input
              type="text"
              value={approvals}
              onChange={(e) => setApprovals(e.target.value)}
              placeholder={ru.products.fields.approvalsHint}
              className="input-field"
            />
          </div>
        </div>

        {/* Для каких машин подходит (теги) */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            {ru.products.fields.suitableFor}
          </label>
          <p className="text-xs text-slate-500 mb-2">{ru.products.fields.suitableForHint}</p>

          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Например: Toyota, Hyundai, Грузовики HOWO"
              className="input-field flex-1"
            />
            <button type="button" onClick={handleAddTag} className="btn-secondary shrink-0">
              {ru.common.add}
            </button>
          </div>

          {suitableTags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {suitableTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-amber-300 bg-amber-50 pl-3 pr-1.5 py-1 text-xs font-semibold text-slate-900 min-h-[38px]"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    aria-label={`Удалить ${tag}`}
                    onClick={() => setSuitableTags((prev) => prev.filter((t) => t !== tag))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-slate-600 hover:bg-red-100 hover:text-red-700"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Текстовое описание */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            {ru.products.fields.description}
          </label>
          <p className="text-xs text-slate-600 mb-2">{ru.products.fields.descriptionHint}</p>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Опишите преимущества масла, фильтра или автохимии..."
            className="input-field py-3"
          />
        </div>
      </section>

      {/* Нижняя панель сохранения (особенно удобна с телефона после заполнения анкеты) */}
      <div className="flex items-center justify-end gap-3">
        <Link href="/admin/products" className="btn-secondary flex-1 sm:flex-none">
          {ru.common.cancel}
        </Link>
        <button type="submit" disabled={saving || uploadingPhotos} className="btn-gold flex-1 sm:flex-none">
          <Check className="h-5 w-5" aria-hidden="true" />
          <span>{saving ? ru.common.saving : 'Сохранить карточку товара'}</span>
        </button>
      </div>
    </form>
  );
}
