import type { Distribution } from './types'
import { gammaP, gammaQ, logFactorial } from '../lib/specfn'
import { collect, integerWindow, positiveError } from './validation'

export const MAX_POISSON_LAMBDA = 2000

export const poisson: Distribution = {
  id: 'poisson',
  name: 'Poisson',
  kind: 'discrete',
  notation: 'Poisson(λ)',
  description:
    'The number of events in a fixed interval when events occur independently at a constant average rate λ.',
  formulas: [
    { label: 'PMF', expr: 'P(X = k) = λᵏ e⁻λ / k!,  k = 0, 1, 2, …' },
    { label: 'CDF', expr: 'F(x) = Σ P(X = k) for k ≤ ⌊x⌋  =  Q(⌊x⌋ + 1, λ)' },
  ],
  params: [
    {
      key: 'lambda',
      symbol: 'λ',
      label: 'Average rate',
      description: 'Expected number of events per interval. Also the mean and variance.',
      defaultValue: 4,
      step: 0.5,
      max: MAX_POISSON_LAMBDA,
    },
  ],
  validate: ({ lambda }) =>
    collect({
      lambda:
        positiveError(lambda, 'λ') ??
        (lambda > MAX_POISSON_LAMBDA
          ? `StatLab supports λ up to ${MAX_POISSON_LAMBDA.toLocaleString('en-US')} so the chart stays readable.`
          : undefined),
    }),

  density(x, { lambda }) {
    if (!Number.isInteger(x) || x < 0) return 0
    return Math.exp(x * Math.log(lambda) - lambda - logFactorial(x))
  },
  cdf(x, { lambda }) {
    const k = Math.floor(x)
    if (k < 0) return 0
    return gammaQ(k + 1, lambda)
  },
  sf(x, { lambda }) {
    const k = Math.floor(x)
    if (k < 0) return 1
    return gammaP(k + 1, lambda)
  },

  support: () => ({ min: 0, max: Number.POSITIVE_INFINITY }),
  plotRange({ lambda }) {
    const w = integerWindow(lambda, Math.sqrt(lambda), 0, Number.POSITIVE_INFINITY, 6)
    return { min: w.min, max: w.max + 2 }
  },

  stats({ lambda }) {
    let mode
    if (Number.isInteger(lambda)) {
      mode = { value: lambda - 1, display: `${lambda - 1} and ${lambda}`, note: 'λ is a whole number, so two neighbouring values tie.' }
    } else mode = { value: Math.floor(lambda) }
    return {
      mean: { value: lambda },
      variance: { value: lambda },
      stdDev: { value: Math.sqrt(lambda) },
      mode,
      skewness: { value: 1 / Math.sqrt(lambda) },
      kurtosis: { value: 1 / lambda },
    }
  },
}
