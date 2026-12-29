import { type BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute } from "three"
import { WORN_SIZE_ATTRIBUTE } from "@/surfaces/surfaceMaterial"
import type { Piece } from "./course"

const VALUES_PER_PIECE = 4

export function withWornSizes(geometry: BufferGeometry, capacity: number) {
  const sized = geometry.clone()
  const sizes = new InstancedBufferAttribute(
    new Float32Array(capacity * VALUES_PER_PIECE),
    VALUES_PER_PIECE,
  )
  sizes.setUsage(DynamicDrawUsage)
  return sized.setAttribute(WORN_SIZE_ATTRIBUTE, sizes)
}

export function writeWornSize(geometry: BufferGeometry, instance: number, piece: Piece) {
  const [width, height, depth] = piece.size
  const sizes = geometry.getAttribute(WORN_SIZE_ATTRIBUTE)
  sizes.setXYZW(
    instance,
    width,
    height,
    piece.shape === "cylinder" ? width : depth,
    piece.surfaceTurned ? 1 : 0,
  )
  sizes.needsUpdate = true
}
