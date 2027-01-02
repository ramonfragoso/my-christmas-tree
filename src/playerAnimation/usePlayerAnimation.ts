import { useFrame } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { useEffect, useMemo } from "react"
import { type AnimationClip, type Object3D, Vector3 } from "three"
import { carriedPlunger, isCarrying } from "@/carry/carriedPlunger"
import { useCarryTuning } from "@/carry/useCarryTuning"
import { createHandSpot, LEFT_HAND, probeHand, RIGHT_HAND, wristOver } from "@/ledges/handProbe"
import type { LedgeRays } from "@/ledges/ledgeProbe"
import { ledgeSight } from "@/ledges/ledgeSight"
import { useLedgeHandsTuning } from "@/ledges/useLedgeHandsTuning"
import { isPlayerFrozen } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"
import { aimState, pendingThrow } from "@/throwing/aimState"
import { useAimPoseTuning } from "@/throwing/useAimPoseTuning"
import { useChargeBendTuning } from "@/throwing/useChargeBendTuning"
import { useThrowWhipTuning } from "@/throwing/useThrowWhipTuning"
import { PLAYER_ANIMATION_PRIORITY } from "@/world/physicsSettings"
import {
  aimRay,
  createSceneRay,
  isPlayerScenery,
  playerScenery,
  LEDGE_SCENERY,
} from "@/world/sceneQueries"
import { type AnimatorInput, PlayerAnimator } from "./playerAnimator"
import { useDanglingHairTuning, useHatTailTuning } from "./useDanglingTuning"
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
  carry: {
    carrying: false,
    gripRadius: 0,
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
  const hatTail = useHatTailTuning()
  const danglingHair = useDanglingHairTuning()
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
      hatTail,
      danglingHair,
    }),
    [run, jump, lean, hands, carry, aimPose, chargeBend, throwWhip, hatTail, danglingHair],
  )
  const animator = useMemo(() => new PlayerAnimator(model, clips), [model, clips])
  const spots = useMemo(() => SIDES.map(createHandSpot), [])
  const rays = useMemo<LedgeRays>(
    () => ({
      wall: createSceneRay(rapier),
      down: createSceneRay(rapier),
      filter: playerScenery(rapier),
      groups: LEDGE_SCENERY,
      scenery: isPlayerScenery,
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
    input.groundSpeed = isPlayerFrozen() ? 0 : Math.hypot(velocity.x, velocity.z)
    input.reaching = ledgeSight.seen
    if (ledgeSight.seen) {
      SIDES.forEach((side, index) => {
        probeHand(world, rays, side, spots[index])
        wristOver(spots[index], hands, input.hands[index])
      })
    }
    input.floorHeight = playerSpot.hanging ? floorUnderFeet() : NO_FLOOR
    readCarry()
    animator.update(input, tuning, delta)
    model.getWorldPosition(playerSpot.shownFeet)
    showCarry()
  }, PLAYER_ANIMATION_PRIORITY)

  function readCarry() {
    const { carry } = input
    carry.carrying = playerSpot.carrying && isCarrying()
    carry.gripRadius = carriedPlunger.gripRadius
    carry.aiming = aimState.aiming
    carry.charge = aimState.charge
    carry.snapping = pendingThrow.snapping
    carry.thrownCharge = pendingThrow.charge
  }

  function showCarry() {
    const { carry } = animator
    if (carry.letGo && pendingThrow.snapping) pendingThrow.letGo = true
    if (!carry.holding) return
    carriedPlunger.cupCenter.copy(carry.cupCenter)
    carriedPlunger.letGoPoint.copy(carry.letGoPoint)
    model.getWorldDirection(carriedPlunger.facing).negate()
    carriedPlunger.facing.y = 0
    carriedPlunger.facing.normalize()
    carriedPlunger.shown = true
  }

  function floorUnderFeet() {
    floorRayFrom.copy(playerSpot.feet).y += FLOOR_RAY_ABOVE_FEET
    const hit = world.castRay(
      aimRay(floorRay, floorRayFrom, DOWN),
      FLOOR_RAY_ABOVE_FEET + FLOOR_RAY_BELOW_FEET,
      SOLID,
      rays.filter,
      undefined,
      undefined,
      undefined,
      rays.scenery,
    )
    return hit ? floorRayFrom.y - hit.timeOfImpact : NO_FLOOR
  }

  return animator
}
