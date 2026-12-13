import { FileCheck, Package, Plane, ShoppingBag, Truck, Warehouse } from 'lucide-react'

const SERVICES = [
  {
    icon: Package,
    title: 'Domestic courier',
    body: 'Documents and parcels to every district of Nepal, with door-to-door pickup and delivery.',
  },
  {
    icon: Plane,
    title: 'International courier',
    body: 'Express shipping to Australia, the Gulf, Europe, the USA, Japan, Korea and more.',
  },
  {
    icon: ShoppingBag,
    title: 'E-commerce delivery',
    body: 'Reliable last-mile delivery and cash-on-delivery support for online sellers.',
  },
  {
    icon: Truck,
    title: 'Cargo & freight',
    body: 'Bulk and heavy shipments by air and road, priced by weight and volume.',
  },
  {
    icon: Warehouse,
    title: 'Warehousing',
    body: 'Secure short- and long-term storage for stock, with dispatch when you need it.',
  },
  {
    icon: FileCheck,
    title: 'Customs documentation',
    body: 'We prepare invoices, declarations and paperwork so shipments clear without delay.',
  },
]

export function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:py-24">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance md:text-4xl">What we deliver</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            One counter in Itahari for everything from a single envelope to a full cargo load.
          </p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex flex-col gap-3 bg-background p-6">
              <Icon className="size-6 text-primary" aria-hidden="true" />
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
