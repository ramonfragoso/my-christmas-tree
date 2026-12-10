import { useFrame } from "@react-three/fiber"
import type { RapierRigidBody } from "@react-three/rapier"
import { useMemo, useRef } from "react"
import { type Object3D, Vector3 } from "three"
import { carriedBall, startCarrying, stopCarrying } from "@/carry/carriedBall"
import type { InputDevice } from "@/input/inputDevice"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { useInteractable } from "@/interact/useInteractable"
import { playerSpot } from "@/player/playerSpot"
import { aimState } from "@/throwing/aimState"
import { CARRY_PRIORITY, SHOW_CARRIED_BALL_PRIORITY } from "@/world/physicsSettings"
import { carryBody, grabBody, NOT_HELD, releaseBody } from "./ballHold"
import { aimPrompt, carryPrompt, grabPrompt } from "./ballPrompts"
import type { BallSpec } from "./ballSpecs"

const GRAB_REACH = 1

const carried = new Vector3()

export function useBallGrabbing(specs: readonly BallSpec[]) {
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const shapes = useRef<(Object3D | null)[]>([])
  const held = useRef(NOT_HELD)
  const nearest = useRef(NOT_HELD)

  const interactable = useMemo<Interactable>(
    () => ({
      carrying: () => held.current !== NOT_HELD,
      gapFrom(center) {
        const found = nearestBallInReach(bodies.current, specs, center)
        nearest.current = found.index
        return found.gap
      },
      prompt: (device: InputDevice) => {
        if (held.current === NOT_HELD) return grabPrompt(device)
        return aimState.aiming ? aimPrompt(device) : carryPrompt(device)
      },
      interact() {
        if (held.current !== NOT_HELD) {
          releaseBody(bodies.current[held.current])
          held.current = NOT_HELD
          stopCarrying()
          return
        }
        held.current = nearest.current
        grabBody(bodies.current[held.current])
        startCarrying(specs[held.current].radius)
      },
    }),
    [specs],
  )
  useInteractable(interactable)

  useFrame(() => {
    playerSpot.carrying = held.current !== NOT_HELD
    if (held.current === NOT_HELD) return
    carryBody(bodies.current[held.current], specs[held.current].radius, carried)
  }, CARRY_PRIORITY)

  useFrame(() => {
    if (held.current === NOT_HELD || !carriedBall.shown) return
    shapes.current[held.current]?.parent?.position.copy(carriedBall.center)
  }, SHOW_CARRIED_BALL_PRIORITY)

  return { bodies, shapes, held }
}

function nearestBallInReach(
  bodies: (RapierRigidBody | null)[],
  specs: readonly BallSpec[],
  center: Vector3,
) {
  let index = NOT_HELD
  let gap = OUT_OF_REACH
  bodies.forEach((body, ballIndex) => {
    if (!body) return
    const ballGap = center.distanceTo(body.translation()) - specs[ballIndex].radius
    if (ballGap > GRAB_REACH || ballGap >= gap) return
    index = ballIndex
    gap = ballGap
  })
  return { index, gap }
}
