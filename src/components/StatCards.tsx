import type { DistributionStats, StatValue } from '../distributions/types'
import { fmt } from '../lib/format'
import { InfoTip } from './InfoTip'

const items: { key: keyof DistributionStats; label: string; tip: string }[] = [
  { key: 'mean', label: 'Mean', tip: 'The long-run average value of X, also called the expected value E[X].' },
  { key: 'variance', label: 'Variance', tip: 'The average squared distance from the mean. Larger values mean more spread.' },
  { key: 'stdDev', label: 'Standard deviation', tip: 'The square root of the variance, in the same units as X.' },
  { key: 'mode', label: 'Mode', tip: 'The most likely value, or the point where the density is highest.' },
  {
    key: 'skewness',
    label: 'Skewness',
    tip: 'How lopsided the distribution is. Positive means a longer right tail, negative a longer left tail, 0 is symmetric.',
  },
  {
    key: 'kurtosis',
    label: 'Excess kurtosis',
    tip: 'Tail weight compared with a normal distribution, which scores 0. Positive means heavier tails, negative means lighter.',
  },
]

function show(s: StatValue): string {
  if (s.display) return s.display
  return s.value === null ? 'Undefined' : fmt(s.value)
}

export function StatCards({ stats }: { stats: DistributionStats }) {
  return (
    <section aria-labelledby="stats-title">
      <h2 id="stats-title" className="mb-3 text-base font-semibold">
        Statistics
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
        {items.map(({ key, label, tip }) => {
          const s = stats[key]
          const undef = s.value === null && !s.display
          return (
            <div key={key} className="card p-4">
              <div className="flex items-start justify-between gap-1">
                <h3 className="text-sm text-ink-soft">{label}</h3>
                <InfoTip label={label}>{tip}</InfoTip>
              </div>
              <p
                className={`num mt-1.5 break-words ${
                  undef ? 'text-lg font-medium text-ink-faint' : 'text-[1.6rem] font-medium leading-tight'
                } ${s.display && s.display.length > 8 ? '!text-lg' : ''}`}
              >
                {show(s)}
              </p>
              {s.note && <p className="mt-1.5 text-xs leading-snug text-ink-faint">{s.note}</p>}
            </div>
          )
        })}
      </div>
    </section>
  )
}
