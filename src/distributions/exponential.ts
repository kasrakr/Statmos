import type { Distribution } from './types'
import { collect, positiveError } from './validation'

export const exponential: Distribution = {
  id: 'exponential',
  name: 'Exponential',
  kind: 'continuous',
  notation: 'Exponential(λ)',
  description:
    'The waiting time until the next event when events happen at a constant average rate λ. Always non-negative and memoryless.',
  formulas: [
    { label: 'PDF', expr: 'f(x) = λ e^(−λx) for x ≥ 0;  0 for x < 0' },
    { label: 'CDF', expr: 'F(x) = 1 − e^(−λx) for x ≥ 0;  0 for x < 0' },
  ],
  params: [
    {
      key: 'lambda',
      symbol: 'λ',
      label: 'Rate',
      description: 'Average number of events per unit of time. The mean wait is 1/λ.',
      defaultValue: 1,
      step: 0.25,
    },
  ],
  validate: ({ lambda }) => collect({ lambda: positiveError(lambda, 'λ') }),

  density(x, { lambda }) {
    return x < 0 ? 0 : lambda * Math.exp(-lambda * x)
  },
  cdf(x, { lambda }) {
    return x <= 0 ? 0 : -Math.expm1(-lambda * x)
  },
  sf(x, { lambda }) {
    return x <= 0 ? 1 : Math.exp(-lambda * x)
  },

  support: () => ({ min: 0, max: Number.POSITIVE_INFINITY }),
  plotRange({ lambda }) {
    const max = 6 / lambda
    return { min: -max * 0.04, max }
  },
  discontinuities: () => [0],

  stats({ lambda }) {
    return {
      mean: { value: 1 / lambda },
      variance: { value: 1 / (lambda * lambda) },
      stdDev: { value: 1 / lambda },
      mode: { value: 0, note: 'The density is highest at x = 0 and decreases from there.' },
      skewness: { value: 2 },
      kurtosis: { value: 6 },
    }
  },
}
