import type { Control } from "@/controls/controls"
import { ControlGlyph } from "@/controls/ControlGlyph"
import { useInputDevice } from "@/input/inputDevice"

export type Hint = { controls: readonly Control[]; does: string }

export function Hints({ hints }: { hints: readonly Hint[] }) {
  if (useInputDevice() === "touch") return null

  return (
    <div className="hints">
      {hints.map(({ controls, does }) => (
        <span key={does}>
          {controls.map((control) => (
            <ControlGlyph key={control} control={control} />
          ))}
          {does}
        </span>
      ))}
    </div>
  )
}
