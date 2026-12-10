import { useFrame, useThree } from "@react-three/fiber"
import type { RapierRigidBody } from "@react-three/rapier"
import { type RefObject, useRef } from "react"
import { MathUtils, Vector3 } from "three"
import { NOT_HELD, releaseBody, shownOrCarryPoint } from "@/balls/ballHold"
import type { BallSpec } from "@/balls/ballSpecs"
import { carriedBall, stopCarrying } from "@/carry/carriedBall"
import { readGamepad } from "@/input/gamepad"
import { useHeldKeys } from "@/input/useHeldKeys"
import { playerSpot } from "@/player/playerSpot"
import { CARRY_PRIORITY } from "@/world/physicsSettings"
import { isAimPressed, isThrowPressed } from "./aimInput"
import { aimingStore, aimState, chargeStore, pendingThrow, throwPlan } from "./aimState"
import { chargeFraction, throwSpeed } from "./throwMath"
import { useAimTuning } from "./useAimTuning"

const AIM_TARGET_DISTANCE = 25

const WAKE_UP = true

const CHARGE_BAR_STEPS = 100

const LONGEST_SNAP = 0.5

const forward = new Vector3()

const aimPoint = new Vector3()

const launchFrom = new Vector3()

const launchVelocity = new Vector3()

type BallThrowing = {
  bodies: RefObject<(RapierRigidBody | null)[]>
  held: RefObject<number>
  specs: readonly BallSpec[]
}

export function useBallThrowing({ bodies, held, specs }: BallThrowing) {
  const heldKeys = useHeldKeys()
  const camera = useThree((state) => state.camera)
  const tuning = useAimTuning()
  const charging = useRef(false)
  const heldTime = useRef(0)
  const wasThrowHeld = useRef(false)
  const snappingFor = useRef(0)

  useFrame((_, delta) => {
    const gamepad = readGamepad()
    const keys = heldKeys.current
    const carrying = held.current !== NOT_HELD
    const aiming = isAimPressed(keys, gamepad)
    const throwHeld = isThrowPressed(keys, gamepad)
    const justPressed = throwHeld && !wasThrowHeld.current
    const justReleased = !throwHeld && wasThrowHeld.current
    wasThrowHeld.current = throwHeld

    moveBlend(aiming, delta, tuning.aimBlendTime)
    followCharge(delta, tuning.aimBlendTime)
    aimState.aiming = aiming
    aimingStore.set(aiming)
    if (pendingThrow.snapping) {
      snappingFor.current += delta
      if (!carrying) endSnap()
      else if (pendingThrow.letGo || snappingFor.current > LONGEST_SNAP) letGo()
      return
    }
    if (!aiming || !carrying) {
      stopAiming(charging, heldTime)
      return
    }

    if (justPressed) {
      charging.current = true
      heldTime.current = 0
    }
    if (charging.current && throwHeld) heldTime.current += delta
    const fraction = chargeFraction(heldTime.current, tuning)
    const showingCharge = charging.current && heldTime.current >= tuning.tapTime
    aimState.charge = showingCharge ? fraction : 0
    chargeStore.set(
      showingCharge ? Math.round(fraction * CHARGE_BAR_STEPS) / CHARGE_BAR_STEPS : null,
    )

    const body = bodies.current[held.current]
    const radius = specs[held.current].radius
    if (carriedBall.shown) throwPlan.origin.copy(carriedBall.letGoPoint)
    else shownOrCarryPoint(throwPlan.origin, radius)
    aimFrom(throwPlan.origin, throwSpeed(fraction, tuning), throwPlan.velocity)
    throwPlan.body = body
    throwPlan.active = true

    if (charging.current && justReleased && body && !playerSpot.hanging) {
      pendingThrow.charge = fraction
      pendingThrow.snapping = true
      pendingThrow.letGo = false
      snappingFor.current = 0
      stopAiming(charging, heldTime)
    }
  }, CARRY_PRIORITY)

  function aimFrom(origin: Vector3, speed: number, velocity: Vector3) {
    camera.getWorldDirection(forward)
    aimPoint.copy(camera.position).addScaledVector(forward, AIM_TARGET_DISTANCE)
    return velocity.subVectors(aimPoint, origin).normalize().multiplyScalar(speed)
  }

  function letGo() {
    const body = bodies.current[held.current]
    shownOrCarryPoint(launchFrom, specs[held.current].radius)
    aimFrom(launchFrom, throwSpeed(pendingThrow.charge, tuning), launchVelocity)
    if (body) {
      releaseBody(body)
      body.setTranslation(launchFrom, WAKE_UP)
      body.setLinvel(launchVelocity, WAKE_UP)
    }
    held.current = NOT_HELD
    playerSpot.carrying = false
    stopCarrying()
    endSnap()
  }
}

function endSnap() {
  pendingThrow.snapping = false
  pendingThrow.letGo = false
}

function moveBlend(aiming: boolean, delta: number, blendTime: number) {
  const step = delta / blendTime
  aimState.blend = MathUtils.clamp(aimState.blend + (aiming ? step : -step), 0, 1)
}

function followCharge(delta: number, blendTime: number) {
  const eased = aimState.zoom - delta / blendTime
  aimState.zoom = Math.max(aimState.charge, eased)
}

function stopAiming(charging: RefObject<boolean>, heldTime: RefObject<number>) {
  charging.current = false
  heldTime.current = 0
  aimState.charge = 0
  chargeStore.set(null)
  throwPlan.active = false
  throwPlan.body = null
}
