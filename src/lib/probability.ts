import type { Distribution, Params } from '../distributions'
import { fmt } from './format'

export type Operator = 'eq' | 'lt' | 'le' | 'gt' | 'ge' | 'between'

export interface CalcInput {
  op: Operator
  x: number
  a: number
  b: number
}

/** The part of the x-axis whose probability is being calculated (for chart highlighting). */
export interface Region {
  from: number
  to: number
  fromInclusive: boolean
  toInclusive: boolean
}

export interface CalcResult {
  probability: number
  /** e.g. "P(X ≤ 3)" */
  expression: string
  /** Plain-language note about how the value was obtained. */
  explanation: string
  region: Region | null
  /** Extra line shown for P(X = x) on continuous distributions. */
  densityNote?: string
}

export type CalcOutcome = { ok: true; result: CalcResult } | { ok: false; error: string }

export const operatorOptions: { value: Operator; label: string }[] = [
  { value: 'eq', label: 'P(X = x)' },
  { value: 'lt', label: 'P(X < x)' },
  { value: 'le', label: 'P(X ≤ x)' },
  { value: 'gt', label: 'P(X > x)' },
  { value: 'ge', label: 'P(X ≥ x)' },
  { value: 'between', label: 'P(a ≤ X ≤ b)' },
]

/** Difference of two CDF values, switching to survival functions in the upper tail to avoid cancellation. */
function intervalProbability(dist: Distribution, p: Params, lo: number, hi: number): number {
  if (dist.cdf(lo, p) > 0.5) return dist.sf(lo, p) - dist.sf(hi, p)
  return dist.cdf(hi, p) - dist.cdf(lo, p)
}

export function calculate(dist: Distribution, p: Params, input: CalcInput): CalcOutcome {
  const { op, x, a, b } = input
  if (op === 'between') {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, error: 'Enter numbers for both a and b.' }
    if (a > b) return { ok: false, error: 'a must be less than or equal to b.' }
  } else if (!Number.isFinite(x)) {
    return { ok: false, error: 'Enter a number for x.' }
  }

  return dist.kind === 'discrete' ? calculateDiscrete(dist, p, input) : calculateContinuous(dist, p, input)
}

function calculateDiscrete(dist: Distribution, p: Params, { op, x, a, b }: CalcInput): CalcOutcome {
  const sup = dist.support(p)
  const X = fmt(x)
  const whole = Number.isInteger(x)

  switch (op) {
    case 'eq': {
      const inSupport = whole && x >= sup.min && x <= sup.max
      const probability = inSupport ? dist.density(x, p) : 0
      return {
        ok: true,
        result: {
          probability,
          expression: `P(X = ${X})`,
          explanation: !whole
            ? `X only takes whole-number values, so P(X = ${X}) is 0.`
            : !inSupport
              ? `${X} is outside the possible values of X, so the probability is 0.`
              : `Read directly from the PMF: P(X = ${X}).`,
          region: whole ? { from: x, to: x, fromInclusive: true, toInclusive: true } : null,
        },
      }
    }
    case 'le': {
      const k = Math.floor(x)
      return {
        ok: true,
        result: {
          probability: dist.cdf(x, p),
          expression: `P(X ≤ ${X})`,
          explanation: whole
            ? `Cumulative probability: F(${X}).`
            : `X is a whole number, so P(X ≤ ${X}) = P(X ≤ ${k}) = F(${k}).`,
          region: { from: -Infinity, to: x, fromInclusive: false, toInclusive: true },
        },
      }
    }
    case 'lt': {
      const k = Math.ceil(x) - 1
      return {
        ok: true,
        result: {
          probability: dist.cdf(k, p),
          expression: `P(X < ${X})`,
          explanation: `For whole numbers, X < ${X} means X ≤ ${k}, so the answer is F(${k}).`,
          region: { from: -Infinity, to: x, fromInclusive: false, toInclusive: false },
        },
      }
    }
    case 'gt': {
      const k = Math.floor(x)
      return {
        ok: true,
        result: {
          probability: dist.sf(x, p),
          expression: `P(X > ${X})`,
          explanation: `Complement of the CDF: 1 − F(${k}).`,
          region: { from: x, to: Infinity, fromInclusive: false, toInclusive: false },
        },
      }
    }
    case 'ge': {
      const k = Math.ceil(x) - 1
      return {
        ok: true,
        result: {
          probability: dist.sf(k, p),
          expression: `P(X ≥ ${X})`,
          explanation: `For whole numbers, X ≥ ${X} means X > ${k}, so the answer is 1 − F(${k}).`,
          region: { from: x, to: Infinity, fromInclusive: true, toInclusive: false },
        },
      }
    }
    case 'between': {
      const lo = Math.ceil(a)
      const hi = Math.floor(b)
      const A = fmt(a)
      const B = fmt(b)
      const empty = hi < lo
      const probability = empty ? 0 : intervalProbability(dist, p, lo - 1, hi)
      return {
        ok: true,
        result: {
          probability,
          expression: `P(${A} ≤ X ≤ ${B})`,
          explanation: empty
            ? `No whole number lies between ${A} and ${B}, so the probability is 0.`
            : `Both ends are included: F(${hi}) − F(${lo - 1}).`,
          region: empty ? null : { from: a, to: b, fromInclusive: true, toInclusive: true },
        },
      }
    }
  }
}

