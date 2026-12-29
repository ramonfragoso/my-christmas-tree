import { type BufferGeometry, Color, DoubleSide, type Texture } from "three"
import {
  abs,
  dot,
  float,
  mix,
  normalView,
  positionGeometry,
  positionViewDirection,
  smoothstep,
  uniform,
} from "three/tsl"
import { MeshStandardNodeMaterial } from "three/webgpu"
import { fadeNearCamera } from "@/nearFade/nearFade"

export type BladeLook = ReturnType<typeof createBladeLook>

export type BladeColors = { bladeFront: string; bladeSlant: string; bladeEdge: string }

export type BladeSettings = BladeColors & {
  bladeMetalness: number
  bladeRoughness: number
  bladeBump: number
}

const SLANT_FROM = 0

const SLANT_TO = 0.364

const EDGE_FROM = 0.391

const EDGE_TO = 0.859

const TUCKED_UNTIL = 0.2

const CLEAR_FROM = 0.65

const TUCKED_SHADE = 0.12

export function createBladeLook(geometry: BufferGeometry, normalMap: Texture | null) {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  const lifted = positionGeometry.z.sub(min.z).div(max.z - min.z)
  const tuckedShade = mix(
    float(TUCKED_SHADE),
    float(1),
    smoothstep(TUCKED_UNTIL, CLEAR_FROM, lifted),
  )
  const front = uniform(new Color())
  const slant = uniform(new Color())
  const edge = uniform(new Color())
  const facing = abs(dot(normalView, positionViewDirection)).oneMinus()
  const material = new MeshStandardNodeMaterial({ normalMap, side: DoubleSide })
  material.colorNode = mix(
    mix(front, slant, facing.remapClamp(SLANT_FROM, SLANT_TO)),
    edge,
    facing.remapClamp(EDGE_FROM, EDGE_TO),
  ).mul(tuckedShade)

  return {
    material: fadeNearCamera(material),
    apply(settings: BladeSettings) {
      front.value.set(settings.bladeFront)
      slant.value.set(settings.bladeSlant)
      edge.value.set(settings.bladeEdge)
      material.metalness = settings.bladeMetalness
      material.roughness = settings.bladeRoughness
      material.normalScale.setScalar(settings.bladeBump)
    },
  }
}
