import {
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  PlaneGeometry,
  type Vector3,
} from "three"

export const BIRTH_ATTRIBUTE = "sparkleBirth"

export const MOTION_ATTRIBUTE = "sparkleMotion"

export const LOOK_ATTRIBUTE = "sparkleLook"

export const SPARKLE_SHAPES = { glint: 0, glow: 1, ring: 2 } as const

export type Sparkle = {
  at: Vector3
  velocity: Vector3
  size: number
  life: number
  shape: keyof typeof SPARKLE_SHAPES
  strength?: number
}

const MOST_SPARKLES = 320

const VALUES_PER_ATTRIBUTE = 4

const QUAD_SIZE = 2

const pool = {
  geometry: null as InstancedBufferGeometry | null,
  next: 0,
  now: 0,
  lastGoneAt: 0,
}

export function sparkleGeometry() {
  return (pool.geometry ??= createGeometry())
}

export function advanceSparkles(seconds: number) {
  pool.now += seconds
  return pool.now
}

export function anySparkles() {
  return pool.now < pool.lastGoneAt
}

export function addSparkle({ at, velocity, size, life, shape, strength = 1 }: Sparkle) {
  const { attributes } = sparkleGeometry()
  const births = attributes[BIRTH_ATTRIBUTE]
  const motions = attributes[MOTION_ATTRIBUTE]
  const looks = attributes[LOOK_ATTRIBUTE]
  births.setXYZW(pool.next, at.x, at.y, at.z, pool.now)
  motions.setXYZW(pool.next, velocity.x, velocity.y, velocity.z, life)
  looks.setXYZW(pool.next, size, strength, SPARKLE_SHAPES[shape], Math.random())
  births.needsUpdate = true
  motions.needsUpdate = true
  looks.needsUpdate = true
  pool.next = (pool.next + 1) % MOST_SPARKLES
  pool.lastGoneAt = Math.max(pool.lastGoneAt, pool.now + life)
}

function createGeometry() {
  const quad = new PlaneGeometry(QUAD_SIZE, QUAD_SIZE)
  const geometry = new InstancedBufferGeometry()
  geometry.setIndex(quad.getIndex())
  geometry.setAttribute("position", quad.getAttribute("position"))
  geometry.setAttribute("uv", quad.getAttribute("uv"))
  geometry.setAttribute(BIRTH_ATTRIBUTE, perSparkle())
  geometry.setAttribute(MOTION_ATTRIBUTE, perSparkle())
  geometry.setAttribute(LOOK_ATTRIBUTE, perSparkle())
  geometry.instanceCount = MOST_SPARKLES
  return geometry
}

function perSparkle() {
  const values = new Float32Array(MOST_SPARKLES * VALUES_PER_ATTRIBUTE)
  const created = new InstancedBufferAttribute(values, VALUES_PER_ATTRIBUTE)
  created.setUsage(DynamicDrawUsage)
  return created
}
