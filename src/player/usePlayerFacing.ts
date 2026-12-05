import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import { type Group, MathUtils } from "three"
import { playerSpawn } from "./playerSpawn"
import { playerSpot } from "./playerSpot"

const FACING_MIN_SPEED = 0.5

const FULL_TURN = Math.PI * 2

export function usePlayerFacing(facingTime: number) {
  const facing = useRef<Group>(null!)
  const started = useRef(false)

  useFrame((_, delta) => {
    const turning = facing.current
    if (!started.current) {
      turning.rotation.y = playerSpawn.yaw
      started.current = true
    }
    const { x, z } = playerSpot.velocity
    if (x * x + z * z < FACING_MIN_SPEED * FACING_MIN_SPEED) return
    const walkingYaw = Math.atan2(-x, -z)
    turning.rotation.y = turnToward(turning.rotation.y, walkingYaw, 1 / facingTime, delta)
  })

  return facing
}

function turnToward(current: number, target: number, rate: number, seconds: number) {
  const shortest = MathUtils.euclideanModulo(target - current + Math.PI, FULL_TURN) - Math.PI
  const turned = current + shortest * (1 - Math.exp(-rate * seconds))
  return MathUtils.euclideanModulo(turned + Math.PI, FULL_TURN) - Math.PI
}
