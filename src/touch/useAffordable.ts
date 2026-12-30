import { useSettings } from "@/options/settings"
import { useTouchDevice } from "./touchDevice"
import { useTouchTuning } from "./useTouchTuning"

export function useAffordable() {
  const touch = useTouchDevice()
  const { phoneShadows, phoneEffects } = useTouchTuning()
  const { shadows, softShading, glow } = useSettings()
  const effects = !touch || phoneEffects
  return {
    shadows: shadows ?? (!touch || phoneShadows),
    softShading: softShading ?? effects,
    glow: glow ?? effects,
  }
}
