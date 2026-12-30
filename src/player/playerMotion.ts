import type { RapierRigidBody } from "@react-three/rapier"
import { MathUtils, Vector3 } from "three"
import { type ButtonPress, takePress } from "@/input/inputButton"
import { type ArcPhase, gravityNow, type JumpArc, liftSpeedFor } from "@/jump/jumpArc"
import type { JumpTuning } from "@/jump/useJumpTuning"
import type { HandSpacing } from "@/ledges/handProbe"
import { findHold, hangingBody, hangsClearOfGround, ledgeHold } from "@/ledges/ledgeHold"
import {
  ledgeFound,
  ledgeTrace,
  type LedgeRays,
  probeLedge,
  wallRayLength,
} from "@/ledges/ledgeProbe"
import { ledgeSight, loseLedge, seeLedge } from "@/ledges/ledgeSight"
import type { LedgeTuning } from "@/ledges/useLedgeTuning"
import { bounceOff, walkControlAfter } from "@/levelBounce/levelBounce"
import type { LevelBounceTuning } from "@/levelBounce/useLevelBounceTuning"
import { isLevelCollider, type PhysicsWorld } from "@/world/sceneQueries"
import { fellPastLimit, grabbedLedge, jumped, landed } from "./playerMoments"
import type { WalkTuning } from "./useWalkTuning"
import { walkTowardWish, type WalkWish } from "./walking"

export type CharacterController = ReturnType<PhysicsWorld["createCharacterController"]>

const NEVER = -Infinity

const DROP_TILT = 0.5

const MOVING = 0.5

const AIMING_AT_LEDGE = 0.1

const LEDGE_MEMORY = 1

const LEDGE_CLEARANCE = 0.15

const ONTO_LEDGE_SPEED = 2

const MISSED_HOLD = 0.05

const CEILING = -0.3

const WALL = 0.3

const WAKE_UP = true

export type PlayerMotion = {
  velocity: Vector3
  time: number
  grounded: boolean
  leftGroundAt: number
  mayCoyote: boolean
  jumpBufferedAt: number
  phase: ArcPhase
  thrustLeft: number
  hanging: boolean
  hangOutward: Vector3
  hangShift: Vector3
  letGoAt: number
  takeoffHeight: number
  highest: number
  lastJumpPeak: number
  bouncedAt: number
}

export type MotionInput = {
  wish: WalkWish
  jump: ButtonPress
  carrying: boolean
  facing: number
}

export type MotionTuning = {
  walk: WalkTuning
  jump: JumpTuning
  arc: JumpArc
  ledges: LedgeTuning
  hands: HandSpacing
  bounce: LevelBounceTuning
  bodyRadius: number
}

export type MotionPhysics = {
  world: PhysicsWorld
  controller: CharacterController
  body: RapierRigidBody
  rays: LedgeRays
}

const feet = new Vector3()

const desired = new Vector3()

const next = new Vector3()

const heading = new Vector3()

const wallNormal = new Vector3()

const levelNormal = new Vector3()

const unsteered = new Vector3()

const shortfall = new Vector3()

export function createPlayerMotion(): PlayerMotion {
  return {
    velocity: new Vector3(),
    time: 0,
    grounded: true,
    leftGroundAt: NEVER,
    mayCoyote: false,
    jumpBufferedAt: NEVER,
    phase: "none",
    thrustLeft: 0,
    hanging: false,
    hangOutward: new Vector3(),
    hangShift: new Vector3(),
    letGoAt: NEVER,
    takeoffHeight: 0,
    highest: 0,
    lastJumpPeak: 0,
    bouncedAt: NEVER,
  }
}

export function stepPlayerMotion(
  motion: PlayerMotion,
  input: MotionInput,
  tuning: MotionTuning,
  physics: MotionPhysics,
  seconds: number,
  spawn: Vector3,
  fallLimit: number,
) {
  motion.time += seconds
  feet.copy(physics.body.translation())
  if (feet.y < -fallLimit) {
    fellPastLimit.emit()
    respawn(motion, physics.body, spawn)
    return
  }
  if (takePress(input.jump)) motion.jumpBufferedAt = motion.time
  if (motion.hanging && (input.carrying || walksAwayFromWall(motion, input.wish))) {
    letGo(motion)
  }
  jumpIfAsked(motion, input, tuning)
  if (motion.phase === "held" && !input.jump.held) coast(motion)

  if (motion.hanging) {
    desired.copy(motion.hangShift)
    motion.hangShift.set(0, 0, 0)
  } else {
    steer(motion, input.wish, tuning, seconds)
    desired.set(motion.velocity.x, fallFor(motion, tuning, seconds), motion.velocity.z)
    desired.x *= seconds
    desired.z *= seconds
  }

  const { controller, body } = physics
  controller.computeColliderMovement(
    body.collider(0),
    desired,
    physics.rays.filter,
    undefined,
    physics.rays.scenery,
  )
  next.copy(feet).add(controller.computedMovement())
  body.setNextKinematicTranslation(next)
  if (motion.hanging && missesHold(motion, controller)) letGo(motion)
  if (bumpIntoObstacles(motion, controller)) bounceOffLevel(motion, tuning)
  followGround(motion, controller.computedGrounded())
  if (!motion.grounded) motion.highest = Math.max(motion.highest, next.y)
  if (!motion.grounded && !motion.hanging) reachForLedges(motion, input, tuning, physics)
  else stopLookingForLedges(motion)
}

