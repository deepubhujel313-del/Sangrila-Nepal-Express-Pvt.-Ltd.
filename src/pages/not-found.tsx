import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-24">
      <p className="font-mono text-sm font-bold text-primary">404</p>
      <h1 className="text-3xl font-extrabold tracking-tight">This page could not be delivered.</h1>
      <p className="leading-relaxed text-muted-foreground">The address you followed does not exist.</p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  )
}
