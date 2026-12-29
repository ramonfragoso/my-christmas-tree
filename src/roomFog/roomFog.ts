import type { Material } from "three"
import { float, mix, output, positionView, renderGroup, smoothstep, uniform, vec4 } from "three/tsl"

const SMALLEST_FOG_BAND = 0.1

const fogStart = uniform(15).setGroup(renderGroup)

const fogEnd = uniform(45).setGroup(renderGroup)

const fogStrength = uniform(0).setGroup(renderGroup)

const shownByDistance = smoothstep(fogStart, fogEnd, positionView.length()).oneMinus()

const shown = mix(float(1), shownByDistance, fogStrength)

const fadedOutput = vec4(output.rgb.mul(shown), output.a.mul(shown))

const fogged = new WeakSet<Material>()

export function setRoomFogRange(start: number, end: number) {
  fogStart.value = start
  fogEnd.value = Math.max(end, start + SMALLEST_FOG_BAND)
}

export function setRoomFogStrength(strength: number) {
  fogStrength.value = strength
}

export function fogWithRoom<M extends Material>(material: M) {
  if (fogged.has(material)) return material
  fogged.add(material)
  const programKey = material.customProgramCacheKey.bind(material)
  material.customProgramCacheKey = () => `${programKey()}roomFog`
  return Object.assign(material, { outputNode: fadedOutput })
}
