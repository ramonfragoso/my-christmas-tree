import type { CSSProperties, PointerEvent, ReactNode, Ref } from "react"
import { useTouchHold } from "./useTouchHold"

type TouchButtonProps = {
  label: string
  place: CSSProperties
  onPress: () => void
  onRelease?: (event: PointerEvent<HTMLElement>) => void
  onLose?: () => void
  lit?: boolean
  children?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

const STYLE =
  "pointer-events-auto absolute flex items-center justify-center rounded-full border-2 text-center leading-tight font-bold text-white shadow-lg ring-1 ring-black/35 active:scale-95 active:bg-white/45"

const IDLE = "border-white/70 bg-black/40"

const LIT = "border-white bg-green-600/80"

function nothing() {}

export function TouchButton({
  label,
  place,
  onPress,
  onRelease = nothing,
  onLose = nothing,
  lit = false,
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
      className={`${STYLE} ${lit ? LIT : IDLE}`}
      {...hold}
    >
      {children ?? <span className="px-1">{label}</span>}
    </button>
  )
}
