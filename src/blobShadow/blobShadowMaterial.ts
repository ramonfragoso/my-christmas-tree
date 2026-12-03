import { float, smoothstep, uniform, uv, vec3 } from "three/tsl"
import { MeshBasicNodeMaterial } from "three/webgpu"

const SOFT_FROM = 0.35

const CENTER = 0.5

const TO_EDGE = 2

const PULL_TOWARD_CAMERA = -1

export function createBlobShadowMaterial() {
  const darkness = uniform(0)
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false })
  const fromCenter = uv().sub(CENTER).length().mul(TO_EDGE)
  material.colorNode = vec3(0)
  material.opacityNode = float(1)
    .sub(smoothstep(SOFT_FROM, 1, fromCenter))
    .mul(darkness)
  material.polygonOffset = true
  material.polygonOffsetFactor = PULL_TOWARD_CAMERA
  material.polygonOffsetUnits = PULL_TOWARD_CAMERA
  return { material, darkness }
}
