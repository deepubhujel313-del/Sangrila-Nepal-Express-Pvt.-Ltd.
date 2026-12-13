import { Link } from 'react-router'
import { COMPANY } from '../lib/company'

export function SiteFooter() {
  return (
    <footer className="bg-accent text-accent-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:justify-between">
        <div className="flex max-w-sm flex-col gap-3">
          <p className="text-lg font-extrabold">{COMPANY.name}</p>
          <p className="text-sm leading-relaxed text-accent-foreground/80">
            Domestic and international courier, e-commerce delivery, cargo, warehousing and customs documentation from
            Itahari to the world.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-accent-foreground/90">
          <p className="font-semibold text-accent-foreground">Visit us</p>
          <p>{COMPANY.address}</p>
          <p>{COMPANY.hours}</p>
          <a href={COMPANY.phoneHref} className="font-semibold underline-offset-4 hover:underline">
            {COMPANY.phone}
          </a>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <p className="font-semibold">Links</p>
          <Link to="/track" className="text-accent-foreground/90 hover:underline">
            Track a parcel
          </Link>
          <a href="/#quote" className="text-accent-foreground/90 hover:underline">
            Request a quote
          </a>
          <Link to="/admin" className="text-accent-foreground/90 hover:underline">
            Staff login
          </Link>
        </nav>
      </div>
      <div className="border-t border-accent-foreground/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-accent-foreground/70">
          © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
