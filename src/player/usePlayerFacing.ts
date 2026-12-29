import { useFrame, useThree } from "@react-three/fiber"
import { useRef } from "react"
import { type Group, MathUtils, Vector3 } from "three"
import { ledgeSight } from "@/ledges/ledgeSight"
import { useLedgeHandsTuning } from "@/ledges/useLedgeHandsTuning"
import { aimState, pendingThrow } from "@/throwing/aimState"
import { useAimPoseTuning } from "@/throwing/useAimPoseTuning"
import { PLAYER_FACING_PRIORITY } from "@/world/physicsSettings"
import { dressingYaw } from "@/wardrobe/wardrobeShot"
import { playerSpawn } from "./playerSpawn"
import { playerSpot } from "./playerSpot"

const FACING_MIN_SPEED = 0.5

const FULL_TURN = Math.PI * 2

const DRESSING_TURN_RATE = 12

const look = new Vector3()

export function usePlayerFacing(facingTime: number) {
  const facing = useRef<Group>(null!)
  const started = useRef(false)
  const camera = useThree((state) => state.camera)
  const { wallFacingTime } = useLedgeHandsTuning()
  const { aimFacingTime } = useAimPoseTuning()

  useFrame((_, delta) => {
    const turning = facing.current
    if (!started.current) {
      turning.rotation.y = playerSpawn.yaw
      started.current = true
    }
    playerSpot.facing = turning.rotation.y
    const dressing = dressingYaw()
    if (dressing !== null) {
      turning.rotation.y = turnToward(turning.rotation.y, dressing, DRESSING_TURN_RATE, delta)
      return
    }
    if (playerSpot.carrying && (aimState.aiming || pendingThrow.snapping)) {
      camera.getWorldDirection(look)
      const lookYaw = Math.atan2(-look.x, -look.z)
      turning.rotation.y = turnToward(turning.rotation.y, lookYaw, 1 / aimFacingTime, delta)
      return
    }
    if (ledgeSight.seen) {
      const { outward } = ledgeSight
      const wallYaw = Math.atan2(outward.x, outward.z)
      turning.rotation.y = turnToward(turning.rotation.y, wallYaw, 1 / wallFacingTime, delta)
      return
    }
    const steered = playerSpot.steering.lengthSq() > 0
    if (!steered && playerSpot.grounded) return
    const { x, z } = steered ? playerSpot.steering : playerSpot.velocity
    if (x * x + z * z < FACING_MIN_SPEED * FACING_MIN_SPEED) return
    const walkingYaw = Math.atan2(-x, -z)
    turning.rotation.y = turnToward(turning.rotation.y, walkingYaw, 1 / facingTime, delta)
  }, PLAYER_FACING_PRIORITY)

  return facing
}

function turnToward(current: number, target: number, rate: number, seconds: number) {
  const shortest = MathUtils.euclideanModulo(target - current + Math.PI, FULL_TURN) - Math.PI
  const turned = current + shortest * (1 - Math.exp(-rate * seconds))
  return MathUtils.euclideanModulo(turned + Math.PI, FULL_TURN) - Math.PI
}
