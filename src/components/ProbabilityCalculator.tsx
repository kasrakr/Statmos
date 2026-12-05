import type { Distribution } from '../distributions'
import { fmtPercent, fmtProb } from '../lib/format'
import { operatorOptions, type CalcOutcome, type Operator } from '../lib/probability'
import { InvalidState } from './InvalidState'
import { NumberField } from './NumberField'

export interface CalcState {
  op: Operator
  x: string
  a: string
  b: string
}

interface Props {
  dist: Distribution
  state: CalcState
  onChange: (next: CalcState) => void
  /** null while the distribution's parameters are invalid. */
  outcome: CalcOutcome | null
  step: number
}

export function ProbabilityCalculator({ dist, state, onChange, outcome, step }: Props) {
  const discrete = dist.kind === 'discrete'
  const between = state.op === 'between'
  const set = (patch: Partial<CalcState>) => onChange({ ...state, ...patch })
  const stepFor = discrete ? 1 : step

  return (
    <section aria-labelledby="calc-title" className="card p-5">
      <h2 id="calc-title" className="text-base font-semibold">
        Probability calculator
      </h2>
      <p className="mt-0.5 text-sm text-ink-soft">
        {discrete
          ? 'Uses the PMF and CDF. Whole-number boundaries are handled exactly.'
          : 'Uses the CDF. Probabilities of intervals are differences of CDF values.'}
      </p>

      <div role="radiogroup" aria-label="Probability to calculate" className="mt-4 flex flex-wrap gap-1.5">
        {operatorOptions.map((o) => {
          const active = o.value === state.op
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => set({ op: o.value })}
              className={`num rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? 'border-accent bg-accent-soft font-medium text-accent'
                  : 'border-line text-ink-soft hover:border-ink-faint hover:text-ink'
              }`}
            >
              {o.label}
            </button>
          )
        })}
      </div>

      <div className={`mt-5 grid max-w-md gap-3 ${between ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {between ? (
          <>
            <NumberField label="Lower value" symbol="a" value={state.a} onChange={(a) => set({ a })} step={stepFor} />
            <NumberField label="Upper value" symbol="b" value={state.b} onChange={(b) => set({ b })} step={stepFor} />
          </>
        ) : (
          <NumberField label="Value" symbol="x" value={state.x} onChange={(x) => set({ x })} step={stepFor} />
        )}
      </div>

      <div className="mt-4" aria-live="polite">
        {outcome === null ? (
          <InvalidState title="Waiting for valid parameters" />
        ) : outcome.ok ? (
          <div className="grid gap-4 rounded-xl bg-paper-sunk p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8 sm:p-5">
            <div>
              <p className="num text-sm text-ink-soft">{outcome.result.expression}</p>
              <p className="num mt-1 break-all text-3xl font-medium leading-tight sm:text-4xl">
                {fmtProb(outcome.result.probability)}
              </p>
              <p className="num mt-1 text-sm text-ink-soft">{fmtPercent(outcome.result.probability)}</p>
            </div>
            <div className="self-center">
              <p className="text-sm leading-relaxed text-ink-soft">{outcome.result.explanation}</p>
              {outcome.result.densityNote && (
                <p className="mt-2 rounded-lg border border-line bg-paper-raised px-3 py-2 text-sm leading-relaxed text-ink-soft">
                  {outcome.result.densityNote}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div role="alert" className="rounded-xl border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
            {outcome.error}
          </div>
        )}
      </div>
    </section>
  )
}
