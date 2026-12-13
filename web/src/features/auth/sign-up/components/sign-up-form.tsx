import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, UserPlus } from 'lucide-react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'
import { sendSignupEmailCode, submitSignup } from '../../casdoor-api'
import {
  needsVerificationCode,
  passwordMinLength,
  signupItem,
  type CasdoorAuthConfig,
} from '../../casdoor-config'

const CODE_LENGTH = 6

function createFormSchema(
  t: TFunction,
  config: CasdoorAuthConfig,
  minLength: number
) {
  const username = signupItem(config, 'Username')
  const displayName = signupItem(config, 'Display name')
  const password = signupItem(config, 'Password')
  const confirm = signupItem(config, 'Confirm password')
  const email = signupItem(config, 'Email')
  const agreement = signupItem(config, 'Agreement')
  const emailCode = needsVerificationCode(email)

  return z
    .object({
      username: z.string(),
      displayName: z.string(),
      password: z.string(),
      confirmPassword: z.string(),
      email: z.string(),
      emailCode: z.string(),
      agreement: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (username?.visible && username.required && !data.username.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['username'],
          message: t('signUp.usernameRequired'),
        })
      }
      if (
        displayName?.visible &&
        displayName.required &&
        !data.displayName.trim()
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['displayName'],
          message: t('signUp.displayNameRequired'),
        })
      }
      if (password?.visible && !data.password) {
        ctx.addIssue({
          code: 'custom',
          path: ['password'],
          message: t('signUp.passwordRequired'),
        })
      } else if (password?.visible && data.password.length < minLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['password'],
          message: t('signUp.passwordTooShort', { count: minLength }),
        })
      }
      if (confirm?.visible && !data.confirmPassword) {
        ctx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: t('signUp.confirmRequired'),
        })
      } else if (confirm?.visible && data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: t('signUp.passwordMismatch'),
        })
      }
      if (email?.visible && email.required && !data.email.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['email'],
          message: t('signUp.emailRequired'),
        })
      } else if (
        email?.visible &&
        data.email &&
        !z.email().safeParse(data.email).success
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['email'],
          message: t('signUp.emailInvalid'),
        })
      }
      if (emailCode && !/^\d{6}$/.test(data.emailCode)) {
        ctx.addIssue({
          code: 'custom',
          path: ['emailCode'],
          message: t('signUp.codeRequired'),
        })
      }
      if (agreement?.visible && agreement.required && !data.agreement) {
        ctx.addIssue({
          code: 'custom',
          path: ['agreement'],
          message: t('signUp.agreementRequired'),
        })
      }
    })
}

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export function SignUpForm({
  config,
  onSuccess,
  className,
  ...props
}: React.HTMLAttributes<HTMLFormElement> & {
  config: CasdoorAuthConfig
  /** Called after Casdoor accepts the signup. Dialog uses this to close. */
  onSuccess?: () => void
}) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSendingCode, setIsSendingCode] = useState(false)
  const minLength = passwordMinLength(config.signup.passwordRule) ?? 6
  const emailItem = signupItem(config, 'Email')
  const showEmailCode = needsVerificationCode(emailItem)
  const showUsername = signupItem(config, 'Username')?.visible ?? false
  const showDisplayName = signupItem(config, 'Display name')?.visible ?? false
  const showPassword = signupItem(config, 'Password')?.visible ?? false
  const showConfirm = signupItem(config, 'Confirm password')?.visible ?? false
  const showEmail = emailItem?.visible ?? false
  const showAgreement = signupItem(config, 'Agreement')?.visible ?? false

  const form = useForm<FormValues>({
    resolver: zodResolver(createFormSchema(t, config, minLength)),
    defaultValues: {
      username: '',
      displayName: '',
      password: '',
      confirmPassword: '',
      email: '',
      emailCode: '',
      agreement: false,
    },
  })

  async function onSendCode() {
    const email = form.getValues('email').trim()
    if (!email || !z.email().safeParse(email).success) {
      form.setError('email', { message: t('signUp.emailInvalid') })
      return
    }
    setIsSendingCode(true)
    try {
      const result = await sendSignupEmailCode(config, email)
      if (result.status !== 'ok') {
        toast.error(result.msg || t('signUp.requestFailed'))
        return
      }
      toast.success(t('signUp.codeSent'))
    } catch {
      toast.error(t('signUp.requestFailed'))
    } finally {
      setIsSendingCode(false)
    }
  }

  async function onSubmit(data: FormValues) {
    setIsSubmitting(true)
    try {
      const result = await submitSignup(config, {
        username: data.username.trim(),
        name: data.displayName.trim(),
        password: data.password,
        confirm: data.confirmPassword,
        email: data.email.trim(),
        emailCode: data.emailCode,
      })
      if (result.status !== 'ok') {
        toast.error(result.msg || t('signUp.requestFailed'))
        return
      }
      toast.success(t('signUp.created'))
      onSuccess?.()
    } catch {
      toast.error(t('signUp.requestFailed'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const busy = isSubmitting || isSendingCode

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-3', className)}
        {...props}
      >
        {showUsername ? (
          <FormField
            control={form.control}
            name='username'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('signUp.username')}</FormLabel>
                <FormControl>
                  <Input autoComplete='username' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        {showDisplayName ? (
          <FormField
            control={form.control}
            name='displayName'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('signUp.displayName')}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        {showPassword ? (
          <FormField
            control={form.control}
            name='password'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('signUp.password')}</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete='new-password' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        {showConfirm ? (
          <FormField
            control={form.control}
            name='confirmPassword'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('signUp.confirmPassword')}</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete='new-password' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        {showEmail ? (
          <FormField
            control={form.control}
            name='email'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('signUp.email')}</FormLabel>
                <FormControl>
                  <Input
                    type='email'
                    placeholder={t('signUp.emailPlaceholder')}
                    autoComplete='email'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        {showEmailCode ? (
          <FormField
            control={form.control}
            name='emailCode'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('signUp.emailCode')}</FormLabel>
                <div className='flex flex-col gap-2 sm:flex-row'>
                  <FormControl>
                    <Input
                      inputMode='numeric'
                      autoComplete='one-time-code'
                      maxLength={CODE_LENGTH}
                      {...field}
                    />
                  </FormControl>
                  <Button
                    type='button'
                    variant='outline'
                    disabled={busy}
                    onClick={() => void onSendCode()}
                  >
                    {isSendingCode
                      ? t('signUp.sendingCode')
                      : t('signUp.sendCode')}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        {showAgreement ? (
          <FormField
            control={form.control}
            name='agreement'
            render={({ field }) => (
              <FormItem>
                <div className='flex items-start gap-2'>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                    />
                  </FormControl>
                  <FormLabel className='font-normal'>
                    {t('signUp.agreement')}
                  </FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
        <Button className='mt-2' disabled={busy}>
          {isSubmitting ? <Loader2 className='animate-spin' /> : <UserPlus />}
          {isSubmitting ? t('signUp.submitting') : t('signUp.submit')}
        </Button>
      </form>
    </Form>
  )
}
