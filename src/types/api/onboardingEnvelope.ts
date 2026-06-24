export type OnboardingEnvelope<T> = {
  message: string
  data: T
  totalItems?: number
  currentPage?: number
  lastPage?: number
  perPage?: number
  practiceId?: number
  practiceName?: string
  locationType?: string
}
