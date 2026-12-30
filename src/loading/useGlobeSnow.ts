import { type RefObject, useCallback, useEffect, useRef } from "react"
import { usePanelControls } from "@/input/usePanelControls"
import { isCalm } from "@/options/settings"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { createGlobeSnow, GLOBE } from "./globeSnow"

const MILLISECONDS = 1000

const LONGEST_STEP = 0.05

const SHARPEST = 2

const WOBBLE: Keyframe[] = [
  { transform: "rotate(0deg)" },
  { transform: "rotate(-7deg) translateX(-10px)" },
  { transform: "rotate(6deg) translateX(9px)" },
  { transform: "rotate(-4deg) translateX(-5px)" },
  { transform: "rotate(2deg)" },
  { transform: "rotate(0deg)" },
]

const WOBBLE_MILLISECONDS = 620

export function useGlobeSnow(globe: RefObject<HTMLElement | null>, stirs: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const snow = useRef<ReturnType<typeof createGlobeSnow> | null>(null)

  useEffect(() => {
    const element = canvas.current!
    const context = element.getContext("2d")!
    const sharpness = Math.min(window.devicePixelRatio, SHARPEST)
    element.width = GLOBE.width * sharpness
    element.height = GLOBE.height * sharpness
    context.scale(sharpness, sharpness)
    const falling = createGlobeSnow(isCalm())
    snow.current = falling
    let last = performance.now()
    let frame = requestAnimationFrame(function draw(now) {
      frame = requestAnimationFrame(draw)
      falling.step(Math.min((now - last) / MILLISECONDS, LONGEST_STEP))
      last = now
      falling.draw(context)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const shake = useCallback(
    (across = 0, down = -1) => {
      if (!stirs) return
      snow.current?.shake(across, down)
      if (!isCalm()) globe.current?.animate(WOBBLE, { duration: WOBBLE_MILLISECONDS })
      playInterfaceSound("uiJingle")
    },
    [globe, stirs],
  )

  usePanelControls({
    move: (across, upward) => shake(across, -upward),
    confirm: () => shake(),
    cancel: () => {},
  })

  return { canvas, shake }
}
