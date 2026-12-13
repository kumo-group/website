import { createFileRoute } from '@tanstack/react-router'
import { SettingsProfile } from '@/features/settings/profile'

export const Route = createFileRoute('/$lang/_authenticated/settings/')({
  component: SettingsProfile,
})
