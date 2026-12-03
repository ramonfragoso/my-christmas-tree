import { CapsuleCollider, RigidBody } from "@react-three/rapier"
import { useRef } from "react"
import type { Mesh, Vector3Tuple } from "three"
import { BlobShadow } from "@/blobShadow/BlobShadow"
import { useFollowCameraTuning } from "@/camera/useFollowCameraTuning"
import { LedgeGuides } from "@/ledges/LedgeGuides"
import { PLAYER_HEIGHT } from "./playerSpot"
import { usePlayerMovement } from "./usePlayerMovement"

const SPAWN = { feet: [0, 0.1, 6] as Vector3Tuple, yaw: 0, elevation: 0.3 }

const MOVED_BY_CODE = "kinematicPosition"

const CAP_SEGMENTS = 8

const RADIAL_SEGMENTS = 24

export function Player() {
  const { body, lookTarget, tuning } = usePlayerMovement(SPAWN)
  const { lookHeight } = useFollowCameraTuning()
  const capsule = useRef<Mesh>(null)
  const radius = tuning.capsuleRadius
  const capsuleHalfHeight = PLAYER_HEIGHT / 2 - radius
  const capsuleCenter: Vector3Tuple = [0, PLAYER_HEIGHT / 2, 0]

  return (
    <>
      <RigidBody ref={body} type={MOVED_BY_CODE} colliders={false} position={SPAWN.feet}>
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
