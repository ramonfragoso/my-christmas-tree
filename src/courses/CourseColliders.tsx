import {
  ConvexHullCollider,
  CuboidCollider,
  CylinderCollider,
  RigidBody,
} from "@react-three/rapier"
import type { RapierCollider } from "@react-three/rapier"
import { MathUtils, type Vector3Tuple } from "three"
import type { Piece } from "./course"
import { cylinderRadius, rampHullPoints } from "./pieceShapes"

const FIXED = "fixed"

const PIECES_BODY = { coursePieces: true }

export function isPieceCollider(collider: RapierCollider) {
  return collider.parent()?.userData === PIECES_BODY
}

export function CourseColliders({ pieces }: { pieces: readonly Piece[] }) {
  return (
    <RigidBody type={FIXED} colliders={false} userData={PIECES_BODY}>
      {pieces.map((piece, index) => (
        <PieceCollider key={colliderKey(piece, index)} piece={piece} />
      ))}
    </RigidBody>
  )
}

function PieceCollider({ piece }: { piece: Piece }) {
  const { shape, position, size } = piece
  const rotation = radians(piece.rotation)
  if (shape === "ramp") {
    return (
      <ConvexHullCollider args={[rampHullPoints(size)]} position={position} rotation={rotation} />
    )
  }
  if (shape === "cylinder") {
    return (
      <CylinderCollider
        args={[size[1] / 2, cylinderRadius(size)]}
        position={position}
        rotation={rotation}
      />
    )
  }
  return <CuboidCollider args={halfOf(size)} position={position} rotation={rotation} />
}

function colliderKey({ shape, position, rotation, size }: Piece, index: number) {
  return [index, shape, ...position, ...rotation, ...size].join(":")
}

function radians([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z)]
}

function halfOf([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [x / 2, y / 2, z / 2]
}
