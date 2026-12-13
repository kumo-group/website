import { createFileRoute } from '@tanstack/react-router'
import { AnalyticsPage } from '@/features/products/analytics'

export const Route = createFileRoute('/$lang/_authenticated/analytics')({
  component: AnalyticsPage,
})
