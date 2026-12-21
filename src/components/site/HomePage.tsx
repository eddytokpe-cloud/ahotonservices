import { ThreadMotif } from '@/components/illustrations'
import { buildHomeJsonLd, serializeJsonLd } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'
import { AboutSection } from './AboutSection'
import { ContactBand } from './ContactBand'
import { FaqSection } from './FaqSection'
import { Hero } from './Hero'
import { MethodSection } from './MethodSection'
import { PolesBand } from './PolesBand'
import { PolesIndex } from './PolesIndex'

export function HomePage() {
  const jsonLd = buildHomeJsonLd(getSiteUrl())

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Hero />
      <div className="bg-ivory pb-2" aria-hidden="true">
        <div className="container-x flex justify-center">
          <ThreadMotif className="h-auto w-full max-w-[680px] opacity-90" />
        </div>
      </div>
      <PolesBand />
      <PolesIndex />
      <MethodSection />
      <AboutSection />
      <FaqSection />
      <ContactBand />
    </>
  )
}
