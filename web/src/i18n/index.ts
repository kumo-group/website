import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { siteConfig } from '@/config/site'
import zh from '@/locales/zh.json'
import en from '@/locales/en.json'

export const LANG_STORAGE_KEY = 'kumo_lang'
export const SUPPORTED_LANGS = ['zh', 'en'] as const
export type Lang = (typeof SUPPORTED_LANGS)[number]

export function isLang(value: string | undefined): value is Lang {
  return !!value && (SUPPORTED_LANGS as readonly string[]).includes(value)
}

function browserLang(): Lang {
  const nav = navigator.language.toLowerCase()
  if (nav.startsWith('zh')) return 'zh'
  const code = nav.slice(0, 2)
  if (isLang(code)) return code
  return siteConfig.defaultLang
}

/** Saved choice wins. Otherwise browser language, then the site default. Does not write storage. */
export function detectInitialLang(): Lang {
  const stored = localStorage.getItem(LANG_STORAGE_KEY)
  if (isLang(stored ?? undefined)) return stored as Lang
  return browserLang()
}

/** Apply the language from the URL. Does not persist a user choice. */
export function applyRouteLang(lang: Lang) {
  if (i18n.language !== lang) {
    void i18n.changeLanguage(lang)
  }
  document.documentElement.lang = lang
}

export function setLang(lang: Lang) {
  localStorage.setItem(LANG_STORAGE_KEY, lang)
  i18n.changeLanguage(lang)
  document.documentElement.lang = lang
}

i18n.use(initReactI18next).init({
  resources: {
    zh: { translation: zh },
    en: { translation: en },
  },
  lng: detectInitialLang(),
  fallbackLng: 'zh',
  interpolation: { escapeValue: false }, // React already escapes
})

// Keep <html lang> in sync from the start
document.documentElement.lang = i18n.language?.slice(0, 2) ?? 'zh'

export default i18n
