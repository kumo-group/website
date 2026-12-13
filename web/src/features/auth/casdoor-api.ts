import type { CasdoorAuthConfig } from './casdoor-config'

export type CasdoorResult = {
  status: string
  msg: string
}

async function readResult(response: Response): Promise<CasdoorResult> {
  const body = (await response.json()) as Partial<CasdoorResult>
  return {
    status: body.status ?? 'error',
    msg: body.msg ?? '',
  }
}

export async function sendSignupEmailCode(
  config: CasdoorAuthConfig,
  email: string
): Promise<CasdoorResult> {
  const body = new URLSearchParams({
    applicationId: `admin/${config.application}`,
    type: 'email',
    dest: email,
    method: 'signup',
    captchaType: 'none',
  })
  const response = await fetch(
    `${config.endpoint}/api/send-verification-code`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    }
  )
  return readResult(response)
}

export type SignupPayload = {
  username: string
  name: string
  password: string
  confirm: string
  email: string
  emailCode: string
}

export async function submitSignup(
  config: CasdoorAuthConfig,
  payload: SignupPayload
): Promise<CasdoorResult> {
  const response = await fetch(`${config.endpoint}/api/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      application: config.application,
      organization: config.organization,
      ...payload,
    }),
  })
  return readResult(response)
}
