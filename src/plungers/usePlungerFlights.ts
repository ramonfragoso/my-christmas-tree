import {
  type RapierCollider,
  type RapierRigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { Quaternion, Vector3 } from "three"
import type { PhysicsWorld } from "@/world/sceneQueries"
import { cupTurnedToward } from "./plungerHold"
import { createFlight, type Flight, pointOnArc, velocityOnArc } from "./plungerFlight"
import { PLUNGER_LENGTH, PLUNGER_MIDDLE } from "./plungerShape"
import { cupHitFirst, squareEnough, stuckPlacement } from "./plungerSticking"
import type { PlungerBodies } from "./usePlungerGrabbing"
import type { PlungerTuning } from "./usePlungerTuning"

const LONGEST_FLIGHT = 8

const TOUCHING = 0

const WHOLE_STEP = 1

const STOP_AT_PENETRATION = true

const WAKE_UP = true

const NO_SPIN = { x: 0, y: 0, z: 0 }

const here = new Vector3()

const there = new Vector3()

const sweep = new Vector3()

const flying = new Vector3()

const boxCenter = new Vector3()

const contact = new Vector3()

const surfaceOut = new Vector3()

const turn = new Quaternion()

const place = { at: new Vector3(), turn: new Quaternion() }

export type PlungerFlights = ReturnType<typeof usePlungerFlights>

export function usePlungerFlights(bodies: RefObject<PlungerBodies>, tuning: PlungerTuning) {
  const { rapier } = useRapier()
  const flights = useRef<(Flight | null)[]>([])
  const stuck = useRef<boolean[]>([])
  const spare = useRef<Flight[]>([])
  const box = useMemo(
    () => new rapier.Cuboid(tuning.boxWidth / 2, tuning.boxWidth / 2, PLUNGER_LENGTH / 2),
    [rapier, tuning.boxWidth],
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
    boxCenter.set(0, 0, PLUNGER_MIDDLE).applyQuaternion(turn).add(here)
    sweep.subVectors(there, here)
    const ownBall = ball.collider(0)
    const hit = world.castShape(
      boxCenter,
      turn,
      sweep,
      box,
      TOUCHING,
      WHOLE_STEP,
      STOP_AT_PENETRATION,
      rapier.QueryFilterFlags.EXCLUDE_SENSORS,
      undefined,
      undefined,
      plunger,
      (collider: RapierCollider) => collider.handle !== ownBall.handle,
    )
    if (hit) {
      land(index, plunger, hit, sweep)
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
    hit: NonNullable<ReturnType<PhysicsWorld["castShape"]>>,
    swept: Vector3,
  ) {
    contact.copy(here).addScaledVector(swept, hit.time_of_impact)
    surfaceOut.copy(hit.normal1 as Vector3)
    const onStillWorld = isStillWorld(hit.collider)
    if (onStillWorld && cupHitFirst(hit.normal2) && squareEnough(flying, surfaceOut, tuning)) {
      stick(
        index,
        plunger,
        stuckPlacement(here.copy(hit.witness1 as Vector3), surfaceOut, flying, tuning, place),
      )
      return
    }
    setLoose(index, plunger, contact, flying)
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
    plunger.collider(0).setSensor(false)
    plunger.setTranslation(at.at, WAKE_UP)
    plunger.setRotation(at.turn, WAKE_UP)
  }

  function setLoose(index: number, plunger: RapierRigidBody, at: Vector3, velocity: Vector3) {
    endFlight(index)
    plunger.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
    plunger.collider(0).setSensor(false)
    plunger.setTranslation(at, WAKE_UP)
    plunger.setLinvel(velocity, WAKE_UP)
    plunger.setAngvel(NO_SPIN, WAKE_UP)
  }

  function endFlight(index: number) {
    const flight = flights.current[index]
    if (flight) spare.current.push(flight)
    flights.current[index] = null
  }

  function launch(index: number, from: Vector3, velocity: Vector3) {
    const plunger = bodies.current.plungers[index]
    if (!plunger) return
    const flight = spare.current.pop() ?? createFlight()
    flight.from.copy(from)
    flight.velocity.copy(velocity)
    flight.seconds = 0
    flights.current[index] = flight
    stuck.current[index] = false
    plunger.setBodyType(rapier.RigidBodyType.KinematicPositionBased, WAKE_UP)
    plunger.collider(0).setSensor(true)
    plunger.setTranslation(from, WAKE_UP)
    plunger.setRotation(cupTurnedToward(velocity, turn), WAKE_UP)
  }

  function unstick(index: number) {
    stuck.current[index] = false
  }

  return {
    launch,
    unstick,
    isFlying: (index: number) => flights.current[index] != null,
    isStuck: (index: number) => stuck.current[index] === true,
  }
}
