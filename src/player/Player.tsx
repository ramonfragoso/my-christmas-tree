import { CapsuleCollider, RigidBody } from "@react-three/rapier"
import type { Vector3Tuple } from "three"
import { useFollowCameraTuning } from "@/camera/useFollowCameraTuning"
import { PLAYER_HEIGHT } from "./playerSpot"
import { usePlayerMovement } from "./usePlayerMovement"

const SPAWN = { feet: [0, 0.1, 6] as Vector3Tuple, yaw: 0, elevation: 0.3 }

const SLIDES_ALONG_WALLS = 0

const CAP_SEGMENTS = 8

const RADIAL_SEGMENTS = 24

export function Player() {
  const { body, lookTarget, tuning } = usePlayerMovement(SPAWN)
  const { lookHeight } = useFollowCameraTuning()
  const radius = tuning.capsuleRadius
  const capsuleHalfHeight = PLAYER_HEIGHT / 2 - radius
  const capsuleCenter: Vector3Tuple = [0, PLAYER_HEIGHT / 2, 0]

  return (
    <RigidBody ref={body} colliders={false} position={SPAWN.feet} lockRotations canSleep={false}>
      <CapsuleCollider
        args={[capsuleHalfHeight, radius]}
        position={capsuleCenter}
        friction={SLIDES_ALONG_WALLS}
      />
      <mesh position={capsuleCenter} castShadow receiveShadow>
        <capsuleGeometry args={[radius, capsuleHalfHeight * 2, CAP_SEGMENTS, RADIAL_SEGMENTS]} />
        <meshStandardMaterial color={tuning.color} />
      </mesh>
      <object3D ref={lookTarget} position={[0, lookHeight, 0]} />
    </RigidBody>
  )
}
