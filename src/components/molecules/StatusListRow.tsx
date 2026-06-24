import { Badge } from '@voicestack/component-library'
import { statusBadgeColors } from '../../utils/statusBadge'
import type { StatusListItemData } from '../../types/myOnboarding'

type StatusListRowProps = StatusListItemData

export function StatusListRow({
  status,
  statusVariant,
  description,
  meta,
}: StatusListRowProps) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Badge
        type="pill-color"
        size="sm"
        color={statusBadgeColors[statusVariant]}
        badgeVariant="semiFilled"
      >
        {status}
      </Badge>
      {description ? (
        <span className="min-w-0 flex-1 font-medium text-gray-900">{description}</span>
      ) : (
        <span className="flex-1" />
      )}
      {meta ? <span className="shrink-0 text-gray-500">{meta}</span> : null}
    </div>
  )
}
