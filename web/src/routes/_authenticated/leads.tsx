import { createFileRoute } from '@tanstack/react-router'
import { LeadsPage } from '@/features/products/leads'

export const Route = createFileRoute('/_authenticated/leads')({
  component: LeadsPage,
})
