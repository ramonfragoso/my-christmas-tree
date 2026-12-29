import type { ThreeEvent } from "@react-three/fiber"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { BoxGeometry, type InstancedMesh, Matrix4, Vector3 } from "three"
import { MeshBasicNodeMaterial } from "three/webgpu"
import type { Prop } from "@/courses/course"
import { boxOfItem } from "./itemBoxes"

export type PickProp = (index: number, event: ThreeEvent<MouseEvent>) => void

type PropPickBoxesProps = { props: readonly Prop[]; onPick: PickProp }

const CAPACITY_STEP = 32

const matrix = new Matrix4()

const size = new Vector3()

export function PropPickBoxes({ props, onPick }: PropPickBoxesProps) {
  const mesh = useRef<InstancedMesh>(null!)
  const geometry = useMemo(() => new BoxGeometry(), [])
  const material = useMemo(
    () => new MeshBasicNodeMaterial({ transparent: true, colorWrite: false, depthWrite: false }),
    [],
  )
  const capacity = Math.max(CAPACITY_STEP, Math.ceil(props.length / CAPACITY_STEP) * CAPACITY_STEP)

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useLayoutEffect(() => {
    const boxes = mesh.current
    props.forEach((prop, index) => {
      const { center, half, turn } = boxOfItem(prop)
      boxes.setMatrixAt(index, matrix.compose(center, turn, size.copy(half).multiplyScalar(2)))
    })
    boxes.count = props.length
    boxes.instanceMatrix.needsUpdate = true
    boxes.computeBoundingSphere()
  }, [props, capacity])

  const pick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      if (event.instanceId !== undefined) onPick(event.instanceId, event)
    },
    [onPick],
  )

  return (
    <instancedMesh
      key={capacity}
      ref={mesh}
      args={[geometry, material, capacity]}
      dispose={null}
      onClick={pick}
    />
  )
}
