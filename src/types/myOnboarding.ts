export type StatusPillVariant = 'success' | 'warning' | 'info' | 'brand' | 'muted'

export interface SnapshotFieldData {
  label: string
  value: string
  emphasis?: boolean
}

export interface StatusListItemData {
  status: string
  statusVariant: StatusPillVariant
  description?: string
  meta?: string
}

export interface IconTextItemData {
  icon: 'phone' | 'clock' | 'shield'
  text: string
  status?: string
  statusVariant?: StatusPillVariant
}

export interface TimelineEventData {
  title: string
  meta: string
  state: 'done' | 'warn' | 'pending'
}

export interface MyOnboardingOverviewData {
  practice: string
  location: string
  usersSummary: string
  existingProvider: string
  contractSigned: string
  kickoff: string
  targetGoLive: string
  devices: StatusListItemData[]
  porting: StatusListItemData[]
  callFlow: IconTextItemData[]
}

export interface MyOnboardingPageData {
  pageTitle: string
  pageSubtitle: string
  overview: MyOnboardingOverviewData
  portingTimeline: {
    title: string
    subtitle: string
    events: TimelineEventData[]
  }
}
