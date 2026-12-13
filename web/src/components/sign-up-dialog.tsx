import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SignUpForm } from '@/features/auth/sign-up/components/sign-up-form'
import {
  casdoorAuthConfig,
  isSignupOpen,
  passwordMinLength,
} from '@/features/auth/casdoor-config'

type SignUpDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Signup succeeded. Caller closes this dialog and opens login. */
  onRegistered: () => void
}

export function SignUpDialog({
  open,
  onOpenChange,
  onRegistered,
}: SignUpDialogProps) {
  const { t } = useTranslation()
  const openSignup = isSignupOpen(casdoorAuthConfig)
  const passwordRuleKnown =
    passwordMinLength(casdoorAuthConfig.signup.passwordRule) !== null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto top-4 translate-y-0 sm:top-1/2 sm:max-h-[85vh] sm:max-w-sm sm:-translate-y-1/2'>
        <DialogHeader>
          <DialogTitle>{t('signUp.title')}</DialogTitle>
          <DialogDescription>
            {openSignup ? t('signUp.description') : t('signUp.closed')}
          </DialogDescription>
        </DialogHeader>
        {openSignup && passwordRuleKnown ? (
          <SignUpForm config={casdoorAuthConfig} onSuccess={onRegistered} />
        ) : null}
        {openSignup && !passwordRuleKnown ? (
          <p className='text-sm text-muted-foreground'>
            {t('signUp.unsupportedPasswordRule')}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
