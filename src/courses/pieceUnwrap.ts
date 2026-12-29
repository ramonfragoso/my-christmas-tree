import { BufferAttribute, type BufferGeometry } from "three"
import { ACROSS_ATTRIBUTE, UPWARD_ATTRIBUTE } from "@/surfaces/surfaceMaterial"
import type { PieceShape } from "./course"

type SideLengths = [width: number, height: number, depth: number, slope: number]

type Unwrapped = { across: SideLengths; upward: SideLengths }

type Corner = {
  x: number
  y: number
  z: number
}

const HALF = 0.5

const MOSTLY = 0.9

const LEVEL = 0.01

export function unwrapPiece(shape: PieceShape, geometry: BufferGeometry) {
  const positions = geometry.getAttribute("position")
  const normals = geometry.getAttribute("normal")
  const uvs = geometry.getAttribute("uv")
  const across: number[] = []
  const upward: number[] = []

  for (let index = 0; index < positions.count; index += 1) {
    const corner = cornerAt(positions, index)
    const normal = cornerAt(normals, index)
    const unwrapped =
      shape === "cylinder" && Math.abs(normal.y) < MOSTLY
        ? aroundCylinder(corner, uvs.getX(index))
        : ontoFace(corner, normal)
    across.push(...unwrapped.across)
    upward.push(...unwrapped.upward)
  }

  geometry.setAttribute(ACROSS_ATTRIBUTE, new BufferAttribute(new Float32Array(across), 4))
  geometry.setAttribute(UPWARD_ATTRIBUTE, new BufferAttribute(new Float32Array(upward), 4))
  return geometry
}

function aroundCylinder({ y }: Corner, around: number): Unwrapped {
  return { across: [(around - HALF) * Math.PI, 0, 0, 0], upward: [0, y, 0, 0] }
}

function ontoFace({ x, y, z }: Corner, normal: Corner): Unwrapped {
  const behindFront = HALF - z
  if (normal.x > MOSTLY) return { across: [HALF, 0, behindFront, 0], upward: [0, y, 0, 0] }
  if (normal.x < -MOSTLY) return { across: [-HALF, 0, -behindFront, 0], upward: [0, y, 0, 0] }
  if (normal.z < -MOSTLY) return { across: [1 - x, 0, 1, 0], upward: [0, y, 0, 0] }
  if (normal.y < -MOSTLY) return { across: [x, 0, 0, 0], upward: [0, -HALF, -behindFront, 0] }
  if (normal.z > LEVEL && normal.y > LEVEL) {
    return { across: [x, 0, 0, 0], upward: [0, -HALF, 0, behindFront] }
  }
  if (normal.y > MOSTLY) return { across: [x, 0, 0, 0], upward: [0, HALF, behindFront, 0] }
  return { across: [x, 0, 0, 0], upward: [0, y, 0, 0] }
}

function cornerAt(attribute: ReturnType<BufferGeometry["getAttribute"]>, index: number): Corner {
  return { x: attribute.getX(index), y: attribute.getY(index), z: attribute.getZ(index) }
}
