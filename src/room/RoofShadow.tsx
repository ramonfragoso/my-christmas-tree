import { DoubleSide, type Vector3Tuple } from "three"

const ROOF_POSITION: Vector3Tuple = [0, 9, -4]

const ROOF_ROTATION: Vector3Tuple = [-Math.PI / 2, 0, 0]

const ROOF_SIZE: [number, number] = [20, 20]

export function RoofShadow() {
  return (
    <mesh position={ROOF_POSITION} rotation={ROOF_ROTATION} castShadow receiveShadow={false}>
      <planeGeometry args={ROOF_SIZE} />
      <meshStandardMaterial transparent opacity={0} side={DoubleSide} />
    </mesh>
  )
}
