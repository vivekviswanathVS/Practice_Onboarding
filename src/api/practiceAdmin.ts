import { api } from './client'
import type { OnboardingEnvelope } from '../types/api/onboardingEnvelope'
import type {
  MyOnboardingApiData,
  PracticeAdminLocation,
  SessionLocationsData,
} from '../types/api/practiceAdmin'

export async function fetchPracticeAdminLocations(): Promise<{
  locations: PracticeAdminLocation[]
  practiceId?: number
  practiceName?: string
  locationType?: string
}> {
  const response = await api.get<OnboardingEnvelope<PracticeAdminLocation[]>>(
    '/practice-admin/locations',
  )

  return {
    locations: response.data ?? [],
    practiceId: response.practiceId,
    practiceName: response.practiceName,
    locationType: response.locationType,
  }
}

export async function setSessionLocations(locationIds: number[]): Promise<SessionLocationsData> {
  const response = await api.post<OnboardingEnvelope<SessionLocationsData>>(
    '/practice-admin/session/locations',
    { locationIds },
  )

  return response.data
}

export async function fetchMyOnboarding(locationId: number): Promise<MyOnboardingApiData> {
  const response = await api.get<OnboardingEnvelope<MyOnboardingApiData>>(
    `/practice-admin/my-onboarding?locationId=${locationId}`,
  )

  return response.data
}
