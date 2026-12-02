import { useTuningControls } from "@/tuning/useTuningControls"

export function useOrbLabTuning() {
  return useTuningControls("Orb Lab", { wireframe: true }, { collapsed: true })
}
