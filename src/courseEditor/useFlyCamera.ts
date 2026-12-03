import { useFrame, useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { type PerspectiveCamera, Vector3 } from "three"
import { editorMode } from "./editorMode"
import { flyFacing, flyView, turnFlyView } from "./flyView"
import { isTyping } from "./typing"
import type { CourseEditorTuning } from "./useCourseEditorTuning"

const SECONDARY_BUTTON = 2

const FLY_KEYS: Record<string, readonly [number, number, number]> = {
  KeyW: [0, 0, -1],
  KeyS: [0, 0, 1],
  KeyA: [-1, 0, 0],
  KeyD: [1, 0, 0],
}

const RISE_KEYS: Record<string, number> = { KeyE: 1, KeyQ: -1 }

const FAST_KEYS = ["ShiftLeft", "ShiftRight"]

export const flyLook = { looking: false, sideways: 0, upward: 0 }

const heldKeys = new Set<string>()

const travel = new Vector3()

const lift = new Vector3()

export function useFlyCamera(tuning: CourseEditorTuning) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    function startLooking(event: MouseEvent) {
      if (event.button !== SECONDARY_BUTTON || editorMode() !== "edit") return
      flyLook.looking = true
      canvas.requestPointerLock()?.catch(ignoreRefusedLock)
    }

    function stopLooking(event: MouseEvent) {
      if (event.button !== SECONDARY_BUTTON || !flyLook.looking) return
      flyLook.looking = false
      if (document.pointerLockElement === canvas) document.exitPointerLock()
    }

    function look(event: MouseEvent) {
      if (!flyLook.looking) return
      flyLook.sideways += event.movementX
      flyLook.upward += event.movementY
    }

    function keepMenuAway(event: MouseEvent) {
      if (editorMode() === "edit") event.preventDefault()
    }

    function holdKey(event: KeyboardEvent) {
      if (!isTyping(event)) heldKeys.add(event.code)
    }

    function releaseKey(event: KeyboardEvent) {
      heldKeys.delete(event.code)
    }

    function releaseAll() {
      heldKeys.clear()
      flyLook.looking = false
    }

    canvas.addEventListener("mousedown", startLooking)
    canvas.addEventListener("contextmenu", keepMenuAway)
    window.addEventListener("mouseup", stopLooking)
    document.addEventListener("mousemove", look)
    window.addEventListener("keydown", holdKey)
    window.addEventListener("keyup", releaseKey)
    window.addEventListener("blur", releaseAll)

    return () => {
      canvas.removeEventListener("mousedown", startLooking)
      canvas.removeEventListener("contextmenu", keepMenuAway)
      window.removeEventListener("mouseup", stopLooking)
      document.removeEventListener("mousemove", look)
      window.removeEventListener("keydown", holdKey)
      window.removeEventListener("keyup", releaseKey)
      window.removeEventListener("blur", releaseAll)
    }
  }, [canvas])

  useFrame((_, delta) => {
    if (editorMode() !== "edit") return
    turnFlyView(
      flyLook.sideways * tuning.flyLookSensitivity,
      flyLook.upward * tuning.flyLookSensitivity,
    )
    flyLook.sideways = 0
    flyLook.upward = 0
    if (flyLook.looking) fly(delta, tuning)
    camera.position.copy(flyView.position)
    camera.quaternion.copy(flyFacing())
    if (camera.fov !== tuning.flyFov) {
      camera.fov = tuning.flyFov
      camera.updateProjectionMatrix()
    }
  })
}

function fly(delta: number, tuning: CourseEditorTuning) {
  travel.set(0, 0, 0)
  lift.set(0, 0, 0)
  for (const key of heldKeys) {
    const along = FLY_KEYS[key]
    if (along) travel.x += along[0]
    if (along) travel.z += along[2]
    if (key in RISE_KEYS) lift.y += RISE_KEYS[key]
  }
  travel.applyQuaternion(flyFacing()).add(lift)
  if (travel.lengthSq() === 0) return
  const fast = FAST_KEYS.some((key) => heldKeys.has(key))
  const speed = tuning.flySpeed * (fast ? tuning.fastFlyFactor : 1)
  flyView.position.addScaledVector(travel.normalize(), speed * delta)
}

function ignoreRefusedLock() {}
