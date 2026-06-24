import { Tabs } from '@voicestack/component-library'
import { AccountSnapshotCard } from './AccountSnapshotCard'
import { CallFlowCard } from './CallFlowCard'
import { DevicesStatusCard } from './DevicesStatusCard'
import { PortingStatusCard } from './PortingStatusCard'
import { PortingTimelineCard } from './PortingTimelineCard'
import type { MyOnboardingOverviewData, TimelineEventData } from '../../types/myOnboarding'

const onboardingTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'porting', label: 'Porting' },
] as const

type MyOnboardingOverviewProps = {
  overview: MyOnboardingOverviewData
  portingTimeline: {
    title: string
    subtitle: string
    events: TimelineEventData[]
  }
}

export function MyOnboardingOverview({
  overview,
  portingTimeline,
}: MyOnboardingOverviewProps) {
  return (
    <Tabs defaultSelectedKey="overview">
      <Tabs.List
        type="primary"
        size="md"
        items={[...onboardingTabs]}
        aria-label="My onboarding sections"
      />

      <Tabs.Panel id="overview" className="mt-4 space-y-4">
        <AccountSnapshotCard {...overview} />
        <div className="grid gap-4 lg:grid-cols-3">
          <DevicesStatusCard items={overview.devices} />
          <PortingStatusCard
            subtitle="14 DIDs from RingCentral"
            items={overview.porting}
          />
          <CallFlowCard items={overview.callFlow} />
        </div>
      </Tabs.Panel>

      <Tabs.Panel id="porting" className="mt-4">
        <PortingTimelineCard {...portingTimeline} />
      </Tabs.Panel>
    </Tabs>
  )
}
