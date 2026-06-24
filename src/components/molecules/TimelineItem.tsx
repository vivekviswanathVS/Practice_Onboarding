import type { TimelineEventData } from '../../types/myOnboarding'

const dotClasses: Record<TimelineEventData['state'], string> = {
  done: 'border-brand-600 bg-brand-600',
  warn: 'border-warning-500 bg-warning-500',
  pending: 'border-gray-300 bg-white',
}

type TimelineItemProps = TimelineEventData & {
  isLast?: boolean
}

export function TimelineItem({ title, meta, state, isLast }: TimelineItemProps) {
  return (
    <div className="relative flex gap-3 pb-5">
      {!isLast ? (
        <span
          className="absolute top-3 left-[7px] h-[calc(100%-4px)] w-px bg-gray-200"
          aria-hidden
        />
      ) : null}
      <span
        className={[
          'relative z-10 mt-0.5 size-3.5 shrink-0 rounded-full border-2',
          dotClasses[state],
        ].join(' ')}
        aria-hidden
      />
      <div className="min-w-0 pt-px">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="mt-0.5 text-[12.5px] text-gray-500">{meta}</p>
      </div>
    </div>
  )
}
