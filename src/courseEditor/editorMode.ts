import { collectForThisPlayOnly } from "@/courseStars/collectedStars"
import { valueStore } from "@/events/valueStore"
import { PLAYER_HEIGHT } from "@/player/playerSpot"
import { freezePlayer, placePlayerAtSpawn, playerSpawn, setPlayerSpawn } from "@/player/playerSpawn"
import { releasePointer } from "@/player/pointerLock"
import { currentDraft } from "./courseDraft"
import { flyView } from "./flyView"

export type EditorMode = "edit" | "play"

export type GizmoMode = "translate" | "rotate" | "scale"

export type Pivot = "center" | "individual"

const modeStore = valueStore<EditorMode>("edit")

const gizmoModeStore = valueStore<GizmoMode>("translate")

export const useEditorMode = modeStore.use

export const editorMode = modeStore.get

export const useGizmoMode = gizmoModeStore.use

export const setGizmoMode = gizmoModeStore.set

const pivotStore = valueStore<Pivot>("center")

export const usePivot = pivotStore.use

export const setPivot = pivotStore.set

export const snapping = {
  move: 0.25,
  turn: 15,
  size: 0.25,
  nearby: 0.15,
}

const gridSnapStore = valueStore(true)

export const useGridSnap = gridSnapStore.use

export const gridSnapOn = gridSnapStore.get

export function toggleGridSnap() {
  gridSnapStore.set(!gridSnapStore.get())
}

const proximitySnapStore = valueStore(true)

export const useProximitySnap = proximitySnapStore.use

export const proximitySnapOn = proximitySnapStore.get

export function toggleProximitySnap() {
  proximitySnapStore.set(!proximitySnapStore.get())
}

const playRoundStore = valueStore(0)

export const usePlayRound = playRoundStore.use

export function enterPlay(fromCamera = false) {
  const draft = currentDraft()
  if (!draft) return
  const { position, yaw } = draft.course.spawn
  setPlayerSpawn(position, yaw, draft.course.fallLimit)
  if (fromCamera) {
    playerSpawn.feet.copy(flyView.position)
    playerSpawn.feet.y -= PLAYER_HEIGHT
    playerSpawn.yaw = flyView.yaw
  }
  collectForThisPlayOnly()
  placePlayerAtSpawn()
  freezePlayer(false)
  blurFocusedField()
  playRoundStore.set(playRoundStore.get() + 1)
  modeStore.set("play")
}

export function enterEdit() {
  freezePlayer(true)
  releasePointer()
  modeStore.set("edit")
}

export function togglePlay() {
  if (modeStore.get() === "play") enterEdit()
  else enterPlay()
}

export function holdPlayerAtSpawn() {
  const draft = currentDraft()
  if (draft) {
    const { spawn, fallLimit } = draft.course
    setPlayerSpawn(spawn.position, spawn.yaw, fallLimit)
  }
  freezePlayer(true)
  placePlayerAtSpawn()
  modeStore.set("edit")
}

function blurFocusedField() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}
