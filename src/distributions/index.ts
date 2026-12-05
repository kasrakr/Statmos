import type { Distribution, DistributionKind } from './types'
import { bernoulli } from './bernoulli'
import { binomial } from './binomial'
import { poisson } from './poisson'
import { normal } from './normal'
import { uniform } from './uniform'
import { exponential } from './exponential'

/**
 * Registry of every distribution StatLab offers. To add one, create a file that
 * implements `Distribution` and append it here; the sidebar, parameter panel,
 * charts, statistics and calculator all read from this list.
 */
export const distributions: Distribution[] = [
  bernoulli,
  binomial,
  poisson,
  normal,
  uniform,
  exponential,
]

export const categories: { kind: DistributionKind; title: string }[] = [
  { kind: 'discrete', title: 'Discrete distributions' },
  { kind: 'continuous', title: 'Continuous distributions' },
]

export function getDistribution(id: string): Distribution {
  return distributions.find((d) => d.id === id) ?? distributions[0]
}

export type { Distribution, DistributionKind, Params } from './types'
