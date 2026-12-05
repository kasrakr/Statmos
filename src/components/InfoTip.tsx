import { Info } from 'lucide-react'
import { useId, useState } from 'react'

/** Small info button whose explanation opens on hover, keyboard focus or tap. */
export function InfoTip({ label, children }: { label: string; children: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={`About ${label}`}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        className="rounded-full p-0.5 text-ink-faint transition-colors hover:text-ink"
      >
        <Info size={14} aria-hidden="true" />
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute right-0 top-full z-30 mt-1.5 w-56 rounded-lg border border-line bg-paper-raised p-3 text-xs font-normal leading-relaxed text-ink-soft shadow-lg"
        >
          {children}
        </span>
      )}
    </span>
  )
}
