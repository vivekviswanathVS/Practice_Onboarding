import { Card } from '@voicestack/component-library'
import { SnapshotField } from '../molecules/SnapshotField'
import type { MyOnboardingOverviewData } from '../../types/myOnboarding'

type AccountSnapshotCardProps = Pick<
  MyOnboardingOverviewData,
  | 'practice'
  | 'location'
  | 'usersSummary'
  | 'existingProvider'
  | 'contractSigned'
  | 'kickoff'
  | 'targetGoLive'
>

export function AccountSnapshotCard({
  practice,
  location,
  usersSummary,
  existingProvider,
  contractSigned,
  kickoff,
  targetGoLive,
}: AccountSnapshotCardProps) {
  return (
    <Card>
      <Card.Header heading="Account Snapshot" subHeading="Practice details & key dates" />
      <Card.Body>
        <div className="grid gap-4 sm:grid-cols-2">
          <SnapshotField label="Practice" value={practice} />
          <SnapshotField label="Location" value={location} />
          <SnapshotField label="Users to onboard" value={usersSummary} />
          <SnapshotField label="Existing provider" value={existingProvider} />
          <SnapshotField label="Contract signed" value={contractSigned} />
          <SnapshotField label="Kickoff" value={kickoff} />
          <SnapshotField label="Target Go-Live" value={targetGoLive} emphasis />
        </div>
      </Card.Body>
    </Card>
  )
}
