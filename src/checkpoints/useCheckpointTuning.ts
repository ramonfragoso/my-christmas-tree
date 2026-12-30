import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useCheckpointTuning() {
  return useTuningControls(
    "Checkpoint",
    {
      reach: slider(
        1.4,
        0.5,
        4,
        0.1,
        "Meters from the pole, sideways, within which Interact saves the Checkpoint",
      ),
      savedColor: { value: "#0fc24b", hint: "Ball of the Active Checkpoint" },
      savedGlow: slider(0.7, 0, 8, 0.1, "How brightly the Active Checkpoint's Ball is lit"),
      unsavedColor: { value: "#d81f26", hint: "Ball of every other Checkpoint" },
      unsavedGlow: slider(0.12, 0, 2, 0.01, "Faint light of a Ball that is not saved"),
      halo: slider(0.6, 0, 1.5, 0.05, "Strength of the soft halo around the Active Checkpoint"),
    },
    { collapsed: true },
  )
}

export type CheckpointTuning = ReturnType<typeof useCheckpointTuning>
