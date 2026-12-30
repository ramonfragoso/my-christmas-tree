import { DoubleSide, type Mesh, type Vector3Tuple } from "three"
import { ROOF_LAYER } from "@/lights/roofLayer"

const ROOF_POSITION: Vector3Tuple = [0, 9, -4]

const ROOF_ROTATION: Vector3Tuple = [-Math.PI / 2, 0, 0]

const ROOF_SIZE: [number, number] = [20, 20]

export function RoofShadow() {
  return (
    <mesh
      ref={castOnlyByMoonlight}
      position={ROOF_POSITION}
      rotation={ROOF_ROTATION}
      castShadow
      receiveShadow={false}
    >
      <planeGeometry args={ROOF_SIZE} />
      <meshStandardMaterial transparent opacity={0} side={DoubleSide} />
    </mesh>
  )
}

function castOnlyByMoonlight(roof: Mesh | null) {
  roof?.layers.set(ROOF_LAYER)
}
