import { api } from './client'
import type { AuthMeData } from '../types/api/auth'
import type { OnboardingEnvelope } from '../types/api/onboardingEnvelope'

/**
 * Laravel origin for Cognito OAuth (must match session cookie host — typically :8000 in local dev).
 * API calls still use the Vite `/api` proxy on :5174.
 */
function laravelAuthBase(): string {
  const configured = import.meta.env.VITE_LARAVEL_BASE_URL as string | undefined
  if (configured && configured.trim() !== '') {
    return configured.replace(/\/$/, '')
  }

  if (typeof window !== 'undefined') {
    const { hostname } = window.location
    if (hostname === '127.0.0.1' || hostname === 'localhost') {
      return `http://${hostname}:8000`
    }
  }

  return ''
}

export async function fetchAuthMe(): Promise<AuthMeData> {
  const response = await api.get<OnboardingEnvelope<AuthMeData>>('/auth/me')
  return response.data
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

export function buildCognitoLoginUrl(params?: {
  inviteToken?: string
  returnTo?: string
}): string {
  const search = new URLSearchParams()

  if (params?.inviteToken) {
    search.set('inviteToken', params.inviteToken)
  }

  if (params?.returnTo) {
    search.set('returnTo', params.returnTo)
  }

  const query = search.toString()
  const path = `/api/onboarding/auth/cognito${query ? `?${query}` : ''}`
  const base = laravelAuthBase()

  return base !== '' ? `${base}${path}` : path
}

export function redirectToCognitoLogin(params?: {
  inviteToken?: string
  returnTo?: string
}): void {
  window.location.assign(buildCognitoLoginUrl(params))
}

export function buildCognitoLogoutUrl(): string {
  const path = '/api/onboarding/auth/cognito/logout'
  const base = laravelAuthBase()

  return base !== '' ? `${base}${path}` : path
}

export function redirectToCognitoLogout(): void {
  window.location.assign(buildCognitoLogoutUrl())
}
