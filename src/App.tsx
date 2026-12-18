import { Menu } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DistributionChart, type ChartView } from './components/DistributionChart'
import { InvalidState } from './components/InvalidState'
import { Logo } from './components/Logo'
import { ParameterPanel } from './components/ParameterPanel'
import { ProbabilityCalculator, type CalcState } from './components/ProbabilityCalculator'
import { Sidebar } from './components/Sidebar'
import { StatCards } from './components/StatCards'
import { distributions, getDistribution, type Distribution } from './distributions'
import type { Params } from './distributions'
import { useTheme } from './hooks/useTheme'
import { calculate, type CalcOutcome } from './lib/probability'
import { niceStep } from './lib/ticks'

type RawParams = Record<string, string>

const defaultRaw = (d: Distribution): RawParams =>
  Object.fromEntries(d.params.map((p) => [p.key, String(p.defaultValue)]))

/** Empty or non-numeric text becomes NaN, which validation reports. */
const toNumber = (s: string | undefined): number => (s === undefined || s.trim() === '' ? NaN : Number(s))

const round = (v: number, dp: number) => {
  const m = 10 ** dp
  return Math.round(v * m) / m
}

/** Sensible starting inputs for the calculator, derived from the default parameters. */
function defaultCalc(d: Distribution): CalcState {
  const params = Object.fromEntries(d.params.map((p) => [p.key, p.defaultValue])) as Params
  const st = d.stats(params)
  const mean = st.mean.value ?? 0
  const sd = st.stdDev.value ?? 1
  const discrete = d.kind === 'discrete'
  const r = (v: number) => (discrete ? Math.round(v) : round(v, 1))
  const lo = discrete ? Math.max(d.support(params).min, r(mean - sd)) : r(mean - sd)
  // A two-outcome distribution has no interesting interval, so start with a single outcome.
  const range = d.plotRange(params)
  if (discrete && range.max - range.min <= 1) {
    return { op: 'eq', x: String(range.max), a: String(lo), b: String(r(mean + sd)) }
  }
  return { op: 'between', x: String(r(mean)), a: String(lo), b: String(r(mean + sd)) }
}

export default function App() {
  const { theme, setTheme } = useTheme()
  const [selectedId, setSelectedId] = useState(distributions[0].id)
  const [rawById, setRawById] = useState<Record<string, RawParams>>({})
  const [calcById, setCalcById] = useState<Record<string, CalcState>>({})
  const [view, setView] = useState<ChartView>('density')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const dist = getDistribution(selectedId)
  const raw = rawById[dist.id] ?? defaultRaw(dist)
  const calcState = calcById[dist.id] ?? defaultCalc(dist)

  useEffect(() => {
    document.title = `${dist.name} · Statmos`
  }, [dist.name])

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const params: Params = useMemo(
    () => Object.fromEntries(dist.params.map((p) => [p.key, toNumber(raw[p.key])])),
    [dist, raw],
  )
  const errors = useMemo(() => dist.validate(params), [dist, params])
  const valid = Object.keys(errors).length === 0

  const stats = useMemo(() => (valid ? dist.stats(params) : null), [valid, dist, params])

  const outcome: CalcOutcome | null = useMemo(
    () =>
      valid
        ? calculate(dist, params, {
            op: calcState.op,
            x: toNumber(calcState.x),
            a: toNumber(calcState.a),
            b: toNumber(calcState.b),
          })
        : null,
    [valid, dist, params, calcState],
  )

  const region = outcome?.ok ? outcome.result.region : null
  const regionLabel = outcome?.ok && outcome.result.region ? outcome.result.expression : null
  const calcStep = stats ? niceStep((stats.stdDev.value ?? 1) / 4) : 1

  const setParam = (key: string, value: string) =>
    setRawById((m) => ({ ...m, [dist.id]: { ...(m[dist.id] ?? defaultRaw(dist)), [key]: value } }))
  const resetParams = () => setRawById((m) => ({ ...m, [dist.id]: defaultRaw(dist) }))
  const setCalc = (next: CalcState) => setCalcById((m) => ({ ...m, [dist.id]: next }))

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar: fixed on large screens, a drawer on small ones */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-line bg-paper-raised transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <Sidebar
          selectedId={dist.id}
          onSelect={setSelectedId}
          query={query}
          onQueryChange={setQuery}
          theme={theme}
          onThemeChange={setTheme}
          onClose={() => setMenuOpen(false)}
        />
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-1.5 text-ink-soft hover:bg-paper-sunk"
          >
            <Menu size={20} />
          </button>
          <Logo size={24} />
          <span className="font-semibold tracking-tight">Statmos</span>
        </header>

        <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-8 sm:py-10">
          <div className="mb-7 max-w-3xl">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{dist.name}</h1>
              <span className="num text-sm text-ink-faint">{dist.notation.replace(dist.name, '')}</span>
              <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-soft">
                {dist.kind === 'discrete' ? 'Discrete' : 'Continuous'}
              </span>
            </div>
            <p className="mt-2 text-base leading-relaxed text-ink-soft">{dist.description}</p>
          </div>

          {/* Small screens: parameters, chart, statistics, calculator. Large screens: two columns. */}
          <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] lg:items-start lg:gap-6">
            <div className="contents lg:flex lg:flex-col lg:gap-6">
              <div className="order-1">
                <ParameterPanel dist={dist} raw={raw} errors={errors} onChange={setParam} onReset={resetParams} />
              </div>
              <div className="order-3">
                {stats ? (
                  <StatCards stats={stats} />
                ) : (
                  <section>
                    <h2 className="mb-3 text-base font-semibold">Statistics</h2>
                    <InvalidState title="Statistics unavailable" />
                  </section>
                )}
              </div>
            </div>
            <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
              <div className="order-2 min-w-0">
                {valid ? (
                  <DistributionChart
                    dist={dist}
                    params={params}
                    view={view}
                    onViewChange={setView}
                    region={region}
                    regionLabel={regionLabel}
                    theme={theme}
                  />
                ) : (
                  <section className="card p-5">
                    <h2 className="mb-4 text-base font-semibold">Distribution chart</h2>
                    <InvalidState height="h-[300px] sm:h-[380px]" />
                  </section>
                )}
              </div>
              <div className="order-4 min-w-0">
                <ProbabilityCalculator dist={dist} state={calcState} onChange={setCalc} outcome={outcome} step={calcStep} />
              </div>
            </div>
          </div>
        </main>
        <footer className="mx-auto w-full max-w-[1240px] px-4 pb-5 text-right text-xs font-semibold tracking-tight text-transparent bg-gradient-to-r from-accent to-ink-soft bg-clip-text sm:px-8">
          Made by Kasra Karimian
        </footer>
      </div>
    </div>
  )
}
