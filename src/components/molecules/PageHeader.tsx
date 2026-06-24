type PageHeaderProps = {
  title: string
  subtitle?: string
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
      {subtitle ? (
        <p className="mt-1 text-[15px] font-medium text-gray-500">{subtitle}</p>
      ) : null}
    </div>
  )
}
