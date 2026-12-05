import { RotateCcw } from 'lucide-react'
import type { Distribution } from '../distributions'
import { NumberField } from './NumberField'

interface Props {
  dist: Distribution
  raw: Record<string, string>
  errors: Record<string, string>
  onChange: (key: string, value: string) => void
  onReset: () => void
}

export function ParameterPanel({ dist, raw, errors, onChange, onReset }: Props) {
  return (
    <section aria-labelledby="params-title" className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="params-title" className="text-base font-semibold">
          Parameters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink"
        >
          <RotateCcw size={13} aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="space-y-4">
        {dist.params.map((p) => (
          <NumberField
            key={`${dist.id}-${p.key}`}
            label={p.label}
            symbol={p.symbol}
            value={raw[p.key] ?? ''}
            onChange={(v) => onChange(p.key, v)}
            step={p.step}
            min={p.min}
            max={p.max}
            fallback={p.defaultValue}
            description={p.description}
            error={errors[p.key]}
          />
        ))}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <h3 className="mb-2 text-sm font-medium">Formulas</h3>
        <dl className="space-y-2.5">
          {dist.formulas.map((f) => (
            <div key={f.label}>
              <dt className="text-xs text-ink-faint">{f.label}</dt>
              <dd className="mt-0.5 whitespace-pre-wrap break-words rounded-lg bg-paper-sunk px-3 py-2 font-mono text-[13px] leading-relaxed text-ink">
                {f.expr}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
