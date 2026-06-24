import { Card } from '@voicestack/component-library'
import { TimelineItem } from '../molecules/TimelineItem'
import type { TimelineEventData } from '../../types/myOnboarding'

type PortingTimelineCardProps = {
  title: string
  subtitle: string
  events: TimelineEventData[]
}

export function PortingTimelineCard({ title, subtitle, events }: PortingTimelineCardProps) {
  return (
    <Card>
      <Card.Header heading={title} subHeading={subtitle} />
      <Card.Body>
        {events.map((event, index) => (
          <TimelineItem
            key={event.title}
            {...event}
            isLast={index === events.length - 1}
          />
        ))}
      </Card.Body>
    </Card>
  )
}
