import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { BufferAttribute, BufferGeometry, Color, type LineSegments, type Vector3 } from "three"
import { useDebugMode } from "@/debug/useDebugMode"
import { ledgeTrace } from "./ledgeProbe"

const POINTS = 4

const HIT = new Color("#ff3b3b")

const MISS = new Color("#ffffff")

export function LedgeTrace() {
  const debugMode = useDebugMode()
  if (!debugMode) return null
  return <TraceLines />
}

function TraceLines() {
  const geometry = useMemo(() => {
    const lines = new BufferGeometry()
    lines.setAttribute("position", new BufferAttribute(new Float32Array(POINTS * 3), 3))
    lines.setAttribute("color", new BufferAttribute(new Float32Array(POINTS * 3), 3))
    return lines
  }, [])

  const lines = useRef<LineSegments>(null!)

  useFrame(() => {
    const positions = geometry.getAttribute("position") as BufferAttribute
    const colors = geometry.getAttribute("color") as BufferAttribute
    lines.current.visible = ledgeTrace.active
    if (!ledgeTrace.active) return
    writeLine(positions, colors, 0, ledgeTrace.downFrom, ledgeTrace.downTo, ledgeTrace.downHit)
    writeLine(positions, colors, 2, ledgeTrace.wallFrom, ledgeTrace.wallTo, ledgeTrace.wallHit)
    positions.needsUpdate = true
    colors.needsUpdate = true
  })

  return (
    <lineSegments ref={lines} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial vertexColors />
    </lineSegments>
  )
}

function writeLine(
  positions: BufferAttribute,
  colors: BufferAttribute,
  first: number,
  from: Vector3,
  to: Vector3,
  hit: boolean,
) {
  const color = hit ? HIT : MISS
  positions.setXYZ(first, from.x, from.y, from.z)
  positions.setXYZ(first + 1, to.x, to.y, to.z)
  colors.setXYZ(first, color.r, color.g, color.b)
  colors.setXYZ(first + 1, color.r, color.g, color.b)
}
