import * as React from 'react'
import { m, useReducedMotion } from 'motion/react'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CopyIcon, ExternalLinkIcon, XIcon } from 'lucide-react'
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  DEADLINE_OPTIONS,
  LOCATION_CHOICES,
  PHONE_HELP,
  publicLeadSchema,
  resolveLocation,
  type DeadlineId,
  type LocationChoice,
  type PublicLead,
  type ServiceId,
} from '#/lib/leads'
import { SERVICE_OPTIONS } from '#/lib/site'
import { saveLead } from '#/server/leads'
import { cn } from '@/lib/utils'
import { ChevronGlyph } from '#/components/illustrations'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'

export type AssistantDraft = {
  step: number
  serviceId: ServiceId | ''
  description: string
  locationChoice: LocationChoice | ''
  locationOther: string
  deadline: DeadlineId | ''
  firstName: string
  phone: string
  consent: boolean
  website: string
  startedAt: number | null
}

const EMPTY_DRAFT: AssistantDraft = {
  step: 0,
  serviceId: '',
  description: '',
  locationChoice: '',
  locationOther: '',
  deadline: '',
  firstName: '',
  phone: '',
  consent: false,
  website: '',
  startedAt: null,
}

const STEP_QUESTIONS = [
  'Quel service vous intéresse ?',
  'Dites-nous en une phrase ce qu’il vous faut.',
  'Où se trouve le projet ?',
  'Pour quand ?',
  'Comment vous joindre ?',
] as const

const RECAP_TITLE = 'Vérifiez votre demande'

type AssistantContextValue = {
  isOpen: boolean
  draft: AssistantDraft
  setDraft: React.Dispatch<React.SetStateAction<AssistantDraft>>
  open: (options?: { serviceId?: ServiceId; trigger?: HTMLElement | null }) => void
  close: () => void
  originRect: DOMRect | null
  triggerRef: React.MutableRefObject<HTMLElement | null>
}

const AssistantContext = React.createContext<AssistantContextValue | null>(null)

export function useAssistant(): AssistantContextValue {
  const ctx = React.useContext(AssistantContext)
  if (!ctx) {
    throw new Error('useAssistant doit être utilisé dans AssistantProvider')
  }
  return ctx
}

function safeRect(element: HTMLElement | null): DOMRect | null {
  if (!element) return null
  try {
    return element.getBoundingClientRect()
  } catch {
    return null
  }
}

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<AssistantDraft>(EMPTY_DRAFT)
  const [originRect, setOriginRect] = React.useState<DOMRect | null>(null)
  const triggerRef = React.useRef<HTMLElement | null>(null)

  const open = React.useCallback(
    (options?: { serviceId?: ServiceId; trigger?: HTMLElement | null }) => {
      const trigger =
        options?.trigger ??
        (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null)
      triggerRef.current = trigger
      setOriginRect(safeRect(trigger))
      setDraft((prev) => {
        const next: AssistantDraft = {
          ...prev,
          startedAt: prev.startedAt ?? Date.now(),
        }
        if (options?.serviceId) {
          next.serviceId = options.serviceId
          next.step = 1
        }
        return next
      })
      setIsOpen(true)
    },
    [],
  )

  const close = React.useCallback(() => setIsOpen(false), [])

  const value = React.useMemo<AssistantContextValue>(
    () => ({ isOpen, draft, setDraft, open, close, originRect, triggerRef }),
    [isOpen, draft, open, close, originRect],
  )

  return (
    <AssistantContext.Provider value={value}>
      {children}
      <AssistantPanel />
    </AssistantContext.Provider>
  )
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // On tente l'ancienne méthode ci-dessous.
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

