import type { Vector3 } from "three"
import { BYTES_PER_SPOT, createSpot, SPOT_MILLISECONDS, type TrailSpot, writeSpot } from "./trail"

const FIRST_CAPACITY = 6000

const LONGEST_TRAIL = 108_000

const PLACED_BEYOND = 4

export type PlayerNow = {
  feet: Vector3
  yaw: number
  grounded: boolean
  hanging: boolean
}

export function createTrailRecorder() {
  const before = createSpot()
  const now = createSpot()
  const between = createSpot()
  let view = new DataView(new ArrayBuffer(FIRST_CAPACITY * BYTES_PER_SPOT))
  let length = 0
  let beforeMs = 0

  function add(spot: TrailSpot) {
    if (length >= LONGEST_TRAIL) return
    if ((length + 1) * BYTES_PER_SPOT > view.byteLength) {
      const grown = new Uint8Array(view.byteLength * 2)
      grown.set(new Uint8Array(view.buffer))
      view = new DataView(grown.buffer)
    }
    writeSpot(view, length, spot)
    length += 1
  }

  return {
    clear() {
      length = 0
      beforeMs = 0
    },
    follow(player: PlayerNow, ms: number) {
      now.x = player.feet.x
      now.y = player.feet.y
      now.z = player.feet.z
      now.yaw = player.yaw
      now.grounded = player.grounded
      now.hanging = player.hanging
      if (length === 0) {
        Object.assign(before, now)
        beforeMs = ms
        add(now)
      }
      const placed =
        Math.hypot(now.x - before.x, now.y - before.y, now.z - before.z) > PLACED_BEYOND
      while (length * SPOT_MILLISECONDS <= ms && length < LONGEST_TRAIL) {
        const share = (length * SPOT_MILLISECONDS - beforeMs) / Math.max(ms - beforeMs, 1)
        add(placed ? now : mixed(Math.min(Math.max(share, 0), 1)))
      }
      Object.assign(before, now)
      beforeMs = ms
    },
    bytes: () => new Uint8Array(view.buffer.slice(0, length * BYTES_PER_SPOT)),
  }

  function mixed(share: number) {
    between.x = before.x + (now.x - before.x) * share
    between.y = before.y + (now.y - before.y) * share
    between.z = before.z + (now.z - before.z) * share
    between.yaw = now.yaw
    between.grounded = now.grounded
    between.hanging = now.hanging
    return between
  }
}

export const trailRecorder = createTrailRecorder()
