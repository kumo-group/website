import { createFileRoute } from '@tanstack/react-router'
import { MaintenanceError } from '@/features/errors/maintenance-error'

export const Route = createFileRoute('/$lang/(errors)/503')({
  component: MaintenanceError,
})
