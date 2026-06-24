type SnapshotFieldProps = {
  label: string
  value: string
  emphasis?: boolean
}

export function SnapshotField({ label, value, emphasis }: SnapshotFieldProps) {
  return (
    <div>
      <p className="text-[12.5px] font-medium text-gray-500">{label}</p>
      <p
        className={[
          'mt-1 text-sm text-gray-900',
          emphasis ? 'font-bold' : 'font-semibold',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  )
}