function calculateContinuous(dist: Distribution, p: Params, { op, x, a, b }: CalcInput): CalcOutcome {
  const X = fmt(x)
  switch (op) {
    case 'eq':
      return {
        ok: true,
        result: {
          probability: 0,
          expression: `P(X = ${X})`,
          explanation:
            'For a continuous distribution every single point has probability 0. Probability comes from areas under the curve, which need an interval.',
          densityNote: `The density at x = ${X} is f(${X}) = ${fmt(dist.density(x, p))}. A density is not a probability.`,
          region: null,
        },
      }
    case 'le':
    case 'lt':
      return {
        ok: true,
        result: {
          probability: dist.cdf(x, p),
          expression: op === 'le' ? `P(X ≤ ${X})` : `P(X < ${X})`,
          explanation:
            op === 'le'
              ? `Area under the PDF to the left of ${X}, which is the CDF value F(${X}).`
              : `A single point has no probability, so P(X < ${X}) equals P(X ≤ ${X}) = F(${X}).`,
          region: { from: -Infinity, to: x, fromInclusive: false, toInclusive: op === 'le' },
        },
      }
    case 'gt':
    case 'ge':
      return {
        ok: true,
        result: {
          probability: dist.sf(x, p),
          expression: op === 'gt' ? `P(X > ${X})` : `P(X ≥ ${X})`,
          explanation:
            op === 'gt'
              ? `Area to the right of ${X}: 1 − F(${X}).`
              : `A single point has no probability, so P(X ≥ ${X}) equals P(X > ${X}) = 1 − F(${X}).`,
          region: { from: x, to: Infinity, fromInclusive: op === 'ge', toInclusive: false },
        },
      }
    case 'between': {
      const A = fmt(a)
      const B = fmt(b)
      return {
        ok: true,
        result: {
          probability: intervalProbability(dist, p, a, b),
          expression: `P(${A} ≤ X ≤ ${B})`,
          explanation: `Area between ${A} and ${B}: F(${B}) − F(${A}).`,
          region: { from: a, to: b, fromInclusive: true, toInclusive: true },
        },
      }
    }
  }
}

/** Whether x lies in a region (used for highlighting). */
export function inRegion(x: number, r: Region | null): boolean {
  if (!r) return false
  const aboveFrom = r.fromInclusive ? x >= r.from : x > r.from
  const belowTo = r.toInclusive ? x <= r.to : x < r.to
  return aboveFrom && belowTo
}
