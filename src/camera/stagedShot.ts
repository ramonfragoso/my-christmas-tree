import { MathUtils, type PerspectiveCamera, Quaternion, Vector3 } from "three"

export type StagedPose = { position: Vector3; turn: Quaternion; fov: number }

type PoseWriter = (pose: StagedPose, camera: PerspectiveCamera) => void

const BESIDE_THE_TREE = 34

const RISE_BEFORE_TURNING_IN = 0.3

const pose: StagedPose = { position: new Vector3(), turn: new Quaternion(), fov: 40 }

const bend = new Vector3()

export const stagedShot = {
  weight: 0,
  travelled: 0,
  goal: 0,
  seconds: 1,
  writePose: null as PoseWriter | null,
}

export function stageShot(writePose: PoseWriter, seconds: number) {
  stagedShot.writePose = writePose
  stagedShot.seconds = seconds
  stagedShot.goal = 1
  if (seconds === 0) stagedShot.travelled = 1
  stagedShot.weight = stagedShot.travelled
}

export function leaveStagedShot(seconds: number) {
  stagedShot.seconds = seconds
  stagedShot.goal = 0
  if (seconds > 0) return
  stagedShot.travelled = 0
  stagedShot.weight = 0
  stagedShot.writePose = null
}

export function blendStagedShot(camera: PerspectiveCamera, followFov: number, delta: number) {
  const { writePose, goal, seconds } = stagedShot
  if (!writePose) return followFov
  const step = seconds > 0 ? delta / seconds : 1
  stagedShot.travelled = MathUtils.clamp(stagedShot.travelled + (goal > 0 ? step : -step), 0, 1)
  stagedShot.weight = MathUtils.smootherstep(stagedShot.travelled, 0, 1)
  const { weight } = stagedShot
  if (weight === 0 && goal === 0) {
    stagedShot.writePose = null
    return followFov
  }
  writePose(pose, camera)
  bendAroundTree(camera.position, pose.position)
  alongBend(camera.position, pose.position, weight)
  camera.quaternion.slerp(pose.turn, weight)
  return MathUtils.lerp(followFov, pose.fov, weight)
}

function bendAroundTree(from: Vector3, to: Vector3) {
  const fromAxis = Math.max(Math.hypot(from.x, from.z), 1e-3)
  const beside = Math.min(fromAxis, BESIDE_THE_TREE) / fromAxis
  bend.set(from.x * beside, MathUtils.lerp(from.y, to.y, RISE_BEFORE_TURNING_IN), from.z * beside)
}

function alongBend(position: Vector3, to: Vector3, share: number) {
  const left = 1 - share
  position
    .multiplyScalar(left * left)
    .addScaledVector(bend, 2 * left * share)
    .addScaledVector(to, share * share)
}
