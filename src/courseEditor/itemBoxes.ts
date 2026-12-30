import { Box3, Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"
import type { Piece, Prop } from "@/courses/course"
import { plungerHalfSize } from "@/plungers/plungerShape"
import { courseStarHalf } from "@/stars/starSizes"
import { lookOf } from "@/props/propModels"
import { type CourseItem, isProp } from "./courseItems"
import { edgePointsOf } from "./piecePoints"

export type ItemBox = { center: Vector3; half: Vector3; turn: Quaternion }

const UNKNOWN_HALF: Vector3Tuple = [0.5, 0.5, 0.5]

const SIGNS = [-1, 1]

const BOX_EDGES = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]

const lookHalves: Record<string, Vector3Tuple> = {}

const angles = new Euler()

export function rememberLookHalves(halves: Record<string, Vector3Tuple>) {
  Object.assign(lookHalves, halves)
}

export function propHalf(prop: Prop): Vector3Tuple {
  if (prop.kind === "plunger") return plungerHalfSize()
  const [x, y, z] = prop.star
    ? courseStarHalf(prop.star.kind)
    : (lookHalves[lookOf(prop)] ?? UNKNOWN_HALF)
  return [x * prop.scale, y * prop.scale, z * prop.scale]
}

export function boxOfItem(item: CourseItem): ItemBox {
  return {
    center: new Vector3().fromArray(item.position),
    half: new Vector3().fromArray(isProp(item) ? propHalf(item) : pieceHalf(item)),
    turn: turnOf(item.rotation),
  }
}

export function turnOf([x, y, z]: Vector3Tuple) {
  angles.set(MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z))
  return new Quaternion().setFromEuler(angles)
}

export function boxCorners({ center, half, turn }: ItemBox) {
  return SIGNS.flatMap((x) =>
    SIGNS.flatMap((y) =>
      SIGNS.map((z) =>
        new Vector3(x * half.x, y * half.y, z * half.z).applyQuaternion(turn).add(center),
      ),
    ),
  )
}

export function boxEdgePoints(box: ItemBox) {
  const corners = boxCorners(box)
  return BOX_EDGES.flatMap(([from, to]) => [corners[from].clone(), corners[to].clone()])
}

export function itemEdgePoints(item: CourseItem) {
  return isProp(item) ? boxEdgePoints(boxOfItem(item)) : edgePointsOf(item)
}

export function itemBounds(items: readonly CourseItem[]) {
  return new Box3().setFromPoints(items.flatMap(itemEdgePoints))
}

export function worldHalfHeight(prop: Prop) {
  return boxCorners(boxOfItem(prop)).reduce(
    (highest, corner) => Math.max(highest, corner.y - prop.position[1]),
    0,
  )
}

function pieceHalf({ shape, size }: Piece): Vector3Tuple {
  return [size[0] / 2, size[1] / 2, (shape === "cylinder" ? size[0] : size[2]) / 2]
}