function AssistantPanel() {
  const { isOpen, draft, setDraft, close, originRect, triggerRef } = useAssistant()
  const reduceMotion = useReducedMotion()
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [sent, setSent] = React.useState(false)
  const [whatsappUrl, setWhatsappUrl] = React.useState('')
  const [copyNotice, setCopyNotice] = React.useState('')
  const [announcement, setAnnouncement] = React.useState('')
  const [focusTick, setFocusTick] = React.useState(0)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const morphRef = React.useRef<HTMLDivElement>(null)
  const saveStartedRef = React.useRef(false)

  const step = draft.step
  const progress = Math.min(100, Math.round(((step + 1) / 6) * 100))
  const counterLabel = step >= 5 ? 'Récapitulatif' : `Étape ${step + 1} sur 5`

  // Morphing : la feuille part du bouton d'origine et grandit jusqu'au panneau.
  React.useLayoutEffect(() => {
    if (!isOpen) return
    const layer = morphRef.current
    const button = triggerRef.current
    if (!layer || !button || !originRect) return
    if (typeof layer.animate !== 'function') return
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || reduceMotion) return

    const panel = layer.getBoundingClientRect()
    if (!panel.width || !panel.height) return
    const start = safeRect(button)
    if (!start) return

    const translateX = start.left - panel.left
    const translateY = start.top - panel.top
    const scaleX = Math.max(start.width / panel.width, 0.04)
    const scaleY = Math.max(start.height / panel.height, 0.04)

    const animation = layer.animate(
      [
        {
          transformOrigin: 'top left',
          transform: `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY})`,
          borderRadius: '10px',
          opacity: 0.6,
        },
        {
          transformOrigin: 'top left',
          transform: 'translate(0px, 0px) scale(1, 1)',
          borderRadius: '0px',
          opacity: 1,
        },
      ],
      { duration: 460, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    )
    return () => animation.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, originRect])

  // Annonce le début du parcours à l'ouverture ou à la reprise.
  React.useEffect(() => {
    if (!isOpen) {
      setCopyNotice('')
      return
    }
    setErrors({})
    setSent(false)
    saveStartedRef.current = false
    const label =
      draft.step >= 5
        ? 'Récapitulatif de votre demande.'
        : `Étape ${draft.step + 1} sur 5 : ${STEP_QUESTIONS[draft.step]}`
    setAnnouncement(`Assistant ouvert. ${label}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  // Après une navigation explicite, le focus va sur la nouvelle question.
  React.useEffect(() => {
    if (focusTick === 0) return
    headingRef.current?.focus({ preventScroll: true })
    scrollRef.current?.scrollTo({ top: 0 })
  }, [focusTick, step])

  const update = React.useCallback(
    (patch: Partial<AssistantDraft>) => {
      setDraft((prev) => ({ ...prev, ...patch }))
    },
    [setDraft],
  )

  const clearError = React.useCallback((key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  const goTo = React.useCallback(
    (nextStep: number, message: string) => {
      setDraft((prev) => ({ ...prev, step: nextStep }))
      setErrors({})
      setAnnouncement(message)
      setFocusTick((tick) => tick + 1)
    },
    [setDraft],
  )

  function buildLead(): PublicLead | null {
    if (!draft.serviceId || !draft.deadline || !draft.locationChoice) return null
    const parsed = publicLeadSchema.safeParse({
      serviceId: draft.serviceId,
      description: draft.description,
      location: resolveLocation(draft.locationChoice, draft.locationOther),
      deadline: draft.deadline,
      firstName: draft.firstName,
      phone: draft.phone,
      consent: draft.consent,
    })
    return parsed.success ? parsed.data : null
  }

  function handleNext() {
    if (step === 0) {
      if (!draft.serviceId) {
        setErrors({ serviceId: 'Choisissez un service pour continuer.' })
        setAnnouncement('Choisissez un service pour continuer.')
        return
      }
      goTo(1, `Étape 2 sur 5 : ${STEP_QUESTIONS[1]}`)
      return
    }

    if (step === 1) {
      const result = publicLeadSchema.shape.description.safeParse(draft.description)
      if (!result.success) {
        const message = result.error.issues[0]?.message ?? 'Décrivez votre besoin.'
        setErrors({ description: message })
        setAnnouncement(message)
        document.getElementById('assistant-description')?.focus()
        return
      }
      setDraft((prev) => ({ ...prev, description: result.data }))
      goTo(2, `Étape 3 sur 5 : ${STEP_QUESTIONS[2]}`)
      return
    }

    if (step === 2) {
      if (!draft.locationChoice) {
        const message = 'Choisissez un lieu.'
        setErrors({ location: message })
        setAnnouncement(message)
        return
      }
      if (draft.locationChoice === 'Autre') {
        const other = draft.locationOther.trim()
        if (other.length < 2) {
          const message = 'Indiquez la ville ou le quartier (2 caractères minimum).'
          setErrors({ locationOther: message })
          setAnnouncement(message)
          document.getElementById('assistant-location-other')?.focus()
          return
        }
        if (other.length > 120) {
          const message = 'Le lieu ne doit pas dépasser 120 caractères.'
          setErrors({ locationOther: message })
          setAnnouncement(message)
          document.getElementById('assistant-location-other')?.focus()
          return
        }
        setDraft((prev) => ({ ...prev, locationOther: other }))
      }
      goTo(3, `Étape 4 sur 5 : ${STEP_QUESTIONS[3]}`)
      return
    }

    if (step === 3) {
      if (!draft.deadline) {
        const message = 'Choisissez un délai.'
        setErrors({ deadline: message })
        setAnnouncement(message)
        return
      }
      goTo(4, `Étape 5 sur 5 : ${STEP_QUESTIONS[4]}`)
      return
    }

    if (step === 4) {
      const nextErrors: Record<string, string> = {}
      const first = publicLeadSchema.shape.firstName.safeParse(draft.firstName)
      if (!first.success) {
        nextErrors.firstName = first.error.issues[0]?.message ?? 'Indiquez votre prénom.'
      }
      const phone = publicLeadSchema.shape.phone.safeParse(draft.phone)
      if (!phone.success) {
        nextErrors.phone = phone.error.issues[0]?.message ?? 'Indiquez votre numéro WhatsApp.'
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors)
        setAnnouncement(Object.values(nextErrors).join(' '))
        document
          .getElementById(nextErrors.firstName ? 'assistant-firstname' : 'assistant-phone')
          ?.focus()
        return
      }
      setDraft((prev) => ({
        ...prev,
        firstName: draft.firstName.trim(),
        phone: phone.success ? phone.data : draft.phone,
      }))
      goTo(5, 'Récapitulatif de votre demande. Vérifiez les informations puis continuez sur WhatsApp.')
      return
    }
  }

  function handleBack() {
    if (step <= 0) return
    const target = step - 1
    goTo(
      target,
      target >= 5
        ? 'Récapitulatif de votre demande.'
        : `Étape ${target + 1} sur 5 : ${STEP_QUESTIONS[target]}`,
    )
  }

  function handleModify(target: number) {
    goTo(target, `Étape ${target + 1} sur 5 : ${STEP_QUESTIONS[target]}`)
  }

  function handleConsentChange(checked: boolean) {
    update({ consent: checked })
    if (checked) clearError('consent')
  }

  function handleSend() {
    if (!draft.consent) {
      const message = 'Cochez la case pour accepter l’utilisation de vos informations.'
      setErrors({ consent: message })
      setAnnouncement(message)
      document.getElementById('assistant-consent')?.focus()
      return
    }

    const lead = buildLead()
    if (!lead) {
      const message = 'Une information manque. Revenez à l’étape concernée pour la corriger.'
      setErrors({ global: message })
      setAnnouncement(message)
      return
    }

    const url = buildWhatsAppUrl(lead)
    setWhatsappUrl(url)
    setErrors({})
    setSent(true)
    setCopyNotice('')
    setAnnouncement(
      'WhatsApp s’ouvre avec votre résumé. Envoyez le message dans WhatsApp pour joindre AHOTON SERVICES.',
    )

    // Ouvre WhatsApp immédiatement, sans attendre l'enregistrement.
    try {
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      // Le lien de secours reste disponible dans le panneau.
    }

    if (!saveStartedRef.current) {
      saveStartedRef.current = true
      const payload = {
        lead,
        website: draft.website || undefined,
        startedAt: draft.startedAt ?? undefined,
      }
      void saveLead({ data: payload })
        .then(() => {
          setAnnouncement(
            'WhatsApp s’ouvre avec votre résumé. Envoyez le message dans WhatsApp pour joindre AHOTON SERVICES.',
          )
        })
        .catch(() => {
          // Échec d'enregistrement ignoré proprement : WhatsApp reste utilisable.
        })
    }
  }

  async function handleCopy() {
    const lead = buildLead()
    if (!lead) {
      setCopyNotice('Complétez d’abord votre demande pour copier le résumé.')
      return
    }
    const ok = await copyToClipboard(buildWhatsAppMessage(lead))
    setCopyNotice(ok ? 'Résumé copié.' : 'Copie impossible. Sélectionnez le résumé pour le copier manuellement.')
  }

  function handleReset() {
    setDraft({ ...EMPTY_DRAFT, startedAt: Date.now() })
    setErrors({})
    setSent(false)
    setWhatsappUrl('')
    setCopyNotice('')
    saveStartedRef.current = false
    setAnnouncement(`Nouvelle demande. Étape 1 sur 5 : ${STEP_QUESTIONS[0]}`)
    setFocusTick((tick) => tick + 1)
  }

  const selectedServiceLabel =
    SERVICE_OPTIONS.find((option) => option.id === draft.serviceId)?.label ?? 'Non renseigné'
  const locationValue =
    draft.locationChoice === 'Autre'
      ? draft.locationOther.trim()
      : draft.locationChoice || 'Non renseigné'
  const deadlineLabel =
    DEADLINE_OPTIONS.find((option) => option.id === draft.deadline)?.label ?? 'Non renseigné'

  const headingText = sent
    ? 'WhatsApp s’ouvre avec votre message'
    : step >= 5
      ? RECAP_TITLE
      : STEP_QUESTIONS[step]

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(next) => {
        if (!next) close()
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby="assistant-sheet-description"
        className="inset-0 h-[100dvh] w-full max-w-none gap-0 border-0 bg-transparent p-0 shadow-none data-[state=closed]:animate-none data-[state=open]:animate-none sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:w-[min(600px,94vw)] sm:border-0"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          const trigger = triggerRef.current
          if (trigger && document.contains(trigger)) trigger.focus()
        }}
      >
        <div className="relative flex h-full min-h-0 flex-col">
          <div
            ref={morphRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border-l border-ink/15 bg-ivory shadow-[-28px_0_70px_-36px_rgba(7,30,51,0.55)]"
          />

          <m.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: reduceMotion ? 0 : 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-full min-h-0 flex-col bg-ivory"
          >
            <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-8 sm:pt-6">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-white">
                  <ChevronGlyph className="h-6 w-7" />
                </span>
                <div>
                  <SheetTitle className="font-display text-[1.55rem] leading-none tracking-[0.01em] text-ink uppercase">
                    Décrire mon projet
                  </SheetTitle>
                  <SheetDescription id="assistant-sheet-description" className="mt-1 text-sm text-muted-foreground">
                    Cinq questions, puis un message prêt pour WhatsApp.
                  </SheetDescription>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="type-label hidden pt-2 text-ink/70 sm:inline" aria-hidden="true">
                  {counterLabel}
                </span>
                <SheetClose asChild>
                  <button
                    type="button"
                    className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-sm text-ink/70 transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    <XIcon className="size-5" aria-hidden="true" />
                    <span className="sr-only">Fermer l’assistant</span>
                  </button>
                </SheetClose>
              </div>
            </header>

            <div className="px-5 sm:px-8">
              <div className="flex items-center justify-between gap-3">
                <span className="type-label text-navy sm:hidden" aria-hidden="true">
                  {counterLabel}
                </span>
              </div>
              <div
                className="mt-2 h-[3px] w-full overflow-hidden bg-ink/10"
                role="progressbar"
                aria-label="Progression dans l’assistant"
                aria-valuemin={1}
                aria-valuemax={6}
                aria-valuenow={Math.min(6, step + 1)}
                aria-valuetext={counterLabel}
              >
                <div
                  className="h-full bg-orange transition-[width] duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div ref={scrollRef} className="assistant-scroll min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="display text-balance text-[1.75rem] text-ink outline-none sm:text-[2rem]"
              >
                {headingText}
              </h2>

              <m.div
                key={sent ? 'sent' : `step-${step}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5"
              >
                {sent ? (
                  <SentView
                    whatsappUrl={whatsappUrl}
                    summary={buildLead() ? buildWhatsAppMessage(buildLead() as PublicLead) : ''}
                    copyNotice={copyNotice}
                  />
                ) : step === 0 ? (
                  <ServiceStep
                    value={draft.serviceId}
                    error={errors.serviceId}
                    onChange={(value) => {
                      update({ serviceId: value })
                      clearError('serviceId')
                    }}
                  />
                ) : step === 1 ? (
                  <DescriptionStep
                    value={draft.description}
                    error={errors.description}
                    onChange={(value) => {
                      update({ description: value })
                      clearError('description')
                    }}
                  />
                ) : step === 2 ? (
                  <LocationStep
                    choice={draft.locationChoice}
                    other={draft.locationOther}
                    error={errors.location}
                    otherError={errors.locationOther}
                    onChoice={(value) => {
                      update({ locationChoice: value })
                      clearError('location')
                      clearError('locationOther')
                    }}
                    onOther={(value) => {
                      update({ locationOther: value })
                      clearError('locationOther')
                    }}
                  />
                ) : step === 3 ? (
                  <DeadlineStep
                    value={draft.deadline}
                    error={errors.deadline}
                    onChange={(value) => {
                      update({ deadline: value })
                      clearError('deadline')
                    }}
                  />
                ) : step === 4 ? (
                  <ContactStep
                    firstName={draft.firstName}
                    phone={draft.phone}
                    website={draft.website}
                    errors={errors}
                    onFirstName={(value) => {
                      update({ firstName: value })
                      clearError('firstName')
                    }}
                    onPhone={(value) => {
                      update({ phone: value })
                      clearError('phone')
                    }}
                    onWebsite={(value) => update({ website: value })}
                  />
                ) : (
                  <RecapView
                    service={selectedServiceLabel}
                    description={draft.description}
                    location={locationValue}
                    deadline={deadlineLabel}
                    firstName={draft.firstName}
                    phone={draft.phone}
                    consent={draft.consent}
                    consentError={errors.consent}
                    globalError={errors.global}
                    copyNotice={copyNotice}
                    onModify={handleModify}
                    onConsent={handleConsentChange}
                  />
                )}
              </m.div>
            </div>

            <footer className="border-t border-ink/15 bg-ivory px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
              {sent ? (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(buttonVariants({ size: 'lg' }), 'flex-1')}
                    >
                      Ouvrir WhatsApp
                      <ExternalLinkIcon aria-hidden="true" />
                    </a>
                    <Button type="button" variant="outline" size="lg" onClick={handleSend}>
                      Ouvrir à nouveau
                    </Button>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button type="button" variant="secondary" onClick={handleCopy} className="flex-1">
                      <CopyIcon aria-hidden="true" />
                      Copier le résumé
                    </Button>
                    <Button type="button" variant="ghost" onClick={handleReset} className="flex-1">
                      Nouvelle demande
                    </Button>
                  </div>
                </div>
              ) : step >= 5 ? (
                <div className="flex flex-col gap-2">
                  <Button type="button" size="lg" onClick={handleSend} className="w-full">
                    Continuer sur WhatsApp
                    <ArrowRightIcon aria-hidden="true" />
                  </Button>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={handleBack} className="flex-1">
                      <ArrowLeftIcon aria-hidden="true" />
                      Retour
                    </Button>
                    <Button type="button" variant="secondary" onClick={handleCopy} className="flex-1">
                      <CopyIcon aria-hidden="true" />
                      Copier le résumé
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {step > 0 && (
                    <Button type="button" variant="outline" size="lg" onClick={handleBack}>
                      <ArrowLeftIcon aria-hidden="true" />
                      Retour
                    </Button>
                  )}
                  <Button type="button" size="lg" onClick={handleNext} className="flex-1">
                    Continuer
                    <ArrowRightIcon aria-hidden="true" />
                  </Button>
                </div>
              )}
              <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
                Assistant guidé, sans intelligence artificielle. Vos réponses restent modifiables.
              </p>
            </footer>

            <div role="status" aria-live="polite" className="sr-only">
              {announcement}
            </div>
          </m.div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="field-error mt-2">
      {children}
    </p>
  )
}

function ServiceStep({
  value,
  error,
  onChange,
}: {
  value: string
  error?: string
  onChange: (value: ServiceId) => void
}) {
  return (
    <div>
      <p className="text-[0.95rem] leading-relaxed text-ink/75">
        Choisissez le pôle le plus proche de votre besoin. Si vous hésitez, prenez la dernière option.
      </p>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as ServiceId)}
        className="mt-4 gap-2"
        aria-label="Service souhaité"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'service-error' : undefined}
      >
        {SERVICE_OPTIONS.map((option) => {
          const active = value === option.id
          return (
            <div
              key={option.id}
              onClick={() => onChange(option.id as ServiceId)}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-3.5 py-3 transition-colors',
                active
                  ? 'border-navy bg-paper shadow-[inset_3px_0_0_0_var(--ah-orange)]'
                  : 'border-ink/15 bg-white/65 hover:border-navy/45',
              )}
            >
              <RadioGroupItem value={option.id} id={`service-${option.id}`} />
              <label htmlFor={`service-${option.id}`} className="flex-1 cursor-pointer text-[0.95rem] font-medium text-ink">
                {option.label}
              </label>
            </div>
          )
        })}
      </RadioGroup>
      {error && <ErrorText id="service-error">{error}</ErrorText>}
    </div>
  )
}

