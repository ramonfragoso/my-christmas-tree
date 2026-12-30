import { useMemo } from "react"
import { checkpointBallPart } from "@/checkpoints/checkpointLooks"
import {
  BufferAttribute,
  type BufferGeometry,
  Color,
  type Material,
  Matrix4,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
  Vector3,
  type Vector3Tuple,
} from "three"
import { type ModelNodes, type ModelPart, nodeOf, partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { machineTileParts } from "@/plungerMachine/machineModel"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { STAR_KINDS } from "@/stars/starKinds"
import type { StarParts } from "@/stars/stars"
import { useStarParts } from "@/stars/useStarParts"
import { starStationLook } from "@/starStation/stationModel"
import { ENVIRONMENT_MODEL } from "@/room/roomModels"
import {
  CHECKPOINT_MODEL,
  colliderNodesOf,
  LOOK_MODELS,
  PART_SHADES,
  PROPS_MODEL,
  ROOM_MATERIALS,
  SEE_THROUGH_PARTS,
  STAR_STATION_LOOK,
  starLookName,
} from "./propModels"
import type { PropKind } from "./propKinds"

export type PropBox = { center: Vector3Tuple; half: Vector3Tuple }

export type PropPart = ModelPart & { name: string; offset?: Matrix4 }

export type PropFace = {
  center: Vector3Tuple
  turn: [number, number, number, number]
  radius: number
  halfThickness: number
}

export type PropLook = {
  parts: PropPart[]
  boxes: PropBox[]
  half: Vector3Tuple
  moving: PropPart[]
  face?: PropFace
}

export type PropLooks = Record<string, PropLook>

const ALPHA_CUTOFF = 0.5

const TEXTURE_ANISOTROPY = 8

const UV_SIZE = 2

export function usePropLooks(): PropLooks {
  const props = useModel(PROPS_MODEL)
  const checkpoint = useModel(CHECKPOINT_MODEL)
  const environment = useModel(ENVIRONMENT_MODEL)
  const stars = useStarParts()

  return useMemo(() => {
    const nodes = { ...props.nodes, ...checkpoint.nodes }
    const roomMaterials = Object.fromEntries(
      Object.entries(ROOM_MATERIALS).map(([part, source]) => [
        part,
        fadeNearCamera(partOf(environment.nodes, ENVIRONMENT_MODEL, source).material.clone()),
      ]),
    )
    const prepared = new Map<Material, Material>()
    const shadedParts = new Map<Material, Material>()
    const materialOf = (name: string, material: Material) => {
      if (roomMaterials[name]) return roomMaterials[name]
      const shade = PART_SHADES[name]
      const worn = shade ? shadedParts : prepared
      const ready =
        worn.get(material) ?? prepareMaterial(name, shade ? shaded(material, shade) : material)
      worn.set(material, ready)
      return ready
    }
    const modelled = Object.fromEntries(
      Object.entries(LOOK_MODELS).map(([look, model]) => {
        const partNamed = (name: string): PropPart => {
          const part = partOf(nodes, PROPS_MODEL, name)
          return {
            name,
            geometry: withUvs(part.geometry),
            material: materialOf(name, part.material),
          }
        }
        const borrowed = (model.borrowed ?? []).map(({ node, part }) => ({
          ...partNamed(part),
          offset: offsetOf(nodeOf(nodes, PROPS_MODEL, node)),
        }))
        const parts = [...model.parts.map(partNamed), ...borrowed]
        const moving = movingPartsOf(model.kind, props.nodes, checkpoint.nodes)
        const face = model.face ? faceOf(nodeOf(nodes, PROPS_MODEL, model.face) as Mesh) : undefined
        const boxes = colliderNodesOf(look).map((name) =>
          boxOf(partOf(nodes, PROPS_MODEL, name).geometry),
        )
        return [
          look,
          {
            parts,
            boxes,
            face,
            half: halfSizeOf([...parts, ...moving]),
            moving,
          },
        ]
      }),
    )
    return { ...modelled, ...starLooks(stars), [STAR_STATION_LOOK]: starStationLook() }
  }, [props.nodes, checkpoint.nodes, environment.nodes, stars])
}

function starLooks(stars: StarParts): PropLooks {
  return Object.fromEntries(
    STAR_KINDS.map((kind) => {
      const name = starLookName(kind)
      const { geometry, material } = stars[kind]
      const parts = [{ name, geometry, material: material.clone() }]
      return [
        name,
        {
          parts,
          boxes: [],
          half: halfSizeOf(parts),
          moving: [],
        },
      ]
    }),
  )
}

function movingPartsOf(kind: PropKind, props: ModelNodes, checkpoint: ModelNodes): PropPart[] {
  if (kind === "plunger-machine") return machineTileParts(props)
  if (kind === "checkpoint") return [checkpointBallPart(checkpoint)]
  return []
}

export function shownPartsOf({ parts, moving }: PropLook) {
  return [...parts, ...moving]
}

function shaded(material: Material, shade: string) {
  const copy = material.clone() as MeshStandardMaterial
  copy.color.multiply(new Color(shade))
  return copy
}

function prepareMaterial(name: string, material: Material) {
  const standard = material as MeshStandardMaterial
  if (SEE_THROUGH_PARTS.includes(name)) {
    standard.transparent = false
    standard.depthWrite = true
    standard.alphaTest = ALPHA_CUTOFF
  }
  for (const texture of [standard.map, standard.normalMap, standard.roughnessMap]) {
    if (texture) texture.anisotropy = TEXTURE_ANISOTROPY
  }
  return fadeNearCamera(standard)
}

function withUvs(geometry: BufferGeometry) {
  if (geometry.attributes.uv) return geometry
  const corners = geometry.attributes.position.count
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(corners * UV_SIZE), UV_SIZE))
  return geometry
}

function boxOf(geometry: BufferGeometry): PropBox {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  return {
    center: [(min.x + max.x) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2],
    half: [(max.x - min.x) / 2, (max.y - min.y) / 2, (max.z - min.z) / 2],
  }
}

function offsetOf({ position, quaternion, scale }: Object3D) {
  return new Matrix4().compose(position, quaternion, scale)
}

function faceOf(mesh: Mesh): PropFace {
  const { center, half } = boxOf(mesh.geometry)
  return {
    center: new Vector3(...center).applyMatrix4(offsetOf(mesh)).toArray(),
    turn: mesh.quaternion.toArray() as PropFace["turn"],
    radius: half[0] * mesh.scale.x,
    halfThickness: half[2] * mesh.scale.z,
  }
}

function halfSizeOf(parts: PropPart[]): Vector3Tuple {
  const half: Vector3Tuple = [0, 0, 0]
  for (const { geometry, offset } of parts) {
    geometry.computeBoundingBox()
    const bounds = geometry.boundingBox!.clone()
    if (offset) bounds.applyMatrix4(offset)
    const { min, max } = bounds
    for (let axis = 0; axis < 3; axis++) {
      half[axis] = Math.max(half[axis], Math.abs(min.getComponent(axis)), max.getComponent(axis))
    }
  }
  return half
}
