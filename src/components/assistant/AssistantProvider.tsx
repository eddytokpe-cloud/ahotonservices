import * as React from 'react'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CopyIcon,
  ExternalLinkIcon,
  XIcon,
} from 'lucide-react'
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
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

const STEP_HELPERS = [
  'Sélectionnez le pôle le plus proche de votre besoin.',
  'Une phrase concrète suffit. Vous pourrez la relire avant l’envoi.',
  'Indiquez où se déroule le projet.',
  'Donnez une idée de votre échéance.',
  'Ces deux informations servent à vous répondre sur WhatsApp.',
] as const

const RECAP_TITLE = 'Vérifiez votre demande'

type AssistantContextValue = {
  isOpen: boolean
  draft: AssistantDraft
  setDraft: React.Dispatch<React.SetStateAction<AssistantDraft>>
  open: (options?: { serviceId?: ServiceId; trigger?: HTMLElement | null }) => void
  close: () => void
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

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<AssistantDraft>(EMPTY_DRAFT)
  const triggerRef = React.useRef<HTMLElement | null>(null)

  const open = React.useCallback(
    (options?: { serviceId?: ServiceId; trigger?: HTMLElement | null }) => {
      const trigger =
        options?.trigger ??
        (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null)
      triggerRef.current = trigger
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
    () => ({ isOpen, draft, setDraft, open, close, triggerRef }),
    [isOpen, draft, open, close],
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

function BotBubble({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'max-w-[92%] rounded-[1.25rem] rounded-bl-md border border-ink/8 bg-white px-4 py-3.5 text-ink shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="ml-auto max-w-[85%] rounded-[1.25rem] rounded-br-md bg-navy px-4 py-2.5 text-[0.9rem] leading-relaxed break-words whitespace-pre-line text-white shadow-[0_12px_26px_-18px_rgba(12,63,102,0.9)]">
      {children}
    </div>
  )
}

function AssistantPanel() {
  const { isOpen, draft, setDraft, close, triggerRef } = useAssistant()
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [sent, setSent] = React.useState(false)
  const [whatsappUrl, setWhatsappUrl] = React.useState('')
  const [copyNotice, setCopyNotice] = React.useState('')
  const [announcement, setAnnouncement] = React.useState('')
  const [focusTick, setFocusTick] = React.useState(0)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const saveStartedRef = React.useRef(false)

  const step = draft.step
  const progress = sent ? 100 : Math.min(100, Math.round(((step + 1) / 6) * 100))
  const counterLabel = sent
    ? 'Demande prête'
    : step >= 5
      ? 'Récapitulatif'
      : `Étape ${step + 1} sur 5`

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

  React.useEffect(() => {
    if (focusTick === 0) return
    headingRef.current?.focus({ preventScroll: true })
    const area = scrollRef.current
    if (area) {
      try {
        area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' })
      } catch {
        area.scrollTop = area.scrollHeight
      }
    }
  }, [focusTick, step, sent])

  React.useEffect(() => {
    if (!isOpen) return
    const area = scrollRef.current
    if (area) area.scrollTop = area.scrollHeight
  }, [isOpen])

  React.useEffect(() => {
    if (!isOpen || step !== 2 || draft.locationChoice !== 'Autre') return
    const timer = window.setTimeout(() => {
      document.getElementById('assistant-location-other')?.focus()
    }, 30)
    return () => window.clearTimeout(timer)
  }, [isOpen, step, draft.locationChoice])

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

  function selectService(value: ServiceId) {
    update({ serviceId: value })
    clearError('serviceId')
    goTo(1, `Étape 2 sur 5 : ${STEP_QUESTIONS[1]}`)
  }

  function selectLocation(value: LocationChoice) {
    update({ locationChoice: value })
    clearError('location')
    clearError('locationOther')
    if (value === 'Autre') {
      setAnnouncement('Précisez la ville ou le quartier, puis continuez.')
      return
    }
    goTo(3, `Étape 4 sur 5 : ${STEP_QUESTIONS[3]}`)
  }

  function selectDeadline(value: DeadlineId) {
    update({ deadline: value })
    clearError('deadline')
    goTo(4, `Étape 5 sur 5 : ${STEP_QUESTIONS[4]}`)
  }

  function handleNext() {
    if (step === 0) {
      if (!draft.serviceId) {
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
    setCopyNotice(
      ok ? 'Résumé copié.' : 'Copie impossible. Sélectionnez le résumé pour le copier manuellement.',
    )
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
  const helperText = sent ? null : step >= 5 ? null : STEP_HELPERS[step]

  const showNext =
    step === 1 || step === 4 || (step === 2 && draft.locationChoice === 'Autre')
  const currentLead = sent ? buildLead() : null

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
        className="inset-0 h-[100dvh] w-full max-w-none gap-0 overflow-hidden rounded-none border-0 bg-ivory p-0 shadow-[0_24px_80px_-24px_rgba(15,34,51,0.45)] sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(740px,calc(100dvh-3rem))] sm:w-[440px] sm:rounded-[22px] sm:border sm:border-ink/10"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          const trigger = triggerRef.current
          if (trigger && document.contains(trigger)) trigger.focus()
        }}
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-ink/8 bg-ivory px-4 py-3.5 sm:px-5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink/10 bg-white p-1.5">
            <img src="/ahoton-logo.webp" alt="" className="h-full w-full object-contain" />
          </span>
          <div className="min-w-0 flex-1">
            <SheetTitle className="font-display text-[1.05rem] leading-tight font-medium text-ink">
              Assistant AHOTON SERVICES
            </SheetTitle>
            <SheetDescription
              id="assistant-sheet-description"
              className="mt-0.5 flex items-center gap-1.5 text-[0.75rem] leading-tight text-ink/55"
            >
              <span className="inline-block size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              En ligne · assistant guidé
            </SheetDescription>
          </div>
          <SheetClose asChild>
            <button
              type="button"
              aria-label="Fermer l’assistant"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-ink/55 transition-colors hover:bg-paper hover:text-ink"
            >
              <XIcon className="size-5" aria-hidden="true" />
            </button>
          </SheetClose>
        </header>

        <div
          className="h-1 w-full shrink-0 bg-ink/8"
          role="progressbar"
          aria-label="Progression dans l’assistant"
          aria-valuemin={1}
          aria-valuemax={6}
          aria-valuenow={sent ? 6 : Math.min(6, step + 1)}
          aria-valuetext={counterLabel}
        >
          <div
            className="h-full rounded-r-full bg-orange transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div
          ref={scrollRef}
          className="assistant-scroll min-h-0 flex-1 overflow-y-auto bg-paper/50 px-4 py-5 sm:px-5"
        >
          <div className="flex flex-col gap-3">
            <BotBubble>
              <p className="text-[0.875rem] leading-relaxed text-ink/70">
                Bonjour. Répondez à quelques questions : je prépare un résumé prêt à envoyer sur
                WhatsApp.
              </p>
            </BotBubble>

            {(step > 0 || sent) && draft.serviceId && (
              <UserBubble>{selectedServiceLabel}</UserBubble>
            )}
            {(step > 1 || sent) && draft.description && (
              <UserBubble>{draft.description}</UserBubble>
            )}
            {(step > 2 || sent) && draft.locationChoice && (
              <UserBubble>{locationValue}</UserBubble>
            )}
            {(step > 3 || sent) && draft.deadline && (
              <UserBubble>{deadlineLabel}</UserBubble>
            )}
            {(step > 4 || sent) && draft.firstName.trim() && (
              <UserBubble>
                {draft.firstName.trim()}
                {'\n'}
                {draft.phone}
              </UserBubble>
            )}

            <BotBubble>
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-[1.32rem] leading-[1.15] font-medium text-balance text-ink outline-none"
              >
                {headingText}
              </h2>
              {helperText && (
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink/65">{helperText}</p>
              )}
              {sent && (
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink/65">
                  Un onglet WhatsApp s’ouvre avec votre résumé. Appuyez sur « Envoyer » dans
                  WhatsApp pour transmettre la demande à AHOTON SERVICES. Une copie est enregistrée
                  de notre côté pour vous répondre.
                </p>
              )}
              {step >= 5 && !sent && (
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink/65">
                  Relisez chaque ligne. Le message part seulement quand vous l’envoyez dans
                  WhatsApp.
                </p>
              )}
            </BotBubble>

            {sent ? (
              <>
                <div className="rounded-[1.25rem] border border-ink/8 bg-white p-4 shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)]">
                  <p className="type-label text-ink/45">Votre message</p>
                  <pre className="mt-2 font-sans text-[0.875rem] leading-relaxed break-words whitespace-pre-wrap text-ink">
                    {currentLead ? buildWhatsAppMessage(currentLead) : ''}
                  </pre>
                </div>
                {whatsappUrl && (
                  <p className="px-1 text-xs leading-relaxed text-ink/55">
                    WhatsApp ne s’est pas ouvert ? Utilisez « Ouvrir WhatsApp » ci-dessous ou copiez
                    le résumé.
                  </p>
                )}
                <p role="status" aria-live="polite" className="min-h-5 px-1 text-sm font-medium text-navy">
                  {copyNotice}
                </p>
              </>
            ) : step === 0 ? (
              <div role="group" aria-label="Service souhaité" className="flex flex-col gap-2">
                {SERVICE_OPTIONS.map((option) => {
                  const active = draft.serviceId === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectService(option.id as ServiceId)}
                      className={cn(
                        'group flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-[0.9375rem] font-medium transition-all',
                        active
                          ? 'border-navy bg-navy text-white shadow-[0_12px_26px_-16px_rgba(12,63,102,0.85)]'
                          : 'border-ink/10 bg-white text-ink hover:border-navy/35 hover:bg-white',
                      )}
                    >
                      <span>{option.label}</span>
                      <ArrowRightIcon
                        className={cn(
                          'size-4 shrink-0 transition-transform group-hover:translate-x-0.5',
                          active ? 'text-orange' : 'text-ink/35',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  )
                })}
              </div>
            ) : step === 1 ? (
              <form
                id="assistant-description-form"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault()
                  handleNext()
                }}
                className="rounded-2xl border border-ink/8 bg-white p-4 shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="assistant-description">Votre besoin</Label>
                  <span className="text-[0.6875rem] tabular text-ink/40" aria-hidden="true">
                    {draft.description.length}/600
                  </span>
                </div>
                <Textarea
                  id="assistant-description"
                  className="mt-2 min-h-[96px] border-ink/12 bg-ivory/60"
                  rows={3}
                  maxLength={600}
                  placeholder="Ex. : rénover un canapé trois places"
                  value={draft.description}
                  onChange={(event) => {
                    update({ description: event.target.value })
                    clearError('description')
                  }}
                  aria-invalid={errors.description ? true : undefined}
                  aria-describedby={
                    errors.description ? 'description-error' : 'description-help'
                  }
                />
                {errors.description ? (
                  <ErrorText id="description-error">{errors.description}</ErrorText>
                ) : (
                  <p id="description-help" className="mt-2 text-xs text-ink/50">
                    Entre 3 et 600 caractères.
                  </p>
                )}
              </form>
            ) : step === 2 ? (
              <div>
                <div
                  role="group"
                  aria-label="Lieu du projet"
                  className="flex flex-wrap gap-2"
                >
                  {LOCATION_CHOICES.map((item) => {
                    const active = draft.locationChoice === item
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectLocation(item)}
                        className={cn(
                          'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all',
                          active
                            ? 'border-navy bg-navy text-white shadow-[0_12px_26px_-16px_rgba(12,63,102,0.85)]'
                            : 'border-ink/12 bg-white text-ink hover:border-navy/35',
                        )}
                      >
                        {item}
                        <ArrowRightIcon
                          className={cn('size-3.5 shrink-0', active ? 'text-orange' : 'text-ink/30')}
                          aria-hidden="true"
                        />
                      </button>
                    )
                  })}
                </div>
                {errors.location && <ErrorText id="location-error">{errors.location}</ErrorText>}
                {draft.locationChoice === 'Autre' && (
                  <div className="mt-3 rounded-2xl border border-ink/8 bg-white p-4 shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)]">
                    <Label htmlFor="assistant-location-other">Ville ou quartier</Label>
                    <Input
                      id="assistant-location-other"
                      className="mt-2 border-ink/12 bg-ivory/60"
                      maxLength={120}
                      placeholder="Ex. : Porto-Novo, quartier Agbokou"
                      value={draft.locationOther}
                      onChange={(event) => {
                        update({ locationOther: event.target.value })
                        clearError('locationOther')
                      }}
                      aria-invalid={errors.locationOther ? true : undefined}
                      aria-describedby={errors.locationOther ? 'location-other-error' : undefined}
                    />
                    {errors.locationOther && (
                      <ErrorText id="location-other-error">{errors.locationOther}</ErrorText>
                    )}
                  </div>
                )}
              </div>
            ) : step === 3 ? (
              <div>
                <div
                  role="group"
                  aria-label="Délai souhaité"
                  className="flex flex-wrap gap-2"
                >
                  {DEADLINE_OPTIONS.map((option) => {
                    const active = draft.deadline === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectDeadline(option.id)}
                        className={cn(
                          'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all',
                          active
                            ? 'border-navy bg-navy text-white shadow-[0_12px_26px_-16px_rgba(12,63,102,0.85)]'
                            : 'border-ink/12 bg-white text-ink hover:border-navy/35',
                        )}
                      >
                        {option.label}
                        <ArrowRightIcon
                          className={cn('size-3.5 shrink-0', active ? 'text-orange' : 'text-ink/30')}
                          aria-hidden="true"
                        />
                      </button>
                    )
                  })}
                </div>
                {errors.deadline && <ErrorText id="deadline-error">{errors.deadline}</ErrorText>}
              </div>
            ) : step === 4 ? (
              <form
                id="assistant-contact-form"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault()
                  handleNext()
                }}
                className="rounded-2xl border border-ink/8 bg-white p-4 shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)]"
              >
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="assistant-firstname">Prénom</Label>
                    <Input
                      id="assistant-firstname"
                      className="mt-2 border-ink/12 bg-ivory/60"
                      autoComplete="given-name"
                      maxLength={60}
                      placeholder="Ex. : Oscar"
                      value={draft.firstName}
                      onChange={(event) => {
                        update({ firstName: event.target.value })
                        clearError('firstName')
                      }}
                      aria-invalid={errors.firstName ? true : undefined}
                      aria-describedby={errors.firstName ? 'firstname-error' : undefined}
                    />
                    {errors.firstName && (
                      <ErrorText id="firstname-error">{errors.firstName}</ErrorText>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="assistant-phone">Numéro WhatsApp</Label>
                    <Input
                      id="assistant-phone"
                      className="mt-2 border-ink/12 bg-ivory/60"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={24}
                      placeholder="+229 01 53 53 20 05"
                      value={draft.phone}
                      onChange={(event) => {
                        update({ phone: event.target.value })
                        clearError('phone')
                      }}
                      aria-invalid={errors.phone ? true : undefined}
                      aria-describedby={errors.phone ? 'phone-error phone-help' : 'phone-help'}
                    />
                    {errors.phone ? (
                      <ErrorText id="phone-error">{errors.phone}</ErrorText>
                    ) : (
                      <p id="phone-help" className="mt-2 text-xs text-ink/50">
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
                    value={draft.website}
                    onChange={(event) => update({ website: event.target.value })}
                  />
                </div>
              </form>
            ) : (
              <>
                <div className="rounded-2xl border border-ink/8 bg-white p-2 shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)] sm:p-3">
                  <dl>
                    <RecapRow label="Service" value={selectedServiceLabel} step={0} onModify={handleModify} />
                    <RecapRow label="Besoin" value={draft.description} step={1} onModify={handleModify} />
                    <RecapRow label="Lieu" value={locationValue} step={2} onModify={handleModify} />
                    <RecapRow label="Délai" value={deadlineLabel} step={3} onModify={handleModify} />
                    <RecapRow label="Prénom" value={draft.firstName} step={4} onModify={handleModify} />
                    <RecapRow label="Téléphone" value={draft.phone} step={4} onModify={handleModify} last />
                  </dl>
                </div>

                <div className="rounded-2xl border border-ink/8 bg-white p-4 shadow-[0_12px_28px_-22px_rgba(19,34,46,0.5)]">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="assistant-consent"
                      checked={draft.consent}
                      onCheckedChange={(checked) => handleConsentChange(checked === true)}
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={errors.consent ? 'consent-error' : undefined}
                      className="mt-0.5"
                    />
                    <label
                      htmlFor="assistant-consent"
                      className="cursor-pointer text-[0.8125rem] leading-relaxed text-ink/80"
                    >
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
                  {errors.consent && <ErrorText id="consent-error">{errors.consent}</ErrorText>}
                  {errors.global && <ErrorText id="global-error">{errors.global}</ErrorText>}
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-3 min-h-5 text-sm font-medium text-navy"
                  >
                    {copyNotice}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <footer className="shrink-0 border-t border-ink/8 bg-ivory px-4 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
          {sent ? (
            <div className="flex flex-col gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ size: 'lg' }), 'w-full')}
              >
                Ouvrir WhatsApp
                <ExternalLinkIcon aria-hidden="true" />
              </a>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCopy}
                  className="flex-1"
                >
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
              <p className="mt-1 text-center text-[0.6875rem] leading-relaxed text-ink/45">
                Votre demande reste privée. Aucun engagement.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {step > 0 && (
                <Button type="button" variant="outline" size="lg" onClick={handleBack}>
                  <ArrowLeftIcon aria-hidden="true" />
                  Retour
                </Button>
              )}
              {showNext ? (
                <Button type="button" size="lg" onClick={handleNext} className="flex-1">
                  Continuer
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
              ) : (
                <p className="flex-1 text-center text-xs leading-relaxed text-ink/45">
                  Votre demande reste privée.
                </p>
              )}
            </div>
          )}
          <div role="status" aria-live="polite" className="sr-only">
            {announcement}
          </div>
        </footer>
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

function RecapRow({
  label,
  value,
  step,
  onModify,
  last = false,
}: {
  label: string
  value: string
  step: number
  onModify: (step: number) => void
  last?: boolean
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-0.5 px-2 py-3',
        !last && 'border-b border-ink/8',
      )}
    >
      <div className="min-w-0">
        <dt className="type-label text-ink/45">{label}</dt>
        <dd className="mt-1 text-[0.9rem] leading-relaxed break-words text-ink">
          {value || 'Non renseigné'}
        </dd>
      </div>
      <button
        type="button"
        onClick={() => onModify(step)}
        className="min-h-9 rounded-full px-2 text-xs font-semibold text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy"
      >
        Modifier<span className="sr-only"> {label.toLowerCase()}</span>
      </button>
    </div>
  )
}
