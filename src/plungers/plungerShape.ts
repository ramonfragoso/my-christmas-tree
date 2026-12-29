import { Vector3 } from "three"

export const PLUNGER_LENGTH_AT_SIZE_ONE = 1.04

const GRIP_SHARE = 0.85

export type PlungerModelSize = {
  length: number
  cupRadius: number
  cupDepth: number
  handleStart: number
  handleRadius: number
}

export const CUP_FACE = 0

export const CUP_OUT = new Vector3(0, 0, -1)

export const plungerShape = {
  modelScale: 1,
  cupRadius: 0.33,
  cupDepth: 0.24,
  handleStart: 0.22,
  handleEnd: PLUNGER_LENGTH_AT_SIZE_ONE,
  handleRadius: 0.03,
  length: PLUNGER_LENGTH_AT_SIZE_ONE,
  middle: PLUNGER_LENGTH_AT_SIZE_ONE / 2,
  gripRadius: 0.28,
  ropeKnot: new Vector3(0, 0, PLUNGER_LENGTH_AT_SIZE_ONE),
}

export type PlungerShape = typeof plungerShape

export function shapePlunger(size: number, model: PlungerModelSize) {
  const scale = (size * PLUNGER_LENGTH_AT_SIZE_ONE) / model.length
  plungerShape.modelScale = scale
  plungerShape.cupRadius = model.cupRadius * scale
  plungerShape.cupDepth = model.cupDepth * scale
  plungerShape.handleStart = model.handleStart * scale
  plungerShape.handleEnd = model.length * scale
  plungerShape.handleRadius = model.handleRadius * scale
  plungerShape.length = plungerShape.handleEnd - CUP_FACE
  plungerShape.middle = (plungerShape.handleEnd + CUP_FACE) / 2
  plungerShape.gripRadius = plungerShape.cupRadius * GRIP_SHARE
  plungerShape.ropeKnot.set(0, 0, plungerShape.handleEnd)
  return { ...plungerShape, ropeKnot: plungerShape.ropeKnot.clone() }
}

export function plungerHalfSize(): [number, number, number] {
  return [plungerShape.cupRadius, plungerShape.cupRadius, plungerShape.length / 2]
}
