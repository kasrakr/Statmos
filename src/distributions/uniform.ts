import type { Distribution } from './types'
import { collect, finiteError } from './validation'

export const uniform: Distribution = {
  id: 'uniform',
  name: 'Uniform',
  kind: 'continuous',
  notation: 'Uniform(a, b)',
  description:
    'Every value between a lower bound a and an upper bound b is equally likely; nothing outside has any density.',
  formulas: [
    { label: 'PDF', expr: 'f(x) = 1 / (b − a) for a ≤ x ≤ b;  0 otherwise' },
    { label: 'CDF', expr: 'F(x) = 0 for x < a;  (x − a) / (b − a) for a ≤ x ≤ b;  1 for x > b' },
  ],
  params: [
    {
      key: 'a',
      symbol: 'a',
      label: 'Lower bound',
      description: 'The smallest possible value. Must be less than b.',
      defaultValue: 0,
      step: 1,
    },
    {
      key: 'b',
      symbol: 'b',
      label: 'Upper bound',
      description: 'The largest possible value. Must be greater than a.',
      defaultValue: 10,
      step: 1,
    },
  ],
  validate: ({ a, b }) =>
    collect({
      a: finiteError(a, 'a'),
      b:
        finiteError(b, 'b') ??
        (Number.isFinite(a) && a >= b ? 'Upper bound b must be greater than lower bound a.' : undefined),
    }),

  density(x, { a, b }) {
    return x >= a && x <= b ? 1 / (b - a) : 0
  },
  cdf(x, { a, b }) {
    if (x <= a) return 0
    if (x >= b) return 1
    return (x - a) / (b - a)
  },
  sf(x, { a, b }) {
    if (x <= a) return 1
    if (x >= b) return 0
    return (b - x) / (b - a)
  },

  support: () => ({ min: Number.NEGATIVE_INFINITY, max: Number.POSITIVE_INFINITY }),
  plotRange({ a, b }) {
    const pad = (b - a) * 0.2
    return { min: a - pad, max: b + pad }
  },
  discontinuities: ({ a, b }) => [a, b],

  stats({ a, b }) {
    const w = b - a
    return {
      mean: { value: (a + b) / 2 },
      variance: { value: (w * w) / 12 },
      stdDev: { value: w / Math.sqrt(12) },
      mode: {
        value: null,
        display: 'Any value in [a, b]',
        note: 'The density is flat, so every value between a and b is a mode.',
      },
      skewness: { value: 0 },
      kurtosis: { value: -1.2 },
    }
  },
}
