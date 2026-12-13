/** Mock of the config the Go service will return. Values match kmemberapp. */
export type SignupItemName =
  | 'Username'
  | 'Display name'
  | 'Password'
  | 'Confirm password'
  | 'Email'
  | 'Phone'
  | 'Agreement'

export type SignupItem = {
  name: SignupItemName
  visible: boolean
  required: boolean
  /** `Normal` requires a verification code. `No verification` does not. */
  rule: string
}

export type SigninMethod = {
  name: string
  rule: string
}

export type CasdoorAuthConfig = {
  endpoint: string
  organization: string
  application: string
  signup: {
    enableSignUp: boolean
    disableSelfSignup: boolean
    /** Organization password option. Only `AtLeast6` is handled. */
    passwordRule: string
    signupItems: SignupItem[]
  }
  signin: {
    disableSignin: boolean
    organizationDisableSignin: boolean
    signinMethods: SigninMethod[]
    showForgotPassword: boolean
  }
}

export const casdoorAuthConfig: CasdoorAuthConfig = {
  endpoint: 'https://auth.kumose.cc',
  organization: 'kmember',
  application: 'kmemberapp',
  signup: {
    enableSignUp: true,
    disableSelfSignup: false,
    passwordRule: 'AtLeast6',
    signupItems: [
      { name: 'Username', visible: true, required: true, rule: 'None' },
      { name: 'Display name', visible: true, required: true, rule: 'None' },
      { name: 'Password', visible: true, required: true, rule: 'None' },
      { name: 'Confirm password', visible: true, required: true, rule: 'None' },
      { name: 'Email', visible: true, required: true, rule: 'Normal' },
      { name: 'Phone', visible: false, required: false, rule: 'None' },
      { name: 'Agreement', visible: true, required: true, rule: 'None' },
    ],
  },
  signin: {
    disableSignin: false,
    organizationDisableSignin: false,
    signinMethods: [
      { name: 'Password', rule: 'All' },
      { name: 'Verification code', rule: 'All' },
      { name: 'WebAuthn', rule: 'None' },
      { name: 'Face ID', rule: 'None' },
    ],
    showForgotPassword: true,
  },
}

export function signupItem(
  config: CasdoorAuthConfig,
  name: SignupItemName
): SignupItem | undefined {
  return config.signup.signupItems.find((item) => item.name === name)
}

export function isSignupOpen(config: CasdoorAuthConfig): boolean {
  return config.signup.enableSignUp && !config.signup.disableSelfSignup
}

/** Email/phone rule other than `No verification` means a code is required. */
export function needsVerificationCode(item: SignupItem | undefined): boolean {
  return !!item?.visible && item.rule !== 'No verification'
}

export function passwordMinLength(rule: string): number | null {
  if (rule === 'AtLeast6') return 6
  return null
}
