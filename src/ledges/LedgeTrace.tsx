import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { BufferAttribute, BufferGeometry, Color, type LineSegments, type Vector3 } from "three"
import { useDebugMode } from "@/debug/useDebugMode"
import { ledgeTrace } from "./ledgeProbe"

const POINTS_PER_PROBE = 4

const POINTS = POINTS_PER_PROBE * ledgeTrace.probes.length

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
    let first = 0
    for (const probe of ledgeTrace.probes) {
      if (!probe.cast) continue
      writeLine(positions, colors, first, probe.downFrom, probe.downTo, probe.downHit)
      writeLine(positions, colors, first + 2, probe.wallFrom, probe.wallTo, probe.wallHit)
      first += POINTS_PER_PROBE
    }
    geometry.setDrawRange(0, first)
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
