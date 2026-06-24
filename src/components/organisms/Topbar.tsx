import { Avatar, Select } from '@voicestack/component-library'
import type { ReactNode } from 'react'
import { Breadcrumb, type BreadcrumbItem } from '../molecules/Breadcrumb'

type LocationOption = {
  id: string
  label: string
}

type TopbarProps = {
  breadcrumbs: BreadcrumbItem[]
  locationValue: string
  locations: LocationOption[]
  userInitials?: string
  userName?: string
  showLocationPicker?: boolean
  actions?: ReactNode
  onLocationChange?: (value: string) => void
}

export function Topbar({
  breadcrumbs,
  locationValue,
  locations,
  userInitials = 'MD',
  userName = 'Manu D.',
  showLocationPicker = true,
  actions,
  onLocationChange,
}: TopbarProps) {
  const selectedLocation =
    locations.find((option) => option.id === locationValue) ?? null

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-6">
      <Breadcrumb items={breadcrumbs} />
      <div className="flex-1" />
      {showLocationPicker ? (
        <div className="w-[220px] shrink-0">
          <Select<LocationOption, false>
            label="Location"
            size="sm"
            hideRequiredIndicator
            isSearchable={false}
            options={locations}
            value={selectedLocation}
            onChange={(option) => onLocationChange?.(option?.id ?? '')}
            getOptionLabel={(option) => option.label}
            getOptionValue={(option) => option.id}
          />
        </div>
      ) : null}
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      <Avatar size="md" initials={userInitials} name={userName} tooltip={userName} />
    </header>
  )
}