function DescriptionStep({
  value,
  error,
  onChange,
}: {
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <p className="text-[0.95rem] leading-relaxed text-ink/75">
        Une phrase concrète suffit. Vous pourrez la relire avant l’envoi.
      </p>
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="assistant-description">Votre besoin</Label>
          <span className="type-label tabular text-ink/60" aria-hidden="true">
            {value.length}/600
          </span>
        </div>
        <Textarea
          id="assistant-description"
          className="mt-2"
          rows={4}
          maxLength={600}
          placeholder="Ex. : rénover un canapé trois places"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'description-error' : 'description-help'}
        />
        {error ? (
          <ErrorText id="description-error">{error}</ErrorText>
        ) : (
          <p id="description-help" className="mt-2 text-sm text-muted-foreground">
            Entre 3 et 600 caractères.
          </p>
        )}
      </div>
    </div>
  )
}

function LocationStep({
  choice,
  other,
  error,
  otherError,
  onChoice,
  onOther,
}: {
  choice: string
  other: string
  error?: string
  otherError?: string
  onChoice: (value: LocationChoice) => void
  onOther: (value: string) => void
}) {
  return (
    <div>
      <p className="text-[0.95rem] leading-relaxed text-ink/75">
        Indiquez où se déroule le projet. Si vous êtes ailleurs, précisez la ville ou le quartier.
      </p>
      <RadioGroup
        value={choice}
        onValueChange={(next) => onChoice(next as LocationChoice)}
        className="mt-4 gap-2"
        aria-label="Lieu du projet"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'location-error' : undefined}
      >
        {LOCATION_CHOICES.map((item) => {
          const active = choice === item
          return (
            <div
              key={item}
              onClick={() => onChoice(item)}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-3.5 py-3 transition-colors',
                active
                  ? 'border-navy bg-paper shadow-[inset_3px_0_0_0_var(--ah-orange)]'
                  : 'border-ink/15 bg-white/65 hover:border-navy/45',
              )}
            >
              <RadioGroupItem value={item} id={`location-${item}`} />
              <label htmlFor={`location-${item}`} className="flex-1 cursor-pointer text-[0.95rem] font-medium text-ink">
                {item}
              </label>
            </div>
          )
        })}
      </RadioGroup>
      {error && <ErrorText id="location-error">{error}</ErrorText>}

      {choice === 'Autre' && (
        <div className="mt-4">
          <Label htmlFor="assistant-location-other">Ville ou quartier</Label>
          <Input
            id="assistant-location-other"
            className="mt-2"
            maxLength={120}
            placeholder="Ex. : Porto-Novo, quartier Agbokou"
            value={other}
            onChange={(event) => onOther(event.target.value)}
            aria-invalid={otherError ? true : undefined}
            aria-describedby={otherError ? 'location-other-error' : undefined}
          />
          {otherError && <ErrorText id="location-other-error">{otherError}</ErrorText>}
        </div>
      )}
    </div>
  )
}

