import { STATUS_LABELS } from '../lib/api'
import type { ShipmentStatus } from '../lib/api'

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const tone =
    status === 'delivered'
      ? 'bg-accent text-accent-foreground'
      : status === 'on_hold' || status === 'returned'
        ? 'bg-primary text-primary-foreground'
        : 'bg-muted text-foreground border border-border'
  return (
    <span className={`inline-flex items-center rounded px-2 py-1 font-mono text-xs font-bold uppercase tracking-wide ${tone}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
