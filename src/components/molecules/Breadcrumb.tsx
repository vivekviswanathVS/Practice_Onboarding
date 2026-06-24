import { Link } from 'react-router-dom'
import { ChecvronRightIcon } from '@voicestack/component-library/icons'

export type BreadcrumbItem = {
  label: string
  to?: string
}

type BreadcrumbProps = {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] font-medium text-gray-500">
      {items.map((item, index) => {
        const isLast = index === items.length - 1

        return (
          <span key={item.label} className="flex items-center gap-2">
            {index > 0 && (
              <ChecvronRightIcon className="size-3.5 text-gray-400" aria-hidden />
            )}
            {isLast || !item.to ? (
              <span className={isLast ? 'font-semibold text-gray-900' : undefined}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className="hover:text-gray-700">
                {item.label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
