import {
  Box3,
  type BufferGeometry,
  type Material,
  Matrix4,
  type MeshStandardMaterial,
  type Object3D,
  Vector3,
} from "three"
import { nodeOf, partOf } from "@/models/modelPart"
import { PROPS_MODEL } from "@/props/propModels"
import type { PropPart } from "@/props/usePropLooks"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { createBladeLook } from "./bladeLook"
import { createScreenMaterial } from "./screenMaterial"
import { BLADE_PART, HOLE_NODE, PUSHER_PLANKS, SCREEN_PART } from "./machineNodes"

export type MachineModel = ReturnType<typeof buildModel>

export type PusherPlank = { geometry: BufferGeometry; material: Material; atRest: Matrix4 }

type Nodes = Record<string, Object3D>

export const BLADE_COUNT = 16

const OPEN_TURN = (57 * Math.PI) / 180

const STEP_TURN = (Math.PI * 2) / BLADE_COUNT

const BLADE_CLEARANCE = 0.06

const FORWARD = new Vector3(0, 0, 1)

const built = new WeakMap<Nodes, MachineModel>()

const swing = new Matrix4()

const outward = new Matrix4()

export function machineModelOf(nodes: Nodes) {
  const model = built.get(nodes) ?? buildModel(nodes)
  built.set(nodes, model)
  return model
}

function buildModel(nodes: Nodes) {
  const holeNode = nodeOf(nodes, PROPS_MODEL, HOLE_NODE)
  const bladeNode = nodeOf(nodes, PROPS_MODEL, BLADE_PART)
  const blade = partOf(nodes, PROPS_MODEL, BLADE_PART)
  const screen = partOf(nodes, PROPS_MODEL, SCREEN_PART)
  const hole = holeNode.position.clone()
  const pusher: PusherPlank[] = PUSHER_PLANKS.map(({ node, part }) => {
    const { geometry, material } = partOf(nodes, PROPS_MODEL, part)
    const { position, quaternion, scale } = nodeOf(nodes, PROPS_MODEL, node)
    const atRest = new Matrix4().compose(position, quaternion, scale)
    return { geometry, material: fadeNearCamera(material), atRest }
  })
  const pusherFace = Math.max(
    ...pusher.map(({ geometry, atRest }) => boundsOf(geometry).applyMatrix4(atRest).max.z),
  )
  return {
    hole,
    holeRadius: holeNode.scale.x,
    bladePivot: bladeNode.position.clone().sub(hole),
    blade: {
      geometry: blade.geometry,
      look: createBladeLook(blade.geometry, (blade.material as MeshStandardMaterial).normalMap),
    },
    screen: {
      geometry: screen.geometry,
      material: createScreenMaterial(),
      center: boundsOf(screen.geometry).getCenter(new Vector3()),
    },
    pusher,
    pusherFace,
    stroke: bladeNode.position.z - BLADE_CLEARANCE - pusherFace,
  }
}

export function machineTileParts(nodes: Nodes): PropPart[] {
  const model = machineModelOf(nodes)
  const blades = Array.from({ length: BLADE_COUNT }, (_, blade) => ({
    name: BLADE_PART,
    geometry: model.blade.geometry,
    material: model.blade.look.material,
    offset: bladeOffset(model, blade, 0, new Matrix4()),
  }))
  const { geometry, material } = model.screen
  return [...blades, { name: SCREEN_PART, geometry, material }]
}

export function bladeOffset(
  { hole, bladePivot }: Pick<MachineModel, "hole" | "bladePivot">,
  blade: number,
  opening: number,
  target: Matrix4,
) {
  target.makeTranslation(hole)
  target.multiply(outward.makeRotationAxis(FORWARD, -blade * STEP_TURN))
  target.multiply(swing.makeTranslation(bladePivot))
  return target.multiply(outward.makeRotationAxis(FORWARD, opening * OPEN_TURN))
}

function boundsOf(geometry: BufferGeometry) {
  geometry.computeBoundingBox()
  return new Box3().copy(geometry.boundingBox!)
}
