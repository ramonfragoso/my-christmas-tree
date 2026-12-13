import { Euler, Matrix4, Quaternion, Vector3, type Vector3Tuple } from "three"
import type { LevelPlacement } from "./levelStack"

export type TreeLayout = {
  position: Vector3Tuple
  rotation: Vector3Tuple
  scale: number
  hemHeight: number
  levelSize: number
}

const turn = new Quaternion()

const offset = new Vector3()

const sizes = new Vector3()

export function treeMatrix({ position, rotation, scale, hemHeight, levelSize }: TreeLayout) {
  const tree = new Matrix4().compose(
    offset.fromArray(position),
    turn.setFromEuler(new Euler(...rotation)),
    sizes.setScalar(scale),
  )
  const stack = new Matrix4().compose(
    offset.set(0, hemHeight, 0),
    turn.identity(),
    sizes.setScalar(levelSize),
  )
  return tree.multiply(stack)
}

export function levelMatrix(tree: Matrix4, { y, scale, turn: angle }: LevelPlacement) {
  const level = new Matrix4().compose(
    offset.set(0, y, 0),
    turn.setFromEuler(new Euler(0, angle, 0)),
    sizes.fromArray(scale),
  )
  return tree.clone().multiply(level)
}

export function layoutKey({ position, rotation, scale, hemHeight, levelSize }: TreeLayout) {
  return [...position, ...rotation, scale, hemHeight, levelSize].join(":")
}
