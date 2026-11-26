'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { ru } from '@/i18n';

interface DictCountItem {
  id: string;
  name?: string;
  value?: string;
  label?: string;
  country?: string | null;
  _count?: { products: number };
}

export default function DictionariesPage() {
  const [categories, setCategories] = useState<DictCountItem[]>([]);
  const [brands, setBrands] = useState<DictCountItem[]>([]);
  const [viscosities, setViscosities] = useState<DictCountItem[]>([]);
  const [volumes, setVolumes] = useState<DictCountItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newCategory, setNewCategory] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newBrandCountry, setNewBrandCountry] = useState('');
  const [newViscosity, setNewViscosity] = useState('');
  const [newVolume, setNewVolume] = useState('');

  async function loadAll() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dictionaries', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories || []);
        setBrands(data.brands || []);
        setViscosities(data.viscosities || []);
        setVolumes(data.volumePresets || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAdd(kind: 'category' | 'brand' | 'viscosity' | 'volume') {
    setError('');
    let payload: Record<string, string> = { kind };

    if (kind === 'category') {
      if (!newCategory.trim()) return;
      payload = { kind, name: newCategory.trim() };
    } else if (kind === 'brand') {
      if (!newBrand.trim()) return;
      payload = { kind, name: newBrand.trim(), country: newBrandCountry.trim() };
    } else if (kind === 'viscosity') {
      if (!newViscosity.trim()) return;
      payload = { kind, value: newViscosity.trim() };
    } else {
      if (!newVolume.trim()) return;
      payload = { kind, label: newVolume.trim() };
    }

    const res = await fetch('/api/admin/dictionaries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || ru.common.genericError);
      return;
    }

    if (kind === 'category') setNewCategory('');
    if (kind === 'brand') {
      setNewBrand('');
      setNewBrandCountry('');
    }
    if (kind === 'viscosity') setNewViscosity('');
    if (kind === 'volume') setNewVolume('');
    loadAll();
  }

  async function handleDelete(kind: string, id: string, title: string) {
    if (!window.confirm(`Удалить «${title}» из справочника?`)) return;
    setError('');

    const res = await fetch(
      `/api/admin/dictionaries?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || ru.common.genericError);
      return;
    }
    loadAll();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
          {ru.dictionaries.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{ru.dictionaries.subtitle}</p>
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

      {loading ? (
        <div className="card-panel p-8 text-center text-slate-600">{ru.common.loading}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Бренды */}
          <section className="card-panel p-4 sm:p-5 space-y-4">
            <h2 className="heading-industrial text-lg font-bold">{ru.dictionaries.brandsTitle}</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                aria-label="Название бренда"
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                placeholder="Название бренда (например: Castrol)"
                className="input-field flex-1"
              />
              <input
                type="text"
                aria-label="Страна бренда"
                value={newBrandCountry}
                onChange={(e) => setNewBrandCountry(e.target.value)}
                placeholder="Страна (необяз.)"
                className="input-field sm:w-36"
              />
              <button
                type="button"
                onClick={() => handleAdd('brand')}
                className="btn-gold shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{ru.common.add}</span>
              </button>
            </div>
            <ul className="divide-y divide-slate-200 max-h-72 overflow-y-auto">
              {brands.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-2 gap-2">
                  <div>
                    <span className="font-semibold text-slate-900">{b.name}</span>
                    {b.country && (
                      <span className="ml-2 text-xs text-slate-600">({b.country})</span>
                    )}
                    <span className="ml-2 font-mono text-xs tabular-nums text-slate-500">
                      товаров: {b._count?.products ?? 0}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete('brand', b.id, b.name || '')}
                    className="icon-btn-danger"
                    aria-label={`${ru.common.delete}: ${b.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Вязкости */}
          <section className="card-panel p-4 sm:p-5 space-y-4">
            <h2 className="heading-industrial text-lg font-bold">
              {ru.dictionaries.viscositiesTitle}
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Класс вязкости"
                value={newViscosity}
                onChange={(e) => setNewViscosity(e.target.value)}
                placeholder="Например: 0W-30 или 85W-140"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={() => handleAdd('viscosity')}
                className="btn-gold shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{ru.common.add}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {viscosities.map((v) => (
                <span
                  key={v.id}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-slate-300 bg-brand-surface pl-3 pr-1 py-1 font-mono text-sm font-semibold tabular-nums text-brand-navy min-h-[44px]"
                >
                  <span>{v.value}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete('viscosity', v.id, v.value || '')}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-slate-500 hover:bg-red-100 hover:text-red-700"
                    aria-label={`${ru.common.delete}: ${v.value}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Стандартные фасовки */}
          <section className="card-panel p-4 sm:p-5 space-y-4">
            <h2 className="heading-industrial text-lg font-bold">{ru.dictionaries.volumesTitle}</h2>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Объём фасовки"
                value={newVolume}
                onChange={(e) => setNewVolume(e.target.value)}
                placeholder="Например: 10 л или Еврокуб 1000 л"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={() => handleAdd('volume')}
                className="btn-gold shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{ru.common.add}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {volumes.map((vol) => (
                <span
                  key={vol.id}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-slate-300 bg-brand-surface pl-3 pr-1 py-1 font-mono text-sm font-semibold tabular-nums text-brand-navy min-h-[44px]"
                >
                  <span>{vol.label}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete('volume', vol.id, vol.label || '')}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-slate-500 hover:bg-red-100 hover:text-red-700"
                    aria-label={`${ru.common.delete}: ${vol.label}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Категории */}
          <section className="card-panel p-4 sm:p-5 space-y-4">
            <h2 className="heading-industrial text-lg font-bold">
              {ru.dictionaries.categoriesTitle}
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Название категории"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Новая категория (например: Смазки)"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={() => handleAdd('category')}
                className="btn-gold shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{ru.common.add}</span>
              </button>
            </div>
            <ul className="divide-y divide-slate-200">
              {categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2 gap-2">
                  <div>
                    <span className="font-semibold text-slate-900">{c.name}</span>
                    <span className="ml-2 font-mono text-xs tabular-nums text-slate-500">
                      товаров: {c._count?.products ?? 0}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete('category', c.id, c.name || '')}
                    className="icon-btn-danger"
                    aria-label={`${ru.common.delete}: ${c.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
