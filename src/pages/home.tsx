import { ContactSection } from '../components/home/contact-section'
import { Hero } from '../components/home/hero'
import { QuoteSection } from '../components/home/quote-section'
import { ServicesSection } from '../components/home/services-section'

export function HomePage() {
  return (
    <>
      <Hero />
      <ServicesSection />
      <QuoteSection />
      <ContactSection />
    </>
  )
}
