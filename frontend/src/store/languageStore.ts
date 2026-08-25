import { create } from 'zustand';
import { translate, SupportedLocale } from '../i18n';

export interface LanguageOption {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', region: 'Global / India' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', region: 'North / Central India' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', region: 'International' },
];

interface LanguageState {
  currentLanguage: SupportedLocale;
  isBilingualMode: boolean;
  setLanguage: (code: SupportedLocale) => void;
  toggleBilingualMode: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  bilingual: (key: string) => { primary: string; secondary: string };
}

const SAVED_LOCALE_KEY = 'lastmilesaathi_locale_pref';

function getInitialLocale(): SupportedLocale {
  try {
    const saved = localStorage.getItem(SAVED_LOCALE_KEY) as SupportedLocale;
    if (saved && (saved === 'en' || saved === 'hi' || saved === 'es')) {
      return saved;
    }
  } catch {}
  return 'en';
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  currentLanguage: getInitialLocale(),
  isBilingualMode: false,

  setLanguage: (code: SupportedLocale) => {
    try {
      localStorage.setItem(SAVED_LOCALE_KEY, code);
    } catch {}
    set({ currentLanguage: code });
  },

  toggleBilingualMode: () => {
    set({ isBilingualMode: !get().isBilingualMode });
  },

  t: (key: string, params?: Record<string, string | number>) => {
    const { currentLanguage } = get();
    return translate(key, currentLanguage, params);
  },

  bilingual: (key: string) => {
    const { currentLanguage, isBilingualMode } = get();
    const primary = translate(key, currentLanguage);
    const secondary = isBilingualMode && currentLanguage !== 'en' ? translate(key, 'en') : '';
    return { primary, secondary };
  }
}));
