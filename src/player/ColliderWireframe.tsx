import type { Vector3Tuple } from "three"

const CAP_SEGMENTS = 8

const RADIAL_SEGMENTS = 24

type ColliderWireframeProps = {
  radius: number
  halfHeight: number
  center: Vector3Tuple
  color: string
}

export function ColliderWireframe({ radius, halfHeight, center, color }: ColliderWireframeProps) {
  return (
    <mesh position={center}>
      <capsuleGeometry args={[radius, halfHeight * 2, CAP_SEGMENTS, RADIAL_SEGMENTS]} />
      <meshBasicMaterial color={color} wireframe />
    </mesh>
  )
}
