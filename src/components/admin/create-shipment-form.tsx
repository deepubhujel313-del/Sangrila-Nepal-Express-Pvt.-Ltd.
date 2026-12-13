import { useState } from 'react'
import { api, formToObject, SERVICE_LABELS } from '../../lib/api'
import type { ServiceType } from '../../lib/api'
import { FormStatus } from '../form-status'
import type { FormState } from '../form-status'

const FIELDS = [
  { name: 'senderName', label: 'Sender name', autoComplete: 'off' },
  { name: 'senderPhone', label: 'Sender phone', type: 'tel' },
  { name: 'receiverName', label: 'Receiver name', autoComplete: 'off' },
  { name: 'receiverPhone', label: 'Receiver phone', type: 'tel' },
  { name: 'origin', label: 'Origin', defaultValue: 'Itahari' },
  { name: 'destination', label: 'Destination' },
] as const

export function CreateShipmentForm({ onCreated, onCancel }: { onCreated: () => void; onCancel: () => void }) {
  const [state, setState] = useState<FormState>({ kind: 'idle' })

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const values = formToObject(form)
    setState({ kind: 'sending' })
    try {
      const res = await api<{ trackingNumber: string }>('admin/shipments.php', {
        ...values,
        weightKg: Number(values.weightKg),
        pieces: Number(values.pieces),
      })
      form.reset()
      setState({ kind: 'success', message: `Shipment booked. Tracking number: ${res.trackingNumber}` })
      onCreated()
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message })
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-lg border border-border bg-background p-6">
      <h2 className="text-lg font-bold">Book a new shipment</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="n-service" className="label">Service</label>
          <select id="n-service" name="serviceType" defaultValue="domestic" className="field">
            {(Object.keys(SERVICE_LABELS) as ServiceType[]).map((key) => (
              <option key={key} value={key}>{SERVICE_LABELS[key]}</option>
            ))}
          </select>
        </div>
        {FIELDS.map((f) => (
          <div key={f.name} className="flex flex-col gap-1.5">
            <label htmlFor={`n-${f.name}`} className="label">{f.label}</label>
            <input
              id={`n-${f.name}`}
              name={f.name}
              type={'type' in f ? f.type : 'text'}
              defaultValue={'defaultValue' in f ? f.defaultValue : undefined}
              required
              maxLength={120}
              className="field"
            />
          </div>
        ))}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="n-weight" className="label">Weight (kg)</label>
          <input id="n-weight" name="weightKg" type="number" min={0.01} max={50000} step={0.01} required className="field" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="n-pieces" className="label">Pieces</label>
          <input id="n-pieces" name="pieces" type="number" min={1} max={9999} step={1} defaultValue={1} required className="field" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="n-expected" className="label">Expected delivery <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="n-expected" name="expectedDelivery" type="date" className="field" />
        </div>
      </div>
      <FormStatus state={state} />
      <div className="flex gap-3">
        <button type="submit" disabled={state.kind === 'sending'} className="btn-primary">
          {state.kind === 'sending' ? 'Saving…' : 'Create shipment'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Close</button>
      </div>
    </form>
  )
}
