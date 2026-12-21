import { Outlet, createFileRoute } from '@tanstack/react-router'
import { LazyMotion, domAnimation } from 'motion/react'
import { AssistantProvider } from '@/components/assistant/AssistantProvider'
import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import { ScrollThread } from '@/components/site/ScrollThread'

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
          <ScrollThread />
          <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
            <Outlet />
          </main>
          <Footer />
        </div>
      </AssistantProvider>
    </LazyMotion>
  )
}
