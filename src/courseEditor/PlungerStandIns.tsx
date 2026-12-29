import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { Euler, type InstancedMesh, MathUtils, Matrix4, Quaternion, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { useModel } from "@/models/useModel"
import { PROPS_MODEL } from "@/props/propModels"
import { plungerStandIn, type StandInPart } from "./plungerStandIn"

type StandInInstancesProps = {
  part: StandInPart
  owners: readonly number[]
  props: readonly Prop[]
}

const CAPACITY_STEP = 32

const UNSCALED = new Vector3(1, 1, 1)

const matrix = new Matrix4()

const angles = new Euler()

const turn = new Quaternion()

const position = new Vector3()

export function PlungerStandIns({ props }: { props: readonly Prop[] }) {
  const { nodes } = useModel(PROPS_MODEL)
  const parts = useMemo(() => plungerStandIn(nodes), [nodes])
  const owners = useMemo(
    () => props.flatMap((prop, index) => (prop.kind === "plunger" ? [index] : [])),
    [props],
  )

  useEffect(() => () => parts.forEach(({ geometry }) => geometry.dispose()), [parts])

  return parts.map((part, index) => (
    <StandInInstances key={index} part={part} owners={owners} props={props} />
  ))
}

function StandInInstances({ part, owners, props }: StandInInstancesProps) {
  const mesh = useRef<InstancedMesh>(null!)
  const capacity = Math.max(CAPACITY_STEP, Math.ceil(owners.length / CAPACITY_STEP) * CAPACITY_STEP)

  useLayoutEffect(() => {
    const instances = mesh.current
    owners.forEach((propIndex, instance) => {
      const { position: at, rotation } = props[propIndex]
      angles.set(
        MathUtils.degToRad(rotation[0]),
        MathUtils.degToRad(rotation[1]),
        MathUtils.degToRad(rotation[2]),
      )
      instances.setMatrixAt(
        instance,
        matrix.compose(position.fromArray(at), turn.setFromEuler(angles), UNSCALED),
      )
    })
    instances.count = owners.length
    instances.instanceMatrix.needsUpdate = true
    instances.computeBoundingSphere()
  }, [owners, props, capacity])

  return (
    <instancedMesh
      key={capacity}
      ref={mesh}
      args={[part.geometry, part.material, capacity]}
      dispose={null}
      castShadow
      receiveShadow
    />
  )
}
