import { useFrame } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { useEffect, useMemo } from "react"
import { type AnimationClip, type Object3D, Vector3 } from "three"
import { carriedBall, isCarrying } from "@/carry/carriedBall"
import { useCarryTuning } from "@/carry/useCarryTuning"
import {
  createHandSpot,
  type HandRays,
  LEFT_HAND,
  probeHand,
  RIGHT_HAND,
  wristOver,
} from "@/ledges/handProbe"
import { ledgeSight } from "@/ledges/ledgeSight"
import { useLedgeHandsTuning } from "@/ledges/useLedgeHandsTuning"
import { playerSpot } from "@/player/playerSpot"
import { aimState, pendingThrow } from "@/throwing/aimState"
import { useAimPoseTuning } from "@/throwing/useAimPoseTuning"
import { useChargeBendTuning } from "@/throwing/useChargeBendTuning"
import { useThrowWhipTuning } from "@/throwing/useThrowWhipTuning"
import { PLAYER_ANIMATION_PRIORITY } from "@/world/physicsSettings"
import { aimRay, createSceneRay, solidScenery } from "@/world/sceneQueries"
import { type AnimatorInput, PlayerAnimator } from "./playerAnimator"
import { useJumpAnimationTuning } from "./useJumpAnimationTuning"
import { useLeanTuning } from "./useLeanTuning"
import { useRunTuning } from "./useRunTuning"

const NO_FLOOR = -Infinity

const FLOOR_RAY_ABOVE_FEET = 0.5

const FLOOR_RAY_BELOW_FEET = 1

const SOLID = true

const DOWN = new Vector3(0, -1, 0)

const SIDES = [LEFT_HAND, RIGHT_HAND]

const floorRayFrom = new Vector3()

const input: AnimatorInput = {
  grounded: true,
  hanging: false,
  upwardSpeed: 0,
  groundSpeed: 0,
  reaching: false,
  hands: [new Vector3(), new Vector3()],
  floorHeight: NO_FLOOR,
  ball: {
    carrying: false,
    radius: 0,
    aiming: false,
    charge: 0,
    snapping: false,
    thrownCharge: 0,
  },
}

export function usePlayerAnimation(model: Object3D, clips: AnimationClip[]) {
  const { world, rapier } = useRapier()
  const run = useRunTuning()
  const jump = useJumpAnimationTuning()
  const lean = useLeanTuning()
  const hands = useLedgeHandsTuning()
  const carry = useCarryTuning()
  const aimPose = useAimPoseTuning()
  const chargeBend = useChargeBendTuning()
  const throwWhip = useThrowWhipTuning()
  const tuning = useMemo(
    () => ({
      ...run,
      ...jump,
      ...lean,
      ...hands,
      carry,
      aimPose,
      chargeBend,
      throwWhip,
    }),
    [run, jump, lean, hands, carry, aimPose, chargeBend, throwWhip],
  )
  const animator = useMemo(() => new PlayerAnimator(model, clips), [model, clips])
  const spots = useMemo(() => SIDES.map(createHandSpot), [])
  const rays = useMemo<HandRays>(
    () => ({
      wall: createSceneRay(rapier),
      top: createSceneRay(rapier),
      filter: solidScenery(rapier),
    }),
    [rapier],
  )
  const floorRay = useMemo(() => createSceneRay(rapier), [rapier])

  useEffect(() => {
    animator.start()
    return () => animator.stop()
  }, [animator])

  useFrame((_, delta) => {
    const { velocity } = playerSpot
    input.grounded = playerSpot.grounded
    input.hanging = playerSpot.hanging
    input.upwardSpeed = velocity.y
    input.groundSpeed = Math.hypot(velocity.x, velocity.z)
    input.reaching = ledgeSight.seen
    if (ledgeSight.seen) {
      SIDES.forEach((side, index) => {
        probeHand(world, rays, side, hands, spots[index])
        wristOver(spots[index], hands, input.hands[index])
      })
    }
    input.floorHeight = playerSpot.hanging ? floorUnderFeet() : NO_FLOOR
    readBall()
    animator.update(input, tuning, delta)
    showBall()
  }, PLAYER_ANIMATION_PRIORITY)

  function readBall() {
    const { ball } = input
    ball.carrying = playerSpot.carrying && isCarrying()
    ball.radius = carriedBall.radius
    ball.aiming = aimState.aiming
    ball.charge = aimState.charge
    ball.snapping = pendingThrow.snapping
    ball.thrownCharge = pendingThrow.charge
  }

  function showBall() {
    const { ball } = animator
    if (ball.letGo && pendingThrow.snapping) pendingThrow.letGo = true
    if (!ball.holding) return
    carriedBall.center.copy(ball.ballCenter)
    carriedBall.letGoPoint.copy(ball.letGoPoint)
    carriedBall.shown = true
  }

  function floorUnderFeet() {
    floorRayFrom.copy(playerSpot.feet).y += FLOOR_RAY_ABOVE_FEET
    const hit = world.castRay(
      aimRay(floorRay, floorRayFrom, DOWN),
      FLOOR_RAY_ABOVE_FEET + FLOOR_RAY_BELOW_FEET,
      SOLID,
      rays.filter,
    )
    return hit ? floorRayFrom.y - hit.timeOfImpact : NO_FLOOR
  }

  return animator
}
