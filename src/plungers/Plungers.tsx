import {
  BallCollider,
  CuboidCollider,
  type RapierRigidBody,
  RigidBody,
  useRopeJoint,
} from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { MeshStandardMaterial, type Object3D, type Vector3Tuple } from "three"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { usePlungerThrowing } from "@/throwing/usePlungerThrowing"
import { useTreeReach } from "@/tree/useTreeReach"
import { PLUNGER_GROUPS } from "@/world/sceneQueries"
import { PlungerLooks, type PlungerParts, usePlungerParts } from "./PlungerLooks"
import { HANDLE_END, PLUNGER_LENGTH, PLUNGER_MIDDLE } from "./plungerShape"
import { makePlungerSpecs, PLUNGER_COUNT, type PlungerSpec } from "./plungerSpecs"
import { Ropes } from "./Ropes"
import { usePlungerFlights } from "./usePlungerFlights"
import { type PlungerBodies, usePlungerGrabbing } from "./usePlungerGrabbing"
import { type PlungerTuning, usePlungerTuning } from "./usePlungerTuning"

const BALL_BOUNCINESS = 0.6

const PLUNGER_BOUNCINESS = 0.2

const PLUNGER_MASS = 1

const BALL_MASS = 0.4

const UNIT_RADIUS = 1

const SEGMENTS = 32

const KNOT: Vector3Tuple = [0, 0, HANDLE_END]

const BALL_MIDDLE: Vector3Tuple = [0, 0, 0]

export function Plungers() {
  const tree = useTreeReach()
  const specs = useMemo(() => makePlungerSpecs(PLUNGER_COUNT, tree), [tree])
  const tuning = usePlungerTuning()
  const bodies = useRef<PlungerBodies>({ plungers: [], balls: [] })
  const flights = usePlungerFlights(bodies, tuning)
  const { shown, held } = usePlungerGrabbing({
    specs,
    tuning,
    bodies,
    flights,
  })
  const balls = useRef<(Object3D | null)[]>([])
  const radii = useMemo(() => specs.map((spec) => spec.ballRadius), [specs])
  const parts = usePlungerParts()
  usePlungerThrowing({ bodies, held, launch: flights.launch })

  return (
    <>
      {specs.map((spec, index) => (
        <Plunger
          key={index}
          index={index}
          spec={spec}
          parts={parts}
          tuning={tuning}
          bodies={bodies}
          shown={shown}
          balls={balls}
        />
      ))}
      <Ropes plungers={shown} balls={balls} radii={radii} tuning={tuning} />
    </>
  )
}

type PlungerProps = {
  index: number
  spec: PlungerSpec
  parts: PlungerParts
  tuning: PlungerTuning
  bodies: RefObject<PlungerBodies>
  shown: RefObject<(Object3D | null)[]>
  balls: RefObject<(Object3D | null)[]>
}

function Plunger({ index, spec, parts, tuning, bodies, shown, balls }: PlungerProps) {
  const plunger = useRef<RapierRigidBody>(null!)
  const ball = useRef<RapierRigidBody>(null!)
  useRopeJoint(plunger, ball, [KNOT, BALL_MIDDLE, tuning.ropeLength + spec.ballRadius])
  const ballMaterial = useMemo(
    () => fadeNearCamera(new MeshStandardMaterial({ color: spec.ballColor })),
    [spec.ballColor],
  )
  const halfWidth = tuning.boxWidth / 2

  return (
    <>
      <RigidBody
        ref={(body) => {
          plunger.current = body!
          bodies.current.plungers[index] = body
        }}
        colliders={false}
        position={spec.position}
        rotation={spec.rotation}
        restitution={PLUNGER_BOUNCINESS}
      >
        <CuboidCollider
          args={[halfWidth, halfWidth, PLUNGER_LENGTH / 2]}
          position={[0, 0, PLUNGER_MIDDLE]}
          mass={PLUNGER_MASS}
          collisionGroups={PLUNGER_GROUPS}
        />
        <group
          ref={(looks) => {
            shown.current[index] = looks
          }}
        >
          <PlungerLooks parts={parts} />
        </group>
      </RigidBody>
      <RigidBody
        ref={(body) => {
          ball.current = body!
          bodies.current.balls[index] = body
        }}
        colliders={false}
        position={spec.ballPosition}
        restitution={BALL_BOUNCINESS}
      >
        <BallCollider args={[spec.ballRadius]} mass={BALL_MASS} />
        <mesh
          ref={(looks) => {
            balls.current[index] = looks
          }}
          scale={spec.ballRadius}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[UNIT_RADIUS, SEGMENTS, SEGMENTS]} />
          <primitive object={ballMaterial} attach="material" />
        </mesh>
      </RigidBody>
    </>
  )
}
