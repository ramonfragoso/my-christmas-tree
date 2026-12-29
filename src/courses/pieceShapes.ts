import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  type Vector3Tuple,
} from "three"
import type { PieceShape } from "./course"
import { unwrapPiece } from "./pieceUnwrap"

const UNIT = 1

const HALF = UNIT / 2

const CYLINDER_SEGMENTS = 24

const CYLINDER_RINGS = 1

const CLOSED_ENDS = false

const SEAM_AT_THE_BACK = -Math.PI

const RAMP_CORNERS: Vector3Tuple[] = [
  [-HALF, -HALF, -HALF],
  [HALF, -HALF, -HALF],
  [HALF, -HALF, HALF],
  [-HALF, -HALF, HALF],
  [-HALF, HALF, -HALF],
  [HALF, HALF, -HALF],
]

const RAMP_TRIANGLES = [
  [0, 1, 2],
  [0, 2, 3],
  [0, 4, 5],
  [0, 5, 1],
  [3, 2, 5],
  [3, 5, 4],
  [0, 3, 4],
  [1, 5, 2],
]

export function createPieceGeometries(): Record<PieceShape, BufferGeometry> {
  return {
    box: unwrapPiece("box", new BoxGeometry(UNIT, UNIT, UNIT)),
    ramp: unwrapPiece("ramp", createRampGeometry()),
    cylinder: unwrapPiece("cylinder", createCylinderGeometry()),
  }
}

export function rampHullPoints([width, height, depth]: Vector3Tuple) {
  return new Float32Array(RAMP_CORNERS.flatMap(([x, y, z]) => [x * width, y * height, z * depth]))
}

export function cylinderRadius([width]: Vector3Tuple) {
  return width / 2
}

function createCylinderGeometry() {
  return new CylinderGeometry(
    HALF,
    HALF,
    UNIT,
    CYLINDER_SEGMENTS,
    CYLINDER_RINGS,
    CLOSED_ENDS,
    SEAM_AT_THE_BACK,
  )
}

function createRampGeometry() {
  const positions = new Float32Array(
    RAMP_TRIANGLES.flatMap((triangle) => triangle.flatMap((corner) => RAMP_CORNERS[corner])),
  )
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(positions, 3))
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array((positions.length / 3) * 2), 2))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}
