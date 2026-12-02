import { Vector3 } from "three"
import type { ModelPart } from "@/models/modelPart"

export type ChainLink = {
  y: number
  bottom: Vector3
  top: Vector3
  length: number
}

export type Anchor = [number, number, number]

const SHORTEST_LINK = 0.1

export function stackChain(chain: readonly ModelPart[], scale: number, normal: Vector3) {
  let top = 0
  return chain.map(({ geometry }): ChainLink => {
    geometry.computeBoundingBox()
    const bounds = geometry.boundingBox!
    const lowest = bounds.min.y * scale
    const highest = bounds.max.y * scale
    const y = top - lowest
    top = y + highest
    return {
      y,
      bottom: normal.clone().multiplyScalar(lowest),
      top: normal.clone().multiplyScalar(highest),
      length: highest - lowest || SHORTEST_LINK,
    }
  })
}

export function orbTop({ geometry }: ModelPart, scale: number, normal: Vector3) {
  geometry.computeBoundingBox()
  return normal.clone().multiplyScalar(geometry.boundingBox!.max.y * scale)
}

export function anchorOf(point: Vector3): Anchor {
  return [point.x, point.y, point.z]
}
