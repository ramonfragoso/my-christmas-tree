import type { Vector3 } from "three"
import { eventChannel } from "@/events/eventChannel"

export type StepMoment = { foot: Vector3; speed: number }

export type JumpMoment = { feet: Vector3; fromLedge: boolean }

export type LandingMoment = { feet: Vector3; drop: number }

export const stepped = eventChannel<StepMoment>()

export const jumped = eventChannel<JumpMoment>()

export const landed = eventChannel<LandingMoment>()

export const grabbedLedge = eventChannel<void>()

export const fellPastLimit = eventChannel<void>()
