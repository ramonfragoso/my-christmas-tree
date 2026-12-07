import type { PieceShape } from "@/courses/course"
import { leaveAxisView, lookAlongAxis, type ViewAxis } from "./axisView"
import { redo, select, undo } from "./courseDraft"
import { saveDraft } from "./courseSaving"
import { editorMode, enterPlay, type GizmoMode, setGizmoMode, togglePlay } from "./editorMode"
import { addPiece, deleteSelected, duplicateSelected, focusOnSelection } from "./pieceEditing"

export type Shortcut = { keys: string; does: string }

const GIZMO_KEYS: Record<string, GizmoMode> = {
  KeyW: "translate",
  KeyE: "rotate",
  KeyR: "scale",
}

const SHAPE_KEYS: Record<string, PieceShape> = {
  Digit1: "box",
  Digit2: "ramp",
  Digit3: "cylinder",
}

const AXIS_VIEW_KEYS: Record<string, ViewAxis> = {
  Digit4: "x",
  Numpad4: "x",
  Digit5: "y",
  Numpad5: "y",
  Digit6: "z",
  Numpad6: "z",
}

const PERSPECTIVE_KEYS = new Set(["Digit7", "Numpad7"])

const DELETE_KEYS = new Set(["Delete", "Backspace"])

export const EDIT_SHORTCUTS: Shortcut[] = [
  { keys: "Right mouse + WASD", does: "Fly; Q/E down/up, Shift faster" },
  { keys: "4 / 5 / 6", does: "Look along X / Y / Z; again for −X / −Y / −Z" },
  { keys: "7", does: "Back to perspective" },
  { keys: "Axis View", does: "Right mouse drags or + WASD pans, wheel zooms" },
  { keys: "Click", does: "Select a Piece or the Spawn" },
  { keys: "W / E / R", does: "Move / Turn / Size" },
  { keys: "1 / 2 / 3", does: "Add Box / Ramp / Cylinder" },
  { keys: "Ctrl+D", does: "Duplicate" },
  { keys: "Delete", does: "Delete" },
  { keys: "Ctrl+Z / Ctrl+Y", does: "Undo / Redo" },
  { keys: "Ctrl+S", does: "Save" },
  { keys: "F", does: "Fly to the selection" },
  { keys: "Esc", does: "Select nothing" },
  { keys: "P / Shift+P", does: "Play from the Spawn / from the camera" },
]

export const PLAY_SHORTCUTS: Shortcut[] = [{ keys: "P", does: "Back to Edit" }]

export function handleEditorKey(event: KeyboardEvent, flying: boolean) {
  if (event.code === "KeyP" && !withCommand(event)) {
    event.preventDefault()
    if (event.shiftKey && editorMode() === "edit") enterPlay(true)
    else togglePlay()
    return
  }
  if (editorMode() !== "edit" || flying) return
  if (withCommand(event)) {
    handleCommandKey(event)
    return
  }
  if (event.altKey) return
  if (GIZMO_KEYS[event.code]) setGizmoMode(GIZMO_KEYS[event.code])
  else if (SHAPE_KEYS[event.code]) addPiece(SHAPE_KEYS[event.code])
  else if (AXIS_VIEW_KEYS[event.code]) lookAlongAxis(AXIS_VIEW_KEYS[event.code])
  else if (PERSPECTIVE_KEYS.has(event.code)) leaveAxisView()
  else if (DELETE_KEYS.has(event.key)) deleteSelected()
  else if (event.code === "KeyF") focusOnSelection()
  else if (event.code === "Escape") select(null)
  else return
  event.preventDefault()
}

function handleCommandKey(event: KeyboardEvent) {
  const code = event.code
  if (code === "KeyZ" && event.shiftKey) redo()
  else if (code === "KeyZ") undo()
  else if (code === "KeyY") redo()
  else if (code === "KeyD") duplicateSelected()
  else if (code === "KeyS") void saveDraft()
  else return
  event.preventDefault()
}

function withCommand(event: KeyboardEvent) {
  return event.ctrlKey || event.metaKey
}
