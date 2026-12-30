import { useFrame, useThree } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { MathUtils, type Mesh, type Object3D, Quaternion, Vector3 } from "three"
import type { WebGPURenderer } from "three/webgpu"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { aimRay, createSceneRay, isPlayerScenery, playerScenery } from "@/world/sceneQueries"
import { createBlobShadowMaterial } from "./blobShadowMaterial"
import { useBlobShadowTuning } from "./useBlobShadowTuning"

const LONGEST_DROP = 40

const LIFT = 0.01

const SMALLEST = 0.5

const FAINTEST = 0.2

const SOLID = true

const FACING = new Vector3(0, 0, 1)

const DOWN = new Vector3(0, -1, 0)

const origin = new Vector3()

const surfaceNormal = new Vector3()

const tilt = new Quaternion()

export function useBlobShadow(player: RefObject<Object3D | null>) {
  const { world, rapier } = useRapier()
  const tuning = useBlobShadowTuning()
  const blob = useRef<Mesh>(null!)
  const ray = useMemo(() => createSceneRay(rapier), [rapier])
  const filter = useMemo(() => playerScenery(rapier), [rapier])
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const { material, darkness } = useMemo(
    () => createBlobShadowMaterial(renderer.reversedDepthBuffer),
    [renderer],
  )

  useEffect(() => () => material.dispose(), [material])

  useFrame(() => {
    const shadow = blob.current
    if (!player.current) return
    player.current.getWorldPosition(origin)
    const hit = playerSpot.hanging
      ? null
      : world.castRayAndGetNormal(
          aimRay(ray, origin, DOWN),
          LONGEST_DROP,
          SOLID,
          filter,
          undefined,
          undefined,
          undefined,
          isPlayerScenery,
        )
    shadow.visible = hit !== null
    if (!hit) return
    const height = Math.max(hit.timeOfImpact - PLAYER_HEIGHT / 2, 0)
    const rise = MathUtils.clamp(height / tuning.blobFadeHeight, 0, 1)
    surfaceNormal.set(hit.normal.x, hit.normal.y, hit.normal.z)
    shadow.position.copy(origin).addScaledVector(DOWN, hit.timeOfImpact)
    shadow.position.addScaledVector(surfaceNormal, LIFT)
    shadow.quaternion.copy(tilt.setFromUnitVectors(FACING, surfaceNormal))
    shadow.scale.setScalar(tuning.blobSize * MathUtils.lerp(1, SMALLEST, rise))
    darkness.value = tuning.blobOpacity * MathUtils.lerp(1, FAINTEST, rise)
  })

  return { blob, material }
}
