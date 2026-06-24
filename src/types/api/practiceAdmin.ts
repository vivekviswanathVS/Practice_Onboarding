export type PracticeAdminLocation = {
  id: number
  practiceId: number
  locationName: string
  shortName?: string
  initials?: string
  address?: string
  stage?: string
  stageLabel?: string
  progressPercent?: number
  docsComplete?: number
  docsTotal?: number
  docsPending?: number
  targetGoLiveAt?: string | null
}

export type DevicesSummaryItem = {
  status: string
  description: string
  meta?: string
}

export type PortingSummaryItem = {
  status: string
  label: string
  date?: string | null
  meta?: string | null
}

export type CallFlowSummary = {
  mainIvrOptions?: number
  businessHours?: string
  afterHours?: string
  approvalStatus?: string
  version?: string
}

export type PortingTimelineEvent = {
  title: string
  meta: string
  state: 'done' | 'warn' | 'pending'
}

export type MyOnboardingOverviewApi = {
  practiceName: string
  locationName: string
  usersSummary: string
  existingProvider: string
  contractSignedAt: string | null
  kickoffAt: string | null
  targetGoLiveAt: string | null
  devicesSummary: DevicesSummaryItem[]
  portingSummary: PortingSummaryItem[]
  callFlowSummary: CallFlowSummary | Record<string, never>
}

export type MyOnboardingApiData = {
  locationId: number
  overview: MyOnboardingOverviewApi
  portingTimeline: {
    fromCarrier: string
    didCount: number
    events: PortingTimelineEvent[]
  }
}

export type SessionLocationsData = {
  selectedLocationIds: number[]
  isMultiLocation: boolean
  allowedViews: string[]
}
