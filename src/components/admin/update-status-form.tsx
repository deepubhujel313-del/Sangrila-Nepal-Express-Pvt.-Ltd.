import { useState } from 'react'
import { api, formToObject, STATUS_LABELS } from '../../lib/api'
import type { AdminShipment, ShipmentStatus } from '../../lib/api'
import { FormStatus } from '../form-status'
import type { FormState } from '../form-status'

export function UpdateStatusForm({ shipment, onUpdated }: { shipment: AdminShipment; onUpdated: () => void }) {
  const [state, setState] = useState<FormState>({ kind: 'idle' })

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setState({ kind: 'sending' })
    try {
      await api('admin/events.php', { ...formToObject(form), shipmentId: shipment.id })
      setState({ kind: 'success', message: 'Status updated. The customer can see it on the tracking page.' })
      onUpdated()
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message })
    }
  }

  const id = `u-${shipment.id}`
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <h3 className="font-bold">Add tracking update</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-status`} className="label">Status</label>
          <select id={`${id}-status`} name="status" defaultValue={shipment.status} className="field">
            {(Object.keys(STATUS_LABELS) as ShipmentStatus[]).map((key) => (
              <option key={key} value={key}>{STATUS_LABELS[key]}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-location`} className="label">Location</label>
          <input id={`${id}-location`} name="location" required maxLength={120} className="field" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-note`} className="label">Note <span className="font-normal text-muted-foreground">(shown to customer)</span></label>
        <input id={`${id}-note`} name="note" maxLength={255} className="field" />
      </div>
      <FormStatus state={state} />
      <button type="submit" disabled={state.kind === 'sending'} className="btn-primary self-start">
        {state.kind === 'sending' ? 'Saving…' : 'Save update'}
      </button>
    </form>
  )
}
