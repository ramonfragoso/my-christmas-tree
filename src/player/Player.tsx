import { CapsuleCollider, RigidBody } from "@react-three/rapier"
import { useMemo, useRef } from "react"
import type { Object3D, Vector3Tuple } from "three"
import { BlobShadow } from "@/blobShadow/BlobShadow"
import { useFollowCameraTuning } from "@/camera/useFollowCameraTuning"
import { IN_DEVELOPMENT } from "@/debug/development"
import { LedgeGuides } from "@/ledges/LedgeGuides"
import { ColliderWireframe } from "./ColliderWireframe"
import { playerSpawn } from "./playerSpawn"
import { PLAYER_HEIGHT } from "./playerSpot"
import { PlayerModel } from "./PlayerModel"
import { usePlayerMovement } from "./usePlayerMovement"

const MOVED_BY_CODE = "kinematicPosition"

export function Player() {
  const { body, lookTarget, tuning } = usePlayerMovement()
  const { lookHeight } = useFollowCameraTuning()
  const bodyCenter = useRef<Object3D>(null)
  const startFeet = useMemo(() => playerSpawn.feet.toArray(), [])
  const radius = tuning.capsuleRadius
  const capsuleHalfHeight = PLAYER_HEIGHT / 2 - radius
  const capsuleCenter: Vector3Tuple = [0, PLAYER_HEIGHT / 2, 0]

  return (
    <>
      <RigidBody ref={body} type={MOVED_BY_CODE} colliders={false} position={startFeet}>
        <CapsuleCollider args={[capsuleHalfHeight, radius]} position={capsuleCenter} />
        <object3D ref={bodyCenter} position={capsuleCenter} />
        <PlayerModel />
        {IN_DEVELOPMENT && tuning.showCollider && (
          <ColliderWireframe
            radius={radius}
            halfHeight={capsuleHalfHeight}
            center={capsuleCenter}
            color={tuning.color}
          />
        )}
        <object3D ref={lookTarget} position={[0, lookHeight, 0]} />
        <LedgeGuides radius={radius} />
      </RigidBody>
      <BlobShadow of={bodyCenter} />
    </>
  )
}
