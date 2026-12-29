import {
  Box3,
  type BufferGeometry,
  type Material,
  type Matrix4,
  type Object3D,
  Vector3,
} from "three"
import { partOf } from "@/models/modelPart"
import { plungerHalfSize } from "@/plungers/plungerShape"
import { PROPS_MODEL } from "@/props/propModels"

export type StandInPart = { geometry: BufferGeometry; material: Material; offset?: Matrix4 }

const PLUNGER_PARTS = ["plunger_cup", "plunger_handle"]

const CUP_TOWARD_MINUS_Z = -Math.PI / 2

export function plungerStandIn(nodes: Record<string, Object3D>): StandInPart[] {
  const parts = PLUNGER_PARTS.map((name) => partOf(nodes, PROPS_MODEL, name))
  const geometries = parts.map((part) => part.geometry.clone().rotateX(CUP_TOWARD_MINUS_Z))
  const bounds = new Box3()
  for (const geometry of geometries) {
    geometry.computeBoundingBox()
    bounds.union(geometry.boundingBox!)
  }
  const center = bounds.getCenter(new Vector3())
  const factor = (plungerHalfSize()[2] * 2) / (bounds.max.z - bounds.min.z)
  for (const geometry of geometries) {
    geometry.translate(-center.x, -center.y, -center.z).scale(factor, factor, factor)
  }
  return geometries.map((geometry, index) => ({ geometry, material: parts[index].material }))
}
