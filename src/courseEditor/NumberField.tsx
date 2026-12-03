import { type FocusEvent, type KeyboardEvent, useRef, useState } from "react"

type NumberFieldProps = {
  label: string
  title: string
  value: number
  onCommit: (value: number) => void
  disabled?: boolean
}

const FIELD_STYLE =
  "w-full min-w-0 rounded border border-white/20 bg-black/40 px-1 py-1 text-right text-sm text-white outline-none focus:border-green-500 disabled:opacity-40"

export function NumberField({ label, title, value, onCommit, disabled = false }: NumberFieldProps) {
  const [typed, setTyped] = useState<string | null>(null)
  const cancelled = useRef(false)

  function commit(event: FocusEvent<HTMLInputElement>) {
    const text = event.currentTarget.value
    setTyped(null)
    if (cancelled.current) {
      cancelled.current = false
      return
    }
    const entered = Number.parseFloat(text)
    if (Number.isFinite(entered) && entered !== value) onCommit(entered)
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") cancelled.current = true
    if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur()
  }

  return (
    <label className="flex min-w-0 items-center gap-1 text-xs text-white/60">
      <span className="w-3 shrink-0">{label}</span>
      <input
        type="number"
        step="any"
        aria-label={title}
        className={FIELD_STYLE}
        value={typed ?? String(value)}
        disabled={disabled}
        onFocus={(event) => {
          setTyped(String(value))
          event.currentTarget.select()
        }}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={commit}
        onKeyDown={handleKey}
      />
    </label>
  )
}
