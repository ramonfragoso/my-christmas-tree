import { DoubleSide } from "three"
import { useDebugMode } from "@/debug/useDebugMode"
import { useLedgeTuning } from "./useLedgeTuning"

const RING_WIDTH = 0.04

const RING_GAP = 0.03

const RING_SEGMENTS = 32

const FLAT = -Math.PI / 2

const ASSIST_COLOR = "#3ddc84"

const GRAB_COLOR = "#ffa62b"

const GUIDE_OPACITY = 0.7

export function LedgeGuides({ radius }: { radius: number }) {
  const debugMode = useDebugMode()
  const { ledgeAssistHeight, ledgeGrabLow, ledgeGrabHigh } = useLedgeTuning()
  if (!debugMode) return null

  const inner = radius + RING_GAP
  const outer = inner + RING_WIDTH
  const guides = [
    { height: ledgeAssistHeight, color: ASSIST_COLOR },
    { height: ledgeGrabLow, color: GRAB_COLOR },
    { height: ledgeGrabHigh, color: GRAB_COLOR },
  ]

  return (
    <>
      {guides.map(({ height, color }, index) => (
        <mesh key={index} position={[0, height, 0]} rotation={[FLAT, 0, 0]}>
          <ringGeometry args={[inner, outer, RING_SEGMENTS]} />
          <meshBasicMaterial
            color={color}
            side={DoubleSide}
            transparent
            opacity={GUIDE_OPACITY}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  )
}
