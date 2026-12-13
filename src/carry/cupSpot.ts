import { Vector3 } from "three"

const STRAIGHT_UP = new Vector3(0, 1, 0)

const NO_LENGTH = 1e-6

const fromHead = new Vector3()

export function carryLine(chest: Vector3, hands: Vector3, sideways: Vector3, line: Vector3) {
  line.subVectors(hands, chest)
  line.addScaledVector(sideways, -line.dot(sideways))
  if (line.lengthSq() < NO_LENGTH) return line.copy(STRAIGHT_UP)
  return line.normalize()
}

export function spotClearOf(
  head: Vector3,
  clearance: number,
  chest: Vector3,
  line: Vector3,
  spot: Vector3,
) {
  fromHead.subVectors(chest, head)
  const along = fromHead.dot(line)
  const insideSquared = clearance * clearance - fromHead.lengthSq() + along * along
  const distance = Math.max(Math.sqrt(Math.max(insideSquared, 0)) - along, 0)
  return spot.copy(chest).addScaledVector(line, distance)
}

export function lowestHeightClearOf(
  head: Vector3,
  clearance: number,
  spotHeight: number,
  ball: Vector3,
) {
  const sideways = Math.hypot(ball.x - head.x, ball.z - head.z)
  const reach = Math.sqrt(Math.max(clearance * clearance - sideways * sideways, 0))
  if (spotHeight < head.y) return -Infinity
  return head.y + reach
}
