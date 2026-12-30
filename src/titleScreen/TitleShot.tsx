import { useCurtainLift } from "@/gameFlow/useCurtainLift"
import { useTitleShot } from "./useTitleShot"

export function TitleShot() {
  useTitleShot()
  useCurtainLift()
  return null
}