function missesHold(motion: PlayerMotion, controller: CharacterController) {
  shortfall.copy(desired).sub(controller.computedMovement() as Vector3).y = 0
  shortfall.addScaledVector(motion.hangOutward, -shortfall.dot(motion.hangOutward))
  return shortfall.length() > MISSED_HOLD
}

function stopLookingForLedges(motion: PlayerMotion) {
  ledgeTrace.active = false
  if (!motion.hanging) loseLedge()
}

function jumpIfAsked(motion: PlayerMotion, input: MotionInput, tuning: MotionTuning) {
  const buffered = motion.time - motion.jumpBufferedAt <= tuning.jump.jumpBufferTime
  if (!buffered) return
  const inCoyoteTime =
    motion.mayCoyote && motion.time - motion.leftGroundAt <= tuning.jump.coyoteTime
  if (!motion.grounded && !motion.hanging && !inCoyoteTime) return
  const fromLedge = motion.hanging
  if (fromLedge) letGo(motion)
  motion.velocity.y = tuning.arc.launchSpeed
  motion.phase = "held"
  motion.thrustLeft = tuning.arc.thrustTime
  motion.jumpBufferedAt = NEVER
  motion.mayCoyote = false
  motion.grounded = false
  motion.takeoffHeight = feet.y
  motion.highest = feet.y
  jumped.emit({ feet, fromLedge })
}

function coast(motion: PlayerMotion) {
  motion.phase = "coast"
  motion.thrustLeft = 0
}

function fallFor(motion: PlayerMotion, tuning: MotionTuning, seconds: number) {
  const thrusting = Math.min(motion.thrustLeft, seconds)
  motion.thrustLeft -= thrusting
  const thrustRise = motion.velocity.y * thrusting
  const falling = seconds - thrusting
  const before = motion.velocity.y
  const gravity = gravityNow(tuning.arc, tuning.jump, motion.phase, before)
  const after = Math.max(before - gravity * falling, -tuning.jump.maxFallSpeed)
  motion.velocity.y = after
  return thrustRise + ((before + after) / 2) * falling
}

function steer(motion: PlayerMotion, wish: WalkWish, tuning: MotionTuning, seconds: number) {
  const control = walkControlAfter(motion.time - motion.bouncedAt, tuning.bounce)
  unsteered.copy(motion.velocity)
  walkTowardWish(motion.velocity, wish, tuning.walk, !motion.grounded, seconds)
  motion.velocity.x = MathUtils.lerp(unsteered.x, motion.velocity.x, control)
  motion.velocity.z = MathUtils.lerp(unsteered.z, motion.velocity.z, control)
}

function bumpIntoObstacles(motion: PlayerMotion, controller: CharacterController) {
  const count = controller.numComputedCollisions()
  let touchedLevel = false
  levelNormal.set(0, 0, 0)
  for (let index = 0; index < count; index++) {
    const collision = controller.computedCollision(index)
    if (!collision) continue
    const normal = collision.normal1
    if (isLevelCollider(collision.collider)) {
      touchedLevel = true
      levelNormal.add(normal as Vector3)
      continue
    }
    if (normal.y < CEILING && motion.velocity.y > 0) {
      motion.velocity.y = 0
      motion.thrustLeft = 0
    }
    if (Math.abs(normal.y) >= WALL) continue
    wallNormal.set(normal.x, 0, normal.z).normalize()
    const into = motion.velocity.x * wallNormal.x + motion.velocity.z * wallNormal.z
    if (into >= 0) continue
    motion.velocity.x -= wallNormal.x * into
    motion.velocity.z -= wallNormal.z * into
  }
  return touchedLevel && levelNormal.lengthSq() > 0
}

function bounceOffLevel(motion: PlayerMotion, tuning: MotionTuning) {
  if (motion.hanging) letGo(motion)
  const hopSpeed = liftSpeedFor(tuning.arc, tuning.bounce.bounceHop)
  bounceOff(motion.velocity, levelNormal.normalize(), tuning.bounce, hopSpeed)
  motion.bouncedAt = motion.time
  motion.phase = "coast"
  motion.thrustLeft = 0
  motion.mayCoyote = false
  motion.takeoffHeight = next.y
  motion.highest = next.y
}

function followGround(motion: PlayerMotion, touchingGround: boolean) {
  const grounded = touchingGround && motion.velocity.y <= 0 && !motion.hanging
  if (grounded && !motion.grounded) land(motion)
  if (!grounded && motion.grounded) {
    motion.leftGroundAt = motion.time
    motion.mayCoyote = motion.phase === "none"
    motion.highest = next.y
  }
  motion.grounded = grounded
  if (grounded) {
    motion.velocity.y = 0
    motion.phase = "none"
  }
}

