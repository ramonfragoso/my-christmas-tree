import {
  type RapierCollider,
  type RapierContext,
  type RapierRigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { Quaternion, Vector3 } from "three"
import { targetRoleOf } from "@/props/targetColliders"
import { isTethered } from "@/tethers/tetheredTargets"
import { targetsHit } from "@/triggers/targetHits"
import type { PhysicsWorld } from "@/world/sceneQueries"
import { cupTurnedToward, setPlungerSensor } from "./plungerHold"
import { createFlight, type Flight, pointOnArc, velocityOnArc } from "./plungerFlight"
import type { PlungerShape } from "./plungerShape"
import { cupHitFirst, squareEnough, stuckPlacement } from "./plungerSticking"
import type { PlungerBodies } from "./usePlungerGrabbing"
import type { PlungerTuning } from "./usePlungerTuning"
import { useThrownHits } from "./useThrownHits"

const LONGEST_FLIGHT = 8

const TOUCHING = 0

const WHOLE_STEP = 1

const STOP_AT_PENETRATION = true

const WAKE_UP = true

const NO_SPIN = { x: 0, y: 0, z: 0 }

const STIFF_HOLD_ITERATIONS = 8

const PLAIN_HOLD_ITERATIONS = 0

export const CUP_AXIS_ALONG_Z = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2)

const here = new Vector3()

const there = new Vector3()

const sweep = new Vector3()

const flying = new Vector3()

const cupCenter = new Vector3()

const handleCenter = new Vector3()

const contact = new Vector3()

const struckAt = new Vector3()

const knock = new Vector3()

const anchor = new Vector3()

const anchorTurn = new Quaternion()

const bodyTurn = new Quaternion()

const NO_OFFSET = { x: 0, y: 0, z: 0 }

const NO_TURN = {
  x: 0,
  y: 0,
  z: 0,
  w: 1,
}

const surfaceOut = new Vector3()

const turn = new Quaternion()

const cupTurn = new Quaternion()

const place = { at: new Vector3(), turn: new Quaternion() }

type ShapeHit = NonNullable<ReturnType<PhysicsWorld["castShape"]>>

type Joint = ReturnType<RapierContext["world"]["createImpulseJoint"]>

export type PlungerFlights = ReturnType<typeof usePlungerFlights>

