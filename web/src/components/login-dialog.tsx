import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { UserAuthForm } from '@/features/auth/sign-in/components/user-auth-form'

type LoginDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * In-place login dialog for guests. Reuses the sign-in form; on success the
 * auth store is updated (NavUser reacts automatically) and the dialog closes
 * without any navigation.
 */
export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>登录</DialogTitle>
          <DialogDescription>
            登录后即可访问会员功能。
          </DialogDescription>
        </DialogHeader>
        <UserAuthForm onSuccess={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
