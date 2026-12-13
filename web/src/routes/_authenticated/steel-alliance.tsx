import { createFileRoute } from '@tanstack/react-router'
import { SteelAlliancePage } from '@/features/products/steel-alliance'

export const Route = createFileRoute('/_authenticated/steel-alliance')({
  component: SteelAlliancePage,
})
