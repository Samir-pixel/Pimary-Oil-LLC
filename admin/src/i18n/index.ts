import { ru, type Dictionary } from './ru';
import { tj } from './tj';

export type SupportedLocale = 'ru' | 'tj';

function mergeDeep<T extends Record<string, unknown>>(base: T, override: Record<string, unknown>): T {
  const output: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = base[key];
    const overVal = override[key];
    if (
      baseVal &&
      overVal &&
      typeof baseVal === 'object' &&
      typeof overVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      output[key] = mergeDeep(
        baseVal as Record<string, unknown>,
        overVal as Record<string, unknown>
      );
    } else if (overVal !== undefined) {
      output[key] = overVal;
    }
  }
  return output as T;
}

export function getDictionary(locale: SupportedLocale = 'ru'): Dictionary {
  if (locale === 'tj') {
    return mergeDeep(ru as unknown as Record<string, unknown>, tj as Record<string, unknown>) as unknown as Dictionary;
  }
  return ru;
}

export { ru };
export type { Dictionary };
