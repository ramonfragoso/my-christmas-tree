import {
  type RapierCollider,
  type RapierRigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useCallback, useEffect, useRef } from "react"
import { Quaternion, Vector3 } from "three"
import { shakeCamera } from "@/camera/cameraShake"
import { ledgeHold } from "@/ledges/ledgeHold"
import { dropPlayerFromLedge, pushPlayerOutOf } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"
import { PROP_GROUPS, TOPPLING_GROUPS } from "@/world/sceneQueries"
import { type Hinge, swungAt, swungTurn } from "./hinge"
import {
  createToppleMotion,
  startFalling,
  stepToppleMotion,
  type ToppleMotion,
} from "./toppleMotion"
import type { ToppleTuning } from "./useToppleTuning"

export type ToppleStart = { members: readonly number[]; hinge: Hinge; preview: boolean }

type Member = { body: RapierRigidBody; at: Vector3; turn: Quaternion }

type Phase = "waiting" | "falling" | "landed" | "showing" | "done"

type Topple = {
  members: Member[]
  motion: ToppleMotion
  phase: Phase
  clock: number
  preview: boolean
}

const WAKE_UP = true

const PREVIEW_HOLD = 1

const HOLD_REACH = 0.3

const SOLID = true

const at = new Vector3()

const turn = new Quaternion()

const jitter = new Vector3()

export function useTopples(bodies: RefObject<(RapierRigidBody | null)[]>, tuning: ToppleTuning) {
  const { rapier } = useRapier()
  const topples = useRef<Topple[]>([])

  useEffect(
    () => () => {
      topples.current = []
    },
    [bodies],
  )

  const start = useCallback(
    ({ members, hinge, preview }: ToppleStart) => {
      const moving = members.flatMap((index) => {
        const body = bodies.current[index]
        if (!body) return []
        return [
          {
            body,
            at: new Vector3().copy(body.translation() as Vector3),
            turn: new Quaternion().copy(body.rotation() as Quaternion),
          },
        ]
      })
      if (moving.length === 0) return
      const middle = moving
        .reduce((sum, { at: spot }) => sum.add(spot), new Vector3())
        .divideScalar(moving.length)
      for (const { body } of moving) {
        body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, WAKE_UP)
      }
      topples.current.push({
        members: moving,
        motion: createToppleMotion(hinge, middle),
        phase: "waiting",
        clock: 0,
        preview,
      })
    },
    [bodies, rapier],
  )

  useBeforePhysicsStep((world) => {
    for (const topple of topples.current) step(topple, world.timestep)
    topples.current = topples.current.filter(({ phase }) => phase !== "done")
  })

  function step(topple: Topple, seconds: number) {
    topple.clock += seconds
    if (topple.phase === "waiting") wait(topple)
    else if (topple.phase === "falling") fall(topple, seconds)
    else if (topple.phase === "landed") land(topple)
    else if (topple.phase === "showing" && topple.clock >= PREVIEW_HOLD) putBack(topple)
  }

  function wait(topple: Topple) {
    const shuddering = topple.clock > tuning.delay - tuning.shudder
    for (const member of topple.members) {
      at.copy(member.at)
      if (shuddering) at.add(shudderOffset())
      member.body.setNextKinematicTranslation(at)
    }
    if (topple.clock < tuning.delay) return
    topple.phase = "falling"
    startFalling(topple.motion, tuning)
    for (const { body } of topple.members) setGroups(body, TOPPLING_GROUPS)
    if (!topple.preview && hangsFrom(topple.members)) dropPlayerFromLedge()
  }

  function fall(topple: Topple, seconds: number) {
    const landing = stepToppleMotion(topple.motion, seconds, tuning)
    placeAt(topple, topple.motion.angle)
    if (landing === "first landing") shakeNearby(topple)
    if (topple.motion.settled) {
      topple.phase = "landed"
      topple.clock = 0
    }
  }

  function land(topple: Topple) {
    const colliders: RapierCollider[] = []
    for (const member of topple.members) {
      swungAt(topple.motion.hinge, topple.motion.angle, member.at, at)
      swungTurn(topple.motion.hinge, topple.motion.angle, member.turn, turn)
      member.body.setBodyType(rapier.RigidBodyType.Fixed, WAKE_UP)
      member.body.setTranslation(at, WAKE_UP)
      member.body.setRotation(turn, WAKE_UP)
      setGroups(member.body, PROP_GROUPS)
      for (let index = 0; index < member.body.numColliders(); index++) {
        colliders.push(member.body.collider(index))
      }
    }
    if (topple.preview) {
      topple.phase = "showing"
      topple.clock = 0
      return
    }
    pushPlayerOutOf(colliders)
    topple.phase = "done"
  }

  function putBack(topple: Topple) {
    for (const member of topple.members) {
      member.body.setTranslation(member.at, WAKE_UP)
      member.body.setRotation(member.turn, WAKE_UP)
    }
    topple.phase = "done"
  }

  function placeAt(topple: Topple, angle: number) {
    for (const member of topple.members) {
      member.body.setNextKinematicTranslation(swungAt(topple.motion.hinge, angle, member.at, at))
      member.body.setNextKinematicRotation(swungTurn(topple.motion.hinge, angle, member.turn, turn))
    }
  }

  function shudderOffset() {
    return jitter
      .set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
      .multiplyScalar(2 * tuning.shudderSize)
  }

  function shakeNearby(topple: Topple) {
    const landed = swungAt(topple.motion.hinge, topple.motion.angle, topple.motion.middle, at)
    const distance = landed.distanceTo(playerSpot.feet)
    const fade = Math.max(1 - distance / tuning.shakeReach, 0)
    if (fade > 0) shakeCamera(tuning.shake * fade, tuning.shakeTime)
  }

  return start
}

function hangsFrom(members: readonly Member[]) {
  if (!playerSpot.hanging) return false
  return members.some(({ body }) => {
    for (let index = 0; index < body.numColliders(); index++) {
      const nearest = body.collider(index).projectPoint(ledgeHold.center, SOLID)
      if (nearest && at.copy(nearest.point as Vector3).distanceTo(ledgeHold.center) < HOLD_REACH) {
        return true
      }
    }
    return false
  })
}

function setGroups(body: RapierRigidBody, groups: number) {
  for (let index = 0; index < body.numColliders(); index++) {
    body.collider(index).setCollisionGroups(groups)
  }
}
