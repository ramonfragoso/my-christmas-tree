import { useEffect, useRef } from "react"
import { Quaternion, Vector3 } from "three"
import { type AxisView, axisViewFacing, currentAxisView, towardCamera } from "./axisView"
import { flyFacing } from "./flyView"

export type AxisDot = { view: AxisView; label: string; color: string }

export const AXIS_DOTS: readonly AxisDot[] = [
  { view: { axis: "x", sign: 1 }, label: "X", color: "#e5484d" },
  { view: { axis: "y", sign: 1 }, label: "Y", color: "#46a758" },
  { view: { axis: "z", sign: 1 }, label: "Z", color: "#3e8ed0" },
  { view: { axis: "x", sign: -1 }, label: "-X", color: "#e5484d" },
  { view: { axis: "y", sign: -1 }, label: "-Y", color: "#46a758" },
  { view: { axis: "z", sign: -1 }, label: "-Z", color: "#3e8ed0" },
]

export const VIEW_AXES_SIZE = 112

const REACH = 38

const NEARER_FIRST = 10

const unturning = new Quaternion()

const onScreen = new Vector3()

export function useViewAxes() {
  const dots = useRef<(HTMLButtonElement | null)[]>([])
  const lines = useRef<(SVGLineElement | null)[]>([])

  useEffect(() => {
    let frame = requestAnimationFrame(place)

    function place() {
      const view = currentAxisView()
      unturning.copy(view ? axisViewFacing(view) : flyFacing()).invert()
      AXIS_DOTS.forEach((dot, index) => {
        onScreen.copy(towardCamera(dot.view)).applyQuaternion(unturning)
        const x = onScreen.x * REACH
        const y = -onScreen.y * REACH
        const element = dots.current[index]
        if (element) {
          element.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`
          element.style.zIndex = String(Math.round((onScreen.z + 1) * NEARER_FIRST))
        }
        const line = lines.current[index]
        line?.setAttribute("x2", String(VIEW_AXES_SIZE / 2 + x))
        line?.setAttribute("y2", String(VIEW_AXES_SIZE / 2 + y))
      })
      frame = requestAnimationFrame(place)
    }

    return () => cancelAnimationFrame(frame)
  }, [])

  return { dots, lines }
}
