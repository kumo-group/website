import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { siteConfig } from '@/config/site'
import zh from '@/locales/zh.json'
import en from '@/locales/en.json'

export const LANG_STORAGE_KEY = 'kumo_lang'
export const SUPPORTED_LANGS = ['zh', 'en'] as const
export type Lang = (typeof SUPPORTED_LANGS)[number]

function detectLang(): Lang {
  // 1. Persisted choice
  const stored = localStorage.getItem(LANG_STORAGE_KEY)
  if (stored && SUPPORTED_LANGS.includes(stored as Lang)) {
    return stored as Lang
  }
  // 2. Browser language
  const nav = navigator.language.toLowerCase()
  if (nav.startsWith('zh')) return 'zh'
  if (SUPPORTED_LANGS.includes(nav.slice(0, 2) as Lang)) {
    return nav.slice(0, 2) as Lang
  }
  // 3. Site default
  return siteConfig.defaultLang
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
  lng: detectLang(),
  fallbackLng: 'zh',
  interpolation: { escapeValue: false }, // React already escapes
})

// Keep <html lang> in sync from the start
document.documentElement.lang = i18n.language?.slice(0, 2) ?? 'zh'

export default i18n
