import { z } from 'zod'
import { POLES, WHATSAPP_NUMBER } from './site'

export const SERVICE_IDS = [...POLES.map((pole) => pole.id), 'je_ne_sais_pas'] as const
export const DEADLINE_IDS = ['urgent_48h', 'sous_2_semaines', 'ce_mois', 'pas_presse'] as const
export const LEAD_STATUSES = ['nouveau', 'contacte', 'qualifie', 'clos'] as const

export type ServiceId = (typeof SERVICE_IDS)[number]
export type DeadlineId = (typeof DEADLINE_IDS)[number]
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const SERVICE_LABELS: Record<ServiceId, string> = {
  renovation: 'Rénovation & entretien',
  froid: 'Froid & climatisation',
  btp: 'BTP & immobilier',
  transport: 'Transport & logistique',
  sante: 'Santé & bureautique',
  services: 'Services & accompagnement',
  je_ne_sais_pas: 'Je ne sais pas encore',
}

export const DEADLINE_OPTIONS: readonly { id: DeadlineId; label: string }[] = [
  { id: 'urgent_48h', label: 'Urgent (48 h)' },
  { id: 'sous_2_semaines', label: 'Sous 2 semaines' },
  { id: 'ce_mois', label: 'Ce mois-ci' },
  { id: 'pas_presse', label: 'Pas pressé' },
]

export const DEADLINE_LABELS: Record<DeadlineId, string> = {
  urgent_48h: 'Urgent (48 h)',
  sous_2_semaines: 'Sous 2 semaines',
  ce_mois: 'Ce mois-ci',
  pas_presse: 'Pas pressé',
}

export const STATUS_LABELS: Record<LeadStatus, string> = {
  nouveau: 'Nouveau',
  contacte: 'Contacté',
  qualifie: 'Qualifié',
  clos: 'Clos',
}

export const LOCATION_CHOICES = ['Abomey-Calavi', 'Cotonou', 'Autre'] as const
export type LocationChoice = (typeof LOCATION_CHOICES)[number]

export const PHONE_REGEX = /^\+[0-9]{8,15}$/
export const PHONE_HELP = 'Format international, par exemple +229 01 53 53 20 05.'

export function normalizePhone(value: string): string {
  let cleaned = value.replace(/[\s.\-()\u00a0\u202f]/g, '')
  if (cleaned.startsWith('00')) {
    cleaned = `+${cleaned.slice(2)}`
  }
  return cleaned
}

const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Indiquez votre numéro WhatsApp.')
  .transform(normalizePhone)
  .pipe(
    z
      .string()
      .regex(PHONE_REGEX, `Numéro invalide. ${PHONE_HELP}`),
  )

/**
 * Champs publics du formulaire de l'assistant.
 * strictObject refuse toute clé supplémentaire (status, source, admin, etc.).
 */
export const publicLeadSchema = z.strictObject({
  serviceId: z.enum(SERVICE_IDS, { error: 'Choisissez un service.' }),
  description: z
    .string()
    .trim()
    .min(3, 'Décrivez votre besoin en quelques mots (3 caractères minimum).')
    .max(600, 'Le besoin ne doit pas dépasser 600 caractères.'),
  location: z
    .string()
    .trim()
    .min(2, 'Indiquez le lieu du projet (2 caractères minimum).')
    .max(120, 'Le lieu ne doit pas dépasser 120 caractères.'),
  deadline: z.enum(DEADLINE_IDS, { error: 'Choisissez un délai.' }),
  firstName: z
    .string()
    .trim()
    .min(2, 'Indiquez votre prénom (2 caractères minimum).')
    .max(60, 'Le prénom ne doit pas dépasser 60 caractères.'),
  phone: phoneSchema,
  consent: z.literal(true, {
    error: 'Cochez la case pour accepter l’utilisation de vos informations.',
  }),
})

/**
 * Enveloppe envoyée à la server function : la demande publique et deux
 * métadonnées anti-spam (champ piège et horodatage d'ouverture).
 */
export const leadSubmissionSchema = z.strictObject({
  lead: publicLeadSchema,
  website: z.string().max(200).optional(),
  startedAt: z.number().int().nonnegative().optional(),
})

export type PublicLeadInput = z.input<typeof publicLeadSchema>
export type PublicLead = z.output<typeof publicLeadSchema>
export type LeadSubmission = z.output<typeof leadSubmissionSchema>

export function resolveLocation(choice: LocationChoice, other: string): string {
  return choice === 'Autre' ? other.trim() : choice
}

export function buildWhatsAppMessage(lead: PublicLead): string {
  return [
    'Bonjour AHOTON SERVICES, je vous contacte depuis votre site.',
    `Service : ${SERVICE_LABELS[lead.serviceId]}`,
    `Besoin : ${lead.description}`,
    `Lieu : ${lead.location}`,
    `Délai : ${DEADLINE_LABELS[lead.deadline]}`,
    `Prénom : ${lead.firstName}`,
    `Téléphone : ${lead.phone}`,
    "J'accepte d'être recontacté(e).",
  ].join('\n')
}

export function buildWhatsAppUrl(lead: PublicLead): string {
  const text = encodeURIComponent(buildWhatsAppMessage(lead))
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`
}

export type LeadInsert = {
  first_name: string
  phone: string
  service_id: ServiceId
  service_label: string
  description: string
  location: string
  deadline: DeadlineId
  status: 'nouveau'
  source: 'site'
  consent: true
  consent_at: string
  page_url: string | null
}

/**
 * Ligne réellement insérée. Le statut et la source sont imposés ici,
 * côté serveur, et ne viennent jamais du client.
 */
export function buildLeadInsert(
  lead: PublicLead,
  pageUrl: string | null,
  now: Date = new Date(),
): LeadInsert {
  return {
    first_name: lead.firstName,
    phone: lead.phone,
    service_id: lead.serviceId,
    service_label: SERVICE_LABELS[lead.serviceId],
    description: lead.description,
    location: lead.location,
    deadline: lead.deadline,
    status: 'nouveau',
    source: 'site',
    consent: true,
    consent_at: now.toISOString(),
    page_url: pageUrl ? pageUrl.slice(0, 500) : null,
  }
}

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value)
}
