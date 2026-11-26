'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Plus,
  Trash2,
  Edit3,
  Upload,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Image as ImageIcon,
  Tag,
  FileText,
} from 'lucide-react';
import { ru } from '@/i18n';

interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  thumbUrl: string | null;
  storageKey: string | null;
  thumbStorageKey: string | null;
  linkUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface PromotionItem {
  id: string;
  title: string;
  description: string;
  badgeText: string | null;
  linkUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface AddressItem {
  id: string;
  name: string;
  type: 'WAREHOUSE' | 'STORE' | 'OFFICE';
  city: string;
  address: string;
  phones: string[];
  workingHours: string;
  mapLink: string | null;
  isActive: boolean;
  sortOrder: number;
}

function toDateInput(iso?: string | null): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export default function AdminContentPage() {
  const [activeTab, setActiveTab] = useState<'texts' | 'banners' | 'promotions' | 'addresses'>('texts');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [settings, setSettings] = useState<Record<string, string>>({});
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [promotions, setPromotions] = useState<PromotionItem[]>([]);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);

  // Черновик редактирования баннера
  const [editingBanner, setEditingBanner] = useState<{
    id?: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    thumbUrl: string;
    storageKey: string;
    thumbStorageKey: string;
    linkUrl: string;
    startsAt: string;
    endsAt: string;
    isActive: boolean;
    sortOrder: number;
  } | null>(null);

  // Черновик редактирования акции
  const [editingPromo, setEditingPromo] = useState<{
    id?: string;
    title: string;
    badgeText: string;
    description: string;
    linkUrl: string;
    startsAt: string;
    endsAt: string;
    isActive: boolean;
    sortOrder: number;
  } | null>(null);

  // Черновик редактирования склада / магазина
  const [editingAddress, setEditingAddress] = useState<{
    id?: string;
    name: string;
    type: 'WAREHOUSE' | 'STORE' | 'OFFICE';
    city: string;
    address: string;
    phonesText: string;
    workingHours: string;
    mapLink: string;
    isActive: boolean;
    sortOrder: number;
  } | null>(null);

  async function loadContent() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings || {});
        setBanners(data.banners || []);
        setPromotions(data.promotions || []);
        setAddresses(data.addresses || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContent();
  }, []);

  async function handleSaveTexts(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'settings', values: settings }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || ru.common.genericError });
      } else {
        setFeedback({ type: 'ok', text: ru.common.saved });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleBannerUpload(file: File | undefined) {
    if (!file || !editingBanner) return;
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'err', text: ru.products.photos.fileTooLarge });
      return;
    }
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('folder', 'banners');
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.items?.[0]) {
        setFeedback({ type: 'err', text: data.error || ru.common.genericError });
        return;
      }
      const item = data.items[0];
      setEditingBanner({
        ...editingBanner,
        imageUrl: item.url,
        thumbUrl: item.thumbUrl,
        storageKey: item.storageKey,
        thumbStorageKey: item.thumbStorageKey,
      });
    } finally {
      setUploading(false);
    }
  }

  async function saveBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBanner) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'banner',
          ...editingBanner,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || ru.common.genericError });
        return;
      }
      setEditingBanner(null);
      setFeedback({ type: 'ok', text: ru.common.saved });
      await loadContent();
    } finally {
      setSaving(false);
    }
  }

  async function savePromotion(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPromo) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'promotion',
          ...editingPromo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || ru.common.genericError });
        return;
      }
      setEditingPromo(null);
      setFeedback({ type: 'ok', text: ru.common.saved });
      await loadContent();
    } finally {
      setSaving(false);
    }
  }

  async function saveAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!editingAddress) return;
    setSaving(true);
    setFeedback(null);
    try {
      const phones = editingAddress.phonesText
        .split(/[,\n;]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'address',
          id: editingAddress.id,
          name: editingAddress.name,
          type: editingAddress.type,
          city: editingAddress.city,
          address: editingAddress.address,
          phones,
          workingHours: editingAddress.workingHours,
          mapLink: editingAddress.mapLink,
          isActive: editingAddress.isActive,
          sortOrder: editingAddress.sortOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || ru.common.genericError });
        return;
      }
      setEditingAddress(null);
      setFeedback({ type: 'ok', text: ru.common.saved });
      await loadContent();
    } finally {
      setSaving(false);
    }
  }

  async function toggleEntityActive(
    entity: 'banner' | 'promotion' | 'address',
    item: BannerItem | PromotionItem | AddressItem
  ) {
    await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entity,
        ...item,
        isActive: !item.isActive,
      }),
    });
    await loadContent();
  }

  async function reorderList(
    target: 'banner' | 'promotion' | 'address',
    ids: string[],
    idx: number,
    dir: -1 | 1
  ) {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= ids.length) return;
    const nextIds = [...ids];
    const [moved] = nextIds.splice(idx, 1);
    nextIds.splice(swapIdx, 0, moved);

    await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entity: 'reorder',
        target,
        orderedIds: nextIds,
      }),
    });
    await loadContent();
  }

  async function deleteEntity(
    entity: 'banner' | 'promotion' | 'address',
    id: string,
    title: string
  ) {
    if (!window.confirm(`Удалить «${title}»?`)) return;
    await fetch(
      `/api/admin/content?entity=${encodeURIComponent(entity)}&id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    await loadContent();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="heading-industrial text-2xl sm:text-3xl font-bold">
          {ru.content.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{ru.content.subtitle}</p>
      </div>

      {/* Переключатель вкладок */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'texts', label: ru.content.tabs.texts, icon: FileText },
          { id: 'banners', label: ru.content.tabs.banners, icon: ImageIcon },
          { id: 'promotions', label: ru.content.tabs.promotions, icon: Tag },
          { id: 'addresses', label: ru.content.tabs.addresses, icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as typeof activeTab);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-2 rounded-[3px] px-4 py-2.5 font-heading text-sm font-semibold whitespace-nowrap transition-colors min-h-[44px] ${
                active
                  ? 'bg-[#0A0C0F] text-white'
                  : 'bg-white border border-slate-300 text-slate-800 hover:border-[#0A0C0F]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="card-panel p-10 text-center text-slate-500">{ru.common.loading}</div>
      ) : (
        <>
          {/* ВКЛАДКА 1: Тексты и телефоны */}
          {activeTab === 'texts' && (
            <form onSubmit={handleSaveTexts} className="card-panel p-4 sm:p-6 space-y-5">
              <div className="space-y-4">
                <h2 className="font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Контактные телефоны и почта
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1">
                      {ru.content.textsSection.phonesLabel}
                    </label>
                    <p className="text-xs text-slate-500 mb-1.5">
                      {ru.content.textsSection.phonesHint}
                    </p>
                    <textarea
                      rows={3}
                      value={settings.contact_phones || ''}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, contact_phones: e.target.value }))
                      }
                      placeholder="+992 918 61 35 00"
                      className="input-field py-2"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.textsSection.whatsappLabel}
                      </label>
                      <input
                        type="text"
                        value={settings.whatsapp_phone || ''}
                        onChange={(e) =>
                          setSettings((p) => ({ ...p, whatsapp_phone: e.target.value }))
                        }
                        placeholder="992918613500"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.textsSection.emailsLabel}
                      </label>
                      <textarea
                        rows={2}
                        value={settings.contact_emails || ''}
                        onChange={(e) =>
                          setSettings((p) => ({ ...p, contact_emails: e.target.value }))
                        }
                        className="input-field py-2"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <h2 className="font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Тексты главной и информационных страниц
                </h2>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    {ru.content.textsSection.heroTitle}
                  </label>
                  <input
                    type="text"
                    value={settings.home_hero_title || ''}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, home_hero_title: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    {ru.content.textsSection.heroSubtitle}
                  </label>
                  <textarea
                    rows={2}
                    value={settings.home_hero_subtitle || ''}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, home_hero_subtitle: e.target.value }))
                    }
                    className="input-field py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    {ru.content.textsSection.aboutTitle}
                  </label>
                  <input
                    type="text"
                    value={settings.about_title || ''}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, about_title: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    {ru.content.textsSection.aboutText}
                  </label>
                  <textarea
                    rows={4}
                    value={settings.about_text || ''}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, about_text: e.target.value }))
                    }
                    className="input-field py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    {ru.content.textsSection.deliveryText}
                  </label>
                  <textarea
                    rows={3}
                    value={settings.delivery_info || ''}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, delivery_info: e.target.value }))
                    }
                    className="input-field py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    Информация для оптовых покупателей и СТО (доп. страница)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.wholesale_info || ''}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, wholesale_info: e.target.value }))
                    }
                    placeholder="Условия сотрудничества с автосервисами, магазинами и предприятиями..."
                    className="input-field py-2"
                  />
                </div>
              </div>

              <button type="submit" disabled={saving} className="btn-gold">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? ru.common.saving : 'Сохранить тексты и контакты'}</span>
              </button>
            </form>
          )}

          {/* ВКЛАДКА 2: Рекламные баннеры */}
          {activeTab === 'banners' && (
            <div className="space-y-4">
              {!editingBanner && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingBanner({
                      title: '',
                      subtitle: '',
                      imageUrl: '',
                      thumbUrl: '',
                      storageKey: '',
                      thumbStorageKey: '',
                      linkUrl: '',
                      startsAt: '',
                      endsAt: '',
                      isActive: true,
                      sortOrder: banners.length + 1,
                    })
                  }
                  className="btn-gold"
                >
                  <Plus className="h-4 w-4" />
                  <span>{ru.content.bannersSection.addBanner}</span>
                </button>
              )}

              {editingBanner && (
                <form onSubmit={saveBanner} className="card-panel p-4 sm:p-6 space-y-4">
                  <h3 className="font-bold text-slate-900">
                    {editingBanner.id ? 'Редактирование баннера' : 'Новый баннер'}
                  </h3>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1">
                      {ru.content.bannersSection.titleLabel} *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingBanner.title}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, title: e.target.value })
                      }
                      className="input-field"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.bannersSection.subtitleLabel}
                      </label>
                      <input
                        type="text"
                        value={editingBanner.subtitle}
                        onChange={(e) =>
                          setEditingBanner({ ...editingBanner, subtitle: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.bannersSection.linkLabel}
                      </label>
                      <input
                        type="text"
                        value={editingBanner.linkUrl}
                        onChange={(e) =>
                          setEditingBanner({ ...editingBanner, linkUrl: e.target.value })
                        }
                        placeholder="Например: #catalog или /catalog"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.bannersSection.startsAtLabel}
                      </label>
                      <input
                        type="date"
                        value={editingBanner.startsAt}
                        onChange={(e) =>
                          setEditingBanner({ ...editingBanner, startsAt: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.bannersSection.endsAtLabel}
                      </label>
                      <input
                        type="date"
                        value={editingBanner.endsAt}
                        onChange={(e) =>
                          setEditingBanner({ ...editingBanner, endsAt: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-800">
                      {ru.content.bannersSection.imageLabel} *
                    </label>
                    {editingBanner.imageUrl && (
                      <img
                        src={editingBanner.imageUrl}
                        alt="Предпросмотр баннера"
                        className="h-36 w-full max-w-md rounded-xl object-cover border border-slate-200"
                      />
                    )}
                    <label className="btn-secondary cursor-pointer inline-flex">
                      <Upload className="h-4 w-4" />
                      <span>
                        {uploading ? 'Сжимаем картинку...' : 'Выбрать картинку (до 5 МБ)'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleBannerUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingBanner.isActive}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, isActive: e.target.checked })
                      }
                      className="h-5 w-5 accent-amber-500 rounded"
                    />
                    <span>{ru.content.bannersSection.activeLabel}</span>
                  </label>

                  <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving || uploading} className="btn-gold">
                      {ru.common.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingBanner(null)}
                      className="btn-secondary"
                    >
                      {ru.common.cancel}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {banners.map((b, idx) => (
                  <div
                    key={b.id}
                    className={`card-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !b.isActive ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={b.thumbUrl || b.imageUrl}
                        alt={b.title}
                        className="h-16 w-28 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{b.title}</div>
                        {b.subtitle && (
                          <div className="text-xs text-slate-500 truncate">{b.subtitle}</div>
                        )}
                        <div className="mt-1 text-xs text-slate-400">
                          {b.startsAt || b.endsAt
                            ? `Период: ${toDateInput(b.startsAt) || '...'} — ${
                                toDateInput(b.endsAt) || '...'
                              }`
                            : 'Показывается бессрочно'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleEntityActive('banner', b)}
                        className={`rounded-[2px] border px-3 py-2 text-xs font-semibold min-h-[44px] ${
                          b.isActive
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                            : 'border-slate-300 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {b.isActive ? 'Включён' : 'Выключен'}
                      </button>

                      <button
                        type="button"
                        aria-label={ru.common.moveUp}
                        disabled={idx === 0}
                        onClick={() =>
                          reorderList(
                            'banner',
                            banners.map((x) => x.id),
                            idx,
                            -1
                          )
                        }
                        className="icon-btn"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={ru.common.moveDown}
                        disabled={idx === banners.length - 1}
                        onClick={() =>
                          reorderList(
                            'banner',
                            banners.map((x) => x.id),
                            idx,
                            1
                          )
                        }
                        className="icon-btn"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${ru.common.edit}: ${b.title}`}
                        onClick={() =>
                          setEditingBanner({
                            id: b.id,
                            title: b.title,
                            subtitle: b.subtitle || '',
                            imageUrl: b.imageUrl,
                            thumbUrl: b.thumbUrl || '',
                            storageKey: b.storageKey || '',
                            thumbStorageKey: b.thumbStorageKey || '',
                            linkUrl: b.linkUrl || '',
                            startsAt: toDateInput(b.startsAt),
                            endsAt: toDateInput(b.endsAt),
                            isActive: b.isActive,
                            sortOrder: b.sortOrder,
                          })
                        }
                        className="icon-btn text-brand-goldDark"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${ru.common.delete}: ${b.title}`}
                        onClick={() => deleteEntity('banner', b.id, b.title)}
                        className="icon-btn-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ВКЛАДКА 3: Акции */}
          {activeTab === 'promotions' && (
            <div className="space-y-4">
              {!editingPromo && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingPromo({
                      title: '',
                      badgeText: '',
                      description: '',
                      linkUrl: '',
                      startsAt: '',
                      endsAt: '',
                      isActive: true,
                      sortOrder: promotions.length + 1,
                    })
                  }
                  className="btn-gold"
                >
                  <Plus className="h-4 w-4" />
                  <span>{ru.content.promotionsSection.addPromotion}</span>
                </button>
              )}

              {editingPromo && (
                <form onSubmit={savePromotion} className="card-panel p-4 sm:p-6 space-y-4">
                  <h3 className="font-bold text-slate-900">
                    {editingPromo.id ? 'Редактирование акции' : 'Новая акция'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.promotionsSection.titleLabel} *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingPromo.title}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, title: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.promotionsSection.badgeLabel}
                      </label>
                      <input
                        type="text"
                        value={editingPromo.badgeText}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, badgeText: e.target.value })
                        }
                        placeholder="-15%"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1">
                      {ru.content.promotionsSection.descriptionLabel} *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editingPromo.description}
                      onChange={(e) =>
                        setEditingPromo({ ...editingPromo, description: e.target.value })
                      }
                      className="input-field py-2"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.promotionsSection.startsAtLabel}
                      </label>
                      <input
                        type="date"
                        value={editingPromo.startsAt}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, startsAt: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.promotionsSection.endsAtLabel}
                      </label>
                      <input
                        type="date"
                        value={editingPromo.endsAt}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, endsAt: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPromo.isActive}
                      onChange={(e) =>
                        setEditingPromo({ ...editingPromo, isActive: e.target.checked })
                      }
                      className="h-5 w-5 accent-amber-500 rounded"
                    />
                    <span>{ru.content.promotionsSection.activeLabel}</span>
                  </label>

                  <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="btn-gold">
                      {ru.common.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPromo(null)}
                      className="btn-secondary"
                    >
                      {ru.common.cancel}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {promotions.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`card-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !p.isActive ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {p.badgeText && (
                          <span className="rounded-md bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-950">
                            {p.badgeText}
                          </span>
                        )}
                        <span className="font-bold text-slate-900">{p.title}</span>
                      </div>
                      <p className="text-xs text-slate-600">{p.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleEntityActive('promotion', p)}
                        className={`rounded-[2px] border px-3 py-2 text-xs font-semibold min-h-[44px] ${
                          p.isActive
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                            : 'border-slate-300 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {p.isActive ? 'Активна' : 'Выкл'}
                      </button>
                      <button
                        type="button"
                        aria-label={ru.common.moveUp}
                        disabled={idx === 0}
                        onClick={() =>
                          reorderList(
                            'promotion',
                            promotions.map((x) => x.id),
                            idx,
                            -1
                          )
                        }
                        className="icon-btn"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={ru.common.moveDown}
                        disabled={idx === promotions.length - 1}
                        onClick={() =>
                          reorderList(
                            'promotion',
                            promotions.map((x) => x.id),
                            idx,
                            1
                          )
                        }
                        className="icon-btn"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${ru.common.edit}: ${p.title}`}
                        onClick={() =>
                          setEditingPromo({
                            id: p.id,
                            title: p.title,
                            badgeText: p.badgeText || '',
                            description: p.description,
                            linkUrl: p.linkUrl || '',
                            startsAt: toDateInput(p.startsAt),
                            endsAt: toDateInput(p.endsAt),
                            isActive: p.isActive,
                            sortOrder: p.sortOrder,
                          })
                        }
                        className="icon-btn text-brand-goldDark"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${ru.common.delete}: ${p.title}`}
                        onClick={() => deleteEntity('promotion', p.id, p.title)}
                        className="icon-btn-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ВКЛАДКА 4: Адреса складов и магазинов */}
          {activeTab === 'addresses' && (
            <div className="space-y-4">
              {!editingAddress && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingAddress({
                      name: '',
                      type: 'WAREHOUSE',
                      city: 'Душанбе',
                      address: '',
                      phonesText: '+992 ',
                      workingHours: 'Пн–Сб: 08:30–18:00, Вс: выходной',
                      mapLink: '',
                      isActive: true,
                      sortOrder: addresses.length + 1,
                    })
                  }
                  className="btn-gold"
                >
                  <Plus className="h-4 w-4" />
                  <span>{ru.content.addressesSection.addAddress}</span>
                </button>
              )}

              {editingAddress && (
                <form onSubmit={saveAddress} className="card-panel p-4 sm:p-6 space-y-4">
                  <h3 className="font-bold text-slate-900">
                    {editingAddress.id ? 'Редактирование адреса' : 'Новый склад или магазин'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.addressesSection.nameLabel} *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAddress.name}
                        onChange={(e) =>
                          setEditingAddress({ ...editingAddress, name: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.addressesSection.typeLabel}
                      </label>
                      <select
                        value={editingAddress.type}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            type: e.target.value as 'WAREHOUSE' | 'STORE' | 'OFFICE',
                          })
                        }
                        className="input-field"
                      >
                        <option value="WAREHOUSE">
                          {ru.content.addressesSection.types.WAREHOUSE}
                        </option>
                        <option value="STORE">
                          {ru.content.addressesSection.types.STORE}
                        </option>
                        <option value="OFFICE">
                          {ru.content.addressesSection.types.OFFICE}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.addressesSection.cityLabel} *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAddress.city}
                        onChange={(e) =>
                          setEditingAddress({ ...editingAddress, city: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.addressesSection.addressLabel} *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAddress.address}
                        onChange={(e) =>
                          setEditingAddress({ ...editingAddress, address: e.target.value })
                        }
                        placeholder="ул. Дж. Расулова, 45"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.addressesSection.hoursLabel} *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAddress.workingHours}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            workingHours: e.target.value,
                          })
                        }
                        placeholder={ru.content.addressesSection.hoursPlaceholder}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-1">
                        {ru.content.addressesSection.phonesLabel}
                      </label>
                      <input
                        type="text"
                        value={editingAddress.phonesText}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            phonesText: e.target.value,
                          })
                        }
                        placeholder="+992 918 61 35 00"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1">
                      {ru.content.addressesSection.mapLinkLabel}
                    </label>
                    <input
                      type="text"
                      value={editingAddress.mapLink}
                      onChange={(e) =>
                        setEditingAddress({ ...editingAddress, mapLink: e.target.value })
                      }
                      className="input-field"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingAddress.isActive}
                      onChange={(e) =>
                        setEditingAddress({
                          ...editingAddress,
                          isActive: e.target.checked,
                        })
                      }
                      className="h-5 w-5 accent-amber-500 rounded"
                    />
                    <span>{ru.content.addressesSection.activeLabel}</span>
                  </label>

                  <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="btn-gold">
                      {ru.common.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAddress(null)}
                      className="btn-secondary"
                    >
                      {ru.common.cancel}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {addresses.map((addr, idx) => (
                  <div
                    key={addr.id}
                    className={`card-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !addr.isActive ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          {ru.content.addressesSection.types[addr.type]}
                        </span>
                        <span className="font-bold text-slate-900">{addr.name}</span>
                      </div>
                      <div className="text-sm text-slate-700">
                        г. {addr.city}, {addr.address}
                      </div>
                      <div className="text-xs text-slate-500">
                        Часы работы: <span className="font-medium">{addr.workingHours}</span>
                        {addr.phones.length > 0 && ` • Тел: ${addr.phones.join(', ')}`}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleEntityActive('address', addr)}
                        className={`rounded-[2px] border px-3 py-2 text-xs font-semibold min-h-[44px] ${
                          addr.isActive
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                            : 'border-slate-300 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {addr.isActive ? 'Показан' : 'Скрыт'}
                      </button>
                      <button
                        type="button"
                        aria-label={ru.common.moveUp}
                        disabled={idx === 0}
                        onClick={() =>
                          reorderList(
                            'address',
                            addresses.map((x) => x.id),
                            idx,
                            -1
                          )
                        }
                        className="icon-btn"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={ru.common.moveDown}
                        disabled={idx === addresses.length - 1}
                        onClick={() =>
                          reorderList(
                            'address',
                            addresses.map((x) => x.id),
                            idx,
                            1
                          )
                        }
                        className="icon-btn"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${ru.common.edit}: ${addr.name}`}
                        onClick={() =>
                          setEditingAddress({
                            id: addr.id,
                            name: addr.name,
                            type: addr.type,
                            city: addr.city,
                            address: addr.address,
                            phonesText: addr.phones.join(', '),
                            workingHours: addr.workingHours,
                            mapLink: addr.mapLink || '',
                            isActive: addr.isActive,
                            sortOrder: addr.sortOrder,
                          })
                        }
                        className="icon-btn text-brand-goldDark"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${ru.common.delete}: ${addr.name}`}
                        onClick={() => deleteEntity('address', addr.id, addr.name)}
                        className="icon-btn-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
