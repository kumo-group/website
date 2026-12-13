import { createFileRoute } from '@tanstack/react-router'
import { Chats } from '@/features/chats'

export const Route = createFileRoute('/$lang/_authenticated/chats/')({
  component: Chats,
})
