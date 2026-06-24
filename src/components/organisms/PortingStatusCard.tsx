import { Card } from '@voicestack/component-library'
import { StatusListRow } from '../molecules/StatusListRow'
import type { StatusListItemData } from '../../types/myOnboarding'

type PortingStatusCardProps = {
  subtitle: string
  items: StatusListItemData[]
}

export function PortingStatusCard({ subtitle, items }: PortingStatusCardProps) {
  return (
    <Card className="h-full">
      <Card.Header heading="Porting" subHeading={subtitle} />
      <Card.Body className="flex flex-col gap-2">
        {items.map((item) => (
          <StatusListRow key={`${item.status}-${item.meta}`} {...item} />
        ))}
      </Card.Body>
    </Card>
  )
}
