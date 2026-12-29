import { type Object3D, Quaternion, Vector3 } from "three"
import type { DanglingTuning } from "./useDanglingTuning"

export type Obstacle = { bone: Object3D; offset: Vector3; radius: number }

const LONGEST_STEP = 1 / 120

const LONGEST_FRAME = 0.1

const TELEPORT_DISTANCE = 1.5

const MOST_ACCELERATION = 60

const STRETCH_STIFFNESS = 160

const STRETCH_DAMPING = 7

const BOUNCE_PER_ACCELERATION = 0.006

const SHORTEST_STRETCH = -0.25

const PHASE_PER_SEGMENT = 0.9

const UP = new Vector3(0, 1, 0)

const DOWN = new Vector3(0, -1, 0)

const FULL_TURN = Math.PI * 2

type Link = {
  bone: Object3D
  child: Object3D
  direction: Vector3
  speed: Vector3
  goal: Vector3
  length: number
}

const anchor = new Vector3()

const velocity = new Vector3()

const acceleration = new Vector3()

const boneAt = new Vector3()

const childAt = new Vector3()

const obstacleAt = new Vector3()

const pull = new Vector3()

const current = new Vector3()

const lift = new Quaternion()

const partial = new Quaternion()

const turn = new Quaternion()

const parentTurn = new Quaternion()

export class DanglingChain {
  private readonly links: Link[]
  private readonly lastAnchor = new Vector3()
  private readonly lastVelocity = new Vector3()
  private swayPhase = 0
  private shakePhase = 0
  private stretched = 0
  private stretchSpeed = 0
  private settled = false

  constructor(
    bones: readonly Object3D[],
    private readonly obstacles: readonly Obstacle[],
    private readonly looseness: number,
  ) {
    this.links = bones.slice(0, -1).map((bone, index) => ({
      bone,
      child: bones[index + 1],
      direction: new Vector3(),
      speed: new Vector3(),
      goal: new Vector3(),
      length: 0,
    }))
  }

  startOver() {
    this.settled = false
  }

  update(airborne: boolean, tuning: DanglingTuning, seconds: number) {
    if (seconds <= 0) return
    const frame = Math.min(seconds, LONGEST_FRAME)
    this.readPose()
    this.readMotion(frame)
    this.aim(airborne, tuning, frame)
    const steps = Math.ceil(frame / LONGEST_STEP)
    for (let step = 0; step < steps; step++) this.swing(tuning, frame / steps)
    this.keepClear()
    this.pose()
  }

  private readPose() {
    for (const link of this.links) {
      link.bone.updateWorldMatrix(true, false)
      link.child.updateWorldMatrix(false, false)
      link.bone.getWorldPosition(boneAt)
      link.child.getWorldPosition(childAt)
      link.goal.subVectors(childAt, boneAt)
      link.length = link.goal.length()
      link.goal.normalize()
    }
  }

  private readMotion(seconds: number) {
    this.links[0].bone.getWorldPosition(anchor)
    if (!this.settled || anchor.distanceTo(this.lastAnchor) > TELEPORT_DISTANCE) this.rest()
    velocity.subVectors(anchor, this.lastAnchor).divideScalar(seconds)
    acceleration.subVectors(velocity, this.lastVelocity).divideScalar(seconds)
    acceleration.clampLength(0, MOST_ACCELERATION)
    this.lastAnchor.copy(anchor)
    this.lastVelocity.copy(velocity)
  }

  private rest() {
    this.settled = true
    this.lastAnchor.copy(anchor)
    this.lastVelocity.set(0, 0, 0)
    this.stretched = 0
    this.stretchSpeed = 0
    for (const link of this.links) {
      link.direction.copy(link.goal)
      link.speed.set(0, 0, 0)
    }
  }

