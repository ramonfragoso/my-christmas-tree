import { useFrame, useThree } from "@react-three/fiber"
import { type RapierRigidBody, useRapier } from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { type Object3D, Quaternion, Vector3 } from "three"
import { carriedPlunger, startCarrying, stopCarrying } from "@/carry/carriedPlunger"
import { dropThing, holdThing } from "@/carry/carriedThing"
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
import { CUP_FACE, plungerShape } from "./plungerShape"
import type { PlungerFlights } from "./usePlungerFlights"
import type { PoolView } from "./usePlungerPool"
import type { PlungerTuning } from "./usePlungerTuning"

export const NOT_HELD = -1

const GRAB_REACH = 1

const carried = new Vector3()

const carriedTurn = new Quaternion()

const facing = new Vector3()

const lookingAt = new Vector3()

const cupEnd = new Vector3()

const handleEnd = new Vector3()

const cupMiddle = new Vector3()

const closest = new Vector3()

const plungerTurn = new Quaternion()

export type PlungerBodies = {
  plungers: (RapierRigidBody | null)[]
  balls: (RapierRigidBody | null)[]
}

type PlungerGrabbing = {
  tuning: PlungerTuning
  ballRadius: number
  bodies: RefObject<PlungerBodies>
  flights: PlungerFlights
  held: RefObject<number>
  pool: PoolView
}

type Reached = { index: number; gap: number; byBall: boolean }

export function usePlungerGrabbing({
  tuning,
  ballRadius,
  bodies,
  flights,
  held,
  pool,
}: PlungerGrabbing) {
  const { rapier } = useRapier()
  const camera = useThree((state) => state.camera)
  const shown = useRef<(Object3D | null)[]>([])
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
          if (!plunger || !ball || flights.isFlying(index) || pool.isWithin(index)) return
          const plungerGap = gapToPlunger(plunger, center, tuning.boxWidth / 2)
          const ballGap = center.distanceTo(ball.translation()) - ballRadius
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
          dropThing()
          return
        }
        const index = nearest.current.index
        held.current = index
        flights.unstick(index)
        holdPlunger(rapier, bodies.current.plungers[index])
        startCarrying(plungerShape.gripRadius)
        holdThing({
          body: () => bodies.current.plungers[index],
          launch: (from, velocity) => {
            flights.launch(index, from, velocity)
            held.current = NOT_HELD
          },
          boxHalf: null,
        })
      },
    }),
    [tuning.boxWidth, ballRadius, rapier, bodies, flights, held, pool],
  )
  useInteractable(interactable)

  useFrame(() => {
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

  return shown
}

function gapToPlunger(plunger: RapierRigidBody, center: Vector3, handleHalfWidth: number) {
  const at = plunger.translation()
  const turn = plunger.rotation()
  plungerTurn.set(turn.x, turn.y, turn.z, turn.w)
  cupEnd.set(0, 0, CUP_FACE).applyQuaternion(plungerTurn).add(at)
  cupMiddle
    .set(0, 0, plungerShape.cupDepth / 2)
    .applyQuaternion(plungerTurn)
    .add(at)
  handleEnd.set(0, 0, plungerShape.handleEnd).applyQuaternion(plungerTurn).add(at)
  closest.subVectors(center, cupEnd)
  handleEnd.sub(cupEnd)
  const along = Math.min(Math.max(closest.dot(handleEnd) / handleEnd.lengthSq(), 0), 1)
  const handleGap = closest.distanceTo(handleEnd.multiplyScalar(along)) - handleHalfWidth
  return Math.min(handleGap, center.distanceTo(cupMiddle) - plungerShape.cupRadius)
}
