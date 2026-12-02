import { useFrame, useThree } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo } from "react"
import { type Group, Vector3 } from "three"
import { aimAtLevel, createLevelAim, MISSED, BLOCKED, pointerOnCanvas } from "./levelAim"
import { chosenOrbKind, placedOrbList, placeOrb, useChosenOrb } from "./orbPlacing"
import { crowds, orbCenter, PLACING_SPACING, PREVIEW_SPACING } from "./orbSpacing"

export function useOrbPlacing(tree: RefObject<Group>, preview: RefObject<Group>, size: number) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const chosen = useChosenOrb()
  const aim = useMemo(createLevelAim, [])

  useFrame(({ pointer }) => {
    const shown = preview.current
    if (!chosenOrbKind()) {
      shown.visible = false
      return
    }
    const hit = aimAtLevel(aim, pointer, camera, tree.current, shown)
    if (hit === MISSED) {
      shown.visible = false
      return
    }
    if (hit === BLOCKED) return
    const center = orbCenter(aim.center, hit.point, hit.normal, size)
    if (crowds(center, placedOrbList(), size, PREVIEW_SPACING)) return
    shown.position.copy(center)
    shown.visible = true
  })

  useEffect(() => {
    if (!chosen) return
    const place = (event: MouseEvent) => {
      const pointer = pointerOnCanvas(aim, event, canvas)
      const hit = aimAtLevel(aim, pointer, camera, tree.current, preview.current)
      if (hit === MISSED || hit === BLOCKED) return
      const point = hit.point.clone()
      const normal = hit.normal.clone()
      const center = orbCenter(new Vector3(), point, normal, size)
      if (crowds(center, placedOrbList(), size, PLACING_SPACING)) return
      placeOrb({ kind: chosen, point, normal })
    }
    canvas.addEventListener("click", place)
    return () => canvas.removeEventListener("click", place)
  }, [aim, camera, canvas, chosen, preview, size, tree])
}
