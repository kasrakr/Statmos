import { Search, X } from 'lucide-react'
import { categories, distributions } from '../distributions'
import type { Theme } from '../hooks/useTheme'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

interface Props {
  selectedId: string
  onSelect: (id: string) => void
  query: string
  onQueryChange: (q: string) => void
  theme: Theme
  onThemeChange: (t: Theme) => void
  /** Called after a selection so the mobile drawer can close. */
  onClose: () => void
}

export function Sidebar({ selectedId, onSelect, query, onQueryChange, theme, onThemeChange, onClose }: Props) {
  const q = query.trim().toLowerCase()
  const matches = (name: string, notation: string, kind: string) =>
    !q || `${name} ${notation} ${kind}`.toLowerCase().includes(q)

  const sections = categories.map((c) => ({
    ...c,
    items: distributions.filter((d) => d.kind === c.kind && matches(d.name, d.notation, d.kind)),
  }))
  const nothing = sections.every((s) => s.items.length === 0)

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="text-lg font-semibold tracking-tight">Statmos</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-md p-1.5 text-ink-soft hover:bg-paper-sunk lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      <div className="px-4 pb-3">
        <label className="relative block">
          <span className="sr-only">Search distributions</span>
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search distributions"
            className="w-full rounded-lg border border-line bg-paper-raised py-2 pl-9 pr-3 text-sm placeholder:text-ink-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </label>
      </div>

      <nav aria-label="Distributions" className="flex-1 overflow-y-auto px-3 pb-4">
        {sections.map(
          (s) =>
            s.items.length > 0 && (
              <section key={s.kind} className="mb-4">
                <h2 className="px-2 pb-1.5 pt-2 text-xs font-medium text-ink-faint">{s.title}</h2>
                <ul className="space-y-0.5">
                  {s.items.map((d) => {
                    const active = d.id === selectedId
                    return (
                      <li key={d.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelect(d.id)
                            onClose()
                          }}
                          aria-current={active ? 'page' : undefined}
                          className={`flex w-full items-baseline justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            active
                              ? 'bg-accent-soft font-semibold text-accent'
                              : 'text-ink-soft hover:bg-paper-sunk hover:text-ink'
                          }`}
                        >
                          <span>{d.name}</span>
                          <span className={`num text-xs ${active ? 'text-accent/80' : 'text-ink-faint'}`}>
                            {d.notation.replace(d.name, '')}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ),
        )}
        {nothing && (
          <div className="mx-2 mt-2 rounded-xl border border-dashed border-line p-4 text-sm text-ink-soft">
            <p className="font-medium text-ink">No match for “{query.trim()}”</p>
            <p className="mt-1">Try a name such as Normal or Poisson.</p>
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="mt-3 text-sm font-medium text-accent hover:underline"
            >
              Clear search
            </button>
          </div>
        )}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <p className="mb-3 bg-gradient-to-r from-accent to-ink-soft bg-clip-text text-xs font-semibold tracking-tight text-transparent">
          Made by Kasra Karimian
        </p>
        <p className="pb-2 text-xs font-medium text-ink-faint">Theme</p>
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>
    </div>
  )
}
