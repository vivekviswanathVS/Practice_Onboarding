import type {
  CallFlowSummary,
  MyOnboardingApiData,
  PracticeAdminLocation,
  PortingSummaryItem,
  DevicesSummaryItem,
} from '../../types/api/practiceAdmin'
import type {
  IconTextItemData,
  MyOnboardingOverviewData,
  StatusListItemData,
  StatusPillVariant,
  TimelineEventData,
} from '../../types/myOnboarding'

function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function deviceStatusVariant(status: string): StatusPillVariant {
  const key = status.toLowerCase().replace(/\s+/g, '_')
  if (key === 'shipped' || key === 'success' || key === 'ok') return 'success'
  if (key === 'processing' || key === 'warn' || key === 'warning') return 'warning'
  if (key === 'configured' || key === 'brand' || key === 'violet') return 'brand'
  if (key === 'loa_signed' || key === 'info') return 'info'
  return 'muted'
}

function portingStatusVariant(item: PortingSummaryItem): StatusPillVariant {
  const key = item.status.toLowerCase()
  if (key.includes('loa') || key === 'info') return 'info'
  if (key.includes('await') || key.includes('warn')) return 'warning'
  return 'muted'
}

function mapDevices(items: DevicesSummaryItem[]): StatusListItemData[] {
  return items.map((item) => ({
    status: item.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    statusVariant: deviceStatusVariant(item.status),
    description: item.description,
    meta: item.meta,
  }))
}

function mapPorting(items: PortingSummaryItem[]): StatusListItemData[] {
  return items.map((item) => ({
    status: item.label,
    statusVariant: portingStatusVariant(item),
    meta: item.meta ?? item.date ?? undefined,
  }))
}

function mapCallFlow(summary: CallFlowSummary | Record<string, never>): IconTextItemData[] {
  const rows: IconTextItemData[] = []

  if (summary.mainIvrOptions != null) {
    rows.push({
      icon: 'phone',
      text: `Main IVR · ${summary.mainIvrOptions} menu options`,
    })
  }
  if (summary.businessHours) {
    rows.push({ icon: 'clock', text: `Business hours · ${summary.businessHours}` })
  }
  if (summary.afterHours) {
    rows.push({ icon: 'shield', text: summary.afterHours })
  }
  if (summary.approvalStatus === 'awaiting_customer_approval') {
    const version = summary.version ? ` (${summary.version})` : ''
    rows.push({
      icon: 'phone',
      text: '',
      status: `Awaiting customer approval${version}`,
      statusVariant: 'warning',
    })
  }

  return rows
}

export function mapOverview(api: MyOnboardingApiData['overview']): MyOnboardingOverviewData {
  return {
    practice: api.practiceName,
    location: api.locationName,
    usersSummary: api.usersSummary,
    existingProvider: api.existingProvider,
    contractSigned: formatDisplayDate(api.contractSignedAt),
    kickoff: formatDisplayDate(api.kickoffAt),
    targetGoLive: formatDisplayDate(api.targetGoLiveAt),
    devices: mapDevices(api.devicesSummary ?? []),
    porting: mapPorting(api.portingSummary ?? []),
    callFlow: mapCallFlow(api.callFlowSummary ?? {}),
  }
}

export function mapPortingTimeline(api: MyOnboardingApiData['portingTimeline']) {
  return {
    title: 'Porting Timeline',
    subtitle:
      api.fromCarrier && api.didCount
        ? `${api.fromCarrier} → VoiceStack · ${api.didCount} DIDs`
        : 'Porting progress',
    events: (api.events ?? []).map(
      (event): TimelineEventData => ({
        title: event.title,
        meta: event.meta,
        state: event.state,
      }),
    ),
  }
}

export function buildPageSubtitle(location: PracticeAdminLocation | undefined): string {
  if (!location) return 'Your onboarding journey and progress'
  const place = location.shortName ?? location.locationName
  const stage = location.stage ?? 'Onboarding'
  return `${place} location · ${stage} phase`
}

export function mapLocationOption(location: PracticeAdminLocation) {
  return {
    id: String(location.id),
    label: location.locationName,
  }
}