export function usePlungerFlights(
  bodies: RefObject<PlungerBodies>,
  tuning: PlungerTuning,
  shape: PlungerShape,
) {
  const { rapier, world: physics } = useRapier()
  const joints = useRef<(Joint | null)[]>([])
  const flights = useRef<(Flight | null)[]>([])
  const stuck = useRef<boolean[]>([])
  const spare = useRef<Flight[]>([])
  const thrown = useThrownHits(bodies)
  const handleHalf = (shape.handleEnd - shape.handleStart) / 2
  const cup = useMemo(
    () => new rapier.Cylinder(shape.cupDepth / 2, shape.cupRadius),
    [rapier, shape.cupDepth, shape.cupRadius],
  )
  const handle = useMemo(
    () => new rapier.Cuboid(tuning.boxWidth / 2, tuning.boxWidth / 2, handleHalf),
    [rapier, tuning.boxWidth, handleHalf],
  )

  useBeforePhysicsStep((world) => {
    flights.current.forEach((flight, index) => {
      if (flight) fly(world, index, flight, world.timestep)
    })
  })

  function fly(world: PhysicsWorld, index: number, flight: Flight, seconds: number) {
    const plunger = bodies.current.plungers[index]
    const ball = bodies.current.balls[index]
    if (!plunger || !ball) return
    pointOnArc(flight, flight.seconds, here)
    pointOnArc(flight, flight.seconds + seconds, there)
    velocityOnArc(flight, flight.seconds, flying)
    cupTurnedToward(flying, turn)
    cupCenter
      .set(0, 0, shape.cupDepth / 2)
      .applyQuaternion(turn)
      .add(here)
    cupTurn.copy(turn).multiply(CUP_AXIS_ALONG_Z)
    handleCenter
      .set(0, 0, shape.handleStart + handleHalf)
      .applyQuaternion(turn)
      .add(here)
    sweep.subVectors(there, here)
    const ownBall = ball.collider(0)
    const notOwnBall = (collider: RapierCollider) => collider.handle !== ownBall.handle
    const cast = (center: Vector3, rotation: Quaternion, castShape: typeof cup | typeof handle) =>
      world.castShape(
        center,
        rotation,
        sweep,
        castShape,
        TOUCHING,
        WHOLE_STEP,
        STOP_AT_PENETRATION,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        plunger,
        notOwnBall,
      )
    const cupHit = cast(cupCenter, cupTurn, cup)
    const handleHit = cast(handleCenter, turn, handle)
    if (cupHit && (!handleHit || cupHit.time_of_impact <= handleHit.time_of_impact)) {
      land(index, plunger, cupHit, sweep, cupHitFirst({ z: cupHit.normal2.y }))
      return
    }
    if (handleHit) {
      land(index, plunger, handleHit, sweep, false)
      return
    }
    flight.seconds += seconds
    if (flight.seconds > LONGEST_FLIGHT) {
      setLoose(index, plunger, there, velocityOnArc(flight, flight.seconds, flying))
      return
    }
    velocityOnArc(flight, flight.seconds, flying)
    plunger.setNextKinematicTranslation(there)
    plunger.setNextKinematicRotation(cupTurnedToward(flying, turn))
  }

  function land(
    index: number,
    plunger: RapierRigidBody,
    hit: ShapeHit,
    swept: Vector3,
    onCupFace: boolean,
  ) {
    contact.copy(here).addScaledVector(swept, hit.time_of_impact)
    surfaceOut.copy(hit.normal1 as Vector3)
    struckAt.copy(hit.witness1 as Vector3)
    const role = targetRoleOf(hit.collider)
    const body = hit.collider.parent()
    const holds = role ? role === "face" : isStillWorld(hit.collider)
    if (holds && onCupFace && squareEnough(flying, surfaceOut, tuning)) {
      const placement = stuckPlacement(struckAt, surfaceOut, flying, tuning, place)
      if (body && !body.isFixed()) attach(index, plunger, body, placement)
      else stick(index, plunger, placement)
    } else {
      setLoose(index, plunger, contact, flying)
    }
    if (role && body && thrown.current.has(index)) targetsHit.emit(body)
    if (role && body && !body.isFixed()) {
      knock.copy(flying).multiplyScalar(tuning.targetKnock)
      body.applyImpulseAtPoint(knock, struckAt, WAKE_UP)
    }
  }

  function isStillWorld(collider: RapierCollider) {
    const body = collider.parent()
    if (!body || !body.isFixed()) return false
    return !bodies.current.plungers.some((plunger) => plunger?.handle === body.handle)
  }

  function stick(index: number, plunger: RapierRigidBody, at: typeof place) {
    endFlight(index)
    stuck.current[index] = true
    plunger.setBodyType(rapier.RigidBodyType.Fixed, WAKE_UP)
    setPlungerSensor(plunger, false)
    plunger.setTranslation(at.at, WAKE_UP)
    plunger.setRotation(at.turn, WAKE_UP)
  }

  function attach(
    index: number,
    plunger: RapierRigidBody,
    target: RapierRigidBody,
    at: typeof place,
  ) {
    endFlight(index)
    stuck.current[index] = true
    plunger.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
    setPlungerSensor(plunger, false)
    plunger.setTranslation(at.at, WAKE_UP)
    plunger.setRotation(at.turn, WAKE_UP)
    plunger.setLinvel(target.linvel(), WAKE_UP)
    plunger.setAngvel(target.angvel(), WAKE_UP)
    bodyTurn.copy(target.rotation() as Quaternion).invert()
    anchor.copy(at.at).sub(target.translation()).applyQuaternion(bodyTurn)
    anchorTurn.copy(bodyTurn).multiply(at.turn)
    const tethered = isTethered(target)
    plunger.enableCcd(tethered)
    plunger.setAdditionalSolverIterations(tethered ? STIFF_HOLD_ITERATIONS : PLAIN_HOLD_ITERATIONS)
    const hold = rapier.JointData.fixed(anchor, anchorTurn, NO_OFFSET, NO_TURN)
    const joint = physics.createImpulseJoint(hold, target, plunger, WAKE_UP)
    joint.setContactsEnabled(false)
    joints.current[index] = joint
  }

  function detach(index: number) {
    const joint = joints.current[index]
    if (joint?.isValid()) physics.removeImpulseJoint(joint, WAKE_UP)
    joints.current[index] = null
  }

  function setLoose(index: number, plunger: RapierRigidBody, at: Vector3, velocity: Vector3) {
    endFlight(index)
    plunger.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
    setPlungerSensor(plunger, false)
    plunger.setTranslation(at, WAKE_UP)
    plunger.setLinvel(velocity, WAKE_UP)
    plunger.setAngvel(NO_SPIN, WAKE_UP)
  }

  function endFlight(index: number) {
    const flight = flights.current[index]
    if (flight) spare.current.push(flight)
    flights.current[index] = null
  }

  function launch(index: number, from: Vector3, velocity: Vector3, byPlayer = true) {
    const plunger = bodies.current.plungers[index]
    if (!plunger) return
    const flight = spare.current.pop() ?? createFlight()
    flight.from.copy(from)
    flight.velocity.copy(velocity)
    flight.seconds = 0
    if (byPlayer) thrown.current.add(index)
    else thrown.current.delete(index)
    flights.current[index] = flight
    detach(index)
    stuck.current[index] = false
    plunger.enableCcd(false)
    plunger.setAdditionalSolverIterations(PLAIN_HOLD_ITERATIONS)
    plunger.setBodyType(rapier.RigidBodyType.KinematicPositionBased, WAKE_UP)
    setPlungerSensor(plunger, true)
    plunger.setTranslation(from, WAKE_UP)
    plunger.setRotation(cupTurnedToward(velocity, turn), WAKE_UP)
  }

  function unstick(index: number) {
    thrown.current.delete(index)
    detach(index)
    stuck.current[index] = false
  }

  function markStuck(index: number) {
    stuck.current[index] = true
  }

  return {
    launch,
    unstick,
    markStuck,
    isFlying: (index: number) => flights.current[index] != null,
    isStuck: (index: number) => stuck.current[index] === true,
  }
}
