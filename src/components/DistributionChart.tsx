import { useMemo, type ReactElement } from 'react'
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Distribution, Params } from '../distributions'
import type { Theme } from '../hooks/useTheme'
import { niceTicks } from '../lib/ticks'
import {
  buildContinuousData,
  buildDiscreteData,
  type CdfStepPoint,
  type ContinuousPoint,
  type DiscretePoint,
} from '../lib/chartData'
import { fmt } from '../lib/format'
import type { Region } from '../lib/probability'

export type ChartView = 'density' | 'cdf'

const palette = {
  light: { primary: '#2457E6', fill: 'rgba(36,87,230,0.13)', cdf: '#0F8F83', mark: '#E8920C', grid: '#E3E7EE', axis: '#788092' },
  dark: { primary: '#7B9BFF', fill: 'rgba(123,155,255,0.16)', cdf: '#3FD0BF', mark: '#F2B14A', grid: '#262C38', axis: '#808A9C' },
}

interface Props {
  dist: Distribution
  params: Params
  view: ChartView
  onViewChange: (v: ChartView) => void
  region: Region | null
  /** Text such as "P(2 ≤ X ≤ 5)" describing the highlighted region. */
  regionLabel: string | null
  theme: Theme
}

interface TipArgs {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: unknown }>
}

/** The data row under the cursor, or null when the tooltip is idle. */
function hovered<T>({ active, payload }: TipArgs): T | null {
  return active && payload?.length ? (payload[0].payload as T) : null
}

function TipBox({ heading, rows }: { heading: string; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-lg border border-line bg-paper-raised px-3 py-2 text-xs shadow-lg">
      <p className="num mb-1 font-medium text-ink">{heading}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center justify-between gap-4 text-ink-soft">
          <span className="flex items-center gap-1.5">
            {r.color && <span className="inline-block h-2 w-2 rounded-full" style={{ background: r.color }} />}
            {r.label}
          </span>
          <span className="num text-ink">{r.value}</span>
        </p>
      ))}
    </div>
  )
}

