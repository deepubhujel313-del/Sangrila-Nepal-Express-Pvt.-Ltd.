import { Clock, MapPin, Phone } from 'lucide-react'
import { COMPANY } from '../../lib/company'
import { TrackingForm } from '../tracking-form'

export function Hero() {
  return (
    <section className="border-b border-border bg-muted">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-6">
          <p className="font-mono text-sm font-bold uppercase tracking-widest text-primary">Itahari · Nepal · Worldwide</p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-balance md:text-6xl">
            Your parcel, from Itahari to anywhere.
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-muted-foreground text-pretty">
            We handle domestic and international courier, e-commerce delivery, cargo, warehousing and customs paperwork,
            so you can send with confidence.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#quote" className="btn-primary">
              Get a free quote
            </a>
            <a href={COMPANY.phoneHref} className="btn-secondary px-5 py-3 text-base">
              <Phone className="size-4" aria-hidden="true" />
              Call us
            </a>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-background shadow-sm">
          <div className="flex items-center justify-between gap-4 px-6 py-4">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">Waybill lookup</p>
            <span className="rounded bg-primary px-2 py-1 font-mono text-xs font-bold text-primary-foreground">SNE</span>
          </div>
          <div className="perforation" aria-hidden="true" />
          <div className="flex flex-col gap-6 px-6 py-6">
            <TrackingForm />
            <p className="text-sm leading-relaxed text-muted-foreground">
              Find your tracking number on the receipt you received when booking.
            </p>
          </div>
          <div className="perforation" aria-hidden="true" />
          <dl className="grid gap-4 px-6 py-5 text-sm sm:grid-cols-2">
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="font-semibold">Office</dt>
                <dd className="text-muted-foreground">Paschim Line, Itahari</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="font-semibold">Open</dt>
                <dd className="text-muted-foreground">Sun – Fri, 9 AM – 6 PM</dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
