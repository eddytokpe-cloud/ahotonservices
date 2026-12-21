import { createServerFn } from '@tanstack/react-start'
import { getRequest, getRequestHeader, getRequestIP } from '@tanstack/react-start/server'
import { leadSubmissionSchema } from '#/lib/leads'
import { processLeadSubmission } from '#/lib/leads.server'

export type SaveLeadResult = { ok: true; stored: boolean }

function resolvePageUrl(requestUrl: string, referer: string | undefined): string {
  if (referer) {
    try {
      const parsed = new URL(referer)
      return `${parsed.origin}${parsed.pathname}`
    } catch {
      // Référent illisible : on retombe sur l'URL de la requête.
    }
  }
  try {
    const parsed = new URL(requestUrl)
    return `${parsed.origin}${parsed.pathname}`
  } catch {
    return '/'
  }
}

export const saveLead = createServerFn({ method: 'POST' })
  .validator((input: unknown) => leadSubmissionSchema.parse(input))
  .handler(async ({ data }): Promise<SaveLeadResult> => {
    const request = getRequest()
    const pageUrl = resolvePageUrl(request.url, getRequestHeader('referer'))

    let rateKey = 'inconnu'
    try {
      rateKey = getRequestIP({ xForwardedFor: true }) ?? 'inconnu'
    } catch {
      rateKey = 'inconnu'
    }

    const result = await processLeadSubmission(data, rateKey, pageUrl, Date.now())
    return { ok: true, stored: result.stored }
  })
