import {
  type AnimationAction,
  type AnimationClip,
  AnimationMixer,
  MathUtils,
  type Object3D,
} from "three"
import { CLIPS, type ClipName, clipNamed, JUMP_MARKS } from "@/playerAnimation/clips"
import { easeToward } from "@/playerAnimation/easing"
import { runPlaybackRate } from "@/playerAnimation/playerAnimator"

export type GhostMotion = {
  groundSpeed: number
  upwardSpeed: number
  grounded: boolean
  hanging: boolean
}

type Pose = "idle" | "run" | "jump" | "fallIdle" | "hang"

type RunTuning = { minSpeed: number; cycleSpeed: number; maxPlaybackRate: number }

const POSES: readonly Pose[] = ["idle", "run", "jump", "fallIdle", "hang"]

const BLEND_TIME = 0.07

const PEAK_TIME = 0.12

const LONG_FALL_SECONDS = 0.5

export class GhostAnimator {
  private readonly mixer: AnimationMixer
  private readonly actions: Record<Pose, AnimationAction>
  private readonly weights: Record<Pose, number> = {
    idle: 1,
    run: 0,
    jump: 0,
    fallIdle: 0,
    hang: 0,
  }
  private fallingFor = 0
  private jumpTime = JUMP_MARKS.stretched

  constructor(model: Object3D, clips: AnimationClip[]) {
    this.mixer = new AnimationMixer(model)
    const action = (name: ClipName) => this.mixer.clipAction(clipNamed(clips, name))
    this.actions = {
      idle: action(CLIPS.idle),
      run: action(CLIPS.run),
      jump: action(CLIPS.jump),
      fallIdle: action(CLIPS.fallIdle),
      hang: action(CLIPS.hang),
    }
  }

  start() {
    for (const pose of POSES) this.actions[pose].play().setEffectiveWeight(this.weights[pose])
    this.actions.jump.paused = true
  }

  update(motion: GhostMotion, tuning: RunTuning, seconds: number) {
    const falling = !motion.grounded && !motion.hanging && motion.upwardSpeed < 0
    this.fallingFor = falling ? this.fallingFor + seconds : 0
    const shown = this.poseOf(motion, tuning)
    for (const pose of POSES) {
      const goal = pose === shown ? 1 : 0
      this.weights[pose] = easeToward(this.weights[pose], goal, BLEND_TIME, seconds)
      this.actions[pose].setEffectiveWeight(this.weights[pose])
    }
    const jumpGoal = falling ? JUMP_MARKS.falling : JUMP_MARKS.stretched
    this.jumpTime = MathUtils.damp(this.jumpTime, jumpGoal, 1 / PEAK_TIME, seconds)
    this.actions.jump.time = this.jumpTime
    this.actions.run.setEffectiveTimeScale(
      runPlaybackRate(motion.groundSpeed, tuning.cycleSpeed, tuning.maxPlaybackRate),
    )
    this.mixer.update(seconds)
  }

  stop() {
    this.mixer.stopAllAction()
  }

  private poseOf(motion: GhostMotion, { minSpeed }: RunTuning): Pose {
    if (motion.hanging) return "hang"
    if (!motion.grounded) return this.fallingFor > LONG_FALL_SECONDS ? "fallIdle" : "jump"
    return motion.groundSpeed > minSpeed ? "run" : "idle"
  }
}