export function DistributionChart({ dist, params, view, onViewChange, region, regionLabel, theme }: Props) {
  const c = palette[theme]
  const discrete = dist.kind === 'discrete'
  const densityName = discrete ? 'PMF' : 'PDF'

  const data = useMemo(
    () => (discrete ? buildDiscreteData(dist, params, region) : buildContinuousData(dist, params, region)),
    [dist, params, region, discrete],
  )

  const title = view === 'cdf' ? 'Cumulative distribution function (CDF)' : discrete ? 'Probability mass function (PMF)' : 'Probability density function (PDF)'
  const subtitle =
    view === 'cdf'
      ? 'F(x) = P(X ≤ x): the probability of landing at or below x.'
      : discrete
        ? 'Each bar’s height is a probability: P(X = k).'
        : 'Height is density, not probability. Probability is the area under the curve.'

  const axisProps = {
    stroke: c.axis,
    tick: { fill: c.axis, fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: c.grid },
  }
  const xLabel = (v: string) => ({ value: v, position: 'insideBottom' as const, offset: -6, fill: c.axis, fontSize: 12 })
  const yLabel = (v: string) => ({ value: v, angle: -90, position: 'insideLeft' as const, offset: 4, fill: c.axis, fontSize: 12, style: { textAnchor: 'middle' as const } })
  const margin = { top: 8, right: 16, bottom: 22, left: 8 }
  const cursor = { stroke: c.axis, strokeDasharray: '3 3' }

  let chart: ReactElement

  if ('bars' in data) {
    const d = data
    if (view === 'density') {
      chart = (
        <BarChart data={d.bars} margin={margin} barCategoryGap={d.bars.length > 60 ? '5%' : '14%'}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="x" {...axisProps} label={xLabel('k')} interval={Math.max(0, Math.ceil(d.bars.length / 14) - 1)} />
          <YAxis {...axisProps} domain={[0, 'auto']} tickFormatter={(v: number) => fmt(v, 3)} width={56} label={yLabel('P(X = k)')} />
          <Tooltip
            cursor={{ fill: c.fill }}
            content={(a: TipArgs) => {
              const r = hovered<DiscretePoint>(a)
              return r ? (
                <TipBox heading={`k = ${r.x}`} rows={[{ label: 'P(X = k)', value: fmt(r.pmf, 6), color: c.primary }]} />
              ) : null
            }}
          />
          <Bar dataKey="pmf" radius={[3, 3, 0, 0]} isAnimationActive={false}>
            {d.bars.map((b) => (
              <Cell key={b.x} fill={b.highlighted ? c.mark : c.primary} />
            ))}
          </Bar>
        </BarChart>
      )
    } else {
      chart = (
        <LineChart data={d.steps} margin={margin}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="x" type="number" domain={[d.min - 1, d.max + 1]} ticks={niceTicks(d.min - 1, d.max + 1, 7, true)} {...axisProps} label={xLabel('x')} />
          <YAxis {...axisProps} domain={[0, 1]} tickFormatter={(v: number) => fmt(v, 2)} width={56} label={yLabel('F(x)')} />
          <Tooltip
            cursor={cursor}
            content={(a: TipArgs) => {
              const r = hovered<CdfStepPoint>(a)
              return r ? (
                <TipBox heading={`x = ${r.x}`} rows={[{ label: 'F(x) = P(X ≤ x)', value: fmt(r.cdf, 6), color: c.cdf }]} />
              ) : null
            }}
          />
          <Line type="stepAfter" dataKey="cdf" stroke={c.cdf} strokeWidth={2.5} dot={d.steps.length <= 40 ? { r: 3, fill: c.cdf, strokeWidth: 0 } : false} activeDot={{ r: 5 }} isAnimationActive={false} />
        </LineChart>
      )
    }
  } else {
    const d = data
    if (view === 'density') {
      chart = (
        <ComposedChart data={d.points} margin={margin}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="x" type="number" domain={[d.min, d.max]} tickFormatter={(v: number) => fmt(v, 4)} ticks={niceTicks(d.min, d.max, 7)} {...axisProps} label={xLabel('x')} />
          <YAxis {...axisProps} domain={[0, 'auto']} tickFormatter={(v: number) => fmt(v, 3)} width={56} label={yLabel('f(x)')} />
          <Tooltip
            cursor={cursor}
            content={(a: TipArgs) => {
              const r = hovered<ContinuousPoint>(a)
              return r ? (
                <TipBox heading={`x = ${fmt(r.x, 5)}`} rows={[{ label: 'Density f(x)', value: fmt(r.pdf, 6), color: c.primary }]} />
              ) : null
            }}
          />
          <Area type="linear" dataKey="pdf" stroke={c.primary} strokeWidth={2.5} fill={c.fill} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
          <Area type="linear" dataKey="region" stroke="none" fill={c.mark} fillOpacity={0.45} dot={false} activeDot={false} connectNulls={false} isAnimationActive={false} tooltipType="none" />
        </ComposedChart>
      )
    } else {
      chart = (
        <LineChart data={d.points} margin={margin}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="x" type="number" domain={[d.min, d.max]} tickFormatter={(v: number) => fmt(v, 4)} ticks={niceTicks(d.min, d.max, 7)} {...axisProps} label={xLabel('x')} />
          <YAxis {...axisProps} domain={[0, 1]} tickFormatter={(v: number) => fmt(v, 2)} width={56} label={yLabel('F(x)')} />
          <Tooltip
            cursor={cursor}
            content={(a: TipArgs) => {
              const r = hovered<ContinuousPoint>(a)
              return r ? (
                <TipBox heading={`x = ${fmt(r.x, 5)}`} rows={[{ label: 'F(x) = P(X ≤ x)', value: fmt(r.cdf, 6), color: c.cdf }]} />
              ) : null
            }}
          />
          <Line type="linear" dataKey="cdf" stroke={c.cdf} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
        </LineChart>
      )
    }
  }

  const tabs: { value: ChartView; label: string }[] = [
    { value: 'density', label: densityName },
    { value: 'cdf', label: 'CDF' },
  ]

  return (
    <section aria-labelledby="chart-title" className="card p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="chart-title" className="text-base font-semibold">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>
        </div>
        <div role="tablist" aria-label="Chart type" className="flex gap-1 rounded-lg bg-paper-sunk p-1">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={view === t.value}
              onClick={() => onViewChange(t.value)}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                view === t.value ? 'bg-paper-raised text-ink shadow-sm' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[300px] w-full sm:h-[380px]" role="img" aria-label={`${title} for ${dist.name}`}>
        <ResponsiveContainer width="100%" height="100%">
          {chart}
        </ResponsiveContainer>
      </div>

      {view === 'density' && regionLabel && (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: c.mark }} aria-hidden="true" />
          {discrete ? 'Highlighted outcomes' : 'Highlighted area'}: <span className="num text-ink">{regionLabel}</span>
        </p>
      )}
    </section>
  )
}
