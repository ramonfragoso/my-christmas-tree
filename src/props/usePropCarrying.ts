import { useFrame, useThree } from "@react-three/fiber"
import { type RapierRigidBody, useRapier } from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { type Object3D, Quaternion, Vector3 } from "three"
import { carriedPlunger, startCarrying, stopCarrying } from "@/carry/carriedPlunger"
import { dropThing, fallingPastLimit, firmFooting, holdThing } from "@/carry/carriedThing"
import { useCarryTuning } from "@/carry/useCarryTuning"
import type { Prop } from "@/courses/course"
import type { InputDevice } from "@/input/inputDevice"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { useInteractable } from "@/interact/useInteractable"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { aimPrompt, carryPrompt, grabPrompt } from "@/plungers/plungerPrompts"
import { aimState } from "@/throwing/aimState"
import { CARRY_PRIORITY, SHOW_CARRIED_PLUNGER_PRIORITY } from "@/world/physicsSettings"
import { isCarriedKind } from "./propKinds"
import { lookOf } from "./propModels"
import type { PropLooks } from "./usePropLooks"
import type { PropTuning } from "./usePropTuning"

const NOTHING_HELD = -1

const GRAB_REACH = 1

const WAKE_UP = true

const NO_SPIN = { x: 0, y: 0, z: 0 }

const FULL_TURN = Math.PI * 2

const DROP_LIFT = 0.05

const UP = new Vector3(0, 1, 0)

const boxCenter = new Vector3()

const boxHalf = new Vector3()

const local = new Vector3()

const clamped = new Vector3()

const facing = new Vector3()

const lookingAt = new Vector3()

const carriedAt = new Vector3()

const offset = new Vector3()

const spinAxis = new Vector3()

const launchedFrom = new Vector3()

const inverseTurn = new Quaternion()

const carriedTurn = new Quaternion()

type PropCarrying = {
  props: readonly Prop[]
  looks: PropLooks
  bodies: RefObject<(RapierRigidBody | null)[]>
  shown: RefObject<(Object3D | null)[]>
  tuning: PropTuning
  active: boolean
}

