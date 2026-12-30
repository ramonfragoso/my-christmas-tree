import type { DirectionalLight } from "three"
import { loadingDone } from "@/loading/loading"

export const ROOF_LAYER = 30

export function showRoofTo(moon: DirectionalLight) {
  if (loadingDone()) moon.shadow.camera.layers.enable(ROOF_LAYER)
}
