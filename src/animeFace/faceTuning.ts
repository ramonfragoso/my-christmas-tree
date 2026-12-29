import type { Vector3Tuple } from "three"
import { valueStore } from "@/events/valueStore"
import type { AnimeFace } from "./AnimeFace"
import { FACE_PARTS } from "./faceParts"
import { placementFromPanel } from "./faceTuningPaths"
import { fitFaceToHead, type HeadFit } from "./headFit"

export type FaceTuning = Record<string, unknown> & {
  floatAll: number
  browWeight: number
  irisColor: string
  blushColor: string
  centerOffset: Vector3Tuple
  radius: number
}

const sharedTuning = valueStore<FaceTuning | null>(null)

export const useSharedFaceTuning = sharedTuning.use

export const shareFaceTuning = sharedTuning.set

export function applyFaceTuning(face: AnimeFace, head: HeadFit, tuning: FaceTuning) {
  for (const part of FACE_PARTS) face.setPlacement(part.id, placementFromPanel(tuning, part))
  face.setFloatAll(tuning.floatAll)
  face.setBrowWeight(tuning.browWeight)
  face.setIrisColor(tuning.irisColor)
  face.setBlushColor(tuning.blushColor)
  fitFaceToHead(face, head, tuning.centerOffset, tuning.radius)
}
