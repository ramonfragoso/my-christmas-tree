import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Vector3 } from "three"
import { DIRECTION_ATTRIBUTE, SIDE_ATTRIBUTE } from "./throwPathMaterial"

const VERTICES_PER_POINT = 2

const INDICES_PER_SEGMENT = 6

const SIDES = [-1, 1]

const direction = new Vector3()

export function createRibbon(mostPoints: number) {
  const vertexCount = mostPoints * VERTICES_PER_POINT
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", dynamicAttribute(vertexCount, 3))
  geometry.setAttribute(DIRECTION_ATTRIBUTE, dynamicAttribute(vertexCount, 3))
  geometry.setAttribute(SIDE_ATTRIBUTE, dynamicAttribute(vertexCount, 2))
  geometry.setIndex(ribbonIndices(mostPoints))
  return geometry
}

export function layRibbon(geometry: BufferGeometry, points: Vector3[], count: number) {
  const position = geometry.getAttribute("position") as BufferAttribute
  const directions = geometry.getAttribute(DIRECTION_ATTRIBUTE) as BufferAttribute
  const sides = geometry.getAttribute(SIDE_ATTRIBUTE) as BufferAttribute
  let along = 0
  for (let index = 0; index < count; index++) {
    const point = points[index]
    const before = points[Math.max(index - 1, 0)]
    const after = points[Math.min(index + 1, count - 1)]
    direction.subVectors(after, before).normalize()
    along += point.distanceTo(before)
    SIDES.forEach((side, offset) => {
      const vertex = index * VERTICES_PER_POINT + offset
      position.setXYZ(vertex, point.x, point.y, point.z)
      directions.setXYZ(vertex, direction.x, direction.y, direction.z)
      sides.setXY(vertex, side, along)
    })
  }
  position.needsUpdate = true
  directions.needsUpdate = true
  sides.needsUpdate = true
  geometry.setDrawRange(0, Math.max(count - 1, 0) * INDICES_PER_SEGMENT)
}

function dynamicAttribute(count: number, itemSize: number) {
  return new BufferAttribute(new Float32Array(count * itemSize), itemSize).setUsage(
    DynamicDrawUsage,
  )
}

function ribbonIndices(mostPoints: number) {
  const indices: number[] = []
  for (let segment = 0; segment < mostPoints - 1; segment++) {
    const first = segment * VERTICES_PER_POINT
    indices.push(first, first + 1, first + 2, first + 2, first + 1, first + 3)
  }
  return indices
}
