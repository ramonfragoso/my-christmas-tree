import { DoubleSide, MeshStandardMaterial } from "three"
import { fadeNearCamera } from "@/nearFade/nearFade"

const UNLIT = "#000000"

const SCREEN_ROUGHNESS = 0.4

export function createScreenMaterial() {
  return fadeNearCamera(
    new MeshStandardMaterial({ color: UNLIT, roughness: SCREEN_ROUGHNESS, side: DoubleSide }),
  )
}
