import { useFrame } from "@react-three/fiber"
import { useRapier } from "@react-three/rapier"
import { useEffect, useMemo } from "react"
import { type Camera, MathUtils, Vector3 } from "three"
import { type GamepadState, readGamepad } from "@/input/gamepad"
import { createSceneRay } from "@/world/sceneQueries"
import {
  ADD_CHOICES,
  ADD_PICKER_COLUMNS,
  addPickerOpen,
  closeAddPicker,
  openAddPicker,
} from "./addPicker"
import { axisFraming, axisViewFacing, currentAxisView, zoomAxisView } from "./axisView"
import { type CourseDraft, currentDraft, NOTHING, redo, select, undo } from "./courseDraft"
import { saveDraft } from "./courseSaving"
import { aimAtScene, aimFromCamera, crosshairRay, type SceneQuery, setAimed } from "./editorAim"
import { editorMode, enterEdit, enterPlay, gridSnapOn, proximitySnapOn } from "./editorMode"
import { flyForward, flyView, turnFlyView } from "./flyView"
import { settingRowsOf } from "./itemSettings"
import {
  cancelLift,
  deleteAimed,
  deleteLift,
  followAim,
  isLifting,
  liftAdded,
  liftAimed,
  liftCopies,
  liftedSkip,
  liftView,
  placeLift,
  pushLift,
  raiseLift,
  resizeLift,
  stampLift,
  turnLift,
  uprightLift,
} from "./lift"
import {
  buttonDirection,
  createPadReader,
  createRepeater,
  dominantTilt,
  type PadControl,
  type PadReader,
  tiltDirection,
} from "@/input/padButtons"
import {
  closeSettings,
  fastFlight,
  followMouseAndKeys,
  followPad,
  hideHoldProgress,
  openSettings,
  type PadModifier,
  pickerFocus,
  setPadModifier,
  setPickerFocus,
  setSettingsRow,
  settingsOpen,
  settingsRow,
  showHoldProgress,
  toggleFastFlight,
  usingPad,
} from "./padState"
import { toggleItem } from "./piecePicking"
import type { CourseEditorTuning } from "./useCourseEditorTuning"

type Repeaters = ReturnType<typeof createRepeaters>

type PadFrame = {
  reader: PadReader
  gamepad: GamepadState
  repeaters: Repeaters
  tuning: CourseEditorTuning
  delta: number
  camera: Camera
  query: SceneQuery
}

const AIM_REACH = 500

const PROGRESS_FROM = 0.15

const AXIS_PAN_SHARE = 0.75

const AXIS_ZOOM_RATE = 1.5

const MENU_CLOSERS: PadControl[] = ["east", "north"]

const MOUSE_AND_KEYS = ["pointerdown", "wheel", "keydown"] as const

const UP = new Vector3(0, 1, 0)

const travel = new Vector3()

const ahead = new Vector3()

const across = new Vector3()

export function useEditorGamepad(tuning: CourseEditorTuning) {
  const { world, rapier } = useRapier()
  const reader = useMemo(createPadReader, [])
  const repeaters = useMemo(createRepeaters, [])
  const query = useMemo(
    () => ({
      world,
      rapier,
      ray: createSceneRay(rapier),
      reach: AIM_REACH,
    }),
    [world, rapier],
  )

  useEffect(() => {
    function followMouse(event: PointerEvent) {
      if (event.movementX !== 0 || event.movementY !== 0) followMouseAndKeys()
    }
    window.addEventListener("pointermove", followMouse)
    for (const type of MOUSE_AND_KEYS) window.addEventListener(type, followMouseAndKeys)
    return () => {
      window.removeEventListener("pointermove", followMouse)
      for (const type of MOUSE_AND_KEYS) window.removeEventListener(type, followMouseAndKeys)
    }
  }, [])

  useFrame((state, delta) => {
    const gamepad = readGamepad()
    reader.update(gamepad, delta)
    followPad(gamepad)
    const draft = currentDraft()
    if (!draft) return
    const frame = {
      reader,
      gamepad,
      repeaters,
      tuning,
      delta,
      camera: state.camera,
      query,
    }
    if (editorMode() === "play") playWithPad(frame)
    else editWithPad(frame, draft)
  })
}

function createRepeaters() {
  return {
    stickX: createRepeater(),
    stickY: createRepeater(),
    dpadX: createRepeater(),
    dpadY: createRepeater(),
    menuX: createRepeater(),
    menuY: createRepeater(),
  }
}

function playWithPad({ reader }: PadFrame) {
  cancelLift()
  closeSettings()
  hideHoldProgress()
  setAimed(null)
  if (reader.tapped("start")) enterEdit()
}

