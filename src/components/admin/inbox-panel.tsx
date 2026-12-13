import useSWR from 'swr'
import { api, fetcher, formatDateTime, SERVICE_LABELS } from '../../lib/api'
import type { ContactMessage, QuoteRequest } from '../../lib/api'

type Inbox = { quotes: QuoteRequest[]; messages: ContactMessage[] }

export function InboxPanel() {
  const { data, error, mutate } = useSWR<Inbox>('admin/inbox.php', fetcher)

  if (error) return <p role="alert" className="font-medium text-primary">{(error as Error).message}</p>
  if (!data) return <p className="text-muted-foreground">Loading…</p>

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">Quote requests ({data.quotes.length})</h2>
        {data.quotes.length === 0 && <p className="text-muted-foreground">No quote requests yet.</p>}
        <ul className="flex flex-col gap-3">
          {data.quotes.map((q) => (
            <li key={q.id} className="flex flex-col gap-2 rounded-lg border border-border bg-background p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{q.name}</p>
                  <p className="text-sm text-muted-foreground">
                    <a href={`tel:${q.phone}`} className="hover:underline">{q.phone}</a>
                    {q.email && <> · <a href={`mailto:${q.email}`} className="hover:underline">{q.email}</a></>}
                  </p>
                </div>
                <label className="sr-only" htmlFor={`qs-${q.id}`}>Status for {q.name}</label>
                <select
                  id={`qs-${q.id}`}
                  value={q.status}
                  className="field w-auto py-1.5 text-sm"
                  onChange={async (e) => {
                    await api('admin/inbox.php', { kind: 'quote', id: q.id, status: e.target.value })
                    mutate()
                  }}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <p className="font-semibold">
                {q.origin} → {q.destination} · {q.weightKg} kg · {SERVICE_LABELS[q.serviceType]}
              </p>
              {q.details && <p className="text-sm leading-relaxed">{q.details}</p>}
              <p className="text-xs text-muted-foreground">{formatDateTime(q.createdAt)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">Contact messages ({data.messages.filter((m) => !m.isRead).length} unread)</h2>
        {data.messages.length === 0 && <p className="text-muted-foreground">No messages yet.</p>}
        <ul className="flex flex-col gap-3">
          {data.messages.map((m) => (
            <li
              key={m.id}
              className={`flex flex-col gap-2 rounded-lg border bg-background p-5 ${m.isRead ? 'border-border' : 'border-accent'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{m.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {m.phone && <a href={`tel:${m.phone}`} className="hover:underline">{m.phone}</a>}
                    {m.phone && m.email && ' · '}
                    {m.email && <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a>}
                  </p>
                </div>
                {!m.isRead && (
                  <button
                    type="button"
                    className="btn-secondary py-1.5"
                    onClick={async () => {
                      await api('admin/inbox.php', { kind: 'message', id: m.id })
                      mutate()
                    }}
                  >
                    Mark read
                  </button>
                )}
              </div>
              <p className="leading-relaxed whitespace-pre-line">{m.message}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(m.createdAt)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
