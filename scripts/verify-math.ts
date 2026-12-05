/**
 * Independent verification of Statmos's mathematics. Run with: npm test
 *
 * 1. Textbook values worked out by hand.
 * 2. Agreement with jStat (dev dependency only; not shipped in the app).
 * 3. Internal consistency: PMFs sum to 1, CDF equals the running PMF sum,
 *    CDF + survival = 1.
 * 4. Mean, variance, skewness and kurtosis recomputed by brute-force summation
 *    (discrete) or numerical integration (continuous) and compared with the
 *    closed-form values shown in the app.
 * 5. Probability calculator against brute-force sums and CDF differences.
 * 6. Validation rules and chart data free of NaN / Infinity.
 */
import jStatModule from 'jstat'
import { distributions, getDistribution } from '../src/distributions'
import type { Distribution, Params } from '../src/distributions'
import { calculate } from '../src/lib/probability'
import { buildContinuousData, buildDiscreteData } from '../src/lib/chartData'

const jStat: any = (jStatModule as any).jStat ?? jStatModule

let passed = 0
let failed = 0
function check(name: string, ok: boolean, detail = '') {
  if (ok) passed++
  else {
    failed++
    console.log(`  FAIL  ${name} ${detail}`)
  }
}
function close(name: string, got: number, want: number, relTol = 1e-9, absTol = 1e-14) {
  const ok = Math.abs(got - want) <= Math.max(absTol, relTol * Math.abs(want))
  check(name, ok, `got ${got}, want ${want}`)
}
const by = (id: string) => getDistribution(id)
const P = (o: Params) => o

console.log('1. Textbook values')
close('Binomial(10,.5) P(X=5)', by('binomial').density(5, P({ n: 10, p: 0.5 })), 252 / 1024)
close('Binomial(10,.5) P(X<=3)', by('binomial').cdf(3, P({ n: 10, p: 0.5 })), (1 + 10 + 45 + 120) / 1024)
close('Binomial(4,.5) P(X>=3)', by('binomial').sf(2, P({ n: 4, p: 0.5 })), 5 / 16)
close('Bernoulli(.3) P(X=1)', by('bernoulli').density(1, P({ p: 0.3 })), 0.3)
close('Bernoulli(.3) F(0.5)', by('bernoulli').cdf(0.5, P({ p: 0.3 })), 0.7)
close('Poisson(3) P(X=2)', by('poisson').density(2, P({ lambda: 3 })), (9 / 2) * Math.exp(-3))
close('Poisson(3) P(X<=2)', by('poisson').cdf(2, P({ lambda: 3 })), Math.exp(-3) * (1 + 3 + 4.5))
close('Poisson(1) P(X=0)', by('poisson').density(0, P({ lambda: 1 })), Math.exp(-1))
close('Normal Phi(0)', by('normal').cdf(0, P({ mu: 0, sigma: 1 })), 0.5)
close('Normal Phi(1.96)', by('normal').cdf(1.96, P({ mu: 0, sigma: 1 })), 0.9750021048517795)
close('Normal Phi(1)-Phi(-1)', by('normal').cdf(1, P({ mu: 0, sigma: 1 })) - by('normal').cdf(-1, P({ mu: 0, sigma: 1 })), 0.6826894921370859)
close('Normal pdf(0)', by('normal').density(0, P({ mu: 0, sigma: 1 })), 1 / Math.sqrt(2 * Math.PI))
close('Normal Phi(-8) tail', by('normal').cdf(-8, P({ mu: 0, sigma: 1 })), 6.220960574271785e-16, 1e-9)
close('Uniform(2,6) F(3)', by('uniform').cdf(3, P({ a: 2, b: 6 })), 0.25)
close('Uniform(2,6) pdf', by('uniform').density(4, P({ a: 2, b: 6 })), 0.25)
close('Exponential(2) F(1)', by('exponential').cdf(1, P({ lambda: 2 })), 1 - Math.exp(-2))
close('Exponential(2) pdf(0)', by('exponential').density(0, P({ lambda: 2 })), 2)

