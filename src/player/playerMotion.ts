import type { RapierRigidBody } from "@react-three/rapier"
import { Vector3 } from "three"
import { type ButtonPress, takePress } from "@/input/inputButton"
import { type ArcPhase, gravityNow, type JumpArc, liftSpeedFor } from "@/jump/jumpArc"
import type { JumpTuning } from "@/jump/useJumpTuning"
import { ledgeFound, ledgeTrace, type LedgeRays, probeLedge } from "@/ledges/ledgeProbe"
import { loseLedge, seeLedge } from "@/ledges/ledgeSight"
import type { LedgeTuning } from "@/ledges/useLedgeTuning"
import type { PhysicsWorld } from "@/world/sceneQueries"
import type { WalkTuning } from "./useWalkTuning"
import { walkTowardWish, type WalkWish } from "./walking"

export type CharacterController = ReturnType<PhysicsWorld["createCharacterController"]>

const NEVER = -Infinity

const FALL_LIMIT = -20

const DROP_TILT = 0.5

const MOVING = 0.5

const AIMING_AT_LEDGE = 0.1

const LEDGE_MEMORY = 1

const LEDGE_CLEARANCE = 0.15

const ONTO_LEDGE_SPEED = 2

const HANG_GAP = 0.02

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
}

export type MotionInput = {
  wish: WalkWish
  jump: ButtonPress
  carrying: boolean
}

export type MotionTuning = {
  walk: WalkTuning
  jump: JumpTuning
  arc: JumpArc
  ledges: LedgeTuning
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
  }
}

export function stepPlayerMotion(
  motion: PlayerMotion,
  input: MotionInput,
  tuning: MotionTuning,
  physics: MotionPhysics,
  seconds: number,
  spawn: Vector3,
) {
  motion.time += seconds
  feet.copy(physics.body.translation())
  if (feet.y < FALL_LIMIT) {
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
    walkTowardWish(motion.velocity, input.wish, tuning.walk, !motion.grounded, seconds)
    desired.set(motion.velocity.x, fallFor(motion, tuning, seconds), motion.velocity.z)
    desired.x *= seconds
    desired.z *= seconds
  }

  const { controller, body } = physics
  controller.computeColliderMovement(body.collider(0), desired, physics.rays.filter)
  next.copy(feet).add(controller.computedMovement())
  body.setNextKinematicTranslation(next)
  bumpIntoObstacles(motion, controller)
  followGround(motion, controller.computedGrounded())
  if (!motion.grounded) motion.highest = Math.max(motion.highest, next.y)
  if (!motion.grounded && !motion.hanging) reachForLedges(motion, input, tuning, physics)
  else stopLookingForLedges(motion)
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
  if (motion.hanging) letGo(motion)
  motion.velocity.y = tuning.arc.launchSpeed
  motion.phase = "held"
  motion.thrustLeft = tuning.arc.thrustTime
  motion.jumpBufferedAt = NEVER
  motion.mayCoyote = false
  motion.grounded = false
  motion.takeoffHeight = feet.y
  motion.highest = feet.y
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

function bumpIntoObstacles(motion: PlayerMotion, controller: CharacterController) {
  const count = controller.numComputedCollisions()
  for (let index = 0; index < count; index++) {
    const collision = controller.computedCollision(index)
    if (!collision) continue
    const normal = collision.normal1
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
}

function reachForLedges(
  motion: PlayerMotion,
  input: MotionInput,
  tuning: MotionTuning,
  physics: MotionPhysics,
) {
  const ledges = tuning.ledges
  ledgeTrace.active = false
  loseLedge()
  if (!ledges.ledgeGrab && !ledges.ledgeAssist) return
  if (!headingOf(motion, input.wish)) return
  if (!probeLedge(physics.world, physics.rays, next, heading, tuning.bodyRadius, ledges)) return
  const height = ledgeFound.height
  if (ledges.ledgeAssist && height <= ledges.ledgeAssistHeight) {
    assistOntoLedge(motion, tuning, height)
    return
  }
  const inGrabBand = height >= ledges.ledgeGrabLow && height <= ledges.ledgeGrabHigh
  const rested = motion.time - motion.letGoAt >= ledges.regrabDelay
  const falling = motion.velocity.y <= 0
  const mayGrab = ledges.ledgeGrab && rested && !input.carrying
  const withinSight = height > ledges.ledgeAssistHeight && height <= ledges.ledgeGrabHigh
  if (mayGrab && withinSight) seeLedge(next.y)
  if (mayGrab && inGrabBand && falling) grabLedge(motion, tuning, height)
}

function headingOf(motion: PlayerMotion, wish: WalkWish) {
  heading.set(motion.velocity.x, 0, motion.velocity.z)
  if (heading.lengthSq() > MOVING * MOVING) {
    heading.normalize()
    return true
  }
  if (wish.tilt >= AIMING_AT_LEDGE) {
    heading.copy(wish.direction)
    return true
  }
  if (motion.time - motion.letGoAt > LEDGE_MEMORY) return false
  heading.copy(motion.hangOutward).negate()
  return true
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

function grabLedge(motion: PlayerMotion, tuning: MotionTuning, height: number) {
  motion.hanging = true
  motion.phase = "none"
  motion.thrustLeft = 0
  motion.mayCoyote = false
  motion.velocity.set(0, 0, 0)
  motion.hangOutward.copy(ledgeFound.wallNormal)
  const standOff = tuning.bodyRadius + HANG_GAP
  motion.hangShift
    .copy(ledgeFound.wallPoint)
    .addScaledVector(ledgeFound.wallNormal, standOff)
    .sub(next)
  motion.hangShift.y = height - tuning.ledges.hangHeight
}

function walksAwayFromWall(motion: PlayerMotion, wish: WalkWish) {
  const away = wish.direction.dot(motion.hangOutward) * wish.tilt
  return away > DROP_TILT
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
  loseLedge()
  motion.hanging = false
  motion.phase = "none"
  motion.thrustLeft = 0
  motion.grounded = false
  motion.mayCoyote = false
}
