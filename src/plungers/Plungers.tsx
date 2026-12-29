import {
  BallCollider,
  CuboidCollider,
  CylinderCollider,
  type RapierRigidBody,
  RigidBody,
  useRopeJoint,
} from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef, useState } from "react"
import { Euler, type Object3D, type Vector3Tuple } from "three"
import type { Prop } from "@/courses/course"
import { usePlungerMachineTuning } from "@/plungerMachine/usePlungerMachineTuning"
import { useTreeReach } from "@/tree/useTreeReach"
import { PLUNGER_GROUPS } from "@/world/sceneQueries"
import { PlungerInstances } from "./PlungerInstances"
import {
  coursePlungerSpecs,
  parkedPlungerSpecs,
  PLUNGER_COUNT,
  type PlungerSpec,
  roomPlungerSpecs,
} from "./plungerSpecs"
import { type PlungerShape, shapePlunger } from "./plungerShape"
import { Ropes } from "./Ropes"
import { useBallTuning } from "./useBallTuning"
import { CUP_AXIS_ALONG_Z, usePlungerFlights } from "./usePlungerFlights"
import { NOT_HELD, type PlungerBodies, usePlungerGrabbing } from "./usePlungerGrabbing"
import { usePlungerLooks } from "./usePlungerLooks"
import { usePlungerPool } from "./usePlungerPool"
import { type PlungerTuning, usePlungerTuning } from "./usePlungerTuning"

const BALL_BOUNCINESS = 0.6

const PLUNGER_BOUNCINESS = 0.2

const PLUNGER_MASS = 1

const CUP_MASS_SHARE = 0.6

const BALL_MASS = 0.4

const BALL_MIDDLE: Vector3Tuple = [0, 0, 0]

const CUP_AXIS = new Euler()
  .setFromQuaternion(CUP_AXIS_ALONG_Z)
  .toArray()
  .slice(0, 3) as Vector3Tuple

export function Plungers({ props }: { props?: readonly Prop[] }) {
  const tree = useTreeReach()
  const tuning = usePlungerTuning()
  const ball = useBallTuning()
  const looks = usePlungerLooks()
  const shape = useMemo(() => shapePlunger(tuning.size, looks.model), [tuning.size, looks.model])
  const { maxPlungers } = usePlungerMachineTuning()
  const [spareCount] = useState(maxPlungers)
  const specs = useMemo(() => {
    if (!props) return roomPlungerSpecs(PLUNGER_COUNT, tree)
    const hasMachine = props.some(({ kind }) => kind === "plunger-machine")
    return [...coursePlungerSpecs(props), ...parkedPlungerSpecs(hasMachine ? spareCount : 0)]
  }, [props, tree, spareCount])
  const bodies = useRef<PlungerBodies>({ plungers: [], balls: [] })
  const flights = usePlungerFlights(bodies, tuning, shape)
  const held = useRef(NOT_HELD)
  const pool = usePlungerPool({
    bodies,
    held,
    flights,
    specs,
    ballRadius: ball.radius,
  })
  const shown = usePlungerGrabbing({
    tuning,
    ballRadius: ball.radius,
    bodies,
    flights,
    held,
    pool,
  })
  const balls = useRef<(Object3D | null)[]>([])
  const marked = useRef<readonly PlungerSpec[] | null>(null)

  useEffect(() => {
    if (marked.current === specs) return
    marked.current = specs
    specs.forEach((spec, index) => {
      if (spec.stuck) flights.markStuck(index)
    })
  }, [specs, flights])

  return (
    <>
      {specs.map((spec, index) => (
        <Plunger
          key={index}
          index={index}
          spec={spec}
          shape={shape}
          tuning={tuning}
          ballRadius={ball.radius}
          bodies={bodies}
          shown={shown}
          balls={balls}
        />
      ))}
      <PlungerInstances
        looks={looks}
        specs={specs}
        shown={shown}
        balls={balls}
        ballRadius={ball.radius}
        pool={pool}
      />
      <Ropes
        plungers={shown}
        balls={balls}
        count={specs.length}
        ballRadius={ball.radius}
        tuning={tuning}
        pool={pool}
      />
    </>
  )
}

type PlungerProps = {
  index: number
  spec: PlungerSpec
  shape: PlungerShape
  tuning: PlungerTuning
  ballRadius: number
  bodies: RefObject<PlungerBodies>
  shown: RefObject<(Object3D | null)[]>
  balls: RefObject<(Object3D | null)[]>
}

function Plunger({ index, spec, shape, tuning, ballRadius, bodies, shown, balls }: PlungerProps) {
  const plunger = useRef<RapierRigidBody>(null!)
  const ball = useRef<RapierRigidBody>(null!)
  const halfWidth = tuning.boxWidth / 2
  const handleHalf = (shape.handleEnd - shape.handleStart) / 2
  const ropeLength = tuning.ropeLength + ballRadius

  return (
    <>
      <RigidBody
        ref={(body) => {
          plunger.current = body!
          bodies.current.plungers[index] = body
        }}
        type={spec.stuck || spec.parked ? "fixed" : "dynamic"}
        colliders={false}
        position={spec.position}
        rotation={spec.rotation}
        restitution={PLUNGER_BOUNCINESS}
      >
        <CylinderCollider
          args={[shape.cupDepth / 2, shape.cupRadius]}
          position={[0, 0, shape.cupDepth / 2]}
          rotation={CUP_AXIS}
          mass={PLUNGER_MASS * CUP_MASS_SHARE}
          sensor={spec.parked}
          collisionGroups={PLUNGER_GROUPS}
        />
        <CuboidCollider
          args={[halfWidth, halfWidth, handleHalf]}
          position={[0, 0, shape.handleStart + handleHalf]}
          mass={PLUNGER_MASS * (1 - CUP_MASS_SHARE)}
          sensor={spec.parked}
          collisionGroups={PLUNGER_GROUPS}
        />
        <group
          ref={(looks) => {
            shown.current[index] = looks
          }}
        />
      </RigidBody>
      <RigidBody
        ref={(body) => {
          ball.current = body!
          bodies.current.balls[index] = body
        }}
        type={spec.parked ? "fixed" : "dynamic"}
        colliders={false}
        position={spec.ballPosition}
        restitution={BALL_BOUNCINESS}
      >
        <BallCollider args={[ballRadius]} mass={BALL_MASS} sensor={spec.parked} />
        <group
          ref={(looks) => {
            balls.current[index] = looks
          }}
        />
      </RigidBody>
      <RopeTie
        key={`${shape.handleEnd}:${ropeLength}`}
        plunger={plunger}
        ball={ball}
        knot={shape.handleEnd}
        length={ropeLength}
      />
    </>
  )
}

type RopeTieProps = {
  plunger: RefObject<RapierRigidBody>
  ball: RefObject<RapierRigidBody>
  knot: number
  length: number
}

function RopeTie({ plunger, ball, knot, length }: RopeTieProps) {
  useRopeJoint(plunger, ball, [[0, 0, knot], BALL_MIDDLE, length])
  return null
}
