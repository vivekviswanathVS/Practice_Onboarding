export type LocationIntakePayload = {
  pocName: string
  pocEmail: string
  pocPhone?: string
  pmsProvider?: string
  existingIntegrations?: string
  hasDeskphones?: boolean
  softphonesOnly?: boolean
  requiresPorting?: boolean
}

export type CreatePracticeOnboardingRequest = {
  practiceType: 'new'
  practiceName: string
  locationType: 'single' | 'multi'
  organizationType: 'dso' | 'non-dso'
  email: string
  locationName: string
  locationIntake: LocationIntakePayload
}

export type CreatePracticeOnboardingResponse = {
  practiceId: number
  locationId: number
  onboardingStatus: string
  inviteToken: string
  inviteLink: string
  expiresAt: string
}
