import { Color, type Vector3Tuple } from "three"
import type { TreeReach } from "@/tree/useTreeReach"
import { HANDLE_END } from "./plungerShape"

export const PLUNGER_COUNT = 10

const MIN_BALL_RADIUS = 0.15

const MAX_BALL_RADIUS = 0.5

const NEAREST_DROP_BEYOND_TREE = 1

const FARTHEST_DROP_BEYOND_TREE = 5

const MIN_DROP_HEIGHT = 1.5

const MAX_DROP_HEIGHT = 4

const COLOR_SATURATION = 0.75

const COLOR_LIGHTNESS = 0.55

const BALL_BELOW_THE_KNOT = 0.5

export type PlungerSpec = {
  ballRadius: number
  ballColor: Color
  position: Vector3Tuple
  rotation: Vector3Tuple
  ballPosition: Vector3Tuple
}

export function makePlungerSpecs(count: number, tree: TreeReach): PlungerSpec[] {
  return Array.from({ length: count }, () => makePlungerSpec(tree))
}

function makePlungerSpec({ center, radius }: TreeReach): PlungerSpec {
  const angle = between(0, Math.PI * 2)
  const distance =
    radius + between(NEAREST_DROP_BEYOND_TREE, FARTHEST_DROP_BEYOND_TREE) + MAX_BALL_RADIUS
  const x = center[0] + Math.cos(angle) * distance
  const y = between(MIN_DROP_HEIGHT, MAX_DROP_HEIGHT)
  const z = center[2] + Math.sin(angle) * distance
  const yaw = between(0, Math.PI * 2)
  return {
    ballRadius: between(MIN_BALL_RADIUS, MAX_BALL_RADIUS),
    ballColor: new Color().setHSL(Math.random(), COLOR_SATURATION, COLOR_LIGHTNESS),
    position: [x, y, z],
    rotation: [0, yaw, 0],
    ballPosition: [
      x + Math.sin(yaw) * HANDLE_END,
      y - BALL_BELOW_THE_KNOT,
      z + Math.cos(yaw) * HANDLE_END,
    ],
  }
}

function between(min: number, max: number) {
  return min + Math.random() * (max - min)
}
