import { CapsuleCollider, RigidBody } from "@react-three/rapier"
import { useMemo, useRef } from "react"
import type { Mesh, Vector3Tuple } from "three"
import { BlobShadow } from "@/blobShadow/BlobShadow"
import { useFollowCameraTuning } from "@/camera/useFollowCameraTuning"
import { LedgeGuides } from "@/ledges/LedgeGuides"
import { playerSpawn } from "./playerSpawn"
import { PLAYER_HEIGHT } from "./playerSpot"
import { usePlayerMovement } from "./usePlayerMovement"

const MOVED_BY_CODE = "kinematicPosition"

const CAP_SEGMENTS = 8

const RADIAL_SEGMENTS = 24

export function Player() {
  const { body, lookTarget, tuning } = usePlayerMovement()
  const { lookHeight } = useFollowCameraTuning()
  const capsule = useRef<Mesh>(null)
  const startFeet = useMemo(() => playerSpawn.feet.toArray(), [])
  const radius = tuning.capsuleRadius
  const capsuleHalfHeight = PLAYER_HEIGHT / 2 - radius
  const capsuleCenter: Vector3Tuple = [0, PLAYER_HEIGHT / 2, 0]

  return (
    <>
      <RigidBody ref={body} type={MOVED_BY_CODE} colliders={false} position={startFeet}>
        <CapsuleCollider args={[capsuleHalfHeight, radius]} position={capsuleCenter} />
        <mesh ref={capsule} position={capsuleCenter} receiveShadow>
          <capsuleGeometry args={[radius, capsuleHalfHeight * 2, CAP_SEGMENTS, RADIAL_SEGMENTS]} />
          <meshStandardMaterial color={tuning.color} />
        </mesh>
        <object3D ref={lookTarget} position={[0, lookHeight, 0]} />
        <LedgeGuides radius={radius} />
      </RigidBody>
      <BlobShadow of={capsule} />
    </>
  )
}