function land(motion: PlayerMotion) {
  if (motion.phase === "held" || motion.phase === "coast") {
    motion.lastJumpPeak = motion.highest - motion.takeoffHeight
  }
  motion.mayCoyote = false
  landed.emit({ feet: next, drop: motion.highest - next.y })
}

function reachForLedges(
  motion: PlayerMotion,
  input: MotionInput,
  tuning: MotionTuning,
  physics: MotionPhysics,
) {
  const ledges = tuning.ledges
  const inSight = ledgeSight.seen
  ledgeTrace.active = false
  loseLedge()
  if (!ledges.ledgeGrab && !ledges.ledgeAssist) return
  const pushing = headTowardPush(motion, input.wish, inSight)
  if (!pushing) headWhereFacing(input.facing)
  if (!probeLedge(physics.world, physics.rays, next, heading, tuning.bodyRadius, ledges)) return
  const height = ledgeFound.height
  if (pushing && ledges.ledgeAssist && height <= ledges.ledgeAssistHeight) {
    assistOntoLedge(motion, tuning, height)
    return
  }
  const inGrabBand = height >= ledges.ledgeGrabLow && height <= ledges.ledgeGrabHigh
  const rested = motion.time - motion.letGoAt >= ledges.regrabDelay
  const falling = motion.velocity.y <= 0
  const mayGrab = ledges.ledgeGrab && rested && !input.carrying
  if (!mayGrab || !inGrabBand || !findRoomToHang(tuning, physics)) return
  seeLedge(ledgeHold)
  if (falling) grabLedge(motion, tuning)
}

function findRoomToHang({ ledges, hands, bodyRadius }: MotionTuning, physics: MotionPhysics) {
  const { world, rays } = physics
  return (
    findHold(world, rays, next, wallRayLength(bodyRadius, ledges), hands) &&
    hangsClearOfGround(world, rays, bodyRadius, ledges)
  )
}

function headTowardPush(motion: PlayerMotion, wish: WalkWish, inSight: boolean) {
  if (wish.tilt >= AIMING_AT_LEDGE) {
    heading.copy(wish.direction)
    return true
  }
  if (inSight) {
    heading.copy(ledgeSight.outward).negate()
    return true
  }
  heading.set(motion.velocity.x, 0, motion.velocity.z)
  if (heading.lengthSq() > MOVING * MOVING) {
    heading.normalize()
    return true
  }
  if (motion.time - motion.letGoAt > LEDGE_MEMORY) return false
  heading.copy(motion.hangOutward).negate()
  return true
}

function headWhereFacing(yaw: number) {
  heading.set(-Math.sin(yaw), 0, -Math.cos(yaw))
}

function assistOntoLedge(motion: PlayerMotion, tuning: MotionTuning, height: number) {
  const lift = liftSpeedFor(tuning.arc, height + LEDGE_CLEARANCE)
  if (motion.velocity.y >= lift) return
  motion.velocity.y = lift
  motion.phase = "assist"
  motion.thrustLeft = 0
  motion.mayCoyote = false
  const toward = motion.velocity.x * heading.x + motion.velocity.z * heading.z
  if (toward >= ONTO_LEDGE_SPEED) return
  motion.velocity.x += heading.x * (ONTO_LEDGE_SPEED - toward)
  motion.velocity.z += heading.z * (ONTO_LEDGE_SPEED - toward)
}

function grabLedge(motion: PlayerMotion, tuning: MotionTuning) {
  motion.hanging = true
  motion.phase = "none"
  motion.thrustLeft = 0
  motion.mayCoyote = false
  motion.velocity.set(0, 0, 0)
  motion.hangOutward.copy(ledgeHold.outward)
  hangingBody(tuning.bodyRadius, motion.hangShift).y = ledgeHold.top - tuning.ledges.hangHeight
  motion.hangShift.sub(next)
  motion.highest = next.y
  grabbedLedge.emit()
}

function walksAwayFromWall(motion: PlayerMotion, wish: WalkWish) {
  const away = wish.direction.dot(motion.hangOutward) * wish.tilt
  return away > DROP_TILT
}

export function letGoOfLedge(motion: PlayerMotion) {
  if (motion.hanging) letGo(motion)
}

function letGo(motion: PlayerMotion) {
  loseLedge()
  motion.hanging = false
  motion.letGoAt = motion.time
  motion.mayCoyote = false
  motion.hangShift.set(0, 0, 0)
}

export function respawn(motion: PlayerMotion, body: RapierRigidBody, spawn: Vector3) {
  body.setTranslation(spawn, WAKE_UP)
  body.setNextKinematicTranslation(spawn)
  motion.velocity.set(0, 0, 0)
  motion.highest = spawn.y
  loseLedge()
  motion.hanging = false
  motion.phase = "none"
  motion.thrustLeft = 0
  motion.grounded = false
  motion.mayCoyote = false
}
