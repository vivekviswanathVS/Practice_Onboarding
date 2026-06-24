import type { OnboardingEnvelope } from './onboardingEnvelope'

export type AuthRole = {
  id: number
  roleName: string
}

export type AuthPolicy = {
  id: number
  action: string
}

export type AuthMeData = {
  id: number
  uuid: string
  username: string
  email: string
  roles: AuthRole[]
  policies: AuthPolicy[]
  adminPracticeIds: number[]
}

export type AuthMeResponse = OnboardingEnvelope<AuthMeData>
