import { MotionConfig } from 'motion/react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AssistantProvider, useAssistant } from './AssistantProvider'

const { saveLeadMock } = vi.hoisted(() => ({
  saveLeadMock: vi.fn(),
}))

vi.mock('#/server/leads', () => ({
  saveLead: saveLeadMock,
}))

function Harness({ preselect }: { preselect?: 'btp' }) {
  const { open } = useAssistant()
  return (
    <button
      type="button"
      onClick={(event) => open({ trigger: event.currentTarget, serviceId: preselect })}
    >
      Ouvrir l’assistant
    </button>
  )
}

function renderAssistant(preselect?: 'btp') {
  return render(
    <MotionConfig reducedMotion="always">
      <AssistantProvider>
        <Harness preselect={preselect} />
      </AssistantProvider>
    </MotionConfig>,
  )
}

describe('AssistantProvider', () => {
  const openMock = vi.fn()

  beforeEach(() => {
    saveLeadMock.mockReset()
    saveLeadMock.mockResolvedValue({ ok: true, stored: true })
    openMock.mockReset()
    openMock.mockReturnValue(null)
    vi.spyOn(window, 'open').mockImplementation(openMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('parcourt les cinq questions par chips, exige le consentement puis ouvre WhatsApp et enregistre une seule fois', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    renderAssistant()

    await user.click(screen.getByRole('button', { name: 'Ouvrir l’assistant' }))
    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('heading', { name: 'Quel service vous intéresse ?' }),
    ).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Rénovation & entretien' }))
    expect(
      within(dialog).getByRole('heading', { name: 'Dites-nous en une phrase ce qu’il vous faut.' }),
    ).toBeInTheDocument()

    await user.type(
      within(dialog).getByLabelText('Votre besoin'),
      'Rénover un canapé trois places.',
    )
    await user.click(within(dialog).getByRole('button', { name: /Continuer/ }))
    expect(
      within(dialog).getByRole('heading', { name: 'Où se trouve le projet ?' }),
    ).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Cotonou' }))
    expect(within(dialog).getByRole('heading', { name: 'Pour quand ?' })).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Sous 2 semaines' }))
    expect(
      within(dialog).getByRole('heading', { name: 'Comment vous joindre ?' }),
    ).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText('Prénom'), 'Oscar')
    await user.type(within(dialog).getByLabelText('Numéro WhatsApp'), '+229 01 53 53 20 05')
    await user.click(within(dialog).getByRole('button', { name: /Continuer/ }))

    expect(
      within(dialog).getByRole('heading', { name: 'Vérifiez votre demande' }),
    ).toBeInTheDocument()
    expect(within(dialog).getAllByText('Rénovation & entretien').length).toBeGreaterThan(0)
    expect(within(dialog).getAllByText('+2290153532005').length).toBeGreaterThan(0)

    await user.click(within(dialog).getByRole('button', { name: /Continuer sur WhatsApp/ }))
    expect(openMock).not.toHaveBeenCalled()
    expect(saveLeadMock).not.toHaveBeenCalled()
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Cochez la case pour accepter l’utilisation de vos informations.',
    )

    await user.click(within(dialog).getByRole('checkbox', { name: /J’accepte/ }))
    await user.click(within(dialog).getByRole('button', { name: /Continuer sur WhatsApp/ }))

    await waitFor(() => expect(openMock).toHaveBeenCalledTimes(1))
    const [whatsappUrl, target, features] = openMock.mock.calls[0] as [string, string, string]
    const parsed = new URL(whatsappUrl)
    expect(parsed.origin).toBe('https://wa.me')
    expect(parsed.pathname).toBe('/2290153532005')
    const message = parsed.searchParams.get('text') ?? ''
    expect(message).toContain('Service : Rénovation & entretien')
    expect(message).toContain('Besoin : Rénover un canapé trois places.')
    expect(message).toContain('Lieu : Cotonou')
    expect(message).toContain('Délai : Sous 2 semaines')
    expect(message).toContain('Prénom : Oscar')
    expect(message).toContain('Téléphone : +2290153532005')
    expect(target).toBe('_blank')
    expect(features).toContain('noopener')

    await waitFor(() => expect(saveLeadMock).toHaveBeenCalledTimes(1))
    expect(saveLeadMock).toHaveBeenCalledWith({
      data: {
        lead: {
          serviceId: 'renovation',
          description: 'Rénover un canapé trois places.',
          location: 'Cotonou',
          deadline: 'sous_2_semaines',
          firstName: 'Oscar',
          phone: '+2290153532005',
          consent: true,
        },
        website: undefined,
        startedAt: expect.any(Number),
      },
    })

    expect(
      await within(dialog).findByRole('heading', { name: 'WhatsApp s’ouvre avec votre message' }),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: /Ouvrir WhatsApp/ })).toHaveAttribute(
      'href',
      whatsappUrl,
    )

    await user.click(within(dialog).getByRole('button', { name: /Copier le résumé/ }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(message))
    expect(await within(dialog).findByText('Résumé copié.')).toBeInTheDocument()
  })

  it('présélectionne un pôle, valide la description et permet de revenir en arrière', async () => {
    const user = userEvent.setup()
    renderAssistant('btp')

    await user.click(screen.getByRole('button', { name: 'Ouvrir l’assistant' }))
    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('heading', { name: 'Dites-nous en une phrase ce qu’il vous faut.' }),
    ).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText('Votre besoin'), 'ok')
    await user.click(within(dialog).getByRole('button', { name: /Continuer/ }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Décrivez votre besoin en quelques mots (3 caractères minimum).',
    )

    await user.click(within(dialog).getByRole('button', { name: /Retour/ }))
    expect(
      within(dialog).getByRole('heading', { name: 'Quel service vous intéresse ?' }),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByRole('button', { name: 'BTP & immobilier' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('affiche un champ complémentaire pour le lieu « Autre » et le valide', async () => {
    const user = userEvent.setup()
    renderAssistant()

    await user.click(screen.getByRole('button', { name: 'Ouvrir l’assistant' }))
    const dialog = await screen.findByRole('dialog')

    await user.click(within(dialog).getByRole('button', { name: 'BTP & immobilier' }))
    await user.type(within(dialog).getByLabelText('Votre besoin'), 'Construire un mur de clôture.')
    await user.click(within(dialog).getByRole('button', { name: /Continuer/ }))

    await user.click(within(dialog).getByRole('button', { name: 'Autre' }))
    const other = within(dialog).getByLabelText('Ville ou quartier')
    expect(within(dialog).getByRole('button', { name: 'Autre' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(within(dialog).getByRole('button', { name: /Continuer/ }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Indiquez la ville ou le quartier (2 caractères minimum).',
    )

    await user.type(other, 'Porto-Novo')
    await user.click(within(dialog).getByRole('button', { name: /Continuer/ }))
    expect(within(dialog).getByRole('heading', { name: 'Pour quand ?' })).toBeInTheDocument()
  })

  it('ferme l’assistant et rend le focus au bouton d’origine', async () => {
    const user = userEvent.setup()
    renderAssistant()
    const trigger = screen.getByRole('button', { name: 'Ouvrir l’assistant' })

    await user.click(trigger)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Fermer l’assistant' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})
