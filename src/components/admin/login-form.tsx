import { useState } from 'react'
import { api, formToObject } from '../../lib/api'
import type { Admin } from '../../lib/api'
import { FormStatus } from '../form-status'
import type { FormState } from '../form-status'
import { Logo } from '../logo'

export function LoginForm({ onSignedIn, initialError }: { onSignedIn: (admin: Admin) => void; initialError?: string }) {
  const [state, setState] = useState<FormState>(initialError ? { kind: 'error', message: initialError } : { kind: 'idle' })

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setState({ kind: 'sending' })
    try {
      const { admin } = await api<{ admin: Admin }>('admin/login.php', formToObject(e.currentTarget))
      onSignedIn(admin)
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message })
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted px-4">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Logo />
        <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-lg border border-border bg-background p-6">
          <h1 className="text-xl font-extrabold">Staff sign in</h1>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="a-email" className="label">Email</label>
            <input id="a-email" name="email" type="email" required autoComplete="username" className="field" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="a-password" className="label">Password</label>
            <input id="a-password" name="password" type="password" required autoComplete="current-password" className="field" />
          </div>
          <FormStatus state={state} />
          <button type="submit" disabled={state.kind === 'sending'} className="btn-primary">
            {state.kind === 'sending' ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  )
}
