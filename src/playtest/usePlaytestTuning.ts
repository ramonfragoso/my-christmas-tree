import { useTuningControls } from "@/tuning/useTuningControls"

export function usePlaytestTuning() {
  return useTuningControls("Playtest", { visible: true }, { collapsed: true })
}
