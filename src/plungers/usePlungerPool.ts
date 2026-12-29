import { type RapierRigidBody, useBeforePhysicsStep, useRapier } from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { MathUtils, Quaternion, Vector3 } from "three"
import { type Spit, spits } from "@/plungerMachine/machineSpits"
import { travelAt } from "@/plungerMachine/machineCycle"
import type { BallKind } from "./ballKinds"
import { cupTurnedToward, setPlungerSensor } from "./plungerHold"
import { plungerShape } from "./plungerShape"
import type { PlungerSpec } from "./plungerSpecs"
import type { PlungerFlights } from "./usePlungerFlights"
import type { PlungerBodies } from "./usePlungerGrabbing"

type Presence = "parked" | "loaded" | "out"

type Load = {
  spit: Spit
  steps: number
  plungerOut: boolean
  ballOut: boolean
  cupStart: Vector3
  ballStart: Vector3
}

type PlungerPool = {
  bodies: RefObject<PlungerBodies>
  held: RefObject<number>
  flights: PlungerFlights
  specs: readonly PlungerSpec[]
  ballRadius: number
}

export type PoolView = {
  isShown: (index: number) => boolean
  isWithin: (index: number) => boolean
  kindOf: (index: number) => BallKind
}

const WAKE_UP = true

const NO_SPIN = { x: 0, y: 0, z: 0 }

const STEPS_BEFORE_SHOWN = 3

const CLEAR_OF_FRONT = 0.05

const GAP = 0.02

const FORWARD = new Vector3(0, 0, 1)

const UP = new Vector3(0, 1, 0)

const SIDEWAYS = new Vector3(1, 0, 0)

const machineAt = new Vector3()

const machineTurn = new Quaternion()

const cupTurn = new Quaternion()

const spot = new Vector3()

const facing = new Vector3()

const velocity = new Vector3()

const spin = new Vector3()

