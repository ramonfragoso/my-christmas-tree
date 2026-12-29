import { useEffect, useMemo } from "react"
import { Group } from "three"
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js"
import { LineSegments2 } from "three/examples/jsm/lines/webgpu/LineSegments2.js"
import { Line2NodeMaterial } from "three/webgpu"
import type { CourseItem } from "./courseItems"
import { itemEdgePoints } from "./itemBoxes"
import { SELECTION_COLOR } from "./selectionColor"

const LINE_PIXELS = 5

const HIDDEN_LINE_PIXELS = 2

const HIDDEN_OPACITY = 0.5

const OVER_PIECES = 10

type SelectionOutlineProps = {
  items: readonly CourseItem[]
  selection: readonly number[]
  color?: string
}

export function SelectionOutline({
  items,
  selection,
  color = SELECTION_COLOR,
}: SelectionOutlineProps) {
  const { group, lines, faint } = useMemo(() => createOutline(color), [color])

  const geometry = useMemo(() => {
    const points = selection.flatMap((index) => (items[index] ? itemEdgePoints(items[index]) : []))
    return new LineSegmentsGeometry().setPositions(points.flatMap((point) => point.toArray()))
  }, [items, selection])

  useEffect(() => () => geometry.dispose(), [geometry])

  useEffect(
    () => () => {
      lines.material.dispose()
      faint.material.dispose()
    },
    [lines, faint],
  )

  lines.geometry = geometry
  faint.geometry = geometry
  return <primitive object={group} />
}

function createOutline(color: string) {
  const lines = createLines(LINE_PIXELS, color)
  const faint = createLines(HIDDEN_LINE_PIXELS, color)
  faint.material.depthTest = false
  faint.material.opacity = HIDDEN_OPACITY
  const group = new Group().add(faint, lines)
  return { group, lines, faint }
}

function createLines(linewidth: number, color: string) {
  const material = new Line2NodeMaterial({
    color,
    linewidth,
    transparent: true,
    depthWrite: false,
  })
  const lines = new LineSegments2(new LineSegmentsGeometry(), material)
  lines.frustumCulled = false
  lines.renderOrder = OVER_PIECES
  return lines
}
