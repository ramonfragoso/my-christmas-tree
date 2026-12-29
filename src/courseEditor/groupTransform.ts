import { Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"
import { type Piece, type Prop, rounded, roundedTriple } from "@/courses/course"
import { isResizable } from "@/props/propKinds"
import { type CourseItem, isPiece, isProp } from "./courseItems"
import { SMALLEST_SCALE, SMALLEST_SIDE } from "./pieceEditing"

export type GroupChange = {
  center: Vector3 | null
  offset: Vector3
  turn: Quaternion
  factor: Vector3
}

export type SizeableAxes = {
  x: boolean
  y: boolean
  z: boolean
}

type Turned = { rotation: Vector3Tuple }

const SQUARE_TO_THE_WORLD = 0.99999

const UNTURNED = 0.9999999

const NO_AXES: SizeableAxes = { x: false, y: false, z: false }

const ALL_AXES: SizeableAxes = { x: true, y: true, z: true }

const LOCAL_AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]

const CYLINDER_AXIS = 1

const angles = new Euler()

const position = new Vector3()

const facing = new Quaternion()

const direction = new Vector3()

export function changedItem(item: CourseItem, change: GroupChange): CourseItem {
  return isProp(item) ? changedProp(item, change) : changedPiece(item, change)
}

export function changedPiece(piece: Piece, change: GroupChange): Piece {
  return {
    ...piece,
    position: movedPosition(piece.position, change),
    rotation: turnedRotation(piece, change.turn),
    size: roundedTriple(changedSize(piece, change.factor, change.center !== null)),
  }
}

function changedProp(prop: Prop, change: GroupChange): Prop {
  return {
    ...prop,
    position: movedPosition(prop.position, change),
    rotation: turnedRotation(prop, change.turn),
    scale: isResizable(prop.kind)
      ? rounded(Math.max(prop.scale * change.factor.x, SMALLEST_SCALE))
      : prop.scale,
  }
}

export function sizeableAxes(items: readonly CourseItem[], aroundCenter: boolean): SizeableAxes {
  if (items.some(isProp)) return NO_AXES
  if (!aroundCenter) return ALL_AXES
  const axes = { ...ALL_AXES }
  for (const piece of items.filter(isPiece)) {
    const worldAxes = worldAxesOf(piece)
    if (!worldAxes) return NO_AXES
    if (piece.shape !== "cylinder") continue
    const upright = worldAxes[CYLINDER_AXIS]
    axes.x &&= upright === 0
    axes.y &&= upright === 1
    axes.z &&= upright === 2
  }
  return axes
}

export function keepItemsSolid(factor: Vector3, items: readonly CourseItem[]) {
  const sides = items.filter(isPiece).flatMap(({ size }) => size)
  const scales = items.filter(isProp).map(({ scale }) => scale)
  const least = Math.max(
    sides.length > 0 ? SMALLEST_SIDE / Math.min(...sides) : 0,
    scales.length > 0 ? SMALLEST_SCALE / Math.min(...scales) : 0,
  )
  return factor.set(Math.max(factor.x, least), Math.max(factor.y, least), Math.max(factor.z, least))
}

function movedPosition(at: Vector3Tuple, { center, offset, turn, factor }: GroupChange) {
  position.fromArray(at)
  if (center) position.sub(center).multiply(factor).applyQuaternion(turn).add(center)
  return roundedTriple(position.add(offset).toArray())
}

function changedSize(piece: Piece, factor: Vector3, aroundCenter: boolean): Vector3Tuple {
  const [width, height, depth] = piece.size
  const along = (aroundCenter && worldAxesOf(piece)) || [0, 1, 2]
  const changed: Vector3Tuple = [
    width * factor.getComponent(along[0]),
    height * factor.getComponent(along[1]),
    depth * factor.getComponent(along[2]),
  ]
  if (piece.shape === "cylinder") changed[2] = changed[0]
  return changed
}

function turnedRotation({ rotation }: Turned, turn: Quaternion): Vector3Tuple {
  if (Math.abs(turn.w) > UNTURNED) return rotation
  angles.setFromQuaternion(facingOf(rotation).premultiply(turn))
  return roundedTriple([
    MathUtils.radToDeg(angles.x),
    MathUtils.radToDeg(angles.y),
    MathUtils.radToDeg(angles.z),
  ])
}

function worldAxesOf({ rotation }: Turned) {
  const turned = facingOf(rotation)
  const axes = LOCAL_AXES.map((axis) => {
    const along = direction.copy(axis).applyQuaternion(turned).toArray().map(Math.abs)
    return along.findIndex((share) => share > SQUARE_TO_THE_WORLD)
  })
  return axes.includes(-1) ? null : axes
}

function facingOf([x, y, z]: Vector3Tuple) {
  angles.set(MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z))
  return facing.setFromEuler(angles)
}
