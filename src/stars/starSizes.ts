import type { BufferGeometry, Vector3Tuple } from "three"
import { STAR_KINDS, type StarKind } from "./starKinds"
import { type AxisSlice, axisProfileOf } from "./starProfile"
import type { StarParts } from "./stars"

type PerKind = Record<StarKind, number>

type Outline = {
  half: Vector3Tuple
  width: number
  axis: AxisSlice[]
}

const HALF_BEFORE_MEASURED = 0.36

const SPIKE_SUNK = 0.5

const COVER_OVER_SPIKE = 1.5

const outlines = Object.fromEntries(
  STAR_KINDS.map((kind) => [
    kind,
    {
      half: [HALF_BEFORE_MEASURED, HALF_BEFORE_MEASURED, HALF_BEFORE_MEASURED],
      width: HALF_BEFORE_MEASURED * 2,
      axis: [{ y: -HALF_BEFORE_MEASURED, halfThickness: HALF_BEFORE_MEASURED }],
    },
  ]),
) as Record<StarKind, Outline>

const courseWidths: PerKind = {
  fivePoint: 1.2,
  sixPoint: 1.2,
  mario: 1.2,
  staryu: 1.2,
}

export function measureStars(parts: StarParts) {
  for (const kind of STAR_KINDS) outlines[kind] = outlineOf(parts[kind].geometry)
}

export function setCourseStarWidths(widths: PerKind) {
  Object.assign(courseWidths, widths)
}

export function courseStarFactor(kind: StarKind) {
  return courseWidths[kind] / outlines[kind].width
}

export function starFactor(kind: StarKind, width: number) {
  return width / outlines[kind].width
}

export function starHeightOverSpike(kind: StarKind, factor: number, spikeRadius: number) {
  const { axis } = outlines[kind]
  const entry = axis[0].y
  const thickEnough = (spikeRadius * COVER_OVER_SPIKE) / factor
  const covering = axis.find((slice) => slice.halfThickness >= thickEnough)?.y ?? entry
  const tip = Math.max(covering, entry + SPIKE_SUNK / factor)
  return -tip * factor
}

export function courseStarHalf(kind: StarKind): Vector3Tuple {
  const factor = courseStarFactor(kind)
  const [x, y, z] = outlines[kind].half
  return [x * factor, y * factor, z * factor]
}

function outlineOf(geometry: BufferGeometry): Outline {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  return {
    half: [(max.x - min.x) / 2, (max.y - min.y) / 2, (max.z - min.z) / 2],
    width: max.x - min.x,
    axis: axisProfileOf(geometry),
  }
}
