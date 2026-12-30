import { useFrame, useThree } from "@react-three/fiber"
import { type RefObject, useEffect, useRef } from "react"
import { MathUtils, Vector3 } from "three"
import { carriedPlunger, stopCarrying } from "@/carry/carriedPlunger"
import { carried, dropThing, followFirmFooting } from "@/carry/carriedThing"
import { entryShot } from "@/entrance/entryShot"
import { readGamepad } from "@/input/gamepad"
import { panelHoldsInput } from "@/input/openPanel"
import { useHeldKeys } from "@/input/useHeldKeys"
import { playerSpot } from "@/player/playerSpot"
import { shownOrCarryPoint } from "@/plungers/plungerHold"
import { CARRY_PRIORITY } from "@/world/physicsSettings"
import { isAimPressed, isThrowPressed } from "./aimInput"
import {
  aimingStore,
  aimState,
  chargeEnded,
  chargeStarted,
  chargeStore,
  crosshairStore,
  pendingThrow,
  throwPlan,
  throwStarted,
} from "./aimState"
import { chargeFraction, secondsToCharge, throwSpeed } from "./throwMath"
import { useAimTuning } from "./useAimTuning"

const AIM_TARGET_DISTANCE = 25

const CHARGE_BAR_STEPS = 100

const LONGEST_SNAP = 0.5

const forward = new Vector3()

const aimPoint = new Vector3()

const launchFrom = new Vector3()

const launchVelocity = new Vector3()

export function useThrowing() {
  const heldKeys = useHeldKeys()
  const camera = useThree((state) => state.camera)
  const tuning = useAimTuning()
  const charging = useRef(false)
  const heldTime = useRef(0)
  const wasThrowHeld = useRef(false)
  const snappingFor = useRef(0)
  const carriedDuringAim = useRef(false)

  useEffect(() => endCharge, [])

  useFrame((_, delta) => {
    const gamepad = readGamepad()
    const keys = heldKeys.current
    followFirmFooting()
    const thing = carried.thing
    const carrying = thing !== null
    playerSpot.carrying = carrying
    const aiming = !entryShot.running && !panelHoldsInput() && isAimPressed(keys, gamepad)
    const throwHeld = isThrowPressed(keys, gamepad)
    const justPressed = throwHeld && !wasThrowHeld.current
    const justReleased = !throwHeld && wasThrowHeld.current
    wasThrowHeld.current = throwHeld

    moveBlend(aiming, delta, tuning.aimBlendTime)
    followCharge(delta, tuning.aimBlendTime)
    aimState.aiming = aiming
    aimingStore.set(aiming)
    carriedDuringAim.current = aiming && (carrying || carriedDuringAim.current)
    crosshairStore.set(aiming && !carriedDuringAim.current)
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
    if (showingCharge && chargeStore.get() === null) {
      chargeStarted.emit({ secondsToFull: secondsToCharge(tuning) })
    }
    aimState.charge = showingCharge ? fraction : 0
    chargeStore.set(
      showingCharge ? Math.round(fraction * CHARGE_BAR_STEPS) / CHARGE_BAR_STEPS : null,
    )

    const body = thing.body()
    if (carriedPlunger.shown) throwPlan.origin.copy(carriedPlunger.letGoPoint)
    else shownOrCarryPoint(throwPlan.origin)
    aimFrom(throwPlan.origin, throwSpeed(fraction, tuning), throwPlan.velocity)
    throwPlan.body = body
    throwPlan.boxHalf = thing.boxHalf
    throwPlan.active = true

    if (charging.current && justReleased && body && !playerSpot.hanging) {
      pendingThrow.charge = fraction
      pendingThrow.snapping = true
      pendingThrow.letGo = false
      snappingFor.current = 0
      stopAiming(charging, heldTime)
      throwStarted.emit({ charge: fraction })
    }
  }, CARRY_PRIORITY)

  function aimFrom(origin: Vector3, speed: number, velocity: Vector3) {
    camera.getWorldDirection(forward)
    aimPoint.copy(camera.position).addScaledVector(forward, AIM_TARGET_DISTANCE)
    return velocity.subVectors(aimPoint, origin).normalize().multiplyScalar(speed)
  }

  function letGo() {
    const thing = carried.thing
    shownOrCarryPoint(launchFrom)
    aimFrom(launchFrom, throwSpeed(pendingThrow.charge, tuning), launchVelocity)
    if (thing?.body()) thing.launch(launchFrom, launchVelocity)
    dropThing()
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

function endCharge() {
  if (chargeStore.get() === null) return
  chargeStore.set(null)
  chargeEnded.emit()
}

function stopAiming(charging: RefObject<boolean>, heldTime: RefObject<number>) {
  charging.current = false
  heldTime.current = 0
  aimState.charge = 0
  endCharge()
  throwPlan.active = false
  throwPlan.body = null
  throwPlan.boxHalf = null
}
