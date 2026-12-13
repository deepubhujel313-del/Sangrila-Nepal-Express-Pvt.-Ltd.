import { Clock, Globe, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import { api, formToObject } from '../../lib/api'
import { COMPANY } from '../../lib/company'
import { FormStatus, Honeypot } from '../form-status'
import type { FormState } from '../form-status'

export function ContactSection() {
  const [state, setState] = useState<FormState>({ kind: 'idle' })

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setState({ kind: 'sending' })
    try {
      await api('contact.php', formToObject(form))
      form.reset()
      setState({ kind: 'success', message: 'Message sent. We will get back to you soon.' })
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message })
    }
  }

  const details = [
    { icon: MapPin, label: 'Address', value: COMPANY.address },
    { icon: Clock, label: 'Office hours', value: COMPANY.hours },
    { icon: Phone, label: 'Phone', value: COMPANY.phone, href: COMPANY.phoneHref },
    { icon: Globe, label: 'Website', value: COMPANY.website },
  ]

  return (
    <section id="contact" className="scroll-mt-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance md:text-4xl">Visit or contact us</h2>
          <dl className="flex flex-col gap-5">
            {details.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-semibold">
                    {href ? <a href={href} className="hover:underline">{value}</a> : value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-lg border border-border p-6">
          <Honeypot />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="c-name" className="label">Name</label>
            <input id="c-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-phone" className="label">Phone</label>
              <input id="c-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" className="field" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-email" className="label">Email</label>
              <input id="c-email" name="email" type="email" maxLength={190} autoComplete="email" className="field" />
            </div>
          </div>
          <p className="-mt-3 text-sm text-muted-foreground">Phone or email, so we can reply.</p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="c-message" className="label">Message</label>
            <textarea id="c-message" name="message" required minLength={5} maxLength={3000} rows={5} className="field" />
          </div>
          <FormStatus state={state} />
          <button type="submit" disabled={state.kind === 'sending'} className="btn-primary self-start">
            {state.kind === 'sending' ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>
    </section>
  )
}
