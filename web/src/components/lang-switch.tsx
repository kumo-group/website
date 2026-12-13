import { Check, Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { setLang, SUPPORTED_LANGS, type Lang } from '@/i18n'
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
  const { i18n } = useTranslation()
  const current = (i18n.language?.slice(0, 2) ?? 'zh') as Lang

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
          <DropdownMenuItem key={lang} onClick={() => setLang(lang)}>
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
