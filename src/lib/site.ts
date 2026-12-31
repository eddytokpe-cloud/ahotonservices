export const WHATSAPP_NUMBER = '2290153532005'
export const PHONE_DISPLAY = '+229 01 53 53 20 05'
export const PHONE_TEL = '+2290153532005'
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`
export const CONTACT_EMAIL = 'agbessioscar@gmail.com'

export const SITE_NAME = 'AHOTON SERVICES'
export const SITE_TAGLINE = 'Gbodjè, Abomey-Calavi, Bénin'
export const SITE_URL_FALLBACK = 'https://ahotonservices-26.vercel.app'
export const LEGAL_LAST_UPDATED = '21 décembre 2026'

export const LEGAL = {
  name: 'AHOTON SERVICES',
  form: 'Entreprise individuelle',
  operationMode: 'Exploitation directe',
  tradeName: 'AHOTON SERVICES',
  rccm: 'COTONOU N° RB/ABC/23 A 100205',
  rccmShort: 'RB/ABC/23 A 100205',
  registry: 'Greffe du Tribunal de Commerce de Cotonou',
  registeredOn: '29/12/2023',
  startedOn: '29/12/2023',
  manager: 'Oscar AGBESSI',
  addressFull:
    'Ilôt Carré sans borne, Parcelle Carré sans borne, Maison KOHOVI KOHOVI SEGO, Gbodjè, Abomey-Calavi, Bénin',
  addressShort: 'Gbodjè, Abomey-Calavi, Bénin',
  email: CONTACT_EMAIL,
  phoneDisplay: PHONE_DISPLAY,
} as const

export const RCCM_ACTIVITIES = [
  'entretien et nettoyage',
  'achat et vente de consommables biomédicaux',
  'stylisme et modélisme',
  'immobilier',
  'location de véhicules',
  'achats, ventes et transformations de produits agricoles',
  'transport commun',
  'commerce général',
  'achats et ventes de matériels électriques',
  'achats et ventes de matériels et consommables informatiques',
  'achats et ventes de matériels et équipements médicaux',
  'BTP',
  'prestations intellectuelles et formations',
  'achats et ventes de fournitures de bureau',
  'achats et ventes de produits d’entretien',
  'froid et climatisation',
  'maintenance informatique et réseaux',
  'quincaillerie',
  'restauration et services traiteurs',
  'livraison de colis et courriers',
] as const

export type PoleId = 'renovation' | 'froid' | 'btp' | 'transport' | 'sante' | 'services'

export type Pole = {
  id: PoleId
  index: string
  name: string
  shortName: string
  tagline: string
  activities: readonly string[]
  image: string
  imageAlt: string
  /** Activité principale mise en avant sur le site. */
  featured?: boolean
}

export const POLES: readonly Pole[] = [
  {
    id: 'renovation',
    index: '01',
    name: 'Rénovation & entretien',
    shortName: 'Rénovation',
    tagline: 'Entretien et nettoyage de locaux et de domiciles, vitrerie et mobilier de salon.',
    activities: [
      'Entretien et nettoyage de locaux et de domiciles',
      'Rénovation et fabrication de mobilier de salon',
      'Vitrerie',
      'Vente de produits d’entretien',
    ],
    image: '/photos/pole-renovation.jpg',
    imageAlt: 'Agent AHOTON SERVICES nettoyant une table de salon au domicile d’un client.',
    featured: true,
  },
  {
    id: 'froid',
    index: '02',
    name: 'Froid & climatisation',
    shortName: 'Froid',
    tagline: 'Froid et climatisation, maintenance informatique et réseaux, matériels électriques.',
    activities: [
      'Froid et climatisation',
      'Maintenance informatique et réseaux',
      'Matériels électriques',
    ],
    image: '/photos/pole-froid.jpg',
    imageAlt: 'Technicien réparant une unité de climatisation fixée sur un mur.',
  },
  {
    id: 'btp',
    index: '03',
    name: 'BTP & immobilier',
    shortName: 'BTP',
    tagline: 'BTP, immobilier et quincaillerie.',
    activities: ['BTP', 'Immobilier', 'Quincaillerie'],
    image: '/photos/pole-btp.jpg',
    imageAlt: 'Maison en brique en cours de construction, avec échafaudages et matériaux.',
  },
  {
    id: 'transport',
    index: '04',
    name: 'Transport & logistique',
    shortName: 'Transport',
    tagline: 'Location de véhicules, transport commun, livraison de colis et courriers, manutention.',
    activities: [
      'Location de véhicules',
      'Transport commun',
      'Livraison de colis et courriers',
      'Manutention',
    ],
    image: '/photos/pole-transport.jpg',
    imageAlt: 'Camion chargé de marchandises et de colis, prêt au départ.',
  },
  {
    id: 'sante',
    index: '05',
    name: 'Santé & bureautique',
    shortName: 'Santé',
    tagline:
      'Consommables et équipements médicaux, fournitures de bureau, consommables et matériels informatiques.',
    activities: [
      'Consommables biomédicaux',
      'Matériels et équipements médicaux',
      'Fournitures de bureau',
      'Consommables et matériels informatiques',
    ],
    image: '/photos/pole-sante.jpg',
    imageAlt: 'Infirmière organisant des consommables médicaux sur des étagères.',
  },
  {
    id: 'services',
    index: '06',
    name: 'Services & accompagnement',
    shortName: 'Services',
    tagline:
      'Recrutement et formation du personnel en entreprise et à domicile, stylisme, restauration, produits agricoles, gardiennage.',
    activities: [
      'Recrutement et placement de personnel en entreprise',
      'Formation du personnel en entreprise et à domicile',
      'Prestations intellectuelles et conseils',
      'Stylisme et modélisme',
      'Restauration et services traiteurs',
      'Produits agricoles',
      'Gardiennage',
    ],
    image: '/photos/pole-services.jpg',
    imageAlt:
      'Entretien de recrutement et formation du personnel AHOTON SERVICES en entreprise.',
    featured: true,
  },
] as const

export const NAV_SECTIONS = [
  { id: 'poles', label: 'Les 6 pôles' },
  { id: 'methode', label: 'Méthode' },
  { id: 'apropos', label: 'À propos' },
  { id: 'faq', label: 'Questions' },
  { id: 'contact', label: 'Contact' },
] as const

export const METHOD_STEPS = [
  {
    number: '01',
    title: 'Vous décrivez',
    text: 'Cinq questions courtes dans l’assistant : le service, votre besoin en une phrase, le lieu, le délai et un contact.',
  },
  {
    number: '02',
    title: 'Le résumé part sur WhatsApp',
    text: 'L’assistant prépare un message avec vos réponses. Vous l’envoyez depuis votre propre WhatsApp.',
  },
  {
    number: '03',
    title: 'AHOTON SERVICES vous répond',
    text: 'Nous lisons la demande et revenons vers vous sur WhatsApp pour préciser ce qu’il faut.',
  },
  {
    number: '04',
    title: 'Vous décidez de la suite',
    text: 'Vous validez ce qui vous convient. Envoyer le formulaire ne crée aucun engagement.',
  },
] as const

export const FAQ_ITEMS = [
  {
    question: 'Mes locaux sont souvent sales en fin de semaine. Pouvez-vous assurer un entretien régulier ?',
    answer:
      'Oui. Nous prenons en charge l’entretien et le nettoyage de vos bureaux, locaux ou domicile, de façon ponctuelle ou régulière (hebdomadaire ou mensuelle). Décrivez vos locaux et la fréquence souhaitée dans l’assistant : nous convenons du reste ensemble.',
  },
  {
    question: 'Je cherche quelqu’un de confiance pour mon domicile. Comment ça se passe ?',
    answer:
      'Vous nous dites le profil recherché (ménage, garde, assistance…). Nous recrutons et formons la personne avant de la placer chez vous, en entreprise comme à domicile. Écrivez votre besoin dans l’assistant, nous revenons vers vous pour préciser le profil.',
  },
  {
    question: 'Je dois renforcer mon équipe, mais je n’ai ni le temps ni les moyens de recruter. Que proposez-vous ?',
    answer:
      'Nous vous aidons à trouver et préparer le personnel qu’il vous faut : accueil, entretien, gardiennage, assistance. Vous gardez la main sur le choix final — décrivez le poste dans l’assistant, nous vous répondons sous WhatsApp.',
  },
  {
    question: 'Combien ça coûte ? Comment obtenir un prix ?',
    answer:
      'Chaque besoin est différent (surface, fréquence, profil recherché). L’assistant prépare un résumé de votre demande en cinq questions ; nous vous répondons ensuite avec une proposition adaptée. Envoyer le message ne vous engage à rien.',
  },
  {
    question: 'J’ai besoin d’aide rapidement, sous 48 heures. Est-ce possible ?',
    answer:
      'Précisez « urgent » dans l’assistant (délai sous 48 h). Pour l’entretien et le placement de personnel, nous cherchons une solution courte ; nous vous confirmons la faisabilité dès notre réponse.',
  },
  {
    question: 'Mon besoin ne figure pas dans les activités du site. Que faire ?',
    answer:
      'Utilisez l’option « Je ne sais pas encore » dans l’assistant ou écrivez-nous directement au +229 01 53 53 20 05. Nous vous dirons si votre demande entre dans nos activités.',
  },
  {
    question: 'Où êtes-vous ? Puis-je vérifier que l’entreprise existe vraiment ?',
    answer:
      'Nous sommes à Gbodjè, Abomey-Calavi (Bénin). AHOTON SERVICES est une entreprise individuelle immatriculée au RCCM sous le numéro COTONOU N° RB/ABC/23 A 100205, au greffe du Tribunal de Commerce de Cotonou, depuis le 29/12/2023 — le détail figure dans les mentions légales.',
  },
] as const

export const SERVICE_OPTIONS = [
  ...POLES.map((pole) => ({ id: pole.id as string, label: pole.name })),
  { id: 'je_ne_sais_pas', label: 'Je ne sais pas encore' },
] as const

export type ServiceChoice = (typeof SERVICE_OPTIONS)[number]['id']

export function getSiteUrl(): string {
  const raw = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim()
  const url = raw && raw.length > 0 ? raw : SITE_URL_FALLBACK
  return url.replace(/\/+$/, '')
}

export function findPole(id: string): Pole | undefined {
  return POLES.find((pole) => pole.id === id)
}