  private aim(airborne: boolean, tuning: DanglingTuning, seconds: number) {
    const vertical = airborne ? velocity.y / tuning.fullStretchSpeed : 0
    const falling = Math.min(Math.max(-vertical, 0), 1) * this.looseness
    const rising = Math.min(Math.max(vertical, 0), 1) * this.looseness
    const wind = Math.min(velocity.length() / tuning.fullWindSpeed, 1)
    this.swayPhase += seconds * FULL_TURN * tuning.idleRate
    this.shakePhase += seconds * FULL_TURN * tuning.windRate
    const trail = tuning.trail * this.looseness
    const sway = tuning.idleSway * (1 - wind) * this.looseness
    const shake = tuning.windShake * wind * this.looseness
    this.links.forEach((link, index) => {
      if (falling > 0) leanToward(link.goal, UP, falling)
      if (rising > 0) leanToward(link.goal, DOWN, rising)
      link.goal.x -= velocity.x * trail
      link.goal.z -= velocity.z * trail
      const lag = index * PHASE_PER_SEGMENT
      link.goal.x +=
        Math.sin(this.swayPhase - lag) * sway + Math.sin(this.shakePhase - lag * 2) * shake
      link.goal.z +=
        Math.cos(this.swayPhase * 0.7 - lag) * sway +
        Math.cos(this.shakePhase * 1.37 - lag * 2) * shake
      link.goal.normalize()
    })
    this.stretchToward(Math.max(falling, rising * 0.5) * tuning.stretch, tuning, seconds)
  }

  private stretchToward(target: number, tuning: DanglingTuning, seconds: number) {
    const bounce = acceleration.y * BOUNCE_PER_ACCELERATION * this.looseness
    const steps = Math.ceil(seconds / LONGEST_STEP)
    const step = seconds / steps
    for (let index = 0; index < steps; index++) {
      this.stretchSpeed += ((target - this.stretched) * STRETCH_STIFFNESS + bounce) * step
      this.stretchSpeed *= Math.exp(-STRETCH_DAMPING * step)
      this.stretched += this.stretchSpeed * step
    }
    this.stretched = Math.min(Math.max(this.stretched, SHORTEST_STRETCH), tuning.stretch)
  }

  private swing(tuning: DanglingTuning, seconds: number) {
    let stiffness = tuning.stiffness
    for (const link of this.links) {
      pull.subVectors(link.goal, link.direction).multiplyScalar(stiffness)
      pull.addScaledVector(acceleration, (-tuning.weight * this.looseness) / link.length)
      link.speed.addScaledVector(pull, seconds).multiplyScalar(Math.exp(-tuning.damping * seconds))
      link.direction.addScaledVector(link.speed, seconds).normalize()
      stiffness *= tuning.tipSoftness
    }
  }

  private keepClear() {
    for (const { bone } of this.obstacles) bone.updateWorldMatrix(true, false)
    boneAt.copy(anchor)
    for (const link of this.links) {
      const length = link.length * (1 + this.stretched)
      childAt.copy(boneAt).addScaledVector(link.direction, length)
      for (const { bone, offset, radius } of this.obstacles) {
        obstacleAt.copy(offset).applyMatrix4(bone.matrixWorld)
        if (childAt.distanceTo(obstacleAt) >= radius) continue
        childAt.sub(obstacleAt).setLength(radius).add(obstacleAt)
        link.direction.subVectors(childAt, boneAt).normalize()
      }
      boneAt.addScaledVector(link.direction, length)
    }
  }

  private pose() {
    for (const { bone, child, direction } of this.links) {
      bone.updateWorldMatrix(true, false)
      child.updateWorldMatrix(false, false)
      bone.getWorldPosition(boneAt)
      child.getWorldPosition(current).sub(boneAt).normalize()
      turn.setFromUnitVectors(current, direction)
      bone.parent!.getWorldQuaternion(parentTurn)
      bone.quaternion.premultiply(
        partial.copy(parentTurn).invert().multiply(turn).multiply(parentTurn),
      )
      child.position.multiplyScalar(1 + this.stretched)
      child.updateWorldMatrix(true, false)
    }
  }
}

function leanToward(goal: Vector3, toward: Vector3, share: number) {
  lift.setFromUnitVectors(goal, toward)
  goal.applyQuaternion(partial.identity().slerp(lift, share))
}
