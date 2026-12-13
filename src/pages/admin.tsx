import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { InboxPanel } from '../components/admin/inbox-panel'
import { LoginForm } from '../components/admin/login-form'
import { ShipmentsPanel } from '../components/admin/shipments-panel'
import { Logo } from '../components/logo'
import { api, ApiError, fetcher } from '../lib/api'
import type { Admin } from '../lib/api'

export function AdminPage() {
  const { data, error, isLoading, mutate } = useSWR<{ admin: Admin }>('admin/me.php', fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  })
  const [tab, setTab] = useState<'shipments' | 'inbox'>('shipments')

  useEffect(() => {
    document.title = 'Staff dashboard | Sangrila Nepal Express'
  }, [])

  if (isLoading) {
    return <p className="p-8 text-muted-foreground">Loading…</p>
  }

  if (!data) {
    const notSignedIn = error instanceof ApiError && error.status === 401
    return (
      <LoginForm
        initialError={notSignedIn || !error ? undefined : (error as Error).message}
        onSignedIn={(admin) => mutate({ admin }, { revalidate: false })}
      />
    )
  }

  return (
    <div className="min-h-svh bg-muted">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <Logo to="/admin" />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">{data.admin.email}</span>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await api('admin/logout.php', {})
                await mutate(undefined, { revalidate: true })
              }}
            >
              Sign out
            </button>
          </div>
        </div>
        <nav aria-label="Dashboard" className="mx-auto flex max-w-6xl gap-1 px-4">
          {(['shipments', 'inbox'] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-current={tab === key ? 'page' : undefined}
              onClick={() => setTab(key)}
              className={`border-b-2 px-3 py-2.5 text-sm font-semibold capitalize ${tab === key ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              {key === 'inbox' ? 'Quotes & messages' : 'Shipments'}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{tab === 'shipments' ? <ShipmentsPanel /> : <InboxPanel />}</main>
    </div>
  )
}
