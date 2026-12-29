import { useFrame } from "@react-three/fiber"
import { type RapierRigidBody, useBeforePhysicsStep } from "@react-three/rapier"
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef } from "react"
import {
  type BufferGeometry,
  type Material,
  type InstancedMesh,
  Matrix4,
  type Object3D,
} from "three"
import type { Prop } from "@/courses/course"
import { loading } from "@/loading/loading"
import type { PropBox } from "@/props/usePropLooks"
import { DRAW_PROPS_PRIORITY } from "@/world/physicsSettings"
import { advanceCycle, createMachineCycle, type MachineCycle } from "./machineCycle"
import { BLADE_COUNT, bladeOffset } from "./machineModel"
import { useBallTiles } from "./useBallTiles"
import { useIrisSounds } from "./useIrisSounds"
import { useMachineModel } from "./useMachineModel"
import { useMachineScreens } from "./useMachineScreens"
import { usePlungerMachineTuning } from "./usePlungerMachineTuning"

type PlungerMachinesProps = {
  props: readonly Prop[]
  bodies: RefObject<(RapierRigidBody | null)[]>
  shown: RefObject<(Object3D | null)[]>
  box: PropBox
  active: boolean
}

const CAPACITY_STEP = 4

const ONE_COPY = 1

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const matrix = new Matrix4()

const offset = new Matrix4()

export function PlungerMachines({ props, bodies, shown, box, active }: PlungerMachinesProps) {
  const model = useMachineModel()
  const tuning = usePlungerMachineTuning()
  const owners = useMemo(
    () => props.flatMap((prop, index) => (prop.kind === "plunger-machine" ? [index] : [])),
    [props],
  )
  const cycles = useRef<MachineCycle[]>([])
  useBallTiles()
  useIrisSounds({
    owners,
    shown,
    cycles,
    model,
    tuning,
  })
  useMachineScreens({
    owners,
    bodies,
    shown,
    cycles,
    model,
    tuning,
    front: box.center[2] + box.half[2],
    active,
  })

  useEffect(() => {
    model.blade.look.apply(tuning)
    model.screen.material.emissive.set(tuning.screenColor)
    model.screen.material.emissiveIntensity = tuning.screenGlow
  }, [model, tuning])

  useBeforePhysicsStep((world) => {
    for (const cycle of cycles.current) advanceCycle(cycle, world.timestep, model.stroke, tuning)
  })

  const cycleOf = (machine: number) => (cycles.current[machine] ??= createMachineCycle())

  return (
    <>
      <MachineInstances
        geometry={model.blade.geometry}
        material={model.blade.look.material}
        copies={BLADE_COUNT}
        owners={owners}
        shown={shown}
        place={(machine, blade) => bladeOffset(model, blade, cycleOf(machine).opening, offset)}
      />
      {model.pusher.map(({ geometry, material, atRest }, plank) => (
        <MachineInstances
          key={plank}
          geometry={geometry}
          material={material}
          copies={ONE_COPY}
          owners={owners}
          shown={shown}
          place={(machine) => {
            offset.copy(atRest)
            offset.elements[14] += cycleOf(machine).push
            return offset
          }}
        />
      ))}
      <MachineInstances
        geometry={model.screen.geometry}
        material={model.screen.material}
        copies={ONE_COPY}
        owners={owners}
        shown={shown}
        place={() => offset.identity()}
      />
    </>
  )
}

type MachineInstancesProps = {
  geometry: BufferGeometry
  material: Material
  copies: number
  owners: readonly number[]
  shown: RefObject<(Object3D | null)[]>
  place: (machine: number, copy: number) => Matrix4
}

function MachineInstances({
  geometry,
  material,
  copies,
  owners,
  shown,
  place,
}: MachineInstancesProps) {
  const mesh = useRef<InstancedMesh>(null!)
  const machines = Math.max(CAPACITY_STEP, Math.ceil(owners.length / CAPACITY_STEP) * CAPACITY_STEP)
  const capacity = machines * copies

  useLayoutEffect(() => {
    mesh.current.frustumCulled = false
  }, [capacity])

  useFrame(() => {
    const instances = mesh.current
    owners.forEach((propIndex, machine) => {
      const object = shown.current[propIndex]
      if (!object) return
      object.updateWorldMatrix(true, false)
      for (let copy = 0; copy < copies; copy++) {
        matrix.multiplyMatrices(object.matrixWorld, place(machine, copy))
        instances.setMatrixAt(machine * copies + copy, matrix)
      }
    })
    const warming = loading.stage !== "ready" && owners.length === 0
    if (warming) instances.setMatrixAt(0, HIDDEN)
    instances.count = warming ? 1 : owners.length * copies
    instances.instanceMatrix.needsUpdate = true
  }, DRAW_PROPS_PRIORITY)

  return (
    <instancedMesh
      key={capacity}
      ref={mesh}
      args={[geometry, material, capacity]}
      dispose={null}
      castShadow
      receiveShadow
    />
  )
}
