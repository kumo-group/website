import { createFileRoute, redirect } from '@tanstack/react-router'
import { detectInitialLang } from '@/i18n'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({
      to: '/$lang',
      params: { lang: detectInitialLang() },
    })
  },
})
