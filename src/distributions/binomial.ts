import type { Distribution } from './types'
import { betaI, betaIComplement, logChoose } from '../lib/specfn'
import { collect, integerWindow, probabilityError } from './validation'

export const MAX_TRIALS = 5000

const isCount = (v: number) => Number.isInteger(v) && v >= 0

export const binomial: Distribution = {
  id: 'binomial',
  name: 'Binomial',
  kind: 'discrete',
  notation: 'Binomial(n, p)',
  description:
    'The number of successes in n independent trials, each succeeding with the same probability p.',
  formulas: [
    { label: 'PMF', expr: 'P(X = k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ,  k = 0, 1, …, n' },
    { label: 'CDF', expr: 'F(x) = Σ P(X = k) for k ≤ ⌊x⌋  =  I₁₋ₚ(n − ⌊x⌋, ⌊x⌋ + 1)' },
  ],
  params: [
    {
      key: 'n',
      symbol: 'n',
      label: 'Number of trials',
      description: 'How many independent trials are run. A whole number, 0 or more.',
      defaultValue: 20,
      step: 1,
      min: 0,
      max: MAX_TRIALS,
    },
    {
      key: 'p',
      symbol: 'p',
      label: 'Probability of success',
      description: 'Chance that any single trial succeeds. Between 0 and 1.',
      defaultValue: 0.4,
      step: 0.05,
      min: 0,
      max: 1,
    },
  ],
  validate: ({ n, p }) =>
    collect({
      n: !Number.isFinite(n)
        ? 'Enter a number for n.'
        : !isCount(n)
          ? 'Number of trials must be a whole number, 0 or more.'
          : n > MAX_TRIALS
            ? `StatLab supports up to ${MAX_TRIALS.toLocaleString('en-US')} trials so the chart stays readable.`
            : undefined,
      p: probabilityError(p, 'p'),
    }),

  density(x, { n, p }) {
    if (!Number.isInteger(x) || x < 0 || x > n) return 0
    if (p === 0) return x === 0 ? 1 : 0
    if (p === 1) return x === n ? 1 : 0
    return Math.exp(logChoose(n, x) + x * Math.log(p) + (n - x) * Math.log1p(-p))
  },
  cdf(x, { n, p }) {
    const k = Math.floor(x)
    if (k < 0) return 0
    if (k >= n) return 1
    if (p === 0) return 1
    if (p === 1) return 0
    return betaI(n - k, k + 1, 1 - p)
  },
  sf(x, { n, p }) {
    const k = Math.floor(x)
    if (k < 0) return 1
    if (k >= n) return 0
    if (p === 0) return 0
    if (p === 1) return 1
    return betaIComplement(n - k, k + 1, 1 - p)
  },

  support: ({ n }) => ({ min: 0, max: n }),
  plotRange({ n, p }) {
    return integerWindow(n * p, Math.sqrt(n * p * (1 - p)), 0, n, Math.min(n, 4))
  },

  stats({ n, p }) {
    const q = 1 - p
    const variance = n * p * q
    const degenerate = variance === 0
    const undefinedNote = 'Undefined when the variance is 0 (n = 0, p = 0, or p = 1).'
    const m = (n + 1) * p
    let mode
    if (p === 1) mode = { value: n }
    else if (p === 0) mode = { value: 0 }
    else if (Number.isInteger(m)) {
      mode = { value: m - 1, display: `${m - 1} and ${m}`, note: 'Two neighbouring values are equally likely.' }
    } else mode = { value: Math.floor(m) }
    return {
      mean: { value: n * p },
      variance: { value: variance },
      stdDev: { value: Math.sqrt(variance) },
      mode,
      skewness: degenerate ? { value: null, note: undefinedNote } : { value: (1 - 2 * p) / Math.sqrt(variance) },
      kurtosis: degenerate
        ? { value: null, note: undefinedNote }
        : { value: (1 - 6 * p * q) / variance },
    }
  },
}
