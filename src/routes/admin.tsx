import { createFileRoute } from '@tanstack/react-router'
import { AdminApp } from '@/components/admin/AdminApp'

export const Route = createFileRoute('/admin')({
  head: () => ({
    meta: [
      { title: 'Administration — AHOTON SERVICES' },
      { name: 'robots', content: 'noindex, nofollow' },
      { name: 'googlebot', content: 'noindex, nofollow' },
      { name: 'referrer', content: 'no-referrer' },
    ],
  }),
  component: AdminApp,
})
