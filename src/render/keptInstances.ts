import { useThree } from "@react-three/fiber"
import { useLayoutEffect, useMemo } from "react"
import { type BufferGeometry, InstancedMesh, type Material } from "three"

export type InstancesLook = {
  name: string
  geometry: BufferGeometry
  material: Material
  capacity: number
  receiveShadow?: boolean
}

const kept = new Map<string, InstancedMesh>()

export function useKeptInstances(looks: readonly InstancesLook[]): readonly InstancedMesh[] {
  const scene = useThree((state) => state.scene)
  const described = looks.map(describe).join(" ")
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const meshes = useMemo(() => looks.map(keptMeshFor), [described])

  useLayoutEffect(() => {
    scene.add(...meshes)
    return () => void scene.remove(...meshes)
  }, [scene, meshes])

  return meshes
}

function describe({ name, geometry, material, capacity }: InstancesLook) {
  return [name, geometry.uuid, material.uuid, capacity].join(":")
}

function keptMeshFor({ name, geometry, material, capacity, receiveShadow = true }: InstancesLook) {
  const before = kept.get(name)
  if (before && fits(before, geometry, material, capacity)) return before
  before?.dispose()
  const mesh = new InstancedMesh(geometry, material, capacity)
  mesh.castShadow = true
  mesh.receiveShadow = receiveShadow
  mesh.frustumCulled = false
  mesh.count = 0
  kept.set(name, mesh)
  return mesh
}

function fits(mesh: InstancedMesh, geometry: BufferGeometry, material: Material, capacity: number) {
  return (
    mesh.geometry === geometry &&
    mesh.material === material &&
    mesh.instanceMatrix.count === capacity
  )
}
