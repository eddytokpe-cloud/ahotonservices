import { createFileRoute } from '@tanstack/react-router'
import { absoluteUrl } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'

const PUBLIC_PATHS = ['/', '/mentions-legales', '/confidentialite'] as const

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        const siteUrl = getSiteUrl()
        const lastmod = new Date().toISOString().slice(0, 10)
        const urls = PUBLIC_PATHS.map(
          (path) =>
            `  <url>\n    <loc>${absoluteUrl(path, siteUrl)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
        ).join('\n')
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
        return new Response(body, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
