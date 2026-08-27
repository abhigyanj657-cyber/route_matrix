import enLocale from '../locales/en.json';
import hiLocale from '../locales/hi.json';
import esLocale from '../locales/es.json';

export type SupportedLocale = 'en' | 'hi' | 'es';

export const LOCALES: Record<SupportedLocale, Record<string, any>> = {
  en: enLocale,
  hi: hiLocale,
  es: esLocale
};

function getNestedValue(obj: any, path: string): string | undefined {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = path.split('.');
  let current: any = obj;
  for (const part of parts) {
    if (current === undefined || current === null) return undefined;
    current = current[part];
  }
  return typeof current === 'string' ? current : undefined;
}

export function translate(
  key: string,
  locale: SupportedLocale = 'en',
  params?: Record<string, string | number>
): string {
  const currentDict = LOCALES[locale] || LOCALES.en;
  let text = getNestedValue(currentDict, key);

  if (!text && locale !== 'en') {
    text = getNestedValue(LOCALES.en, key);
  }

  if (!text) {
    return key;
  }

  if (params) {
    Object.entries(params).forEach(([paramKey, paramVal]) => {
      text = text!.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal));
    });
  }

  return text;
}

export function formatCurrency(amount: number, locale: SupportedLocale = 'en'): string {
  const prefix = locale === 'es' ? '₹' : '₹';
  return `${prefix}${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function formatWeight(weightTonnes: number, locale: SupportedLocale = 'en'): string {
  if (weightTonnes < 1.0) {
    return `${Math.round(weightTonnes * 1000)} kg`;
  }
  return `${weightTonnes.toFixed(2)} ${translate('common.units.tonnes', locale)}`;
}

export function formatVolume(volumeM3: number, locale: SupportedLocale = 'en'): string {
  return `${volumeM3.toFixed(2)} ${translate('common.units.m3', locale)}`;
}

export function formatDistance(distanceKm: number, locale: SupportedLocale = 'en'): string {
  return `${distanceKm.toFixed(1)} ${translate('common.units.km', locale)}`;
}
