import type { Vector3 } from "three"
import { valueStore } from "@/events/valueStore"
import type { OrbKind } from "./orbs"

export type OrbPlacement = { kind: OrbKind; point: Vector3; normal: Vector3 }

const chosenOrb = valueStore<OrbKind | null>(null)

const placedOrbs = valueStore<readonly OrbPlacement[]>([])

export function useChosenOrb() {
  return chosenOrb.use()
}

export function chosenOrbKind() {
  return chosenOrb.get()
}

export function toggleOrb(kind: OrbKind) {
  chosenOrb.set(chosenOrb.get() === kind ? null : kind)
}

export function usePlacedOrbs() {
  return placedOrbs.use()
}

export const listenToPlacedOrbs = placedOrbs.listen

export function placedOrbList() {
  return placedOrbs.get()
}

export function placeOrb(orb: OrbPlacement) {
  placedOrbs.set([...placedOrbs.get(), orb])
}

export function clearOrbs() {
  placedOrbs.set([])
}
