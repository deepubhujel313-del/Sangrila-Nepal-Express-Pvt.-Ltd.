import { ArrowRight } from 'lucide-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router'

export function TrackingForm({ initialValue = '', autoFocus = false }: { initialValue?: string; autoFocus?: boolean }) {
  const [value, setValue] = useState(initialValue)
  const navigate = useNavigate()
  const id = useId()

  return (
    <form
      role="search"
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const no = value.trim().toUpperCase().replace(/\s+/g, '')
        if (no) navigate(`/track?no=${encodeURIComponent(no)}`)
      }}
    >
      <label htmlFor={id} className="label">
        Tracking number
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. SNE261715491"
          autoComplete="off"
          spellCheck={false}
          autoFocus={autoFocus}
          maxLength={20}
          required
          className="field font-mono text-lg uppercase tracking-wider"
        />
        <button type="submit" className="btn-primary shrink-0">
          Track
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
