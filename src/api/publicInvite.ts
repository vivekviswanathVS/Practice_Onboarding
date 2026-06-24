import type { OnboardingEnvelope } from '../types/api/onboardingEnvelope'

export type PublicInviteData = {
  inviteToken: string
  practiceName: string
  locationName: string
  pocEmail: string
  expiresAt: string | null
  status: string
}

export type AcceptInviteData = {
  inviteToken: string
  redirectTo: string
  user: {
    name: string
    email: string
  }
}

export async function fetchPublicInvite(token: string): Promise<PublicInviteData> {
  const response = await fetch(`/api/onboarding/public/onboarding/${encodeURIComponent(token)}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })

  const body = (await response.json()) as OnboardingEnvelope<PublicInviteData> & { message?: string }

  if (!response.ok) {
    throw new Error(body.message ?? 'Failed to load invite')
  }

  return body.data
}

export async function acceptPublicInvite(
  token: string,
  payload: { name: string; email: string },
): Promise<AcceptInviteData> {
  const response = await fetch(`/api/onboarding/public/onboarding/${encodeURIComponent(token)}/accept`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const body = (await response.json()) as OnboardingEnvelope<AcceptInviteData> & { message?: string }

  if (!response.ok) {
    throw new Error(body.message ?? 'Failed to accept invite')
  }

  return body.data
}
