import { Card } from '@voicestack/component-library'
import { StatusListRow } from '../molecules/StatusListRow'
import type { StatusListItemData } from '../../types/myOnboarding'

type DevicesStatusCardProps = {
  items: StatusListItemData[]
}

export function DevicesStatusCard({ items }: DevicesStatusCardProps) {
  return (
    <Card className="h-full">
      <Card.Header heading="Devices" subHeading="Provisioning status" />
      <Card.Body className="flex flex-col gap-2">
        {items.map((item) => (
          <StatusListRow key={`${item.status}-${item.description ?? item.meta}`} {...item} />
        ))}
      </Card.Body>
    </Card>
  )
}
