import { Plus, Search } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import useSWR from 'swr'
import { fetcher, formatDateTime, SERVICE_LABELS } from '../../lib/api'
import type { AdminShipment } from '../../lib/api'
import { StatusBadge } from '../status-badge'
import { CreateShipmentForm } from './create-shipment-form'
import { UpdateStatusForm } from './update-status-form'

export function ShipmentsPanel() {
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query.trim())
  const [creating, setCreating] = useState(false)
  const [openId, setOpenId] = useState<number | null>(null)
  const { data, error, mutate } = useSWR<{ shipments: AdminShipment[] }>(
    `admin/shipments.php${deferred ? `?q=${encodeURIComponent(deferred)}` : ''}`,
    fetcher,
    { keepPreviousData: true },
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="ship-search" className="sr-only">Search shipments</label>
          <input
            id="ship-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tracking no., sender or receiver"
            className="field pl-9"
          />
        </div>
        <button type="button" className="btn-primary" onClick={() => setCreating((v) => !v)} aria-expanded={creating}>
          <Plus className="size-4" aria-hidden="true" />
          New shipment
        </button>
      </div>

      {creating && (
        <CreateShipmentForm
          onCancel={() => setCreating(false)}
          onCreated={() => mutate()}
        />
      )}

      {error && <p role="alert" className="font-medium text-primary">{(error as Error).message}</p>}

      <div className="overflow-hidden rounded-lg border border-border bg-background">
        {data && data.shipments.length === 0 && (
          <p className="p-6 text-muted-foreground">{deferred ? 'No shipments match your search.' : 'No shipments yet. Create the first one.'}</p>
        )}
        <ul className="divide-y divide-border">
          {data?.shipments.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setOpenId(openId === s.id ? null : s.id)}
                aria-expanded={openId === s.id}
                className="flex w-full flex-col gap-2 px-5 py-4 text-left hover:bg-muted sm:flex-row sm:items-center sm:gap-6"
              >
                <span className="font-mono font-bold tracking-wide sm:w-40">{s.trackingNumber}</span>
                <span className="flex-1">
                  <span className="font-semibold">{s.origin} → {s.destination}</span>
                  <span className="block text-sm text-muted-foreground">
                    {s.senderName} to {s.receiverName} · {SERVICE_LABELS[s.serviceType]}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground sm:w-40">{formatDateTime(s.updatedAt)}</span>
                <StatusBadge status={s.status} />
              </button>
              {openId === s.id && (
                <div className="grid gap-6 border-t border-border bg-muted px-5 py-5 md:grid-cols-2">
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-muted-foreground">Sender</dt><dd className="font-semibold">{s.senderName}<br />{s.senderPhone}</dd></div>
                    <div><dt className="text-muted-foreground">Receiver</dt><dd className="font-semibold">{s.receiverName}<br />{s.receiverPhone}</dd></div>
                    <div><dt className="text-muted-foreground">Weight / pieces</dt><dd className="font-semibold">{s.weightKg} kg · {s.pieces}</dd></div>
                    <div><dt className="text-muted-foreground">Booked</dt><dd className="font-semibold">{formatDateTime(s.createdAt)}</dd></div>
                  </dl>
                  <UpdateStatusForm shipment={s} onUpdated={() => mutate()} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
