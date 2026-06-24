import { Card } from '@voicestack/component-library'
import { IconTextRow } from '../molecules/IconTextRow'
import type { IconTextItemData } from '../../types/myOnboarding'

type CallFlowCardProps = {
  items: IconTextItemData[]
}

export function CallFlowCard({ items }: CallFlowCardProps) {
  return (
    <Card className="h-full">
      <Card.Header heading="Call Flow" subHeading="Routing design" />
      <Card.Body className="flex flex-col gap-2">
        {items.map((item, index) => (
          <IconTextRow key={`${item.text}-${item.status ?? index}`} {...item} />
        ))}
      </Card.Body>
    </Card>
  )
}
