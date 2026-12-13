import { useParams } from '@tanstack/react-router'
import { isLang, type Lang } from '@/i18n'

export function useRouteLang(): Lang {
  const params = useParams({ strict: false })
  return isLang(params.lang) ? params.lang : 'zh'
}

/** App path without a language prefix, e.g. `/settings` or `/`. */
export function stripLang(pathname: string): string {
  const stripped = pathname.replace(/^\/(zh|en)(?=\/|$)/, '')
  return stripped === '' ? '/' : stripped
}

/** `/$lang/settings` style route id from an unprefixed path. */
export function langRouteId(path: string): string {
  if (path === '/' || path === '') return '/$lang'
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `/$lang${normalized}`
}
