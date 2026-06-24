import type { StatusPillVariant } from '../types/myOnboarding'

export const statusBadgeColors = {
  success: 'success',
  warning: 'warning',
  info: 'info',
  brand: 'brand',
  muted: 'gray',
} as const satisfies Record<StatusPillVariant, string>
