import { api } from './client'
import type { OnboardingEnvelope } from '../types/api/onboardingEnvelope'
import type {
  CreatePracticeOnboardingRequest,
  CreatePracticeOnboardingResponse,
} from '../types/api/practiceOnboarding'

export async function createPracticeOnboarding(
  payload: CreatePracticeOnboardingRequest,
): Promise<CreatePracticeOnboardingResponse> {
  const response = await api.post<OnboardingEnvelope<CreatePracticeOnboardingResponse>>(
    '/practices/onboarding',
    payload,
  )

  return response.data
}