function editWithPad(frame: PadFrame, draft: CourseDraft) {
  const { reader, tuning } = frame
  if (reader.pressed("select")) void saveDraft()
  if (playOnStart(frame)) return
  if (addPickerOpen()) {
    setAimed(null)
    hideHoldProgress()
    chooseInPicker(frame)
    return
  }
  const lifting = isLifting()
  if (!lifting) closeSettings()
  if (settingsOpen()) {
    setPadModifier(null)
    hideHoldProgress()
    changeSettings(frame)
    followAim(aimAtScene(aimFrom(frame), draft.course, frame.query, liftedSkip()), crosshairRay, {
      grid: gridSnapOn(),
      nearby: proximitySnapOn(),
    })
    return
  }
  const modifier = lifting ? modifierOf(reader) : null
  setPadModifier(modifier)
  if (reader.pressed("leftStickPress")) toggleFastFlight()
  flyWithPad(frame, modifier === null)
  if (lifting) moveLift(frame, draft, modifier)
  else if (usingPad()) aimWithEmptyHands(frame, draft)
  else {
    setAimed(null)
    hideHoldProgress()
  }
}

function playOnStart({ reader, tuning }: PadFrame) {
  const share = heldShare(reader, "start", tuning.padHoldTime)
  const fromCamera = reader.tapped("start")
  const fromSpawn = share >= 1
  if (!fromCamera && !fromSpawn) return false
  reader.use("start")
  cancelLift()
  closeSettings()
  closeAddPicker()
  hideHoldProgress()
  setAimed(null)
  enterPlay(fromCamera)
  return true
}

function moveLift(frame: PadFrame, draft: CourseDraft, modifier: PadModifier) {
  const { reader, gamepad, repeaters, delta, camera, tuning } = frame
  const stick = dominantTilt(gamepad.rightStick)
  const sideways = repeaters.stickX.step(stick.x, delta)
  const upward = repeaters.stickY.step(stick.y, delta)
  const dpadUp = repeaters.dpadY.step(buttonDirection(reader, "dpadDown", "dpadUp"), delta)
  const dpadRight = repeaters.dpadX.step(buttonDirection(reader, "dpadLeft", "dpadRight"), delta)
  if (modifier === "turn") {
    turnLift(sideways, upward, camera)
    if (reader.pressed("rightStickPress")) uprightLift()
  } else if (modifier === "size") {
    resizeLift(sideways, upward, dpadUp, camera)
  } else {
    raiseLift(dpadUp)
    pushLift(-dpadRight)
  }
  const deleteShare = heldShare(reader, "east", tuning.padHoldTime)
  showProgress(frame, deleteShare, "Delete")
  if (reader.pressed("south")) placeLift()
  else if (reader.pressed("west")) stampLift()
  else if (reader.pressed("north")) openSettings()
  else if (reader.tapped("east")) cancelLift()
  else if (deleteShare >= 1 && !liftView()?.spawn) {
    reader.use("east")
    deleteLift()
  }
  followAim(aimAtScene(aimFrom(frame), draft.course, frame.query, liftedSkip()), crosshairRay, {
    grid: gridSnapOn(),
    nearby: proximitySnapOn(),
  })
}

function aimWithEmptyHands(frame: PadFrame, draft: CourseDraft) {
  const { reader, repeaters, delta, tuning } = frame
  const hit = aimAtScene(aimFrom(frame), draft.course, frame.query)
  const aimed = hit?.aimed ?? null
  setAimed(aimed)
  const deletable = typeof aimed === "number"
  const deleteShare = deletable ? heldShare(reader, "east", tuning.padHoldTime) : 0
  showProgress(frame, deleteShare, "Delete")
  const history = repeaters.dpadX.step(buttonDirection(reader, "dpadLeft", "dpadRight"), delta)
  if (history < 0) undo()
  if (history > 0) redo()
  if (reader.pressed("south") && hit && aimed !== null) {
    setAimed(null)
    liftAimed(aimed, hit.distance)
  } else if (reader.pressed("west") && hit && typeof aimed === "number") {
    setAimed(null)
    liftCopies(aimed, hit.distance)
  } else if (reader.pressed("north")) {
    setPickerFocus(0)
    openAddPicker()
  } else if (reader.pressed("rightStickPress") && typeof aimed === "number") {
    toggleItem(aimed)
  } else if (deleteShare >= 1 && typeof aimed === "number") {
    reader.use("east")
    deleteAimed(aimed)
  } else if (reader.tapped("east")) {
    select(NOTHING)
  }
}

