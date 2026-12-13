import { createFileRoute } from '@tanstack/react-router'
import { ForbiddenError } from '@/features/errors/forbidden'

export const Route = createFileRoute('/$lang/(errors)/403')({
  component: ForbiddenError,
})
