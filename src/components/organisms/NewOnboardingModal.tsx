import { useCallback, useState } from 'react'
import { Button, Dialog, Input, Modal, TextArea } from '@voicestack/component-library'
import { ApiError } from '../../api/client'
import { createPracticeOnboarding } from '../../api/practiceOnboarding'
import type { CreatePracticeOnboardingResponse } from '../../types/api/practiceOnboarding'
import { ChipGroup } from '../molecules/ChipGroup'
import { ToggleRow } from '../molecules/ToggleRow'

type Step = 0 | 1 | 2 | 'success'

type NewOnboardingModalProps = {
  isOpen: boolean
  onClose: () => void
}

const PMS_OPTIONS = [
  'Dentrix',
  'Eaglesoft',
  'Open Dental',
  'Curve Hero',
  'Dentrix Ascend',
  'Other',
]

const emptyForm = () => ({
  practiceName: '',
  locationType: 'single' as 'single' | 'multi',
  organizationType: 'non-dso' as 'dso' | 'non-dso',
  email: '',
  locationName: '',
  pocName: '',
  pocEmail: '',
  pocPhone: '',
  pmsProvider: '',
  existingIntegrations: '',
  hasDeskphones: false,
  softphonesOnly: false,
  requiresPorting: false,
})

export function NewOnboardingModal({ isOpen, onClose }: NewOnboardingModalProps) {
  const [step, setStep] = useState<Step>(0)
  const [form, setForm] = useState(emptyForm)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<CreatePracticeOnboardingResponse | null>(null)
  const [copyMessage, setCopyMessage] = useState<string | null>(null)

  const reset = useCallback(() => {
    setStep(0)
    setForm(emptyForm())
    setSubmitError(null)
    setIsSubmitting(false)
    setResult(null)
    setCopyMessage(null)
  }, [])

  const handleClose = useCallback(() => {
    reset()
    onClose()
  }, [onClose, reset])

  const patchForm = (patch: Partial<ReturnType<typeof emptyForm>>) => {
    setForm((current) => ({ ...current, ...patch }))
  }

  const validateStep1 = (): boolean => {
    if (!form.practiceName.trim()) {
      setSubmitError('Practice name is required.')
      return false
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setSubmitError('A valid primary contact email is required.')
      return false
    }
    setSubmitError(null)
    return true
  }

  const validateStep2 = (): boolean => {
    if (!form.locationName.trim()) {
      setSubmitError('Location name is required.')
      return false
    }
    if (!form.pocName.trim()) {
      setSubmitError('POC name is required.')
      return false
    }
    if (!form.pocEmail.trim() || !form.pocEmail.includes('@')) {
      setSubmitError('A valid POC email is required.')
      return false
    }
    setSubmitError(null)
    return true
  }

  const handleSubmit = async () => {
    if (!validateStep2()) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const data = await createPracticeOnboarding({
        practiceType: 'new',
        practiceName: form.practiceName.trim(),
        locationType: form.locationType,
        organizationType: form.organizationType,
        email: form.email.trim(),
        locationName: form.locationName.trim(),
        locationIntake: {
          pocName: form.pocName.trim(),
          pocEmail: form.pocEmail.trim(),
          pocPhone: form.pocPhone.trim() || undefined,
          pmsProvider: form.pmsProvider || undefined,
          existingIntegrations: form.existingIntegrations.trim() || undefined,
          hasDeskphones: form.hasDeskphones,
          softphonesOnly: form.softphonesOnly,
          requiresPorting: form.requiresPorting,
        },
      })

      setResult(data)
      setStep('success')
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Unable to create practice onboarding.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyLink = async () => {
    if (!result?.inviteLink) {
      return
    }

    try {
      await navigator.clipboard.writeText(result.inviteLink)
      setCopyMessage('Copied!')
      window.setTimeout(() => setCopyMessage(null), 2000)
    } catch {
      setCopyMessage('Copy failed')
    }
  }

  const stepPills: { key: Step; label: string }[] = [
    { key: 0, label: 'Practice type' },
    { key: 1, label: '1 · Practice basics' },
    { key: 2, label: '2 · Location intake' },
    { key: 'success', label: 'Invite link' },
  ]

  const nextLabel =
    step === 0
      ? 'Continue to Step 1'
      : step === 1
        ? 'Continue to Step 2'
        : step === 2
          ? 'Create & generate link'
          : 'Done'

  const handleNext = () => {
    if (step === 0) {
      setSubmitError(null)
      setStep(1)
      return
    }
    if (step === 1) {
      if (validateStep1()) {
        setStep(2)
      }
      return
    }
    if (step === 2) {
      void handleSubmit()
      return
    }
    handleClose()
  }

  const handleBack = () => {
    setSubmitError(null)
    if (step === 2) {
      setStep(1)
    } else if (step === 1) {
      setStep(0)
    }
  }

  const successMeta = result
    ? `${form.locationType === 'multi' ? 'Multi-location' : 'Single location'} · ${
        form.organizationType === 'dso' ? 'DSO' : 'Non-DSO'
      } · Deskphones: ${form.hasDeskphones ? 'Yes' : 'No'} · Softphones only: ${
        form.softphonesOnly ? 'Yes' : 'No'
      } · Porting: ${form.requiresPorting ? 'Yes' : 'No'} · POC: ${form.pocEmail}`
    : ''

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleClose()
        }
      }}
      size="2xl"
    >
      <Dialog>
        <Dialog.Header
          heading="New onboarding"
          subHeading="Create a practice intake and share an invite link for the practice admin to join."
        />

        <div className="flex flex-wrap gap-2 border-b border-gray-200 px-6 py-3">
          {stepPills.map((pill) => {
            const isActive = step === pill.key
            const isDone =
              pill.key === 0
                ? step !== 0
                : pill.key === 1
                  ? step === 2 || step === 'success'
                  : pill.key === 2
                    ? step === 'success'
                    : false

            return (
              <span
                key={pill.label}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  isActive
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : isDone
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : 'border-gray-200 bg-gray-50 text-gray-500'
                }`}
              >
                {pill.label}
              </span>
            )
          })}
        </div>

        <Dialog.Body className="max-h-[min(60vh,520px)] overflow-y-auto">
          {submitError ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {submitError}
            </div>
          ) : null}

          {step === 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Create a new practice account and its first location. A live invite link is
                generated for the practice admin.
              </p>
              <div className="rounded-xl border-2 border-brand-600 bg-brand-50/40 p-4">
                <strong className="block text-base text-gray-900">New practice</strong>
                <span className="mt-1 block text-sm leading-relaxed text-gray-600">
                  Create a new practice account and its first location. A new invite link is
                  generated for the practice admin.
                </span>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              <Input
                label="Practice name"
                isRequired
                value={form.practiceName}
                onChange={(value) => patchForm({ practiceName: value })}
                placeholder="e.g. Bayside Family Dental"
              />
              <ChipGroup
                label="Location type *"
                value={form.locationType}
                onChange={(value) =>
                  patchForm({ locationType: value as 'single' | 'multi' })
                }
                options={[
                  { value: 'single', label: 'Single location' },
                  { value: 'multi', label: 'Multi location' },
                ]}
              />
              <ChipGroup
                label="Organization type *"
                value={form.organizationType}
                onChange={(value) =>
                  patchForm({ organizationType: value as 'dso' | 'non-dso' })
                }
                options={[
                  { value: 'non-dso', label: 'Non-DSO' },
                  { value: 'dso', label: 'DSO' },
                ]}
              />
              <Input
                label="Primary contact email"
                isRequired
                type="email"
                value={form.email}
                onChange={(value) => patchForm({ email: value })}
                placeholder="admin@practice.com"
              />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <Input
                label="Location name"
                isRequired
                value={form.locationName}
                onChange={(value) => patchForm({ locationName: value })}
                placeholder="e.g. San Diego — Harbor Blvd"
              />
              <Input
                label="POC name"
                isRequired
                value={form.pocName}
                onChange={(value) => patchForm({ pocName: value })}
                placeholder="Dr. Reyes or Office Manager"
              />
              <Input
                label="POC email"
                isRequired
                type="email"
                value={form.pocEmail}
                onChange={(value) => patchForm({ pocEmail: value })}
                placeholder="poc@practice.com"
              />
              <Input
                label="POC phone"
                value={form.pocPhone}
                onChange={(value) => patchForm({ pocPhone: value })}
                placeholder="+1 619 555 0100"
              />

              <div className="pt-2">
                <div className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                  Systems &amp; integrations
                </div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  PMS provider
                </label>
                <select
                  className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  value={form.pmsProvider}
                  onChange={(event) => patchForm({ pmsProvider: event.target.value })}
                >
                  <option value="">Select PMS</option>
                  {PMS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <TextArea
                  label="Existing integrations"
                  rows={3}
                  value={form.existingIntegrations}
                  onChange={(value) => patchForm({ existingIntegrations: value })}
                  placeholder="e.g. Weave, RevenueWell, Google Ads call tracking…"
                />
              </div>

              <div className="pt-2">
                <div className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-500">
                  Phone &amp; porting setup
                </div>
                <ToggleRow
                  label="Do you already have deskphones?"
                  description="Practice has existing desk phones to reuse or reprovision."
                  isSelected={form.hasDeskphones}
                  onChange={(value) => patchForm({ hasDeskphones: value })}
                />
                <ToggleRow
                  label="Prefer softphones only?"
                  description="No desk hardware — users will work from desktop or mobile apps only."
                  isSelected={form.softphonesOnly}
                  onChange={(value) => patchForm({ softphonesOnly: value })}
                />
                <ToggleRow
                  label="Requires porting?"
                  description="Existing phone numbers need to be transferred from the current carrier."
                  isSelected={form.requiresPorting}
                  onChange={(value) => patchForm({ requiresPorting: value })}
                />
              </div>
            </div>
          ) : null}

          {step === 'success' && result ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                ✓
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Onboarding invite created</h3>
                <p className="mt-1 text-sm text-gray-600">
                  Share this live link with the practice admin. They must sign in with{' '}
                  <span className="font-medium">{form.pocEmail}</span> via Cognito (email OTP).
                </p>
                <p className="mt-2 text-xs text-amber-700">
                  Test in an incognito window using the POC email — not your staff login.
                </p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-left">
                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Practice invite link
                </div>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <code className="flex-1 break-all rounded-lg bg-white px-3 py-2 text-xs text-gray-800">
                    {result.inviteLink}
                  </code>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      color="gray"
                      buttonType="secondary"
                      size="sm"
                      onClick={() => void handleCopyLink()}
                    >
                      {copyMessage ?? 'Copy'}
                    </Button>
                    <Button
                      color="brand"
                      buttonType="secondary"
                      size="sm"
                      onClick={() => window.open(result.inviteLink, '_blank', 'noopener,noreferrer')}
                    >
                      Open link
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-xs text-gray-500">{successMeta}</p>
                {result.expiresAt ? (
                  <p className="mt-1 text-xs text-gray-500">
                    Expires: {new Date(result.expiresAt).toLocaleString()}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </Dialog.Body>

        <Dialog.Footer>
          <div className="flex w-full items-center justify-between gap-3">
            {step !== 0 && step !== 'success' ? (
              <Button color="gray" buttonType="secondary" size="sm" onClick={handleBack}>
                Back
              </Button>
            ) : (
              <span />
            )}
            <div className="ml-auto flex gap-2">
              {step !== 'success' ? (
                <Button color="gray" buttonType="secondary" size="sm" onClick={handleClose}>
                  Cancel
                </Button>
              ) : null}
              <Button
                color="brand"
                buttonType="primary"
                size="sm"
                isDisabled={isSubmitting}
                onClick={handleNext}
              >
                {isSubmitting ? 'Creating…' : nextLabel}
              </Button>
            </div>
          </div>
        </Dialog.Footer>
      </Dialog>
    </Modal>
  )
}