function chooseInPicker({ reader, gamepad, repeaters, delta }: PadFrame) {
  const sideways = menuStep(
    repeaters.menuX,
    reader,
    gamepad.leftStick.x,
    "dpadLeft",
    "dpadRight",
    delta,
  )
  const upward = menuStep(repeaters.menuY, reader, gamepad.leftStick.y, "dpadDown", "dpadUp", delta)
  const moved = pickerFocus() + sideways - upward * ADD_PICKER_COLUMNS
  setPickerFocus(MathUtils.clamp(moved, 0, ADD_CHOICES.length - 1))
  if (reader.pressed("south")) {
    reader.use("south")
    liftAdded(ADD_CHOICES[pickerFocus()])
  } else if (closingMenu(reader)) closeAddPicker()
}

function changeSettings({ reader, gamepad, repeaters, delta }: PadFrame) {
  const rows = settingRowsOf(liftView(), { grid: gridSnapOn(), nearby: proximitySnapOn() })
  const sideways = menuStep(
    repeaters.menuX,
    reader,
    gamepad.leftStick.x,
    "dpadLeft",
    "dpadRight",
    delta,
  )
  const upward = menuStep(repeaters.menuY, reader, gamepad.leftStick.y, "dpadDown", "dpadUp", delta)
  const at = MathUtils.clamp(settingsRow() - upward, 0, rows.length - 1)
  setSettingsRow(at)
  const row = rows[at]
  if (row && sideways !== 0) {
    const count = row.choices.length
    row.choose(MathUtils.euclideanModulo(Math.max(row.chosen, 0) + sideways, count))
  }
  if (closingMenu(reader)) closeSettings()
}

function flyWithPad({ reader, gamepad, tuning, delta }: PadFrame, looking: boolean) {
  const speed = tuning.flySpeed * (fastFlight() ? tuning.fastFlyFactor : 1)
  const rise = buttonDirection(reader, "leftBumper", "rightBumper")
  const { leftStick, rightStick } = gamepad
  const view = currentAxisView()
  if (view) {
    travel
      .set(leftStick.x, leftStick.y, 0)
      .multiplyScalar(axisFraming.height * AXIS_PAN_SHARE * delta)
    axisFraming.center.add(travel.applyQuaternion(axisViewFacing(view)))
    if (rise !== 0) zoomAxisView(Math.exp(-rise * AXIS_ZOOM_RATE * delta))
    return
  }
  if (looking) {
    turnFlyView(
      rightStick.x * tuning.padLookSpeed * delta,
      -rightStick.y * tuning.padLookSpeed * delta,
    )
  }
  ahead.set(-Math.sin(flyView.yaw), 0, -Math.cos(flyView.yaw))
  across.set(Math.cos(flyView.yaw), 0, -Math.sin(flyView.yaw))
  travel.copy(across).multiplyScalar(leftStick.x).addScaledVector(ahead, leftStick.y)
  travel.addScaledVector(UP, rise)
  flyView.position.addScaledVector(travel, speed * delta)
}

function aimFrom({ camera }: PadFrame) {
  if (currentAxisView()) return aimFromCamera(camera)
  crosshairRay.origin.copy(flyView.position)
  crosshairRay.direction.copy(flyForward())
  return crosshairRay
}

function closingMenu(reader: PadReader) {
  const closing = MENU_CLOSERS.find((control) => reader.pressed(control))
  if (closing) reader.use(closing)
  return closing !== undefined
}

function modifierOf(reader: PadReader): PadModifier {
  if (reader.held("rightTrigger")) return "turn"
  if (reader.held("leftTrigger")) return "size"
  return null
}

function heldShare(reader: PadReader, control: PadControl, holdTime: number) {
  if (!reader.held(control) || reader.isUsed(control)) return 0
  return reader.heldFor(control) / holdTime
}

function showProgress({ reader, tuning }: PadFrame, deleteShare: number, does: string) {
  const startShare = heldShare(reader, "start", tuning.padHoldTime)
  if (startShare > PROGRESS_FROM) showHoldProgress(Math.min(startShare, 1), "Play from the Spawn")
  else if (deleteShare > PROGRESS_FROM) showHoldProgress(Math.min(deleteShare, 1), does)
  else hideHoldProgress()
}

function menuStep(
  repeater: ReturnType<typeof createRepeater>,
  reader: PadReader,
  stick: number,
  negative: PadControl,
  positive: PadControl,
  delta: number,
) {
  const pressed = buttonDirection(reader, negative, positive)
  return repeater.step(pressed !== 0 ? pressed : tiltDirection(stick), delta)
}
