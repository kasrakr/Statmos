/** Formats a number for display with up to `digits` significant digits. */
export function fmt(x: number, digits = 6): string {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const ax = Math.abs(x)
  if (Number.isInteger(x) && ax < 1e12) return String(x)
  if (ax >= 1e9 || ax < 1e-4) return x.toExponential(Math.max(digits - 3, 1)).replace(/\.?0+e/, 'e')
  const s = x.toPrecision(digits)
  if (s.includes('e')) return x.toExponential(Math.max(digits - 3, 1)).replace(/\.?0+e/, 'e')
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s
}

/** Clamps a probability into [0, 1], removing floating-point noise at the ends. */
export function clampProb(p: number): number {
  if (!(p > 0)) return 0
  if (p > 1) return 1
  return p
}

/** Formats a probability with 6 decimals, switching to scientific notation for tiny values. */
export function fmtProb(p: number): string {
  const v = clampProb(p)
  if (v === 0) return '0'
  if (v === 1) return '1'
  if (v < 1e-4) return v.toExponential(4)
  return v.toFixed(6)
}

export function fmtPercent(p: number): string {
  const v = clampProb(p) * 100
  if (v === 0) return '0%'
  if (v === 100) return '100%'
  if (v < 0.001) return '<0.001%'
  return `${v.toFixed(v < 1 ? 4 : 3).replace(/\.?0+$/, '')}%`
}
