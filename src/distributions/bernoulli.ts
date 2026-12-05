import type { Distribution } from './types'
import { collect, probabilityError } from './validation'

export const bernoulli: Distribution = {
  id: 'bernoulli',
  name: 'Bernoulli',
  kind: 'discrete',
  notation: 'Bernoulli(p)',
  description:
    'A single trial with two outcomes: success (1) with probability p, or failure (0) with probability 1 − p.',
  formulas: [
    { label: 'PMF', expr: 'P(X = k) = pᵏ (1 − p)¹⁻ᵏ,  k ∈ {0, 1}' },
    { label: 'CDF', expr: 'F(x) = 0 for x < 0;  1 − p for 0 ≤ x < 1;  1 for x ≥ 1' },
  ],
  params: [
    {
      key: 'p',
      symbol: 'p',
      label: 'Probability of success',
      description: 'Chance that the trial ends in success (X = 1). Between 0 and 1.',
      defaultValue: 0.3,
      step: 0.05,
      min: 0,
      max: 1,
    },
  ],
  validate: ({ p }) => collect({ p: probabilityError(p, 'p') }),

  density(x, { p }) {
    if (x === 0) return 1 - p
    if (x === 1) return p
    return 0
  },
  cdf(x, { p }) {
    if (x < 0) return 0
    if (x < 1) return 1 - p
    return 1
  },
  sf(x, { p }) {
    if (x < 0) return 1
    if (x < 1) return p
    return 0
  },

  support: () => ({ min: 0, max: 1 }),
  plotRange: () => ({ min: 0, max: 1 }),

  stats({ p }) {
    const q = 1 - p
    const variance = p * q
    const degenerate = variance === 0
    const undefinedNote = 'Undefined when p is 0 or 1, because the variance is 0.'
    let mode
    if (p > 0.5) mode = { value: 1 }
    else if (p < 0.5) mode = { value: 0 }
    else mode = { value: 0, display: '0 and 1', note: 'Both outcomes are equally likely.' }
    return {
      mean: { value: p },
      variance: { value: variance },
      stdDev: { value: Math.sqrt(variance) },
      mode,
      skewness: degenerate ? { value: null, note: undefinedNote } : { value: (1 - 2 * p) / Math.sqrt(variance) },
      kurtosis: degenerate ? { value: null, note: undefinedNote } : { value: (1 - 6 * variance) / variance },
    }
  },
}