function DeadlineStep({
  value,
  error,
  onChange,
}: {
  value: string
  error?: string
  onChange: (value: DeadlineId) => void
}) {
  return (
    <div>
      <p className="text-[0.95rem] leading-relaxed text-ink/75">
        Donnez une idée de votre échéance. Cela aide AHOTON SERVICES à lire votre demande.
      </p>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as DeadlineId)}
        className="mt-4 gap-2"
        aria-label="Délai souhaité"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'deadline-error' : undefined}
      >
        {DEADLINE_OPTIONS.map((option) => {
          const active = value === option.id
          return (
            <div
              key={option.id}
              onClick={() => onChange(option.id)}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-3.5 py-3 transition-colors',
                active
                  ? 'border-navy bg-paper shadow-[inset_3px_0_0_0_var(--ah-orange)]'
                  : 'border-ink/15 bg-white/65 hover:border-navy/45',
              )}
            >
              <RadioGroupItem value={option.id} id={`deadline-${option.id}`} />
              <label htmlFor={`deadline-${option.id}`} className="flex-1 cursor-pointer text-[0.95rem] font-medium text-ink">
                {option.label}
              </label>
            </div>
          )
        })}
      </RadioGroup>
      {error && <ErrorText id="deadline-error">{error}</ErrorText>}
    </div>
  )
}