console.log('2. Agreement with jStat')
const rnd = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296 })()
for (let t = 0; t < 40; t++) {
  const n = Math.floor(rnd() * 400) + 1, p = rnd() * 0.98 + 0.01
  const bp = P({ n, p })
  for (const k of [0, 1, Math.floor(n * p), Math.floor(n / 2), n - 1, n]) {
    close(`binom pmf n=${n} p=${p.toFixed(3)} k=${k}`, by('binomial').density(k, bp), jStat.binomial.pdf(k, n, p), 1e-8, 1e-15)
    // jStat's binomial CDF is rounded to 10 decimals, so compare it loosely and
    // compare tightly against the sum of jStat's full-precision PMF instead.
    close(`binom cdf n=${n} p=${p.toFixed(3)} k=${k} (vs jStat, rounded)`, by('binomial').cdf(k, bp), jStat.binomial.cdf(k, n, p), 1e-8, 1.5e-10)
    let jsum = 0
    for (let j = 0; j <= k; j++) jsum += jStat.binomial.pdf(j, n, p)
    close(`binom cdf n=${n} p=${p.toFixed(3)} k=${k} (vs jStat pmf sum)`, by('binomial').cdf(k, bp), jsum, 1e-8, 1e-14)
  }
  const lambda = rnd() * 60 + 0.05
  const pp = P({ lambda })
  for (const k of [0, 1, 3, Math.floor(lambda), Math.floor(lambda) + 5, Math.floor(lambda * 2) + 3]) {
    close(`pois pmf λ=${lambda.toFixed(3)} k=${k}`, by('poisson').density(k, pp), jStat.poisson.pdf(k, lambda), 1e-8, 1e-15)
    close(`pois cdf λ=${lambda.toFixed(3)} k=${k}`, by('poisson').cdf(k, pp), jStat.poisson.cdf(k, lambda), 1e-8, 1e-12)
  }
  const mu = (rnd() - 0.5) * 100, sigma = rnd() * 20 + 0.1
  const np = P({ mu, sigma })
  for (const z of [-4, -2.2, -1, 0, 0.3, 1.7, 3.5]) {
    const x = mu + z * sigma
    close(`normal pdf z=${z}`, by('normal').density(x, np), jStat.normal.pdf(x, mu, sigma), 1e-9, 1e-15)
    close(`normal cdf z=${z}`, by('normal').cdf(x, np), jStat.normal.cdf(x, mu, sigma), 1e-8, 1e-12)
  }
  const a = (rnd() - 0.5) * 50, b = a + rnd() * 30 + 0.01
  const up = P({ a, b })
  for (const x of [a - 1, a, (a + b) / 2, b, b + 1]) {
    close('uniform pdf', by('uniform').density(x, up), jStat.uniform.pdf(x, a, b), 1e-12, 1e-15)
    close('uniform cdf', by('uniform').cdf(x, up), jStat.uniform.cdf(x, a, b), 1e-12, 1e-15)
  }
  const rate = rnd() * 5 + 0.01
  const ep = P({ lambda: rate })
  for (const x of [-1, 0, 0.5 / rate, 1 / rate, 4 / rate]) {
    close('exp pdf', by('exponential').density(x, ep), jStat.exponential.pdf(x, rate), 1e-12, 1e-15)
    close('exp cdf', by('exponential').cdf(x, ep), jStat.exponential.cdf(x, rate), 1e-12, 1e-15)
  }
}

console.log('3. Internal consistency and 4. moments by brute force')
interface Case { id: string; params: Params }
const cases: Case[] = [
  { id: 'bernoulli', params: { p: 0.3 } }, { id: 'bernoulli', params: { p: 0.5 } }, { id: 'bernoulli', params: { p: 0.9 } },
  { id: 'binomial', params: { n: 20, p: 0.4 } }, { id: 'binomial', params: { n: 1, p: 0.5 } },
  { id: 'binomial', params: { n: 500, p: 0.02 } }, { id: 'binomial', params: { n: 3000, p: 0.7 } },
  { id: 'poisson', params: { lambda: 0.2 } }, { id: 'poisson', params: { lambda: 4 } },
  { id: 'poisson', params: { lambda: 37.5 } }, { id: 'poisson', params: { lambda: 1500 } },
  { id: 'normal', params: { mu: 0, sigma: 1 } }, { id: 'normal', params: { mu: -12, sigma: 0.05 } },
  { id: 'uniform', params: { a: 0, b: 10 } }, { id: 'uniform', params: { a: -3.5, b: 2.1 } },
  { id: 'exponential', params: { lambda: 1 } }, { id: 'exponential', params: { lambda: 0.05 } },
  { id: 'exponential', params: { lambda: 40 } },
]

function moments(m: number[], w: number[]) {
  const mean = m.reduce((s, x, i) => s + x * w[i], 0)
  const c = (k: number) => m.reduce((s, x, i) => s + (x - mean) ** k * w[i], 0)
  const v = c(2)
  return { mean, variance: v, skew: c(3) / v ** 1.5, exKurt: c(4) / (v * v) - 3 }
}

