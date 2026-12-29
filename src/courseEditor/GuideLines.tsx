import { useEffect, useMemo } from "react"
import type { Vector3 } from "three"
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js"
import { LineSegments2 } from "three/examples/jsm/lines/webgpu/LineSegments2.js"
import { Line2NodeMaterial } from "three/webgpu"

const LINE_PIXELS = 2

const DASH = 0.4

const GAP = 0.25

const OVER_PIECES = 10

type GuideLinesProps = { ends: readonly Vector3[]; color: string }

export function GuideLines({ ends, color }: GuideLinesProps) {
  const lines = useMemo(() => {
    const material = new Line2NodeMaterial({
      color,
      linewidth: LINE_PIXELS,
      dashed: true,
      dashSize: DASH,
      gapSize: GAP,
      transparent: true,
      depthWrite: false,
    })
    const segments = new LineSegments2(new LineSegmentsGeometry(), material)
    segments.frustumCulled = false
    segments.renderOrder = OVER_PIECES
    return segments
  }, [color])

  useEffect(() => () => lines.material.dispose(), [lines])

  useEffect(() => {
    const geometry = new LineSegmentsGeometry().setPositions(ends.flatMap((end) => end.toArray()))
    lines.geometry = geometry
    lines.computeLineDistances()
    return () => geometry.dispose()
  }, [lines, ends])

  return ends.length > 0 ? <primitive object={lines} /> : null
}
