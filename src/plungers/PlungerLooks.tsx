import type { Euler } from "@react-three/fiber"
import { useMemo } from "react"
import { ConeGeometry, CylinderGeometry, MeshStandardMaterial } from "three"
import { fadeNearCamera } from "@/nearFade/nearFade"
import {
  CUP_DEPTH,
  CUP_FACE,
  CUP_RADIUS,
  HANDLE_LENGTH,
  HANDLE_RADIUS,
  HANDLE_START,
  RIM_THICKNESS,
} from "./plungerShape"

const ALONG_THE_HANDLE: Euler = [Math.PI / 2, 0, 0]

const ROUND_SIDES = 24

const HANDLE_COLOR = "#e9dcc0"

const CUP_COLOR = "#b3261e"

const CUP_ROUGHNESS = 0.45

const HANDLE_ROUGHNESS = 0.7

export type PlungerParts = ReturnType<typeof makePlungerParts>

export function usePlungerParts() {
  return useMemo(makePlungerParts, [])
}

function makePlungerParts() {
  return {
    handle: new CylinderGeometry(HANDLE_RADIUS, HANDLE_RADIUS, HANDLE_LENGTH, ROUND_SIDES),
    cup: new ConeGeometry(CUP_RADIUS, CUP_DEPTH, ROUND_SIDES),
    rim: new CylinderGeometry(CUP_RADIUS, CUP_RADIUS, RIM_THICKNESS, ROUND_SIDES),
    wood: fadeNearCamera(
      new MeshStandardMaterial({ color: HANDLE_COLOR, roughness: HANDLE_ROUGHNESS }),
    ),
    rubber: fadeNearCamera(
      new MeshStandardMaterial({ color: CUP_COLOR, roughness: CUP_ROUGHNESS }),
    ),
  }
}

export function PlungerLooks({ parts }: { parts: PlungerParts }) {
  return (
    <>
      <mesh
        geometry={parts.handle}
        material={parts.wood}
        position={[0, 0, HANDLE_START + HANDLE_LENGTH / 2]}
        rotation={ALONG_THE_HANDLE}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={parts.cup}
        material={parts.rubber}
        rotation={ALONG_THE_HANDLE}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={parts.rim}
        material={parts.rubber}
        position={[0, 0, CUP_FACE + RIM_THICKNESS / 2]}
        rotation={ALONG_THE_HANDLE}
        castShadow
        receiveShadow
      />
    </>
  )
}
