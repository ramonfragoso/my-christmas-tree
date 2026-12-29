import { Box3, type Mesh, type Object3D, Vector3 } from "three"

export type HeadClearance = { center: Vector3; reach: number }

const HEAD_MESH = "head"

const HAIR_MESH = "hair_buns__hair"

const POSITION = "position"

const vertex = new Vector3()

export function measureHeadClearance(model: Object3D, headBone: Object3D): HeadClearance {
  model.updateMatrixWorld(true)
  const center = new Box3().setFromObject(nodeNamed(model, HEAD_MESH)).getCenter(new Vector3())
  let reach = 0
  nodeNamed(model, HAIR_MESH).traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh) return
    const count = mesh.geometry.getAttribute(POSITION).count
    for (let index = 0; index < count; index++) {
      mesh.getVertexPosition(index, vertex)
      reach = Math.max(reach, mesh.localToWorld(vertex).distanceTo(center))
    }
  })
  return { center: headBone.worldToLocal(center), reach }
}

function nodeNamed(model: Object3D, name: string) {
  const node = model.getObjectByName(name)
  if (!node) throw new Error(`The Player Model has no "${name}" node; export it again`)
  return node
}
