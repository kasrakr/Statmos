import { CircleAlert } from 'lucide-react'

export function InvalidState({ title = 'Fix the parameters to continue', height }: { title?: string; height?: string }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 text-center ${height ?? 'py-10'}`}
    >
      <CircleAlert size={22} className="mb-2 text-ink-faint" aria-hidden="true" />
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-ink-soft">
        One or more parameters are invalid. Correct the highlighted fields and this section will update.
      </p>
    </div>
  )
}
