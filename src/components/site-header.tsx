import { Menu, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { COMPANY } from '../lib/company'
import { Logo } from './logo'

const NAV = [
  { href: '/#services', label: 'Services' },
  { href: '/#quote', label: 'Get a quote' },
  { href: '/#contact', label: 'Contact' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-semibold text-muted-foreground hover:text-foreground">
              {item.label}
            </a>
          ))}
          <a href={COMPANY.phoneHref} className="flex items-center gap-2 text-sm font-semibold text-accent">
            <Phone className="size-4" aria-hidden="true" />
            {COMPANY.phone}
          </a>
          <Link to="/track" className="btn-primary px-4 py-2 text-sm">
            Track parcel
          </Link>
        </nav>

        <button
          type="button"
          className="btn-secondary md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2.5 font-semibold hover:bg-muted"
              >
                {item.label}
              </a>
            ))}
            <a href={COMPANY.phoneHref} className="rounded-md px-2 py-2.5 font-semibold text-accent">
              Call {COMPANY.phone}
            </a>
            <Link to="/track" onClick={() => setOpen(false)} className="btn-primary mt-2">
              Track parcel
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
