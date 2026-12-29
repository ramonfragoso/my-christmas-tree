import {
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  PlaneGeometry,
  Vector3,
} from "three"

export const BIRTH_ATTRIBUTE = "puffBirth"

export const MOTION_ATTRIBUTE = "puffMotion"

export const LOOK_ATTRIBUTE = "puffLook"

const MOST_PUFFS = 192

const VALUES_PER_ATTRIBUTE = 4

const QUAD_SIZE = 2

const BORN_SMALL = 0.35

export type Puff = {
  at: Vector3
  velocity: Vector3
  size: number
  opacity: number
  life: number
}

export type PuffPool = ReturnType<typeof createPuffPool>

export function createPuff(): Puff {
  return {
    at: new Vector3(),
    velocity: new Vector3(),
    size: 1,
    opacity: 1,
    life: 1,
  }
}

export function createPuffPool() {
  const quad = new PlaneGeometry(QUAD_SIZE, QUAD_SIZE)
  const geometry = new InstancedBufferGeometry()
  geometry.setIndex(quad.getIndex())
  geometry.setAttribute("position", quad.getAttribute("position"))
  geometry.setAttribute("uv", quad.getAttribute("uv"))
  geometry.instanceCount = MOST_PUFFS
  const births = perPuff()
  const motions = perPuff()
  const looks = perPuff()
  geometry.setAttribute(BIRTH_ATTRIBUTE, births)
  geometry.setAttribute(MOTION_ATTRIBUTE, motions)
  geometry.setAttribute(LOOK_ATTRIBUTE, looks)
  let next = 0
  let lastGoneAt = 0

  return {
    geometry,
    raise({ at, velocity, size, opacity, life }: Puff, now: number) {
      births.setXYZW(next, at.x, at.y, at.z, now)
      motions.setXYZW(next, velocity.x, velocity.y, velocity.z, life)
      looks.setXYZW(next, size * BORN_SMALL, size, opacity, Math.random())
      births.needsUpdate = true
      motions.needsUpdate = true
      looks.needsUpdate = true
      next = (next + 1) % MOST_PUFFS
      lastGoneAt = Math.max(lastGoneAt, now + life)
    },
    anyShown: (now: number) => now < lastGoneAt,
  }
}

function perPuff() {
  const values = new Float32Array(MOST_PUFFS * VALUES_PER_ATTRIBUTE)
  const created = new InstancedBufferAttribute(values, VALUES_PER_ATTRIBUTE)
  created.setUsage(DynamicDrawUsage)
  return created
}
