import { type BufferGeometry, SphereGeometry, Vector3 } from "three"
import { float, normalView, positionViewDirection, uniform } from "three/tsl"
import { AdditiveBlending, MeshBasicNodeMaterial, MeshStandardNodeMaterial } from "three/webgpu"
import { type ModelNodes, partOf } from "@/models/modelPart"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { CHECKPOINT_MODEL } from "@/props/propModels"

const METALNESS = 0.45

const ROUGHNESS = 0.22

const HALO_REACH = 2.1

const HALO_SEGMENTS = 24

const HALO_RINGS = 16

const HALO_SHARPNESS = 3

export const haloStrength = uniform(0.6)

const unsaved = createBallMaterial()

const saved = createBallMaterial()

const halo = createHaloMaterial()

export const ballMaterials = { unsaved, saved, halo }

let haloGeometry: BufferGeometry | null = null

export function checkpointBallPart(nodes: ModelNodes) {
  const { geometry } = partOf(nodes, CHECKPOINT_MODEL, "checkpoint_ball")
  return { name: "checkpoint_ball", geometry, material: unsaved }
}

export function haloGeometryOf(ball: BufferGeometry) {
  if (haloGeometry) return haloGeometry
  ball.computeBoundingBox()
  const bounds = ball.boundingBox!
  const center = bounds.getCenter(new Vector3())
  const radius = ((bounds.max.x - bounds.min.x) / 2) * HALO_REACH
  haloGeometry = new SphereGeometry(radius, HALO_SEGMENTS, HALO_RINGS)
  haloGeometry.translate(center.x, center.y, center.z)
  return haloGeometry
}

function createBallMaterial() {
  return fadeNearCamera(
    new MeshStandardNodeMaterial({ metalness: METALNESS, roughness: ROUGHNESS }),
  )
}

function createHaloMaterial() {
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  const towardsEye = normalView.dot(positionViewDirection).abs()
  material.opacityNode = towardsEye.pow(float(HALO_SHARPNESS)).mul(haloStrength)
  return fadeNearCamera(material)
}
