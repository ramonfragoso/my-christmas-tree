import { useFrame } from "@react-three/fiber"
import type { RapierRigidBody } from "@react-three/rapier"
import { useRef } from "react"
import { MathUtils, type Object3D, Vector3, type Vector3Tuple } from "three"
import { useFollowCamera } from "@/camera/useFollowCamera"
import { aimState } from "@/throwing/aimState"
import { useAimTuning } from "@/throwing/useAimTuning"
import { READ_INPUT_PRIORITY } from "@/world/physicsSettings"
import { createOrbitView, turnOrbit } from "./orbitView"
import { playerSpot } from "./playerSpot"
import { usePlayerControls } from "./usePlayerControls"
import { usePlayerTuning } from "./usePlayerTuning"

const UP = new Vector3(0, 1, 0)

const FALL_LIMIT = -20

const AT_REST = { x: 0, y: 0, z: 0 }

const WAKE_UP = true

const direction = new Vector3()

type Spawn = { feet: Vector3Tuple; yaw: number; elevation: number }

export function usePlayerMovement(spawn: Spawn) {
  const body = useRef<RapierRigidBody>(null)
  const lookTarget = useRef<Object3D>(null!)
  const view = useRef(createOrbitView(spawn.yaw, spawn.elevation))
  const readControls = usePlayerControls()
  const tuning = usePlayerTuning()
  const aim = useAimTuning()
  useFollowCamera(lookTarget, view)

  useFrame((_, delta) => {
    const player = body.current
    if (!player) return
    const controls = readControls(delta)
    turnOrbit(view.current, controls.look)
    if (player.translation().y < FALL_LIMIT) {
      respawn(player, spawn.feet)
      return
    }
    const walkSpeed = MathUtils.lerp(tuning.walkSpeed, aim.aimWalkSpeed, aimState.blend)
    direction.set(controls.walk.x, 0, -controls.walk.y).applyAxisAngle(UP, view.current.yaw)
    const fallSpeed = player.linvel().y
    player.setLinvel(
      { x: direction.x * walkSpeed, y: fallSpeed, z: direction.z * walkSpeed },
      WAKE_UP,
    )
    playerSpot.feet.copy(player.translation())
    playerSpot.velocity.set(direction.x * walkSpeed, fallSpeed, direction.z * walkSpeed)
  }, READ_INPUT_PRIORITY)

  return { body, lookTarget, tuning }
}

function respawn(player: RapierRigidBody, [x, y, z]: Vector3Tuple) {
  player.setTranslation({ x, y, z }, WAKE_UP)
  player.setLinvel(AT_REST, WAKE_UP)
}
