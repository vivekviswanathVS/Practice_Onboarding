type ChipOption = {
  value: string
  label: string
}

type ChipGroupProps = {
  label: string
  options: ChipOption[]
  value: string
  onChange: (value: string) => void
}

export function ChipGroup({ label, options, value, onChange }: ChipGroupProps) {
  return (
    <div>
      <span className="mb-2 block text-sm font-medium text-gray-700">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value

          return (
            <button
              key={option.value}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                selected
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