export function usePropCarrying({ props, looks, bodies, shown, tuning, active }: PropCarrying) {
  const { rapier } = useRapier()
  const camera = useThree((state) => state.camera)
  const { largestBox } = useCarryTuning()
  const held = useRef(NOTHING_HELD)
  const nearest = useRef(NOTHING_HELD)

  const interactable = useMemo<Interactable>(() => {
    const setSensors = (body: RapierRigidBody, sensor: boolean) => {
      for (let index = 0; index < body.numColliders(); index++) {
        body.collider(index).setSensor(sensor)
      }
    }

    const letLoose = (body: RapierRigidBody) => {
      body.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
      setSensors(body, false)
    }

    const launch = (index: number, from: Vector3, velocity: Vector3) => {
      const body = bodies.current[index]
      held.current = NOTHING_HELD
      if (!body) return
      measureBox(props[index], looks)
      letLoose(body)
      const center = offset.copy(boxCenter).applyQuaternion(carriedTurn)
      body.setTranslation(launchedFrom.copy(from).sub(center), WAKE_UP)
      body.setLinvel(velocity, WAKE_UP)
      spinAxis.crossVectors(UP, velocity)
      if (spinAxis.lengthSq() > 0) spinAxis.normalize().multiplyScalar(tuning.throwSpin * FULL_TURN)
      body.setAngvel(spinAxis, WAKE_UP)
    }

    return {
      carrying: () => held.current !== NOTHING_HELD,
      gapFrom(center) {
        nearest.current = NOTHING_HELD
        if (!active) return OUT_OF_REACH
        let closest = OUT_OF_REACH
        props.forEach((prop, index) => {
          const body = bodies.current[index]
          if (!body || !isCarriedKind(prop.kind)) return
          measureBox(prop, looks)
          if (2 * Math.max(boxHalf.x, boxHalf.z) > largestBox) return
          const gap = gapToBox(body, center)
          if (gap > GRAB_REACH || gap >= closest) return
          closest = gap
          nearest.current = index
        })
        return closest
      },
      prompt: (device: InputDevice) => {
        if (held.current === NOTHING_HELD) return grabPrompt(device)
        return aimState.aiming ? aimPrompt(device) : carryPrompt(device)
      },
      interact() {
        const index = held.current
        if (index !== NOTHING_HELD) {
          const body = bodies.current[index]
          held.current = NOTHING_HELD
          stopCarrying()
          dropThing()
          if (!body) return
          letLoose(body)
          body.setLinvel(NO_SPIN, WAKE_UP)
          body.setAngvel(NO_SPIN, WAKE_UP)
          return
        }
        const chosen = nearest.current
        const body = bodies.current[chosen]
        if (chosen === NOTHING_HELD || !body) return
        held.current = chosen
        measureBox(props[chosen], looks)
        body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, WAKE_UP)
        setSensors(body, true)
        startCarrying(boxHalf.x)
        holdThing({
          body: () => bodies.current[chosen],
          launch: (from, velocity) => launch(chosen, from, velocity),
          boxHalf: boxHalf.clone(),
        })
      },
    }
  }, [props, looks, bodies, tuning.throwSpin, largestBox, active, rapier])
  useInteractable(interactable)

  useFrame(() => {
    const index = held.current
    if (index === NOTHING_HELD) return
    const body = bodies.current[index]
    if (!body) {
      held.current = NOTHING_HELD
      return
    }
    if (fallingPastLimit()) {
      dropAtFirmFooting(body, props[index])
      return
    }
    carriedPose(props[index])
    body.setNextKinematicTranslation(carriedAt)
    body.setNextKinematicRotation(carriedTurn)
  }, CARRY_PRIORITY)

  useFrame(() => {
    const index = held.current
    if (index === NOTHING_HELD || !carriedPlunger.shown) return
    const object = shown.current[index]?.parent
    if (!object) return
    carriedPose(props[index])
    object.position.copy(carriedAt)
    object.quaternion.copy(carriedTurn)
  }, SHOW_CARRIED_PLUNGER_PRIORITY)

  function carriedPose(prop: Prop) {
    measureBox(prop, looks)
    if (carriedPlunger.shown) carriedAt.copy(carriedPlunger.cupCenter)
    else carriedAt.copy(playerSpot.feet).setY(playerSpot.feet.y + PLAYER_HEIGHT + boxHalf.y)
    camera.getWorldDirection(lookingAt)
    facing.copy(carriedPlunger.facing).lerp(lookingAt, aimState.blend)
    carriedTurn.setFromAxisAngle(UP, Math.atan2(facing.x, facing.z))
    carriedAt.sub(offset.copy(boxCenter).applyQuaternion(carriedTurn))
  }

  function dropAtFirmFooting(body: RapierRigidBody, prop: Prop) {
    measureBox(prop, looks)
    held.current = NOTHING_HELD
    stopCarrying()
    dropThing()
    body.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
    for (let index = 0; index < body.numColliders(); index++) body.collider(index).setSensor(false)
    body.setTranslation(
      carriedAt.copy(firmFooting).setY(firmFooting.y + boxHalf.y + DROP_LIFT - boxCenter.y),
      WAKE_UP,
    )
    body.setLinvel(NO_SPIN, WAKE_UP)
    body.setAngvel(NO_SPIN, WAKE_UP)
  }
}

function measureBox(prop: Prop, looks: PropLooks) {
  const [box] = looks[lookOf(prop)].boxes
  boxCenter.fromArray(box.center).multiplyScalar(prop.scale)
  boxHalf.fromArray(box.half).multiplyScalar(prop.scale)
}

function gapToBox(body: RapierRigidBody, center: Vector3) {
  const at = body.translation()
  const turn = body.rotation()
  inverseTurn.set(turn.x, turn.y, turn.z, turn.w).invert()
  local.set(center.x - at.x, center.y - at.y, center.z - at.z).applyQuaternion(inverseTurn)
  local.sub(boxCenter)
  clamped.set(
    Math.min(Math.max(local.x, -boxHalf.x), boxHalf.x),
    Math.min(Math.max(local.y, -boxHalf.y), boxHalf.y),
    Math.min(Math.max(local.z, -boxHalf.z), boxHalf.z),
  )
  return local.distanceTo(clamped)
}
