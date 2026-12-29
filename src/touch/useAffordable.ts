import { useTouchDevice } from "./touchDevice"
import { useTouchTuning } from "./useTouchTuning"

export function useAffordable() {
  const touch = useTouchDevice()
  const { phoneShadows, phoneEffects } = useTouchTuning()
  return { shadows: !touch || phoneShadows, effects: !touch || phoneEffects }
}
