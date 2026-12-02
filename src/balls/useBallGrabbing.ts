import { useFrame } from "@react-three/fiber"
import type { RapierRigidBody } from "@react-three/rapier"
import { useRef } from "react"
import { Vector3 } from "three"
import { readGamepad } from "@/input/gamepad"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { aimState } from "@/throwing/aimState"
import { CARRY_PRIORITY } from "@/world/physicsSettings"
import { carryBody, grabBody, NOT_HELD, releaseBody } from "./ballHold"
import { ballPrompt } from "./ballPrompt"
import type { BallSpec } from "./ballSpecs"
import { aimPrompt, carryPrompt, grabPrompt, isGrabPressed } from "./grabInput"
import type { BallInput } from "./useBallInput"

const GRAB_REACH = 1

const PLAYER_CENTER = new Vector3()

const carried = new Vector3()

export function useBallGrabbing(specs: readonly BallSpec[], input: BallInput) {
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const held = useRef(NOT_HELD)
  const wasPressed = useRef(false)

  useFrame(() => {
    const pressed = isGrabPressed(input.heldKeys.current, readGamepad())
    const justPressed = pressed && !wasPressed.current
    wasPressed.current = pressed
    const device = input.device.current

    if (held.current !== NOT_HELD) {
      carryBody(bodies.current[held.current], specs[held.current].radius, carried)
      if (aimState.aiming) {
        ballPrompt.set(aimPrompt(device))
        return
      }
      if (justPressed) {
        releaseBody(bodies.current[held.current])
        held.current = NOT_HELD
        ballPrompt.set(null)
        return
      }
      ballPrompt.set(carryPrompt(device))
      return
    }

    if (aimState.aiming) {
      ballPrompt.set(null)
      return
    }

    const nearest = nearestBallInReach(bodies.current, specs)
    if (nearest !== NOT_HELD && justPressed) {
      held.current = nearest
      grabBody(bodies.current[nearest])
      ballPrompt.set(carryPrompt(device))
      return
    }
    ballPrompt.set(nearest === NOT_HELD ? null : grabPrompt(device))
  }, CARRY_PRIORITY)

  return { bodies, held }
}

function nearestBallInReach(bodies: (RapierRigidBody | null)[], specs: readonly BallSpec[]) {
  PLAYER_CENTER.copy(playerSpot.feet).y += PLAYER_HEIGHT / 2
  let nearest = NOT_HELD
  let nearestGap = GRAB_REACH
  bodies.forEach((body, index) => {
    if (!body) return
    const gap = PLAYER_CENTER.distanceTo(body.translation()) - specs[index].radius
    if (gap > nearestGap) return
    nearest = index
    nearestGap = gap
  })
  return nearest
}
