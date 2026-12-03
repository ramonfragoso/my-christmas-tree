import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { useDebugMode } from "@/debug/useDebugMode"
import { playerSpot } from "./playerSpot"

const REFRESH_SECONDS = 0.1

const DECIMALS = 2

const READOUT_STYLE =
  "position:fixed;left:72px;bottom:12px;z-index:20;pointer-events:none;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.7);color:#fff;font:12px/1.4 monospace;white-space:pre"

export function MotionReadout() {
  const debugMode = useDebugMode()
  if (!debugMode) return null
  return <ShownMotionReadout />
}

function ShownMotionReadout() {
  const panel = useRef<HTMLDivElement | null>(null)
  const sinceRefresh = useRef(0)

  useEffect(() => {
    const element = document.createElement("div")
    element.style.cssText = READOUT_STYLE
    document.body.appendChild(element)
    panel.current = element
    return () => {
      panel.current = null
      element.remove()
    }
  }, [])

  useFrame((_, delta) => {
    sinceRefresh.current += delta
    if (!panel.current || sinceRefresh.current < REFRESH_SECONDS) return
    sinceRefresh.current = 0
    panel.current.textContent = describeMotion()
  })

  return null
}

function describeMotion() {
  const { feet, velocity, grounded, hanging, lastJumpPeak } = playerSpot
  const state = hanging ? "Hanging" : grounded ? "Grounded" : "Airborne"
  const across = Math.hypot(velocity.x, velocity.z)
  return [
    state,
    `horizontal ${across.toFixed(DECIMALS)} m/s`,
    `vertical ${velocity.y.toFixed(DECIMALS)} m/s`,
    `last jump peak ${lastJumpPeak.toFixed(DECIMALS)} m`,
    `feet ${feet.x.toFixed(DECIMALS)} ${feet.y.toFixed(DECIMALS)} ${feet.z.toFixed(DECIMALS)}`,
  ].join("\n")
}
