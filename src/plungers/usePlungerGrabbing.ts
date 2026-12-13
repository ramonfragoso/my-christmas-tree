import { useFrame, useThree } from "@react-three/fiber"
import { type RapierRigidBody, useRapier } from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { type Object3D, Quaternion, Vector3 } from "three"
import { carriedPlunger, startCarrying, stopCarrying } from "@/carry/carriedPlunger"
import type { InputDevice } from "@/input/inputDevice"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { useInteractable } from "@/interact/useInteractable"
import { playerSpot } from "@/player/playerSpot"
import { aimState } from "@/throwing/aimState"
import { CARRY_PRIORITY, SHOW_CARRIED_PLUNGER_PRIORITY } from "@/world/physicsSettings"
import {
  carryPlunger,
  cupTurnedToward,
  holdPlunger,
  letPlungerLoose,
  shownOrCarryPoint,
} from "./plungerHold"
import { aimPrompt, carryPrompt, grabPrompt, pullDownPrompt } from "./plungerPrompts"
import { CUP_FACE, GRIP_RADIUS, HANDLE_END } from "./plungerShape"
import type { PlungerSpec } from "./plungerSpecs"
import type { PlungerFlights } from "./usePlungerFlights"
import type { PlungerTuning } from "./usePlungerTuning"

export const NOT_HELD = -1

const GRAB_REACH = 1

const carried = new Vector3()

const carriedTurn = new Quaternion()

const facing = new Vector3()

const lookingAt = new Vector3()

const cupEnd = new Vector3()

const handleEnd = new Vector3()

const closest = new Vector3()

const plungerTurn = new Quaternion()

export type PlungerBodies = {
  plungers: (RapierRigidBody | null)[]
  balls: (RapierRigidBody | null)[]
}

type PlungerGrabbing = {
  specs: readonly PlungerSpec[]
  tuning: PlungerTuning
  bodies: RefObject<PlungerBodies>
  flights: PlungerFlights
}

type Reached = { index: number; gap: number; byBall: boolean }

export function usePlungerGrabbing({ specs, tuning, bodies, flights }: PlungerGrabbing) {
  const { rapier } = useRapier()
  const camera = useThree((state) => state.camera)
  const shown = useRef<(Object3D | null)[]>([])
  const held = useRef(NOT_HELD)
  const nearest = useRef<Reached>({ index: NOT_HELD, gap: OUT_OF_REACH, byBall: false })

  const interactable = useMemo<Interactable>(
    () => ({
      carrying: () => held.current !== NOT_HELD,
      gapFrom(center) {
        const reached = nearest.current
        reached.index = NOT_HELD
        reached.gap = OUT_OF_REACH
        bodies.current.plungers.forEach((plunger, index) => {
          const ball = bodies.current.balls[index]
          if (!plunger || !ball || flights.isFlying(index)) return
          const plungerGap = gapToHandle(plunger, center) - tuning.boxWidth / 2
          const ballGap = center.distanceTo(ball.translation()) - specs[index].ballRadius
          const gap = Math.min(plungerGap, ballGap)
          if (gap > GRAB_REACH || gap >= reached.gap) return
          reached.index = index
          reached.gap = gap
          reached.byBall = ballGap < plungerGap
        })
        return reached.gap
      },
      prompt: (device: InputDevice) => {
        if (held.current === NOT_HELD) {
          const { index, byBall } = nearest.current
          return flights.isStuck(index) && byBall ? pullDownPrompt(device) : grabPrompt(device)
        }
        return aimState.aiming ? aimPrompt(device) : carryPrompt(device)
      },
      interact() {
        if (held.current !== NOT_HELD) {
          letPlungerLoose(rapier, bodies.current.plungers[held.current])
          held.current = NOT_HELD
          stopCarrying()
          return
        }
        held.current = nearest.current.index
        flights.unstick(held.current)
        holdPlunger(rapier, bodies.current.plungers[held.current])
        startCarrying(GRIP_RADIUS)
      },
    }),
    [specs, tuning.boxWidth, rapier, bodies, flights],
  )
  useInteractable(interactable)

  useFrame(() => {
    playerSpot.carrying = held.current !== NOT_HELD
    if (held.current === NOT_HELD) return
    turnOfCarriedPlunger()
    shownOrCarryPoint(carried)
    carryPlunger(bodies.current.plungers[held.current], carried, carriedTurn)
  }, CARRY_PRIORITY)

  useFrame(() => {
    if (held.current === NOT_HELD || !carriedPlunger.shown) return
    const plunger = shown.current[held.current]?.parent
    if (!plunger) return
    turnOfCarriedPlunger()
    plunger.position.copy(carriedPlunger.cupCenter)
    plunger.quaternion.copy(carriedTurn)
  }, SHOW_CARRIED_PLUNGER_PRIORITY)

  function turnOfCarriedPlunger() {
    camera.getWorldDirection(lookingAt)
    facing.copy(carriedPlunger.facing).lerp(lookingAt, aimState.blend)
    return cupTurnedToward(facing, carriedTurn)
  }

  return { shown, held }
}

function gapToHandle(plunger: RapierRigidBody, center: Vector3) {
  const at = plunger.translation()
  const turn = plunger.rotation()
  plungerTurn.set(turn.x, turn.y, turn.z, turn.w)
  cupEnd.set(0, 0, CUP_FACE).applyQuaternion(plungerTurn).add(at)
  handleEnd.set(0, 0, HANDLE_END).applyQuaternion(plungerTurn).add(at)
  closest.subVectors(center, cupEnd)
  handleEnd.sub(cupEnd)
  const along = Math.min(Math.max(closest.dot(handleEnd) / handleEnd.lengthSq(), 0), 1)
  return closest.distanceTo(handleEnd.multiplyScalar(along))
}
