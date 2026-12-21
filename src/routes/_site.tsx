import { Outlet, createFileRoute } from '@tanstack/react-router'
import { LazyMotion, domAnimation } from 'motion/react'
import { AssistantProvider } from '@/components/assistant/AssistantProvider'
import { FloatingWhatsApp } from '@/components/site/FloatingWhatsApp'
import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'

export const Route = createFileRoute('/_site')({
  component: SiteLayout,
})

function SiteLayout() {
  return (
    <LazyMotion features={domAnimation}>
      <AssistantProvider>
        <div className="flex min-h-dvh flex-col">
          <a href="#contenu" className="skip-link">
            Aller au contenu
          </a>
          <Header />
          <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
            <Outlet />
          </main>
          <Footer />
          <FloatingWhatsApp />
        </div>
      </AssistantProvider>
    </LazyMotion>
  )
}
