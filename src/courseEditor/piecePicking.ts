import { select, type Selection } from "./courseDraft"
import { editorMode } from "./editorMode"

export const gizmoGrip = { busy: false, pickedThisClick: false }

export function pickInScene(selection: Selection) {
  if (gizmoGrip.busy || editorMode() !== "edit") return
  gizmoGrip.pickedThisClick = true
  select(selection)
}

export function finishSceneClick(clickedCanvas: boolean) {
  const picked = gizmoGrip.pickedThisClick
  gizmoGrip.pickedThisClick = false
  if (!clickedCanvas || picked || gizmoGrip.busy || editorMode() !== "edit") return
  select(null)
}