function ContactStep({
  firstName,
  phone,
  website,
  errors,
  onFirstName,
  onPhone,
  onWebsite,
}: {
  firstName: string
  phone: string
  website: string
  errors: Record<string, string>
  onFirstName: (value: string) => void
  onPhone: (value: string) => void
  onWebsite: (value: string) => void
}) {
  return (
    <div>
      <p className="text-[0.95rem] leading-relaxed text-ink/75">
        Ces deux informations servent à vous répondre sur WhatsApp.
      </p>
      <div className="mt-4 grid gap-5">
        <div>
          <Label htmlFor="assistant-firstname">Prénom</Label>
          <Input
            id="assistant-firstname"
            className="mt-2"
            autoComplete="given-name"
            maxLength={60}
            placeholder="Ex. : Oscar"
            value={firstName}
            onChange={(event) => onFirstName(event.target.value)}
            aria-invalid={errors.firstName ? true : undefined}
            aria-describedby={errors.firstName ? 'firstname-error' : undefined}
          />
          {errors.firstName && <ErrorText id="firstname-error">{errors.firstName}</ErrorText>}
        </div>
        <div>
          <Label htmlFor="assistant-phone">Numéro WhatsApp</Label>
          <Input
            id="assistant-phone"
            className="mt-2"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={24}
            placeholder="+229 01 53 53 20 05"
            value={phone}
            onChange={(event) => onPhone(event.target.value)}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? 'phone-error phone-help' : 'phone-help'}
          />
          {errors.phone ? (
            <ErrorText id="phone-error">{errors.phone}</ErrorText>
          ) : (
            <p id="phone-help" className="mt-2 text-sm text-muted-foreground">
              {PHONE_HELP}
            </p>
          )}
        </div>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="assistant-website">Ne pas remplir ce champ</label>
        <input
          id="assistant-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => onWebsite(event.target.value)}
        />
      </div>
    </div>
  )
}

