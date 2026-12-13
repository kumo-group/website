import useDialogState from '@/hooks/use-dialog-state'
import { LoginDialog } from '@/components/login-dialog'
import { SignUpDialog } from '@/components/sign-up-dialog'

type OpenSignUpButtonProps = {
  className?: string
  children: React.ReactNode
}

/** Opens the signup dialog in place. Success then opens the login dialog. */
export function OpenSignUpButton({
  className,
  children,
}: OpenSignUpButtonProps) {
  const [signUpOpen, setSignUpOpen] = useDialogState()
  const [loginOpen, setLoginOpen] = useDialogState()

  return (
    <>
      <button type='button' className={className} onClick={() => setSignUpOpen(true)}>
        {children}
      </button>
      <SignUpDialog
        open={!!signUpOpen}
        onOpenChange={setSignUpOpen}
        onRegistered={() => {
          setSignUpOpen(false)
          setLoginOpen(true)
        }}
      />
      <LoginDialog open={!!loginOpen} onOpenChange={setLoginOpen} />
    </>
  )
}
