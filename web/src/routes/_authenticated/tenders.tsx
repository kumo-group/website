import { createFileRoute } from '@tanstack/react-router'
import { TendersPage } from '@/features/products/tenders'

export const Route = createFileRoute('/_authenticated/tenders')({
  component: TendersPage,
})
