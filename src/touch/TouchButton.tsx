import type { CSSProperties, PointerEvent, ReactNode, Ref } from "react"
import "@/ui/ui.css"
import "./touchControls.css"
import { useTouchHold } from "./useTouchHold"

export type TouchButtonTone = "red" | "green" | "gold"

type TouchButtonProps = {
  label: string
  place: CSSProperties
  onPress: () => void
  onRelease?: (event: PointerEvent<HTMLElement>) => void
  onLose?: () => void
  tone?: TouchButtonTone
  children?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

function nothing() {}

export function TouchButton({
  label,
  place,
  onPress,
  onRelease = nothing,
  onLose = nothing,
  tone = "red",
  children,
  ref,
}: TouchButtonProps) {
  const hold = useTouchHold({ press: onPress, release: onRelease, lose: onLose })

  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      aria-label={label}
      style={place}
      className="touch-button"
      data-tone={tone}
      {...hold}
    >
      {children ?? <span>{label}</span>}
    </button>
  )
}
