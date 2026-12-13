export type FormState = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success'; message: string } | { kind: 'error'; message: string }

export function FormStatus({ state }: { state: FormState }) {
  return (
    <div aria-live="polite" className="min-h-6 text-sm">
      {state.kind === 'success' && (
        <p className="rounded-md bg-accent/10 px-3 py-2 font-medium text-accent">{state.message}</p>
      )}
      {state.kind === 'error' && (
        <p role="alert" className="rounded-md bg-primary/10 px-3 py-2 font-medium text-primary">
          {state.message}
        </p>
      )}
    </div>
  )
}

/** Hidden field bots tend to fill in; the API silently drops those submissions. */
export function Honeypot() {
  return (
    <div className="sr-only" aria-hidden="true">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}
