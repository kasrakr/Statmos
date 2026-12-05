import { Minus, Plus } from 'lucide-react'
import { useId } from 'react'

interface Props {
  label: string
  symbol: string
  value: string
  onChange: (value: string) => void
  step: number
  min?: number
  max?: number
  /** Value a stepper press starts from when the field is empty or invalid. */
  fallback?: number
  description?: string
  error?: string
}

const roundStep = (v: number) => Math.round(v * 1e10) / 1e10

export function NumberField({ label, symbol, value, onChange, step, min, max, fallback = 0, description, error }: Props) {
  const id = useId()
  const hintId = `${id}-hint`
  const errId = `${id}-err`

  const nudge = (dir: 1 | -1) => {
    const current = value.trim() === '' || !Number.isFinite(Number(value)) ? fallback : Number(value)
    let next = roundStep(current + dir * step)
    if (min !== undefined) next = Math.max(min, next)
    if (max !== undefined) next = Math.min(max, next)
    onChange(String(next))
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium">
        <span>{label}</span>
      </label>
      <div
        className={`flex items-stretch overflow-hidden rounded-lg border bg-paper-raised transition-shadow focus-within:ring-2 ${
          error ? 'border-danger focus-within:ring-danger/20' : 'border-line focus-within:border-accent focus-within:ring-accent/20'
        }`}
      >
        <span className="num flex min-w-9 items-center justify-center border-r border-line bg-paper-sunk px-2 text-sm text-ink-soft">
          {symbol}
        </span>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={[description ? hintId : '', error ? errId : ''].filter(Boolean).join(' ') || undefined}
          className="num min-w-0 flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none"
        />
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label={`Decrease ${label}`}
          className="border-l border-line px-2.5 text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label={`Increase ${label}`}
          className="border-l border-line px-2.5 text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink"
        >
          <Plus size={14} />
        </button>
      </div>
      {error ? (
        <p id={errId} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : (
        description && (
          <p id={hintId} className="mt-1.5 text-xs text-ink-faint">
            {description}
          </p>
        )
      )}
    </div>
  )
}
