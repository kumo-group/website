import { Check, Languages } from 'lucide-react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { setLang, SUPPORTED_LANGS, type Lang } from '@/i18n'
import { stripLang, useRouteLang } from '@/lib/locale-path'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const LANG_LABELS: Record<Lang, string> = {
  zh: '中文',
  en: 'English',
}

export function LangSwitch() {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const current = useRouteLang()

  const switchTo = (lang: Lang) => {
    if (lang === current) return
    setLang(lang)
    const rest = stripLang(pathname)
    void navigate({
      to: rest === '/' ? '/$lang' : (`/$lang${rest}` as '/$lang'),
      params: { lang },
    })
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon' className='scale-95 rounded-full'>
          <Languages className='size-[1.2rem]' />
          <span className='sr-only'>Switch language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {SUPPORTED_LANGS.map((lang) => (
          <DropdownMenuItem key={lang} onClick={() => switchTo(lang)}>
            {LANG_LABELS[lang]}
            <Check
              size={14}
              className={cn('ms-auto', current !== lang && 'hidden')}
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
