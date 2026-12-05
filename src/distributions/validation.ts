const isNum = (v: number) => Number.isFinite(v)

export function probabilityError(v: number, name: string): string | undefined {
  if (!isNum(v)) return `Enter a number for ${name}.`
  if (v < 0 || v > 1) return `${name} is a probability, so it must be between 0 and 1.`
  return undefined
}

export function positiveError(v: number, name: string): string | undefined {
  if (!isNum(v)) return `Enter a number for ${name}.`
  if (v <= 0) return `${name} must be greater than 0.`
  return undefined
}

export function finiteError(v: number, name: string): string | undefined {
  if (!isNum(v)) return `Enter a number for ${name}.`
  return undefined
}

/** Drops undefined entries so callers can test `Object.keys(errors).length`. */
export function collect(entries: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(entries)) if (v) out[k] = v
  return out
}

/** Visible integer window around a discrete distribution's bulk. */
export function integerWindow(
  mean: number,
  sd: number,
  supportMin: number,
  supportMax: number,
  minSpan: number,
): { min: number; max: number } {
  let lo = Math.max(supportMin, Math.floor(mean - 5 * sd - 1))
  let hi = Math.min(supportMax, Math.ceil(mean + 5 * sd + 1))
  if (hi - lo < minSpan) hi = Math.min(supportMax, lo + minSpan)
  if (hi - lo < minSpan) lo = Math.max(supportMin, hi - minSpan)
  return { min: lo, max: hi }
}
