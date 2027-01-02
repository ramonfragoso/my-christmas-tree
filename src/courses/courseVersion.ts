import { createHash } from "node:crypto"
import type { Course } from "./course"

const LENGTH = 16

export function courseVersion({ name, spawn, fallLimit, pieces, props, triggers }: Course) {
  const shapes = pieces.map(({ shape, position, rotation, size }) => [
    shape,
    position,
    rotation,
    size,
  ])
  const played = JSON.stringify([name, spawn, fallLimit, shapes, props, triggers])
  return createHash("sha256").update(played).digest("hex").slice(0, LENGTH)
}
