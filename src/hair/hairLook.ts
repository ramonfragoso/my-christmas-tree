import {
  type BufferGeometry,
  Color,
  DoubleSide,
  type Material,
  type Mesh,
  type Object3D,
  Vector3,
} from "three"
import {
  attribute,
  bitangentView,
  cameraViewMatrix,
  float,
  mix,
  mx_noise_float,
  normalView,
  positionViewDirection,
  smoothstep,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from "three/tsl"
import { MeshStandardNodeMaterial, type Node } from "three/webgpu"
import { keyLight } from "@/lights/keyLight"
import { fadeWithPlayer } from "@/nearFade/nearFade"

export const STRANDS_MATERIAL = "m_hair"

export const STUBBLE_MATERIAL = "m_hair_stubble"

export type HairSettings = {
  strandContrast: number
  shine: number
  shineSharpness: number
  roughness: number
  shade: number
  stubble: number
}

export type HairLook = ReturnType<typeof createHairLook>

const AO_ATTRIBUTE = "color"

const WIDE_STRANDS = vec2(60, 2.4)

const FINE_STRANDS = vec2(190, 5)

const FINE_SHARE = 0.4

const SHINE_JITTER = 0.35

const SHINE_WHITENESS = 0.4

const FADE_IN_FROM = 0.25

const FADE_IN_LENGTH = 0.16

const STUBBLE_ROUGHNESS = 0.9

const STUBBLE_CONTRAST_SHARE = 0.45

const STUBBLE_SHADE = 0.7

export function createHairLook() {
  const color = uniform(new Color())
  const towardLight = uniform(new Vector3(0, 1, 0))
  const contrast = uniform(0)
  const shine = uniform(0)
  const sharpness = uniform(1)
  const shade = uniform(0)
  const stubbleShare = uniform(1)

  const strands = mix(
    mx_noise_float(uv().mul(WIDE_STRANDS)),
    mx_noise_float(uv().mul(FINE_STRANDS)),
    FINE_SHARE,
  ) as Node<"float">
  const occlusion = mix(float(1), attribute(AO_ATTRIBUTE, "vec4").x, shade)
  const strandColor = color.mul(strands.mul(contrast).add(1)).mul(occlusion)

  const material = new MeshStandardNodeMaterial({ side: DoubleSide, metalness: 0 })
  material.name = STRANDS_MATERIAL
  material.colorNode = strandColor
  material.emissiveNode = mix(color, vec3(1), SHINE_WHITENESS)
    .mul(shineAlong(strands, towardLight, sharpness))
    .mul(shine)
    .mul(occlusion)

  const stubble = new MeshStandardNodeMaterial({
    transparent: true,
    depthWrite: false,
    metalness: 0,
    roughness: STUBBLE_ROUGHNESS,
  })
  stubble.name = STUBBLE_MATERIAL
  const stubbleStrands = strands.mul(contrast).mul(STUBBLE_CONTRAST_SHARE).add(1)
  stubble.colorNode = color.mul(STUBBLE_SHADE).mul(stubbleStrands)
  stubble.opacityNode = mix(float(FADE_IN_FROM), float(1), smoothstep(0, FADE_IN_LENGTH, uv().y))
    .mul(stubbleStrands)
    .mul(stubbleShare)

  const byName: Record<string, Material> = {
    [STRANDS_MATERIAL]: fadeWithPlayer(material),
    [STUBBLE_MATERIAL]: fadeWithPlayer(stubble),
  }

  return {
    dress(model: Object3D) {
      model.traverse((object) => {
        const mesh = object as Mesh
        if (!mesh.isMesh) return
        const look = byName[(mesh.material as Material).name]
        if (!look) return
        mesh.material = look
        if (look === stubble) mesh.castShadow = false
        else layAlongStrands(mesh.geometry)
      })
    },
    setColor(hex: string) {
      color.value.set(hex)
    },
    apply(settings: HairSettings) {
      contrast.value = settings.strandContrast
      shine.value = settings.shine
      sharpness.value = settings.shineSharpness
      shade.value = settings.shade
      stubbleShare.value = settings.stubble
      material.roughness = settings.roughness
    },
    update() {
      towardLight.value.copy(keyLight.towardLight)
    },
    dispose() {
      material.dispose()
      stubble.dispose()
    },
  }
}

function shineAlong(
  strands: Node<"float">,
  towardLight: Node<"vec3">,
  sharpness: Node<"float">,
): Node<"float"> {
  const alongStrand = (bitangentView as unknown as Node<"vec3">)
    .add(normalView.mul(strands.mul(SHINE_JITTER)))
    .normalize()
  const light = cameraViewMatrix.mul(vec4(towardLight, 0)).xyz.normalize()
  const halfway = light.add(positionViewDirection).normalize()
  const alongHalfway = alongStrand.dot(halfway)
  const glint = float(1).sub(alongHalfway.mul(alongHalfway)).max(0).sqrt().pow(sharpness)
  return glint.mul(smoothstep(0, 0.6, normalView.dot(halfway)))
}

function layAlongStrands(geometry: BufferGeometry) {
  if (!geometry.hasAttribute("tangent")) geometry.computeTangents()
}
