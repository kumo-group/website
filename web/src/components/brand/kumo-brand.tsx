import { cn } from '@/lib/utils'

type KumoBrandProps = {
  className?: string
}

/**
 * Full horizontal Kumo logo (K mark + "Kumo" wordmark). Switches between
 * the blue-text (light) and white-text (dark) variants based on the app theme.
 */
export function KumoLogo({ className }: KumoBrandProps) {
  return (
    <>
      <img
        src='/brand/Kumo_logo_A.svg'
        alt='Kumo'
        className={cn('h-8 w-auto dark:hidden', className)}
      />
      <img
        src='/brand/Kumo_logo_A_dark.svg'
        alt='Kumo'
        className={cn('hidden h-8 w-auto dark:block', className)}
      />
    </>
  )
}

/**
 * Kumo square brand icon. Switches between the colorful (light) and
 * dark monochrome (dark) variants based on the app theme.
 */
export function KumoIcon({ className }: KumoBrandProps) {
  return (
    <>
      <img
        src='/brand/Kumo_icon.svg'
        alt='Kumo'
        className={cn('dark:hidden', className)}
      />
      <img
        src='/brand/Kumo_icon_dark.svg'
        alt='Kumo'
        className={cn('hidden dark:block', className)}
      />
    </>
  )
}

