import {
  type RapierCollider,
  type RapierContext,
  type RapierRigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useEffect, useRef } from "react"
import { Quaternion, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { createRopeChain, type RopeChain, type RopeTuning } from "@/plungers/ropeChain"
import { lookOf } from "@/props/propModels"
import type { PropLooks } from "@/props/usePropLooks"
import { isPlungerCollider, isPropCollider } from "@/world/sceneQueries"
import { forgetTethered, markTethered } from "./tetheredTargets"
import { rimTopOf, tetherSegmentsFor } from "./tetherEnds"

export type TetherTie = {
  target: number
  targetBody: RapierRigidBody
  rim: Vector3
  anchorProp: number | null
  anchorLocal: Vector3
  anchorWorld: Vector3
  joint: Joint | null
  chain: RopeChain
  chainTuning: RopeTuning
}

export type TetherTies = RefObject<TetherTie[] | null>

type Joint = ReturnType<RapierContext["world"]["createImpulseJoint"]>

type TetherSetup = {
  props: readonly Prop[]
  bodies: RefObject<(RapierRigidBody | null)[]>
  looks: PropLooks
  topSpeed: number
  active: boolean
}

const SOLID = true

const WAKE_UP = true

const STEPS_BEFORE_TYING = 1

const STIFF_HOLD_ITERATIONS = 8

const TETHER_PASSES = 32

const NEVER_RELAID = Number.POSITIVE_INFINITY

const TETHER_DAMPING = 0.02

const rimWorld = new Vector3()

const tetherPoint = new Vector3()

const bodyTurn = new Quaternion()

const speed = new Vector3()

export function hasTethers(props: readonly Prop[]) {
  return props.some((prop) => prop.kind === "target" && prop.tether)
}

export function useTethers({ props, bodies, looks, topSpeed, active }: TetherSetup): TetherTies {
  const { rapier, world } = useRapier()
  const ties = useRef<TetherTie[] | null>(null)
  const stepsSeen = useRef(0)

  useEffect(() => {
    stepsSeen.current = 0
    return () => {
      for (const tie of ties.current ?? []) {
        if (tie.joint?.isValid()) world.removeImpulseJoint(tie.joint, WAKE_UP)
        forgetTethered(tie.targetBody)
      }
      ties.current = null
    }
  }, [props, active, world])

  useBeforePhysicsStep(() => {
    if (!active) return
    if (!ties.current) {
      stepsSeen.current += 1
      if (stepsSeen.current <= STEPS_BEFORE_TYING) return
      ties.current = tieAll()
    }
    for (const tie of ties.current) {
      const target = bodies.current[tie.target]
      if (target && !target.isFixed()) capSpeed(target, topSpeed)
    }
  })

  function tieAll() {
    return props.flatMap((prop, index) => {
      const target = bodies.current[index]
      const face = looks[lookOf(prop)]?.face
      if (prop.kind !== "target" || !prop.tether || !target || !face) return []
      const tie = tieOne(index, prop, target, rimTopOf(face, prop.scale, new Vector3()))
      return tie ? [tie] : []
    })
  }

  function tieOne(index: number, prop: Prop, target: RapierRigidBody, rim: Vector3) {
    tetherPoint.fromArray(prop.tether!.to)
    const nearest = world.projectPoint(
      tetherPoint,
      SOLID,
      rapier.QueryFilterFlags.EXCLUDE_SENSORS,
      undefined,
      undefined,
      target,
      canHoldTether,
    )
    const anchor = nearest?.collider.parent()
    if (!anchor) return null
    toWorld(target, rimWorld.copy(rim))
    const length = rimWorld.distanceTo(tetherPoint) * (1 + prop.tether!.slack)
    const anchorLocal = toLocal(anchor, tetherPoint.clone())
    const tether = rapier.JointData.rope(length, rim, anchorLocal)
    const joint = world.createImpulseJoint(tether, target, anchor, WAKE_UP)
    target.enableCcd(true)
    target.setAdditionalSolverIterations(STIFF_HOLD_ITERATIONS)
    markTethered(target)
    const anchorProp = bodies.current.findIndex((body) => body?.handle === anchor.handle)
    return {
      target: index,
      targetBody: target,
      rim,
      anchorProp: anchorProp === -1 ? null : anchorProp,
      anchorLocal,
      anchorWorld: tetherPoint.clone(),
      joint,
      chain: createRopeChain(tetherSegmentsFor(length), TETHER_PASSES, NEVER_RELAID),
      chainTuning: { ropeLength: length, ropeDamping: TETHER_DAMPING },
    }
  }

  return ties
}

function canHoldTether(collider: RapierCollider) {
  if (isPlungerCollider(collider)) return false
  return isPropCollider(collider) || collider.parent()?.isFixed() === true
}

function capSpeed(body: RapierRigidBody, topSpeed: number) {
  speed.copy(body.linvel() as Vector3)
  const now = speed.length()
  if (now <= topSpeed) return
  body.setLinvel(speed.multiplyScalar(topSpeed / now), WAKE_UP)
}

function toWorld(body: RapierRigidBody, point: Vector3) {
  bodyTurn.copy(body.rotation() as Quaternion)
  return point.applyQuaternion(bodyTurn).add(body.translation() as Vector3)
}

function toLocal(body: RapierRigidBody, point: Vector3) {
  bodyTurn.copy(body.rotation() as Quaternion).invert()
  return point.sub(body.translation() as Vector3).applyQuaternion(bodyTurn)
}
