import { Link } from 'react-router'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-3" aria-label="Sangrila Nepal Express home">
      <span className="flex size-10 items-center justify-center rounded-md bg-primary font-mono text-sm font-bold text-primary-foreground">
        SNE
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-extrabold tracking-tight">Sangrila Nepal Express</span>
        <span className="text-xs font-medium text-muted-foreground">Courier &amp; Logistics</span>
      </span>
    </Link>
  )
}
