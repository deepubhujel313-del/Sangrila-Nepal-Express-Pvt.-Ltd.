import { useState } from 'react'
import { api, formToObject, SERVICE_LABELS } from '../../lib/api'
import type { ServiceType } from '../../lib/api'
import { FormStatus, Honeypot } from '../form-status'
import type { FormState } from '../form-status'

export function QuoteSection() {
  const [state, setState] = useState<FormState>({ kind: 'idle' })

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const values = formToObject(form)
    setState({ kind: 'sending' })
    try {
      await api('quote.php', { ...values, weightKg: Number(values.weightKg) })
      form.reset()
      setState({ kind: 'success', message: 'Thank you! Our team will call you with a quote shortly.' })
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message })
    }
  }

  return (
    <section id="quote" className="scroll-mt-20 border-y border-border bg-muted">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-5 md:py-24">
        <div className="flex flex-col gap-4 md:col-span-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance md:text-4xl">Get a shipping quote</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Tell us what you are sending and where. We reply during office hours, usually within the same day.
          </p>
          <ul className="flex flex-col gap-2 leading-relaxed text-muted-foreground">
            <li>Free pickup inside Itahari</li>
            <li>Packing help for fragile items</li>
            <li>Help with customs paperwork for international parcels</li>
          </ul>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-lg border border-border bg-background p-6 md:col-span-3">
          <Honeypot />
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-name" className="label">Full name</label>
              <input id="q-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-phone" className="label">Phone</label>
              <input id="q-phone" name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="98XXXXXXXX" className="field" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-email" className="label">
                Email <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input id="q-email" name="email" type="email" maxLength={190} autoComplete="email" className="field" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-service" className="label">Service</label>
              <select id="q-service" name="serviceType" required defaultValue="domestic" className="field">
                {(Object.keys(SERVICE_LABELS) as ServiceType[]).map((key) => (
                  <option key={key} value={key}>{SERVICE_LABELS[key]}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-origin" className="label">From</label>
              <input id="q-origin" name="origin" required maxLength={120} defaultValue="Itahari" className="field" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-dest" className="label">To</label>
              <input id="q-dest" name="destination" required maxLength={120} placeholder="City, country" className="field" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-weight" className="label">Approx. weight (kg)</label>
              <input id="q-weight" name="weightKg" type="number" required min={0.01} max={50000} step={0.01} inputMode="decimal" className="field" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="q-details" className="label">
              What are you sending? <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea id="q-details" name="details" rows={3} maxLength={2000} className="field" />
          </div>
          <FormStatus state={state} />
          <button type="submit" disabled={state.kind === 'sending'} className="btn-primary self-start">
            {state.kind === 'sending' ? 'Sending…' : 'Request quote'}
          </button>
        </form>
      </div>
    </section>
  )
}
