import { useFrame } from "@react-three/fiber"
import { Checkpoints } from "@/checkpoints/Checkpoints"
import {
  CuboidCollider,
  CylinderCollider,
  type RapierRigidBody,
  RigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import {
  Euler,
  MathUtils,
  Matrix4,
  type Object3D,
  Quaternion,
  Vector3,
  type Vector3Tuple,
} from "three"
import type { Prop, Trigger } from "@/courses/course"
import { loading } from "@/loading/loading"
import { playerSpawn } from "@/player/playerSpawn"
import { useKeptInstances } from "@/render/keptInstances"
import { DRAW_PROPS_PRIORITY } from "@/world/physicsSettings"
import { type PhysicsWorld, POLE_GROUPS, PROP_GROUPS, type Rapier } from "@/world/sceneQueries"
import { PlungerMachines } from "@/plungerMachine/PlungerMachines"
import { CourseStars } from "@/courseStars/CourseStars"
import { StarStations } from "@/starStation/StarStations"
import { Tethers } from "@/tethers/Tethers"
import { hasTethers, useTethers } from "@/tethers/useTethers"
import { Wardrobes } from "@/wardrobe/Wardrobes"
import { useCourseTriggers } from "@/triggers/useCourseTriggers"
import { useTopplePreview } from "@/triggers/useTopplePreview"
import { useTopples } from "@/triggers/useTopples"
import { useToppleTuning } from "@/triggers/useToppleTuning"
import { CUP_AXIS_ALONG_Z } from "@/plungers/usePlungerFlights"
import { LOOKS, lookOf } from "./propModels"
import { markTargetCollider } from "./targetColliders"
import { usePropCarrying } from "./usePropCarrying"
import { type PropBox, type PropLook, type PropPart, usePropLooks } from "./usePropLooks"
import { massOf, type PropTuning, usePropTuning } from "./usePropTuning"

export type PropBodies = RefObject<(RapierRigidBody | null)[]>

type CoursePropsProps = {
  props: readonly Prop[]
  triggers?: readonly Trigger[]
  frozen?: boolean
}

const NO_TRIGGERS: readonly Trigger[] = []

const CAPACITY_STEP = 32

const WAKE_UP = true

const BOX_OCTANTS = 8

const NO_SPIN = { x: 0, y: 0, z: 0 }

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const matrix = new Matrix4()

const scale = new Vector3()

const placed = new Vector3()

const angles = new Euler()

const turn = new Quaternion()

export function CourseProps({ props, triggers = NO_TRIGGERS, frozen = false }: CoursePropsProps) {
  const looks = usePropLooks()
  const tuning = usePropTuning()
  const toppleTuning = useToppleTuning()
  const shown = useRef<(Object3D | null)[]>([])
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const owners = useMemo(() => ownersByLook(props), [props])
  useFallingProps(props, bodies, frozen)
  const tethered = useMemo(() => (frozen ? 0 : countTethers(props)), [props, frozen])
  const ties = useTethers({
    props,
    bodies,
    looks,
    topSpeed: tuning.tiedTargetTopSpeed,
    active: tethered > 0,
  })
  const startTopple = useTopples(bodies, toppleTuning)
  useCourseTriggers({
    triggers,
    props,
    bodies,
    startTopple,
    active: !frozen,
  })
  useTopplePreview(props, startTopple, frozen)
  usePropCarrying({
    props,
    looks,
    bodies,
    shown,
    tuning,
    active: !frozen,
  })

  return (
    <>
      {props.map((prop, index) =>
        prop.kind === "plunger" ? null : (
          <PropBody
            key={bodyKey(prop, index, frozen)}
            prop={prop}
            index={index}
            look={looks[lookOf(prop)]}
            tuning={tuning}
            loose={prop.loose === true && !frozen}
            bodies={bodies}
            shown={shown}
          />
        ),
      )}
      {LOOKS.flatMap((look) =>
        looks[look].parts.map((part, slot) => (
          <PropInstances
            key={`${look}:${slot}`}
            name={`prop:${look}:${slot}`}
            part={part}
            owners={owners[look]}
            props={props}
            shown={shown}
          />
        )),
      )}
      <PlungerMachines
        props={props}
        bodies={bodies}
        shown={shown}
        box={looks["plunger-machine"].boxes[0]}
        active={!frozen}
      />
      <Wardrobes props={props} shown={shown} box={looks.wardrobe.boxes[0]} active={!frozen} />
      <Checkpoints props={props} shown={shown} ball={looks.checkpoint.moving[0]} active={!frozen} />
      <CourseStars props={props} shown={shown} active={!frozen} />
      <StarStations props={props} shown={shown} active={!frozen} />
      {tethered > 0 && (
        <Tethers
          ties={ties}
          count={tethered}
          shown={shown}
          thickness={tuning.tetherThickness}
          color={tuning.tetherColor}
        />
      )}
    </>
  )
}

function countTethers(props: readonly Prop[]) {
  return hasTethers(props) ? props.filter((prop) => prop.tether).length : 0
}

type PropBodyProps = {
  prop: Prop
  index: number
  look: PropLook
  tuning: PropTuning
  loose: boolean
  bodies: PropBodies
  shown: RefObject<(Object3D | null)[]>
}

function PropBody({ prop, index, look, tuning, loose, bodies, shown }: PropBodyProps) {
  const mass = massOf(prop.kind, prop.scale, tuning)
  const { face } = look
  const faceVolume = face ? Math.PI * face.radius ** 2 * face.halfThickness * 2 : 0
  const boxesVolume = look.boxes.reduce((total, box) => total + volumeOf(box) * BOX_OCTANTS, 0)
  const volume = boxesVolume + faceVolume
  const groups = prop.kind === "checkpoint" ? POLE_GROUPS : PROP_GROUPS

  return (
    <RigidBody
      ref={(body) => {
        bodies.current[index] = body
      }}
      type={loose ? "dynamic" : "fixed"}
      colliders={false}
      position={prop.position}
      rotation={radians(prop.rotation)}
    >
      {look.boxes.map((box, boxIndex) => (
        <CuboidCollider
          key={boxIndex}
          args={scaled(box.half, prop.scale)}
          position={scaled(box.center, prop.scale)}
          mass={(mass * volumeOf(box) * BOX_OCTANTS) / volume}
          ref={face ? markTargetCollider("stand") : undefined}
          friction={tuning.friction}
          restitution={tuning.bounciness}
          collisionGroups={groups}
        />
      ))}
      {face && (
        <CylinderCollider
          ref={markTargetCollider("face")}
          args={[face.halfThickness * prop.scale, face.radius * prop.scale]}
          position={scaled(face.center, prop.scale)}
          quaternion={turnedDisc(face.turn)}
          mass={(mass * faceVolume) / volume}
          friction={tuning.friction}
          restitution={tuning.bounciness}
          collisionGroups={PROP_GROUPS}
        />
      )}
      <group
        ref={(object) => {
          shown.current[index] = object
        }}
      />
    </RigidBody>
  )
}

type PropInstancesProps = {
  name: string
  part: PropPart
  owners: readonly number[]
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
}

function PropInstances({ name, part, owners, props, shown }: PropInstancesProps) {
  const capacity = Math.max(CAPACITY_STEP, Math.ceil(owners.length / CAPACITY_STEP) * CAPACITY_STEP)

  const { geometry, material } = part
  const [instances] = useKeptInstances([
    {
      name,
      geometry,
      material,
      capacity,
    },
  ])

  useFrame(() => {
    owners.forEach((propIndex, instance) => {
      const object = shown.current[propIndex]
      if (!object) return
      object.updateWorldMatrix(true, false)
      matrix.copy(object.matrixWorld).scale(scale.setScalar(props[propIndex].scale))
      if (part.offset) matrix.multiply(part.offset)
      instances.setMatrixAt(instance, matrix)
    })
    const warming = loading.stage !== "ready" && owners.length === 0
    if (warming) instances.setMatrixAt(0, HIDDEN)
    instances.count = warming ? 1 : owners.length
    instances.instanceMatrix.needsUpdate = true
  }, DRAW_PROPS_PRIORITY)

  return null
}

function useFallingProps(props: readonly Prop[], bodies: PropBodies, frozen: boolean) {
  const { rapier, world } = useRapier()

  useBeforePhysicsStep(() => {
    if (frozen) return
    props.forEach((prop, index) => {
      const body = bodies.current[index]
      if (!body || body.isFixed() || body.translation().y > -playerSpawn.fallLimit) return
      const riders = ridersOf(world, rapier, body)
      putBack(rapier, body, prop)
      for (const rider of riders) carryAlong(body, rider)
    })
  })
}

export function putBack(
  rapier: ReturnType<typeof useRapier>["rapier"],
  body: RapierRigidBody,
  prop: Prop,
) {
  body.setBodyType(prop.loose ? rapier.RigidBodyType.Dynamic : rapier.RigidBodyType.Fixed, WAKE_UP)
  body.setTranslation(placed.fromArray(prop.position), WAKE_UP)
  body.setRotation(turnOf(prop.rotation), WAKE_UP)
  body.setLinvel(NO_SPIN, WAKE_UP)
  body.setAngvel(NO_SPIN, WAKE_UP)
}

type Rider = { body: RapierRigidBody; offset: Vector3; turn: Quaternion }

function ridersOf(world: PhysicsWorld, rapier: Rapier, carrier: RapierRigidBody): Rider[] {
  const riders: Rider[] = []
  const carrierTurn = new Quaternion().copy(carrier.rotation() as Quaternion).invert()
  world.impulseJoints.forEachJointHandleAttachedToRigidBody(carrier.handle, (handle) => {
    const joint = world.impulseJoints.get(handle)
    if (!joint || joint.type() !== rapier.JointType.Fixed) return
    const other = joint.body1().handle === carrier.handle ? joint.body2() : joint.body1()
    if (!other.isDynamic()) return
    riders.push({
      body: other,
      offset: new Vector3()
        .copy(other.translation() as Vector3)
        .sub(carrier.translation() as Vector3)
        .applyQuaternion(carrierTurn),
      turn: new Quaternion().copy(other.rotation() as Quaternion).premultiply(carrierTurn),
    })
  })
  return riders
}

function carryAlong(carrier: RapierRigidBody, { body, offset, turn: riderTurn }: Rider) {
  const carrierTurn = new Quaternion().copy(carrier.rotation() as Quaternion)
  body.setTranslation(
    offset.applyQuaternion(carrierTurn).add(carrier.translation() as Vector3),
    WAKE_UP,
  )
  body.setRotation(riderTurn.premultiply(carrierTurn), WAKE_UP)
  body.setLinvel(NO_SPIN, WAKE_UP)
  body.setAngvel(NO_SPIN, WAKE_UP)
}

function turnOf(rotation: Vector3Tuple) {
  angles.set(...radians(rotation))
  return turn.setFromEuler(angles)
}

function ownersByLook(props: readonly Prop[]) {
  const owners = Object.fromEntries(LOOKS.map((look) => [look, [] as number[]]))
  props.forEach((prop, index) => {
    if (prop.kind !== "plunger" && prop.kind !== "star") owners[lookOf(prop)].push(index)
  })
  return owners
}

function bodyKey(prop: Prop, index: number, frozen: boolean) {
  const { kind, position, rotation, scale: size, loose } = prop
  return [index, kind, lookOf(prop), ...position, ...rotation, size, loose, frozen].join(":")
}

function turnedDisc(faceTurn: [number, number, number, number]) {
  return turn.fromArray(faceTurn).multiply(CUP_AXIS_ALONG_Z).toArray() as [
    number,
    number,
    number,
    number,
  ]
}

function volumeOf({ half }: PropBox) {
  return half[0] * half[1] * half[2]
}

function scaled([x, y, z]: Vector3Tuple, factor: number): Vector3Tuple {
  return [x * factor, y * factor, z * factor]
}

function radians([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z)]
}
