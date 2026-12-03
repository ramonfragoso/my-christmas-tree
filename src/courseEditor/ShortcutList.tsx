import type { Shortcut } from "./editorShortcuts"

export function ShortcutList({ shortcuts }: { shortcuts: readonly Shortcut[] }) {
  return (
    <dl className="grid w-fit grid-cols-[auto_auto] gap-x-3 gap-y-0.5 rounded-lg bg-black/60 px-3 py-2 text-xs text-white/80">
      {shortcuts.map(({ keys, does }) => (
        <div key={keys} className="contents">
          <dt className="font-bold text-white">{keys}</dt>
          <dd>{does}</dd>
        </div>
      ))}
    </dl>
  )
}
