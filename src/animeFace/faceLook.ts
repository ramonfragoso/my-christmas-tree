import { Vector2 } from "three"

export const LOOK_MODES = ["glances", "camera", "pointer"] as const

export type LookMode = (typeof LOOK_MODES)[number]

const IDLE_BEFORE_GLANCES = 2.5

const SHORTEST_GLANCE = 1

const GLANCE_SPREAD = 2

const GLANCE_REACH_X = 0.8

const GLANCE_REACH_Y = 0.5

const CAMERA_MOVED = 0.02

const FARTHEST_LOOK = 1

const NEVER = -Infinity

export type FaceLook = {
  target: Vector2
  smoothed: Vector2
  lastMoved: number
  nextGlance: number
  cameraTarget: Vector2
  followedCamera: Vector2
}

export function createFaceLook(): FaceLook {
  return {
    target: new Vector2(),
    smoothed: new Vector2(),
    lastMoved: NEVER,
    nextGlance: 0,
    cameraTarget: new Vector2(),
    followedCamera: new Vector2(Infinity, Infinity),
  }
}

export function lookToward(look: FaceLook, x: number, y: number, now: number) {
  look.target.set(x, y).clampLength(0, FARTHEST_LOOK)
  look.lastMoved = now
}

export function followCamera(look: FaceLook, sideways: number, upward: number, now: number) {
  look.cameraTarget.set(sideways, upward).clampLength(0, FARTHEST_LOOK)
  if (look.cameraTarget.distanceTo(look.followedCamera) <= CAMERA_MOVED) return
  look.followedCamera.copy(look.cameraTarget)
  lookToward(look, look.cameraTarget.x, look.cameraTarget.y, now)
}

export function glanceWhenIdle(look: FaceLook, now: number) {
  if (now - look.lastMoved <= IDLE_BEFORE_GLANCES || now <= look.nextGlance) return
  look.target.set(
    Math.random() * GLANCE_REACH_X * 2 - GLANCE_REACH_X,
    Math.random() * GLANCE_REACH_Y * 2 - GLANCE_REACH_Y,
  )
  look.nextGlance = now + SHORTEST_GLANCE + Math.random() * GLANCE_SPREAD
}

export function pointerLook(clientX: number, clientY: number, width: number, height: number) {
  return { x: (clientX / width) * 2 - 1, y: -((clientY / height) * 2 - 1) }
}
