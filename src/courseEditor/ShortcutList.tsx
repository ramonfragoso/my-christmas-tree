import { useState } from "react"
import type { Shortcut } from "./editorShortcuts"
import { TacticalPanel } from "./TacticalPanel"

export function ShortcutList({ shortcuts }: { shortcuts: readonly Shortcut[] }) {
  const [open, setOpen] = useState(true)

  return (
    <TacticalPanel>
      <button
        type="button"
        aria-expanded={open}
        className="tactical-heading flex w-full justify-between gap-4 hover:text-white"
        onClick={() => setOpen(!open)}
      >
        Shortcuts <span>{open ? "−" : "+"}</span>
      </button>
      {open && (
        <dl className="mt-1 grid grid-cols-[auto_auto] gap-x-3 text-[12px]">
          {shortcuts.map(({ keys, does }) => (
            <div key={keys} className="contents">
              <dt className="font-semibold text-white">{keys}</dt>
              <dd className="text-white/60">{does}</dd>
            </div>
          ))}
        </dl>
      )}
    </TacticalPanel>
  )
}
