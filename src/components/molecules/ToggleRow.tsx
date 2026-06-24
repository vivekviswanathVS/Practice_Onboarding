import { Toggle } from '@voicestack/component-library'

type ToggleRowProps = {
  label: string
  description: string
  isSelected: boolean
  onChange: (value: boolean) => void
}

export function ToggleRow({ label, description, isSelected, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-gray-900">{label}</div>
        <div className="mt-0.5 text-xs leading-relaxed text-gray-500">{description}</div>
      </div>
      <Toggle isSelected={isSelected} onChange={onChange} aria-label={label} />
    </div>
  )
}
