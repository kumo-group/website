import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, type RenderResult } from 'vitest-browser-react'
import { type Locator, userEvent } from 'vitest/browser'
import i18n from '@/i18n'
import { casdoorAuthConfig } from '../../casdoor-config'
import { SignUpForm } from './sign-up-form'

const toastSuccess = vi.hoisted(() => vi.fn())
const toastError = vi.hoisted(() => vi.fn())

vi.mock('sonner', () => ({
  toast: { success: toastSuccess, error: toastError },
}))

describe('SignUpForm', () => {
  let screen: RenderResult
  let submitButton: Locator

  beforeEach(async () => {
    vi.clearAllMocks()
    await i18n.changeLanguage('zh')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        json: async () => ({ status: 'ok', msg: '' }),
      }))
    )
    screen = await render(<SignUpForm config={casdoorAuthConfig} />)
    submitButton = screen.getByRole('button', { name: '注册' })
  })

  it('renders the fields from the signup config', async () => {
    await expect
      .element(screen.getByRole('textbox', { name: '用户名', exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('textbox', { name: '显示名', exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByLabelText('密码', { exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByLabelText('确认密码', { exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('textbox', { name: '邮箱', exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('textbox', { name: '邮箱验证码', exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: '发送验证码' }))
      .toBeInTheDocument()
  })

  it('shows validation messages when submitting an empty form', async () => {
    await userEvent.click(submitButton)

    await expect.element(screen.getByText('请输入用户名。')).toBeInTheDocument()
    await expect.element(screen.getByText('请输入显示名。')).toBeInTheDocument()
    await expect.element(screen.getByText('请输入密码。')).toBeInTheDocument()
    await expect.element(screen.getByText('请输入邮箱。')).toBeInTheDocument()
    await expect
      .element(screen.getByText('请输入 6 位数字验证码。'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('请先同意相关条款。'))
      .toBeInTheDocument()
  })

  it('sends the email code through Casdoor', async () => {
    await userEvent.fill(
      screen.getByRole('textbox', { name: '邮箱', exact: true }),
      'a@b.com'
    )
    await userEvent.click(screen.getByRole('button', { name: '发送验证码' }))

    expect(fetch).toHaveBeenCalledOnce()
    const [url, init] = vi.mocked(fetch).mock.calls[0]
    expect(String(url)).toBe(
      'https://auth.kumose.cc/api/send-verification-code'
    )
    expect(String(init?.body)).toContain('method=signup')
    expect(String(init?.body)).toContain('dest=a%40b.com')
    expect(toastSuccess).toHaveBeenCalledOnce()
  })
})
