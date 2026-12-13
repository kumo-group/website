import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import i18n from '@/i18n'
import { SignOutDialog } from './sign-out-dialog'

const navigate = vi.fn()
const reset = vi.fn()

let mockPathname = '/dashboard'

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    auth: { reset },
  }),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('@tanstack/react-router')
  >()
  return {
    ...actual,
    useNavigate: () => navigate,
    useLocation: () => ({
      href: `https://app.test${mockPathname}`,
      pathname: mockPathname,
    }),
  }
})

describe('SignOutDialog', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    mockPathname = '/dashboard'
    await i18n.changeLanguage('zh')
  })

  it('calls auth.reset and stays in place when signing out from a public page', async () => {
    const { getByRole } = await render(
      <SignOutDialog open onOpenChange={vi.fn()} />
    )

    await userEvent.click(getByRole('button', { name: '退出登录' }))

    expect(reset).toHaveBeenCalledOnce()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('calls auth.reset and navigates to home when signing out from a member-only page', async () => {
    mockPathname = '/settings/notifications'
    const { getByRole } = await render(
      <SignOutDialog open onOpenChange={vi.fn()} />
    )

    await userEvent.click(getByRole('button', { name: '退出登录' }))

    expect(reset).toHaveBeenCalledOnce()
    expect(navigate).toHaveBeenCalledWith({
      to: '/$lang',
      params: { lang: 'zh' },
      replace: true,
    })
  })

  it('does not call reset or navigate when Cancel is clicked', async () => {
    const { getByRole } = await render(
      <SignOutDialog open onOpenChange={vi.fn()} />
    )

    await userEvent.click(getByRole('button', { name: '取消' }))

    expect(reset).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })
})
