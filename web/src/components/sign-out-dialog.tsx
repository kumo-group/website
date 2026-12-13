import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth-store'
import { siteConfig } from '@/config/site'
import { ConfirmDialog } from '@/components/confirm-dialog'

interface SignOutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SignOutDialog({ open, onOpenChange }: SignOutDialogProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { auth } = useAuthStore()
  const { t } = useTranslation()

  const handleSignOut = () => {
    auth.reset()

    // Pages that only make sense for signed-in members (settings, billing,
    // account management...). When signing out from these, fall back to the
    // home page instead of leaving the guest on a member-only page.
    // Regular (public/browsable) pages keep the user in place.
    const isMemberOnly = siteConfig.memberOnlyPrefixes.some((prefix) =>
      location.pathname.startsWith(prefix)
    )
    if (isMemberOnly) {
      navigate({ to: '/', replace: true })
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('navUser.signOutTitle')}
      desc={t('navUser.signOutDesc')}
      cancelBtnText={t('common.cancel')}
      confirmText={t('navUser.signOut')}
      destructive
      handleConfirm={handleSignOut}
      className='sm:max-w-sm'
    />
  )
}
