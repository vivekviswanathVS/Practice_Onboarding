import { Badge } from '@voicestack/component-library'
import {
  CallIcon,
  ClockIcon,
  MapPinIcon,
} from '@voicestack/component-library/icons'
import { statusBadgeColors } from '../../utils/statusBadge'
import type { IconTextItemData } from '../../types/myOnboarding'

const iconMap = {
  phone: CallIcon,
  clock: ClockIcon,
  shield: MapPinIcon,
} as const

type IconTextRowProps = IconTextItemData

export function IconTextRow({ icon, text, status, statusVariant }: IconTextRowProps) {
  const Icon = iconMap[icon]

  if (status) {
    return (
      <Badge
        type="pill-color"
        size="sm"
        color={statusBadgeColors[statusVariant ?? 'warning']}
        badgeVariant="semiFilled"
      >
        {status}
      </Badge>
    )
  }

  return (
    <div className="flex items-center gap-2.5 text-sm font-medium text-gray-900">
      <Icon className="size-3.5 shrink-0 text-brand-600" aria-hidden />
      <span>{text}</span>
    </div>
  )
}
