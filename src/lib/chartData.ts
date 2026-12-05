import type { Distribution, Params } from '../distributions'
import { inRegion, type Region } from './probability'

export interface DiscretePoint {
  x: number
  pmf: number
  cdf: number
  highlighted: boolean
}

export interface CdfStepPoint {
  x: number
  cdf: number
}

export interface ContinuousPoint {
  x: number
  pdf: number
  cdf: number
  /** Density inside the highlighted region, otherwise null. */
  region: number | null
}

const safe = (v: number) => (Number.isFinite(v) ? v : 0)

export interface DiscreteChartData {
  bars: DiscretePoint[]
  steps: CdfStepPoint[]
  min: number
  max: number
  maxPmf: number
}

export function buildDiscreteData(dist: Distribution, p: Params, region: Region | null): DiscreteChartData {
  const { min, max } = dist.plotRange(p)
  const bars: DiscretePoint[] = []
  let maxPmf = 0
  for (let k = min; k <= max; k++) {
    const pmf = safe(dist.density(k, p))
    maxPmf = Math.max(maxPmf, pmf)
    bars.push({ x: k, pmf, cdf: safe(dist.cdf(k, p)), highlighted: inRegion(k, region) })
  }
  // Step data starts one step to the left so the CDF's starting level is drawn,
  // and ends one step to the right so the last step has a visible run.
  const steps: CdfStepPoint[] = []
  for (let k = min - 1; k <= max + 1; k++) steps.push({ x: k, cdf: safe(dist.cdf(k, p)) })
  return { bars, steps, min, max, maxPmf }
}

export interface ContinuousChartData {
  points: ContinuousPoint[]
  min: number
  max: number
  maxPdf: number
}

const SAMPLES = 400

export function buildContinuousData(dist: Distribution, p: Params, region: Region | null): ContinuousChartData {
  const { min, max } = dist.plotRange(p)
  const span = max - min
  const eps = span * 1e-9

  const xs = new Set<number>()
  for (let i = 0; i <= SAMPLES; i++) xs.add(min + (span * i) / SAMPLES)
  // Sample either side of every jump so vertical edges are drawn.
  for (const d of dist.discontinuities?.(p) ?? []) {
    if (d >= min && d <= max) {
      xs.add(d)
      xs.add(d - eps)
      xs.add(d + eps)
    }
  }
  // Sample exactly on the boundaries of the highlighted region.
  if (region) {
    for (const edge of [region.from, region.to]) {
      if (Number.isFinite(edge) && edge >= min && edge <= max) xs.add(edge)
    }
  }

  let maxPdf = 0
  const points = [...xs]
    .sort((a, b) => a - b)
    .map((x): ContinuousPoint => {
      const pdf = safe(dist.density(x, p))
      maxPdf = Math.max(maxPdf, pdf)
      return { x, pdf, cdf: safe(dist.cdf(x, p)), region: inRegion(x, region) ? pdf : null }
    })
  return { points, min, max, maxPdf }
}
