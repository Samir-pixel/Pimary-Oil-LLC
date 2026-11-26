import type { Dictionary } from './ru';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : string;
};

/**
 * Заготовка словаря для таджикского языка (Тоҷикӣ).
 * Все строки интерфейса вынесены из компонентов: для включения таджикского языка
 * достаточно заполнить переводы ниже — недостающие ключи автоматически возьмутся из ru.
 */
export const tj: DeepPartial<Dictionary> = {
  common: {
    brandTitle: 'PRIMARY OIL',
    brandSubtitle: 'Панели идоракунии сомона',
    currency: 'сомонӣ',
    currencyCode: 'TJS',
    save: 'Захира кардан',
    cancel: 'Бекор кардан',
    delete: 'Нест кардан',
    edit: 'Тағйир додан',
    add: 'Илова кардан',
    search: 'Ҷустуҷӯ',
    inStock: 'Дар анбор ҳаст',
    outOfStock: 'Дар анбор нест',
  },
  nav: {
    dashboard: 'Шарҳи умумӣ',
    products: 'Молҳо ва нархҳо',
    dictionaries: 'Маълумотномаҳо',
    leads: 'Дархостҳо аз сомона',
    content: 'Танзимоти сомона',
    telegram: 'Огоҳиномаҳои Telegram',
    logout: 'Баромадан',
  },
};
