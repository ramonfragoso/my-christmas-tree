import { useAutomaticGraphics } from "@/autoGraphics/automaticGraphics"
import { useSettings } from "@/options/settings"
import { useTouchDevice } from "./touchDevice"
import { useTouchTuning } from "./useTouchTuning"

export function useAffordable() {
  const touch = useTouchDevice()
  const { phoneShadows, phoneEffects } = useTouchTuning()
  const { shadows, softShading, glow } = useSettings()
  const automatic = useAutomaticGraphics()
  return {
    shadows: shadows ?? (automatic.shadows || (touch && phoneShadows)),
    softShading: softShading ?? (automatic.softShading || (touch && phoneEffects)),
    glow: glow ?? (automatic.glow || (touch && phoneEffects)),
  }
}
