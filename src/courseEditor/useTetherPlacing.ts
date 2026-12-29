import { useThree } from "@react-three/fiber"
import { type RapierCollider, useRapier } from "@react-three/rapier"
import { useEffect } from "react"
import { Raycaster, Vector2, Vector3 } from "three"
import { isPlungerCollider } from "@/world/sceneQueries"
import { editorMode } from "./editorMode"
import { stopTyingTether, tetherPlacing, tieTether } from "./tetherEditing"

const CAPTURE = true

const PRIMARY_BUTTON = 0

const FARTHEST = 2000

const SOLID = true

const raycaster = new Raycaster()

const pointer = new Vector2()

const hit = new Vector3()

export function useTetherPlacing() {
  const canvas = useThree((state) => state.gl.domElement)
  const camera = useThree((state) => state.camera)
  const { world, rapier } = useRapier()

  useEffect(() => {
    function place(event: MouseEvent) {
      const index = tetherPlacing()
      if (index === null || event.target !== canvas || editorMode() !== "edit") return
      event.stopPropagation()
      event.preventDefault()
      const bounds = canvas.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      )
      raycaster.setFromCamera(pointer, camera)
      const { origin, direction } = raycaster.ray
      const ray = new rapier.Ray(origin, direction)
      const found = world.castRay(
        ray,
        FARTHEST,
        SOLID,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        undefined,
        canHoldTether,
      )
      if (!found) return
      hit.copy(origin).addScaledVector(direction, found.timeOfImpact)
      tieTether(index, hit.toArray())
      stopTyingTether()
    }

    function swallow(event: PointerEvent) {
      const primary = event.button === PRIMARY_BUTTON
      if (primary && tetherPlacing() !== null && event.target === canvas) event.stopPropagation()
    }

    function cancel(event: KeyboardEvent) {
      if (event.code !== "Escape" || tetherPlacing() === null) return
      event.stopPropagation()
      stopTyingTether()
    }

    window.addEventListener("click", place, CAPTURE)
    window.addEventListener("pointerdown", swallow, CAPTURE)
    window.addEventListener("pointerup", swallow, CAPTURE)
    window.addEventListener("keydown", cancel, CAPTURE)
    return () => {
      window.removeEventListener("click", place, CAPTURE)
      window.removeEventListener("pointerdown", swallow, CAPTURE)
      window.removeEventListener("pointerup", swallow, CAPTURE)
      window.removeEventListener("keydown", cancel, CAPTURE)
      stopTyingTether()
    }
  }, [canvas, camera, world, rapier])
}

function canHoldTether(collider: RapierCollider) {
  return !isPlungerCollider(collider) && collider.parent()?.isFixed() === true
}
