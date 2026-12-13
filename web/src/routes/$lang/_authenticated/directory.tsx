import { createFileRoute } from '@tanstack/react-router'
import { DirectoryPage } from '@/features/products/directory'

export const Route = createFileRoute('/$lang/_authenticated/directory')({
  component: DirectoryPage,
})
