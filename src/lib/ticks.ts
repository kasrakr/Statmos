/** A round step size (1, 2 or 5 × 10^k) close to `raw`. */
export function niceStep(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1
  const pow = 10 ** Math.floor(Math.log10(raw))
  const f = raw / pow
  return pow * (f >= 5 ? 5 : f >= 2 ? 2 : 1)
}

/** Evenly spaced round tick positions inside [min, max]. */
export function niceTicks(min: number, max: number, target = 6, integer = false): number[] {
  const span = max - min
  if (!(span > 0)) return [min]
  let step = niceStep(span / target)
  if (integer) step = Math.max(1, Math.round(step))
  const first = Math.ceil(min / step - 1e-9)
  const ticks: number[] = []
  for (let i = first; i * step <= max + step * 1e-9; i++) ticks.push(Number((i * step).toPrecision(12)))
  return ticks
}
