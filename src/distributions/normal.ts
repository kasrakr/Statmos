import type { Distribution } from './types'
import { stdNormalCdf, stdNormalSf } from '../lib/specfn'
import { collect, finiteError, positiveError } from './validation'

export const normal: Distribution = {
  id: 'normal',
  name: 'Normal',
  kind: 'continuous',
  notation: 'Normal(μ, σ)',
  description:
    'The bell curve: values cluster symmetrically around the mean μ, with spread set by the standard deviation σ.',
  formulas: [
    { label: 'PDF', expr: 'f(x) = 1 / (σ√(2π)) · e^(−(x − μ)² / (2σ²))' },
    { label: 'CDF', expr: 'F(x) = ½ [1 + erf((x − μ) / (σ√2))]' },
  ],
  params: [
    {
      key: 'mu',
      symbol: 'μ',
      label: 'Mean',
      description: 'The centre of the distribution, where the density peaks.',
      defaultValue: 0,
      step: 0.5,
    },
    {
      key: 'sigma',
      symbol: 'σ',
      label: 'Standard deviation',
      description: 'How spread out the values are. Must be greater than 0.',
      defaultValue: 1,
      step: 0.25,
    },
  ],
  validate: ({ mu, sigma }) =>
    collect({ mu: finiteError(mu, 'μ'), sigma: positiveError(sigma, 'σ') }),

  density(x, { mu, sigma }) {
    const z = (x - mu) / sigma
    return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
  },
  cdf: (x, { mu, sigma }) => stdNormalCdf((x - mu) / sigma),
  sf: (x, { mu, sigma }) => stdNormalSf((x - mu) / sigma),

  support: () => ({ min: Number.NEGATIVE_INFINITY, max: Number.POSITIVE_INFINITY }),
  plotRange: ({ mu, sigma }) => ({ min: mu - 4.5 * sigma, max: mu + 4.5 * sigma }),

  stats({ mu, sigma }) {
    return {
      mean: { value: mu },
      variance: { value: sigma * sigma },
      stdDev: { value: sigma },
      mode: { value: mu },
      skewness: { value: 0 },
      kurtosis: { value: 0 },
    }
  },
}
