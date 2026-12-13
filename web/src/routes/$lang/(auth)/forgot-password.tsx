import { createFileRoute } from '@tanstack/react-router'
import { ForgotPassword } from '@/features/auth/forgot-password'

export const Route = createFileRoute('/$lang/(auth)/forgot-password')({
  component: ForgotPassword,
})
