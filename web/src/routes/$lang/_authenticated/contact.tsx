import { createFileRoute } from '@tanstack/react-router'
import { ContactPage } from '@/features/products/contact'

export const Route = createFileRoute('/$lang/_authenticated/contact')({
  component: ContactPage,
})