for (const { id, params } of cases) {
  const d = by(id)
  const tag = `${d.name} ${JSON.stringify(params)}`
  check(`${tag} validates`, Object.keys(d.validate(params)).length === 0)
  const st = d.stats(params)
  let mm: ReturnType<typeof moments>
  if (d.kind === 'discrete') {
    const sup = d.support(params)
    const hi = Number.isFinite(sup.max) ? sup.max : Math.ceil(params.lambda + 40 * Math.sqrt(params.lambda) + 60)
    const xs: number[] = [], ws: number[] = []
    let run = 0
    for (let k = sup.min; k <= hi; k++) {
      const pk = d.density(k, params)
      xs.push(k); ws.push(pk)
      run += pk
      close(`${tag} cdf(${k}) = running pmf sum`, d.cdf(k, params), run, 1e-8, 1e-11)
      close(`${tag} cdf+sf(${k}) = 1`, d.cdf(k, params) + d.sf(k, params), 1, 1e-12)
    }
    close(`${tag} pmf sums to 1`, run, 1, 1e-9)
    mm = moments(xs, ws)
    // mode: no value has a larger pmf than the reported mode
    const best = Math.max(...ws)
    const reported = st.mode.value as number
    close(`${tag} mode attains max pmf`, d.density(reported, params), best, 1e-9, 1e-15)
  } else {
    const r = d.plotRange(params)
    const sd = Math.sqrt(st.variance.value as number)
    const mean = st.mean.value as number
    let lo = mean - 40 * sd, hi = mean + 40 * sd
    if (id === 'uniform') { lo = params.a; hi = params.b }
    if (id === 'exponential') { lo = 0; hi = 60 / params.lambda }
    void r
    // Composite Simpson on the support, with many panels for accuracy.
    const N = 200000
    const h = (hi - lo) / N
    const xs: number[] = [], ws: number[] = []
    for (let i = 0; i <= N; i++) {
      const x = lo + i * h
      const w = (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * h / 3
      xs.push(x); ws.push(d.density(x, params) * w)
    }
    const total = ws.reduce((s, x) => s + x, 0)
    close(`${tag} pdf integrates to 1`, total, 1, 1e-7)
    mm = moments(xs, ws.map((w) => w / total))
    // CDF is the integral of the PDF
    const mid = (lo + hi) / 2
    let acc = 0
    const M = 20000, hh = (mid - lo) / M
    for (let i = 0; i <= M; i++) acc += d.density(lo + i * hh, params) * (i === 0 || i === M ? 1 : i % 2 ? 4 : 2) * hh / 3
    close(`${tag} cdf(mid) = integral of pdf`, d.cdf(mid, params), acc, 1e-6, 1e-9)
    close(`${tag} cdf+sf = 1`, d.cdf(mid, params) + d.sf(mid, params), 1, 1e-12)
    const mode = st.mode.value
    if (mode !== null) {
      const dm = d.density(mode, params)
      check(`${tag} mode has maximal density`, [0.3, 0.6, 0.9, 1.1].every((f) => d.density(mode + f * sd, params) <= dm + 1e-12))
    }
  }
  const tol = d.kind === 'continuous' ? 1e-6 : 1e-8
  close(`${tag} mean`, st.mean.value as number, mm.mean, tol, 1e-9)
  close(`${tag} variance`, st.variance.value as number, mm.variance, tol, 1e-9)
  close(`${tag} std dev`, st.stdDev.value as number, Math.sqrt(mm.variance), tol, 1e-9)
  if (st.skewness.value !== null) close(`${tag} skewness`, st.skewness.value, mm.skew, 1e-5, 1e-7)
  if (st.kurtosis.value !== null) close(`${tag} excess kurtosis`, st.kurtosis.value, mm.exKurt, 1e-5, 1e-6)
}

console.log('   undefined / multi-valued statistics')
check('Bernoulli p=0 skewness undefined', by('bernoulli').stats({ p: 0 }).skewness.value === null)
check('Bernoulli p=1 kurtosis undefined', by('bernoulli').stats({ p: 1 }).kurtosis.value === null)
check('Binomial n=0 skewness undefined', by('binomial').stats({ n: 0, p: 0.5 }).skewness.value === null)
check('Bernoulli p=.5 has two modes', by('bernoulli').stats({ p: 0.5 }).mode.display === '0 and 1')
check('Binomial(9,.5) modes 4 and 5', by('binomial').stats({ n: 9, p: 0.5 }).mode.display === '4 and 5')
check('Binomial(10,.5) mode 5', by('binomial').stats({ n: 10, p: 0.5 }).mode.value === 5)
check('Poisson(3) modes 2 and 3', by('poisson').stats({ lambda: 3 }).mode.display === '2 and 3')
check('Poisson(3.5) mode 3', by('poisson').stats({ lambda: 3.5 }).mode.value === 3)
check('Binomial p=1 mode n', by('binomial').stats({ n: 7, p: 1 }).mode.value === 7)

console.log('   degenerate edges')
close('Binomial n=0 pmf(0)', by('binomial').density(0, { n: 0, p: 0.4 }), 1)
close('Binomial p=0 cdf(0)', by('binomial').cdf(0, { n: 5, p: 0 }), 1)
close('Binomial p=1 cdf(4)', by('binomial').cdf(4, { n: 5, p: 1 }), 0)
close('Binomial p=1 pmf(5)', by('binomial').density(5, { n: 5, p: 1 }), 1)
close('Bernoulli p=0 pmf(0)', by('bernoulli').density(0, { p: 0 }), 1)

console.log('5. Probability calculator')
const run = (d: Distribution, p: Params, op: any, x: number, a = 0, b = 0) => {
  const out = calculate(d, p, { op, x, a, b })
  if (!out.ok) throw new Error(out.error)
  return out.result.probability
}
{
  const d = by('binomial'), p = { n: 10, p: 0.3 }
  const pmf = (k: number) => d.density(k, p)
  const sum = (lo: number, hi: number) => { let s = 0; for (let k = Math.max(lo, 0); k <= Math.min(hi, 10); k++) s += pmf(k); return s }
  for (const x of [-1, 0, 2, 2.5, 3, 7.9, 10, 11]) {
    close(`binom P(X=${x})`, run(d, p, 'eq', x), Number.isInteger(x) ? (x >= 0 && x <= 10 ? pmf(x) : 0) : 0, 1e-10, 1e-15)
    close(`binom P(X<=${x})`, run(d, p, 'le', x), sum(0, Math.floor(x)), 1e-9, 1e-12)
    close(`binom P(X<${x})`, run(d, p, 'lt', x), sum(0, Math.ceil(x) - 1), 1e-9, 1e-12)
    close(`binom P(X>${x})`, run(d, p, 'gt', x), sum(Math.floor(x) + 1, 10), 1e-9, 1e-12)
    close(`binom P(X>=${x})`, run(d, p, 'ge', x), sum(Math.ceil(x), 10), 1e-9, 1e-12)
    close(`binom P(X<${x}) + P(X>=${x}) = 1`, run(d, p, 'lt', x) + run(d, p, 'ge', x), 1, 1e-12)
    close(`binom P(X<=${x}) + P(X>${x}) = 1`, run(d, p, 'le', x) + run(d, p, 'gt', x), 1, 1e-12)
  }
  for (const [a, b] of [[2, 5], [2.2, 5.8], [3, 3], [3.2, 3.8], [-4, 2], [8, 20], [0, 10]]) {
    close(`binom P(${a}<=X<=${b})`, run(d, p, 'between', 0, a, b), sum(Math.ceil(a), Math.floor(b)), 1e-9, 1e-12)
  }
}
{
  const d = by('poisson'), p = { lambda: 4 }
  close('poisson P(X>=3) = 1 - P(X<=2)', run(d, p, 'ge', 3), 1 - run(d, p, 'le', 2), 1e-12)
  close('poisson P(X<3) = P(X<=2)', run(d, p, 'lt', 3), run(d, p, 'le', 2), 1e-14)
  close('poisson P(1<=X<=4)', run(d, p, 'between', 0, 1, 4), [1, 2, 3, 4].reduce((s, k) => s + d.density(k, p), 0), 1e-10)
}
{
  const d = by('normal'), p = { mu: 100, sigma: 15 }
  close('normal P(X=100) is exactly 0', run(d, p, 'eq', 100), 0)
  close('normal P(X<x) = P(X<=x)', run(d, p, 'lt', 110), run(d, p, 'le', 110), 1e-15)
  close('normal P(X>x) = P(X>=x)', run(d, p, 'gt', 110), run(d, p, 'ge', 110), 1e-15)
  close('normal P(85<=X<=115) ≈ 0.6827', run(d, p, 'between', 0, 85, 115), 0.6826894921370859, 1e-9)
  close('normal P(X>145) tail (z=3)', run(d, p, 'gt', 145), 0.0013498980316301, 1e-9)
  close('normal deep upper tail uses survival function', run(d, p, 'between', 0, 100 + 15 * 9, 100 + 15 * 10), jStat.normal.cdf(10, 0, 1) - jStat.normal.cdf(9, 0, 1) || 1.1285884059538e-19, 1e-2, 0)
  const eq = calculate(d, p, { op: 'eq', x: 100, a: 0, b: 0 })
  check('normal P(X=x) reports density note', eq.ok && !!eq.result.densityNote)
}
{
  const d = by('uniform'), p = { a: 2, b: 6 }
  close('uniform P(3<=X<=5)', run(d, p, 'between', 0, 3, 5), 0.5)
  close('uniform P(X>5)', run(d, p, 'gt', 5), 0.25)
  close('uniform P(X<1)', run(d, p, 'lt', 1), 0)
  close('uniform P(0<=X<=10)', run(d, p, 'between', 0, 0, 10), 1)
}
{
  const d = by('exponential'), p = { lambda: 0.5 }
  close('exp P(X>2) = e^-1', run(d, p, 'gt', 2), Math.exp(-1), 1e-14)
  close('exp memoryless', run(d, p, 'gt', 5) / run(d, p, 'gt', 3), run(d, p, 'gt', 2), 1e-12)
  close('exp P(1<=X<=3)', run(d, p, 'between', 0, 1, 3), Math.exp(-0.5) - Math.exp(-1.5), 1e-12)
  close('exp P(X<0)', run(d, p, 'lt', -1), 0)
}
check('calculator rejects a > b', !calculate(by('normal'), { mu: 0, sigma: 1 }, { op: 'between', x: 0, a: 3, b: 1 }).ok)
check('calculator rejects NaN x', !calculate(by('normal'), { mu: 0, sigma: 1 }, { op: 'le', x: NaN, a: 0, b: 0 }).ok)

console.log('6. Validation and chart data')
const errs = (id: string, p: Params) => Object.keys(by(id).validate(p))
check('p < 0 rejected', errs('bernoulli', { p: -0.1 }).includes('p'))
check('p > 1 rejected', errs('binomial', { n: 5, p: 1.2 }).includes('p'))
check('p = 0 and p = 1 accepted', errs('bernoulli', { p: 0 }).length === 0 && errs('bernoulli', { p: 1 }).length === 0)
check('n non-integer rejected', errs('binomial', { n: 5.5, p: 0.5 }).includes('n'))
check('n negative rejected', errs('binomial', { n: -1, p: 0.5 }).includes('n'))
check('n = 0 accepted', errs('binomial', { n: 0, p: 0.5 }).length === 0)
check('n NaN rejected', errs('binomial', { n: NaN, p: 0.5 }).includes('n'))
check('poisson λ = 0 rejected', errs('poisson', { lambda: 0 }).includes('lambda'))
check('poisson λ < 0 rejected', errs('poisson', { lambda: -2 }).includes('lambda'))
check('normal σ = 0 rejected', errs('normal', { mu: 0, sigma: 0 }).includes('sigma'))
check('normal σ < 0 rejected', errs('normal', { mu: 0, sigma: -1 }).includes('sigma'))
check('uniform a = b rejected', errs('uniform', { a: 3, b: 3 }).length > 0)
check('uniform a > b rejected', errs('uniform', { a: 5, b: 3 }).length > 0)
check('exponential λ = 0 rejected', errs('exponential', { lambda: 0 }).includes('lambda'))
check('exactly six distributions', distributions.length === 6)

function finiteAll(o: unknown): boolean {
  if (typeof o === 'number') return Number.isFinite(o)
  if (o === null || typeof o === 'boolean') return true
  if (Array.isArray(o)) return o.every(finiteAll)
  if (typeof o === 'object') return Object.values(o as object).every(finiteAll)
  return true
}
for (const { id, params } of cases) {
  const d = by(id)
  const data = d.kind === 'discrete' ? buildDiscreteData(d, params, null) : buildContinuousData(d, params, null)
  check(`${d.name} ${JSON.stringify(params)} chart data finite`, finiteAll(data))
  if (d.kind === 'discrete') {
    const dd = data as ReturnType<typeof buildDiscreteData>
    check(`${d.name} ${JSON.stringify(params)} window has at least one bar`, dd.bars.length >= 1 && dd.bars.length <= 1200, `bars=${dd.bars.length}`)
    const mass = dd.bars.reduce((s, b) => s + b.pmf, 0)
    check(`${d.name} ${JSON.stringify(params)} window holds ≥ 99.9% of the mass`, mass > 0.999 || dd.bars.length <= 2, `mass=${mass}`)
  }
}

console.log(`\n${passed} checks passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
