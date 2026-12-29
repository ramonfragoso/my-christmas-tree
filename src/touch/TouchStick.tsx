import { type CSSProperties, useEffect, useLayoutEffect, useRef } from "react"
import { stickMoved, stickRest, type StickView } from "./touchStick"
import type { TouchTuning } from "./useTouchTuning"

const RESTING_SHARE = 0.5

export function TouchStick({ tuning }: { tuning: TouchTuning }) {
  const { stickRadius, knobSize, stickLeft, stickBottom, buttonOpacity } = tuning
  const rest = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const size = stickRadius * 2

  const place: CSSProperties = {
    width: size,
    height: size,
    left: `calc(${stickLeft}px + var(--safe-left, 0px))`,
    bottom: `calc(${stickBottom}px + var(--safe-bottom, 0px))`,
  }

  useLayoutEffect(() => {
    const corner = rest.current
    if (!corner) return
    const measure = () => {
      stickRest.x = corner.offsetLeft + stickRadius
      stickRest.y = corner.offsetTop + stickRadius
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [stickRadius, stickLeft, stickBottom])

  useEffect(() => {
    function draw(view: StickView | null) {
      if (!base.current || !knob.current) return
      base.current.style.opacity = `${view ? buttonOpacity : buttonOpacity * RESTING_SHARE}`
      base.current.style.transform = view
        ? shiftedBy(view.base.x - stickRest.x, view.base.y - stickRest.y)
        : ""
      knob.current.style.transform = view
        ? shiftedBy(view.knob.x - view.base.x, view.knob.y - view.base.y)
        : ""
    }
    draw(null)
    return stickMoved.listen(draw)
  }, [buttonOpacity])

  return (
    <div ref={rest} style={place} className="absolute">
      <div
        ref={base}
        className="flex h-full w-full items-center justify-center rounded-full border-2 border-white/70 bg-black/35 ring-1 ring-black/35"
      >
        <div
          ref={knob}
          style={{ width: knobSize, height: knobSize }}
          className="shrink-0 rounded-full bg-white/85 shadow-lg ring-2 ring-black/35"
        />
      </div>
    </div>
  )
}

function shiftedBy(x: number, y: number) {
  return `translate(${x}px, ${y}px)`
}
