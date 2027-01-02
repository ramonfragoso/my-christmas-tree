import type { Course, Prop } from "@/courses/course"
import { createSpot, SPOT_MILLISECONDS, type Trail, type TrailSpot } from "@/ghosts/trail"
import type { Splits } from "@/timeTrial/attempt"

type Pace = {
  spots: number
  across: number
  upward: number
  downward: number
}

const FASTEST: readonly Pace[] = [
  {
    spots: 1,
    across: 2.4,
    upward: 2.2,
    downward: 3.4,
  },
  {
    spots: 10,
    across: 16,
    upward: 14,
    downward: 30,
  },
  {
    spots: 100,
    across: 120,
    upward: 60,
    downward: 290,
  },
]

const SPOTS_AMISS = 4

const MOST_SHOVES = 6

const LONGEST_SHOVE = 4

const SPAWN_REACH = 2.5

const CHECKPOINT_REACH = 3.2

const CHECKPOINT_HEIGHT = 3.5

const STAR_REACH = 3.2

const BODY_MIDDLE = 0.8

const SPLIT_SPOTS_AROUND = 2

export function whatIsWrongWith(
  trail: Trail,
  timeMs: number,
  splits: Splits,
  course: Course,
): string | null {
  const expected = Math.floor(timeMs / SPOT_MILLISECONDS) + 1
  if (Math.abs(trail.length - expected) > SPOTS_AMISS) {
    return `the trail has ${trail.length} spots instead of ${expected}`
  }
  const spots = Array.from({ length: trail.length }, (_, index) => trail.at(index, createSpot()))
  if (!isAtSpawn(spots[0], course)) return "the trail does not begin at the Spawn"
  return whatMovedTooFast(spots, course) ?? whatStarWasMissed(spots, splits, course)
}

function whatMovedTooFast(spots: readonly TrailSpot[], course: Course) {
  const checkpoints = course.props.filter(({ kind }) => kind === "checkpoint")
  let shoves = 0
  let freeSince = 0
  for (let index = 1; index < spots.length; index++) {
    const from = spots[index - 1]
    const to = spots[index]
    if (isTooFast(from, to, FASTEST[0])) {
      if (isAtSpawn(to, course) || checkpoints.some((pole) => isAtCheckpoint(to, pole))) {
        freeSince = index
        continue
      }
      shoves += 1
      if (distance(from, to) > LONGEST_SHOVE || shoves > MOST_SHOVES) {
        return `spot ${index} is ${distance(from, to).toFixed(1)} m from the one before`
      }
      freeSince = index
      continue
    }
    const pace = FASTEST.find(
      (candidate) =>
        index - candidate.spots >= freeSince &&
        isTooFast(spots[index - candidate.spots], to, candidate),
    )
    if (pace) return `too fast over the ${pace.spots} spots before ${index}`
  }
  return null
}

function whatStarWasMissed(spots: readonly TrailSpot[], splits: Splits, course: Course) {
  for (const prop of course.props) {
    if (!prop.star) continue
    const at = Math.round(splits[prop.star.id] / SPOT_MILLISECONDS)
    const near = spots.slice(Math.max(at - SPLIT_SPOTS_AROUND, 0), at + SPLIT_SPOTS_AROUND + 1)
    const around = near.length > 0 ? near : spots.slice(-1)
    if (!around.some((spot) => touches(spot, prop))) return `Star ${prop.star.id} was not touched`
  }
  return null
}

function touches({ x, y, z }: TrailSpot, { position, scale }: Prop) {
  const [starX, starY, starZ] = position
  const gap = Math.hypot(starX - x, starY - (y + BODY_MIDDLE), starZ - z)
  return gap <= STAR_REACH + scale
}

function isTooFast(from: TrailSpot, to: TrailSpot, { across, upward, downward }: Pace) {
  const climbed = to.y - from.y
  return (
    Math.hypot(to.x - from.x, to.z - from.z) > across || climbed > upward || -climbed > downward
  )
}

function isAtSpawn({ x, y, z }: TrailSpot, { spawn }: Course) {
  const [spawnX, spawnY, spawnZ] = spawn.position
  return Math.hypot(x - spawnX, y - spawnY, z - spawnZ) <= SPAWN_REACH
}

function isAtCheckpoint({ x, y, z }: TrailSpot, { position, scale }: Prop) {
  const [poleX, poleY, poleZ] = position
  const across = Math.hypot(x - poleX, z - poleZ)
  return across <= CHECKPOINT_REACH * scale && Math.abs(y - poleY) <= CHECKPOINT_HEIGHT * scale
}

function distance(from: TrailSpot, to: TrailSpot) {
  return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)
}
