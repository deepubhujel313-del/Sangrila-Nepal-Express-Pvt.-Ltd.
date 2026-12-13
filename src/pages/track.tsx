import { Check } from 'lucide-react'
import { useSearchParams } from 'react-router'
import useSWR from 'swr'
import { StatusBadge } from '../components/status-badge'
import { TrackingForm } from '../components/tracking-form'
import { fetcher, formatDate, formatDateTime, SERVICE_LABELS, STATUS_LABELS } from '../lib/api'
import type { ShipmentStatus, TrackingResult } from '../lib/api'

const STEPS: ShipmentStatus[] = ['booked', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered']
const STEP_INDEX: Partial<Record<ShipmentStatus, number>> = { at_hub: 2 }

export function TrackPage() {
  const [params] = useSearchParams()
  const no = (params.get('no') ?? '').trim().toUpperCase()
  const { data, error, isLoading } = useSWR<TrackingResult>(
    no ? `track.php?no=${encodeURIComponent(no)}` : null,
    fetcher,
    { shouldRetryOnError: false },
  )

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 md:py-16">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Track your parcel</h1>
        <p className="leading-relaxed text-muted-foreground">Enter the tracking number from your booking receipt.</p>
      </div>
      <TrackingForm key={no} initialValue={no} autoFocus={!no} />

      <div aria-live="polite">
        {isLoading && <p className="text-muted-foreground">Looking up {no}…</p>}
        {error && (
          <p role="alert" className="rounded-md border border-primary/30 bg-primary/5 px-4 py-3 font-medium text-primary">
            {(error as Error).message}
          </p>
        )}
        {data && <TrackingDetails result={data} />}
      </div>
    </div>
  )
}

function TrackingDetails({ result }: { result: TrackingResult }) {
  const { shipment, events } = result
  const current = STEP_INDEX[shipment.status] ?? STEPS.indexOf(shipment.status)

  return (
    <article className="overflow-hidden rounded-lg border border-border">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-muted px-6 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Tracking number</p>
          <p className="font-mono text-xl font-bold tracking-wider">{shipment.trackingNumber}</p>
        </div>
        <StatusBadge status={shipment.status} />
      </header>
      <div className="perforation" aria-hidden="true" />

      <dl className="grid gap-4 px-6 py-5 text-sm sm:grid-cols-4">
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Route</dt>
          <dd className="text-lg font-bold">
            {shipment.origin} <span aria-hidden="true">→</span>
            <span className="sr-only">to</span> {shipment.destination}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Service</dt>
          <dd className="font-semibold">{SERVICE_LABELS[shipment.serviceType]}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Expected</dt>
          <dd className="font-semibold">{shipment.expectedDelivery ? formatDate(shipment.expectedDelivery) : '—'}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Receiver</dt>
          <dd className="font-semibold">{shipment.receiver}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Pieces / weight</dt>
          <dd className="font-semibold">
            {shipment.pieces} · {shipment.weightKg} kg
          </dd>
        </div>
      </dl>

      {current >= 0 && (
        <ol className="flex gap-1 px-6 pb-6" aria-label="Delivery progress">
          {STEPS.map((step, i) => (
            <li key={step} className="flex flex-1 flex-col gap-2">
              <span className={`h-1.5 rounded-full ${i <= current ? 'bg-primary' : 'bg-border'}`} />
              <span className={`text-xs ${i <= current ? 'font-semibold' : 'text-muted-foreground'}`}>
                {STATUS_LABELS[step]}
                {i === current && <span className="sr-only"> (current)</span>}
              </span>
            </li>
          ))}
        </ol>
      )}

      <section className="border-t border-border px-6 py-6">
        <h2 className="mb-4 font-bold">Shipment history</h2>
        <ol className="flex flex-col">
          {events.map((event, i) => (
            <li key={`${event.at}-${i}`} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span
                  className={`flex size-6 items-center justify-center rounded-full ${i === 0 ? 'bg-primary text-primary-foreground' : 'border border-border bg-background'}`}
                >
                  {i === 0 && <Check className="size-3.5" aria-hidden="true" />}
                </span>
                {i < events.length - 1 && <span className="w-px flex-1 bg-border" />}
              </div>
              <div className="flex flex-col gap-0.5 pb-6">
                <p className="font-semibold">{STATUS_LABELS[event.status]}</p>
                <p className="text-sm text-muted-foreground">
                  {event.location} · {formatDateTime(event.at)}
                </p>
                {event.note && <p className="text-sm leading-relaxed">{event.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}
