import { useEffect } from 'react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { applyRouteLang, isLang } from '@/i18n'

export const Route = createFileRoute('/$lang')({
  beforeLoad: ({ params }) => {
    if (!isLang(params.lang)) {
      throw redirect({
        to: '/$lang',
        params: { lang: 'zh' },
      })
    }
  },
  component: LangLayout,
})

function LangLayout() {
  const { lang } = Route.useParams()

  useEffect(() => {
    if (!isLang(lang)) return
    applyRouteLang(lang)
  }, [lang])

  return <Outlet />
}
