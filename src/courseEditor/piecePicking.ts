import { NOTHING, select, selectedIndexes } from "./courseDraft"
import { editorMode } from "./editorMode"

export const gizmoGrip = { busy: false, pickedThisClick: false, drewMarquee: false }

export function pickInScene(picked: number | "spawn", adding = false) {
  if (gizmoGrip.busy || gizmoGrip.drewMarquee || editorMode() !== "edit") return
  gizmoGrip.pickedThisClick = true
  if (picked === "spawn") select("spawn")
  else if (adding) toggleItem(picked)
  else select([picked])
}

export function finishSceneClick(clickedCanvas: boolean, adding: boolean) {
  const picked = gizmoGrip.pickedThisClick
  gizmoGrip.pickedThisClick = false
  if (!clickedCanvas || picked || adding || editorMode() !== "edit") return
  if (gizmoGrip.busy || gizmoGrip.drewMarquee) return
  select(NOTHING)
}

export function selectItems(indexes: readonly number[], adding: boolean) {
  select(adding ? [...new Set([...selectedIndexes(), ...indexes])] : indexes)
}

export function toggleItem(index: number) {
  const chosen = selectedIndexes()
  select(chosen.includes(index) ? chosen.filter((other) => other !== index) : [...chosen, index])
}