function RecapRow({
  label,
  value,
  step,
  onModify,
}: {
  label: string
  value: string
  step: number
  onModify: (step: number) => void
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 border-b border-ink/12 py-3.5">
      <div className="min-w-0">
        <dt className="type-label text-ink/60">{label}</dt>
        <dd className="mt-1 text-[0.95rem] leading-relaxed break-words text-ink">{value || 'Non renseigné'}</dd>
      </div>
      <button
        type="button"
        onClick={() => onModify(step)}
        className="min-h-11 rounded-sm px-2 text-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        Modifier<span className="sr-only"> {label.toLowerCase()}</span>
      </button>
    </div>
  )
}

function RecapView({
  service,
  description,
  location,
  deadline,
  firstName,
  phone,
  consent,
  consentError,
  globalError,
  copyNotice,
  onModify,
  onConsent,
}: {
  service: string
  description: string
  location: string
  deadline: string
  firstName: string
  phone: string
  consent: boolean
  consentError?: string
  globalError?: string
  copyNotice: string
  onModify: (step: number) => void
  onConsent: (checked: boolean) => void
}) {
  return (
    <div>
      <p className="text-[0.95rem] leading-relaxed text-ink/75">
        Relisez chaque ligne. Le bouton « Continuer sur WhatsApp » ouvre WhatsApp avec ce résumé. Le message
        part seulement quand vous l’envoyez dans WhatsApp.
      </p>

      <dl className="mt-3">
        <RecapRow label="Service" value={service} step={0} onModify={onModify} />
        <RecapRow label="Besoin" value={description} step={1} onModify={onModify} />
        <RecapRow label="Lieu" value={location} step={2} onModify={onModify} />
        <RecapRow label="Délai" value={deadline} step={3} onModify={onModify} />
        <RecapRow label="Prénom" value={firstName} step={4} onModify={onModify} />
        <RecapRow label="Téléphone" value={phone} step={4} onModify={onModify} />
      </dl>

      <div className="mt-5 rounded-sm border border-ink/15 bg-white/70 p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            id="assistant-consent"
            checked={consent}
            onCheckedChange={(checked) => onConsent(checked === true)}
            aria-invalid={consentError ? true : undefined}
            aria-describedby={consentError ? 'consent-error' : undefined}
            className="mt-0.5"
          />
          <label htmlFor="assistant-consent" className="cursor-pointer text-sm leading-relaxed text-ink">
            J’accepte que ces informations soient utilisées pour me répondre.{' '}
            <a
              href="/confidentialite"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-navy underline decoration-navy/35 underline-offset-2 hover:decoration-navy"
            >
              Politique de confidentialité
            </a>
          </label>
        </div>
        {consentError && <ErrorText id="consent-error">{consentError}</ErrorText>}
      </div>

      {globalError && <ErrorText id="global-error">{globalError}</ErrorText>}

      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-navy">
        {copyNotice}
      </p>
    </div>
  )
}

function SentView({
  whatsappUrl,
  summary,
  copyNotice,
}: {
  whatsappUrl: string
  summary: string
  copyNotice: string
}) {
  return (
    <div>
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-navy/20 bg-paper text-navy">
          <CheckIcon className="size-6" aria-hidden="true" />
        </span>
        <p className="text-[0.975rem] leading-relaxed text-ink/80">
          Un onglet WhatsApp s’ouvre avec votre résumé. Appuyez sur « Envoyer » dans WhatsApp pour
          transmettre la demande à AHOTON SERVICES. Une copie est enregistrée de notre côté pour vous
          répondre.
        </p>
      </div>

      <div className="mt-5 rounded-sm border border-ink/15 bg-white/70 p-4">
        <p className="type-label text-ink/60">Votre message</p>
        <pre className="mt-2 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap text-ink">
          {summary}
        </pre>
      </div>

      {whatsappUrl && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          WhatsApp ne s’est pas ouvert ? Utilisez le bouton « Ouvrir WhatsApp » ci-dessous ou copiez le
          résumé.
        </p>
      )}

      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-navy">
        {copyNotice}
      </p>
    </div>
  )
}