export function usePlungerPool({ bodies, held, flights, specs, ballRadius }: PlungerPool) {
  const { rapier } = useRapier()
  const presence = useRef<Presence[]>([])
  const kinds = useRef<BallKind[]>([])
  const loads = useRef<(Load | null)[]>([])
  const spatOrder = useRef<number[]>([])
  const pooled = useMemo(
    () => specs.flatMap(({ parked }, index) => (parked ? [index] : [])),
    [specs],
  )

  const view = useMemo<PoolView>(() => {
    const presenceOf = (index: number) =>
      presence.current[index] ?? (specs[index].parked ? "parked" : "out")
    return {
      isShown: (index) =>
        presenceOf(index) === "out" || (loads.current[index]?.steps ?? 0) > STEPS_BEFORE_SHOWN,
      isWithin: (index) => presenceOf(index) !== "out",
      kindOf: (index) => kinds.current[index] ?? specs[index].ballKind,
    }
  }, [specs])

  const load = (spit: Spit) => {
    const index = nextToSpit()
    if (index === undefined) return
    const plunger = bodies.current.plungers[index]
    const ball = bodies.current.balls[index]
    if (!plunger || !ball) return
    flights.unstick(index)
    spatOrder.current = [...spatOrder.current.filter((each) => each !== index), index]
    presence.current[index] = "loaded"
    kinds.current[index] = spit.ballKind
    loads.current[index] = startingLoad(spit, ballRadius)
    for (const body of [plunger, ball]) {
      body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, WAKE_UP)
      body.setLinvel(NO_SPIN, WAKE_UP)
      body.setAngvel(NO_SPIN, WAKE_UP)
    }
    setPlungerSensor(plunger, true)
    setPlungerSensor(ball, false)
    followMachine(spit.machine)
    plunger.setTranslation(inMachine(loads.current[index]!.cupStart, 0), WAKE_UP)
    plunger.setRotation(cupTurnedToward(facing, cupTurn), WAKE_UP)
    ball.setTranslation(inMachine(loads.current[index]!.ballStart, 0), WAKE_UP)
  }

  const latestLoad = useRef(load)

  useEffect(() => {
    latestLoad.current = load
  })

  useEffect(() => spits.listen((spit) => latestLoad.current(spit)), [])

  function nextToSpit() {
    const parked = pooled.find((index) => view.isWithin(index) && !loads.current[index])
    if (parked !== undefined) return parked
    return spatOrder.current.find(
      (index) => !view.isWithin(index) && !flights.isFlying(index) && held.current !== index,
    )
  }

  useBeforePhysicsStep(() => {
    for (const index of pooled) {
      const plunger = bodies.current.plungers[index]
      const ball = bodies.current.balls[index]
      if (!plunger || !ball) continue
      const loaded = loads.current[index]
      if (loaded) pushOut(index, loaded, plunger, ball)
    }
  })

  function pushOut(index: number, loaded: Load, plunger: RapierRigidBody, ball: RapierRigidBody) {
    const { spit, cupStart, ballStart } = loaded
    const { tuning, front } = spit
    loaded.steps += 1
    const travel = travelAt(spit.cycle.clock, tuning)
    followMachine(spit.machine)
    if (!loaded.plungerOut) {
      const handleEnd = cupStart.z + travel - plungerShape.length
      if (handleEnd > front + CLEAR_OF_FRONT) {
        loaded.plungerOut = true
        spitVelocity(tuning)
        flights.launch(index, inMachine(cupStart, travel), velocity, false)
      } else {
        plunger.setNextKinematicTranslation(inMachine(cupStart, travel))
        plunger.setNextKinematicRotation(cupTurnedToward(facing, cupTurn))
      }
    }
    if (!loaded.ballOut) {
      if (ballStart.z + travel - ballRadius > front + CLEAR_OF_FRONT) {
        loaded.ballOut = true
        ball.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
        velocity.copy(facing).multiplyScalar(tuning.spitSpeed * tuning.ballSpeedShare)
        ball.setLinvel(velocity, WAKE_UP)
        ball.setAngvel(spin.crossVectors(UP, velocity).divideScalar(ballRadius), WAKE_UP)
      } else ball.setNextKinematicTranslation(inMachine(ballStart, travel))
    }
    if (!loaded.plungerOut || !loaded.ballOut) return
    loads.current[index] = null
    presence.current[index] = "out"
  }

  return view
}

function startingLoad(spit: Spit, ballRadius: number): Load {
  const { hole, holeRadius, pusherFace } = spit.model
  const floor = hole.y - holeRadius
  const ballStart = new Vector3(hole.x, floor + ballRadius, pusherFace + ballRadius + GAP)
  const cupStart = new Vector3(
    hole.x,
    floor + plungerShape.cupRadius + GAP,
    ballStart.z + ballRadius + GAP + plungerShape.length,
  )
  return {
    spit,
    steps: 0,
    plungerOut: false,
    ballOut: false,
    cupStart,
    ballStart,
  }
}

function followMachine(machine: RapierRigidBody) {
  machineAt.copy(machine.translation() as Vector3)
  machineTurn.copy(machine.rotation() as Quaternion)
  facing.copy(FORWARD).applyQuaternion(machineTurn)
}

function inMachine(start: Vector3, travel: number) {
  spot.copy(start)
  spot.z += travel
  return spot.applyQuaternion(machineTurn).add(machineAt)
}

function spitVelocity({ spitSpeed, spitAngle, spread }: Spit["tuning"]) {
  const upward = MathUtils.degToRad(spitAngle)
  const aside = MathUtils.degToRad(MathUtils.randFloatSpread(2 * spread))
  velocity.copy(FORWARD).applyAxisAngle(SIDEWAYS, -upward).applyAxisAngle(UP, aside)
  return velocity.applyQuaternion(machineTurn).multiplyScalar(spitSpeed)
}
