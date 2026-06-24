import { Button } from '@voicestack/component-library'

export function DashboardPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="mt-2 text-gray-600">
          Practice admin dashboard — content will be built component by component.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <p className="mb-4 text-sm text-gray-500">VoiceStack component library smoke test</p>
        <div className="flex flex-wrap gap-3">
          <Button color="brand" buttonType="primary" size="md">
            Primary action
          </Button>
          <Button color="brand" buttonType="secondary" size="md">
            Secondary
          </Button>
        </div>
      </div>
    </div>
  )
}
