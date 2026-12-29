import type { AnimationClip } from "three"

export const CLIPS = {
  idle: "idle",
  run: "run",
  jump: "jump",
  fallIdle: "fall_idle",
  hang: "hang",
  ballIdle: "ball_idle",
  ballRun: "ball_run",
  aimInitial: "aim_initial",
} as const

export const HEAD_BONE = "mixamorigHead"

export const HIPS_BONE = "mixamorigHips"

export const SPINE_BONES = ["mixamorigSpine", "mixamorigSpine1", "mixamorigSpine2"]

export const NECK_BONE = "mixamorigNeck"

export const CHEST_BONE = "mixamorigSpine2"

export type ClipName = (typeof CLIPS)[keyof typeof CLIPS]

const BLENDER_FRAMES_PER_SECOND = 30

const FIRST_FRAME = 1

function timeOfFrame(frame: number) {
  return (frame - FIRST_FRAME) / BLENDER_FRAMES_PER_SECOND
}

export const JUMP_MARKS = {
  stretched: timeOfFrame(7),
  falling: timeOfFrame(19),
  touchdown: timeOfFrame(22),
}

export const STEP_MARKS = [
  { time: timeOfFrame(2), foot: "mixamorigRightToeBase" },
  { time: timeOfFrame(11), foot: "mixamorigLeftToeBase" },
]

export const POSE_MARKS = {
  posed: timeOfFrame(1),
  thrownForward: timeOfFrame(10),
}

export function clipNamed(clips: AnimationClip[], name: ClipName) {
  const clip = clips.find((candidate) => candidate.name === name)
  if (!clip) throw new Error(`The Player Model has no "${name}" clip; export it again`)
  return clip
}
