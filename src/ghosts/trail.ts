export type TrailSpot = {
  x: number
  y: number
  z: number
  yaw: number
  grounded: boolean
  hanging: boolean
}

export type Trail = { length: number; at: (index: number, into: TrailSpot) => TrailSpot }

export const SPOTS_PER_SECOND = 10

export const SPOT_MILLISECONDS = 1000 / SPOTS_PER_SECOND

export const BYTES_PER_SPOT = 8

const METERS_PER_STEP = 0.02

const FURTHEST_STEP = 32767

const LITTLE_ENDIAN = true

const FULL_TURN = Math.PI * 2

const YAW_STEPS = 256

const GROUNDED = 1

const HANGING = 2

export function createSpot(): TrailSpot {
  return {
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    grounded: true,
    hanging: false,
  }
}

export function writeSpot(view: DataView, index: number, spot: TrailSpot) {
  const offset = index * BYTES_PER_SPOT
  view.setInt16(offset, steps(spot.x), LITTLE_ENDIAN)
  view.setInt16(offset + 2, steps(spot.y), LITTLE_ENDIAN)
  view.setInt16(offset + 4, steps(spot.z), LITTLE_ENDIAN)
  const turn = Math.round((spot.yaw / FULL_TURN) * YAW_STEPS) % YAW_STEPS
  view.setUint8(offset + 6, (turn + YAW_STEPS) % YAW_STEPS)
  view.setUint8(offset + 7, (spot.grounded ? GROUNDED : 0) | (spot.hanging ? HANGING : 0))
}

export function readTrail(bytes: Uint8Array): Trail | null {
  if (bytes.length === 0 || bytes.length % BYTES_PER_SPOT !== 0) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const length = bytes.length / BYTES_PER_SPOT
  return {
    length,
    at(index, into) {
      const offset = Math.min(Math.max(index, 0), length - 1) * BYTES_PER_SPOT
      const state = view.getUint8(offset + 7)
      into.x = view.getInt16(offset, LITTLE_ENDIAN) * METERS_PER_STEP
      into.y = view.getInt16(offset + 2, LITTLE_ENDIAN) * METERS_PER_STEP
      into.z = view.getInt16(offset + 4, LITTLE_ENDIAN) * METERS_PER_STEP
      into.yaw = (view.getUint8(offset + 6) / YAW_STEPS) * FULL_TURN
      into.grounded = (state & GROUNDED) !== 0
      into.hanging = (state & HANGING) !== 0
      return into
    },
  }
}

function steps(meters: number) {
  const rounded = Math.round(meters / METERS_PER_STEP)
  return Math.min(Math.max(rounded, -FURTHEST_STEP), FURTHEST_STEP)
}
