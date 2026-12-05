export type DistributionKind = 'discrete' | 'continuous'

/** Numeric parameter values keyed by ParamDef.key. NaN means "not a valid number". */
export type Params = Record<string, number>

export interface ParamDef {
  key: string
  /** Short symbol shown in the input, e.g. "μ". */
  symbol: string
  label: string
  /** One-line explanation of what the parameter represents. */
  description: string
  defaultValue: number
  step: number
  /** Optional bounds used by the stepper buttons (validation is separate). */
  min?: number
  max?: number
}

/** A statistic that may be undefined for some parameter values. */
export interface StatValue {
  /** Numeric value, or null when the statistic is undefined. */
  value: number | null
  /** Overrides the formatted number (used for multi-valued or interval modes). */
  display?: string
  /** Why the statistic is undefined, or a clarifying note. */
  note?: string
}

export interface DistributionStats {
  mean: StatValue
  variance: StatValue
  stdDev: StatValue
  mode: StatValue
  skewness: StatValue
  /** Excess kurtosis (kurtosis minus 3, so the normal distribution is 0). */
  kurtosis: StatValue
}

export interface Formula {
  label: string
  expr: string
}

export interface Distribution {
  id: string
  name: string
  kind: DistributionKind
  /** Compact notation shown next to the name, e.g. "B(n, p)". */
  notation: string
  description: string
  formulas: Formula[]
  params: ParamDef[]
  /** Returns an error message per invalid parameter key. Empty object means valid. */
  validate(values: Params): Record<string, string>

  /** PMF for discrete distributions, PDF for continuous ones. */
  density(x: number, p: Params): number
  /** P(X <= x). */
  cdf(x: number, p: Params): number
  /** P(X > x), computed without cancellation in the upper tail. */
  sf(x: number, p: Params): number

  /** Inclusive integer support. Only meaningful for discrete distributions. */
  support(p: Params): { min: number; max: number }
  /** Default x-range to plot. */
  plotRange(p: Params): { min: number; max: number }
  /** x positions where a continuous density jumps (drawn as vertical edges). */
  discontinuities?(p: Params): number[]

  stats(p: Params): DistributionStats
}
