import type { BufferGeometry, Material, Mesh, Object3D } from "three"

export type ModelPart = { geometry: BufferGeometry; material: Material }

export type ModelNodes = Record<string, Object3D>

export function nodeOf(nodes: ModelNodes, url: string, name: string) {
  const node = nodes[name]
  if (!node) throw new Error(`${url} has no "${name}" node; export it again`)
  return node
}

export function partOf(nodes: ModelNodes, url: string, name: string): ModelPart {
  const mesh = nodeOf(nodes, url, name) as Mesh
  if (!mesh.isMesh) throw new Error(`"${name}" in ${url} is not a mesh`)
  return { geometry: mesh.geometry, material: mesh.material as Material }
}
