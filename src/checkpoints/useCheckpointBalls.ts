import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { type InstancedMesh, Matrix4, type Object3D, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { loading } from "@/loading/loading"
import type { PropPart } from "@/props/usePropLooks"
import { useKeptInstances } from "@/render/keptInstances"
import { DRAW_PROPS_PRIORITY } from "@/world/physicsSettings"
import { ballMaterials, haloGeometryOf, haloStrength } from "./checkpointLooks"
import { savedCheckpoint, type SavedCheckpoint } from "./savedCheckpoint"
import type { CheckpointTuning } from "./useCheckpointTuning"

type CheckpointBalls = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  ball: PropPart
  tuning: CheckpointTuning
}

const CAPACITY_STEP = 8

const POP_SECONDS = 0.6

const POP_SIZE = 0.45

const POP_SWINGS = 1.5

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const matrix = new Matrix4()

const swell = new Matrix4()

const center = new Vector3()

const scale = new Vector3()

export function useCheckpointBalls({ props, shown, ball, tuning }: CheckpointBalls) {
  const owners = useMemo(
    () => props.flatMap((prop, index) => (prop.kind === "checkpoint" ? [index] : [])),
    [props],
  )
  const capacity = Math.max(CAPACITY_STEP, Math.ceil(owners.length / CAPACITY_STEP) * CAPACITY_STEP)
  const [unsaved, saved, halo] = useKeptInstances([
    {
      name: "checkpoint:unsaved",
      geometry: ball.geometry,
      material: ballMaterials.unsaved,
      capacity,
    },
    {
      name: "checkpoint:saved",
      geometry: ball.geometry,
      material: ballMaterials.saved,
      capacity,
    },
    {
      name: "checkpoint:halo",
      geometry: haloGeometryOf(ball.geometry),
      material: ballMaterials.halo,
      capacity,
    },
  ])
  const pop = useRef({ of: null as SavedCheckpoint | null, seconds: 0 })

  useEffect(() => {
    halo.castShadow = false
    halo.receiveShadow = false
  }, [halo])

  useEffect(() => {
    ballMaterials.unsaved.color.set(tuning.unsavedColor)
    ballMaterials.unsaved.emissive.set(tuning.unsavedColor)
    ballMaterials.unsaved.emissiveIntensity = tuning.unsavedGlow
    ballMaterials.saved.color.set(tuning.savedColor)
    ballMaterials.saved.emissive.set(tuning.savedColor)
    ballMaterials.saved.emissiveIntensity = tuning.savedGlow
    ballMaterials.halo.color.set(tuning.savedColor)
    haloStrength.value = tuning.halo
  }, [tuning])

  useFrame((_, delta) => {
    const chosen = savedCheckpoint.get()
    if (pop.current.of !== chosen) pop.current = { of: chosen, seconds: 0 }
    pop.current.seconds += delta

    ball.geometry.computeBoundingBox()
    ball.geometry.boundingBox!.getCenter(center)
    let lit = 0
    let unlit = 0
    for (const index of owners) {
      const object = shown.current[index]
      if (!object) continue
      object.updateWorldMatrix(true, false)
      matrix.copy(object.matrixWorld).scale(scale.setScalar(props[index].scale))
      if (chosen?.index === index) {
        matrix.multiply(swellAbout(center, popSize(pop.current.seconds)))
        saved.setMatrixAt(lit, matrix)
        halo.setMatrixAt(lit, matrix)
        lit += 1
      } else unsaved.setMatrixAt(unlit++, matrix)
    }
    show(unsaved, unlit)
    show(saved, lit)
    show(halo, lit)
  }, DRAW_PROPS_PRIORITY)
}

function show(instances: InstancedMesh, count: number) {
  const warming = loading.stage !== "ready" && count === 0
  if (warming) instances.setMatrixAt(0, HIDDEN)
  instances.count = warming ? 1 : count
  instances.instanceMatrix.needsUpdate = true
}

function popSize(seconds: number) {
  const left = Math.max(1 - seconds / POP_SECONDS, 0)
  return 1 + POP_SIZE * left * Math.sin((1 - left) * Math.PI * 2 * POP_SWINGS)
}

function swellAbout({ x, y, z }: Vector3, size: number) {
  return swell
    .makeScale(size, size, size)
    .setPosition(x * (1 - size), y * (1 - size), z * (1 - size))
}
