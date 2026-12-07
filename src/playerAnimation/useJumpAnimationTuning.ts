import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useJumpAnimationTuning() {
  return useTuningControls(
    "Jump Animation",
    {
      takeoffSpeed: slider(
        1,
        0.1,
        6,
        0.1,
        "Upward m/s when leaving the ground above which the jump plays; slower means walking off an edge, which goes straight to the fall pose",
      ),
      peakSpeed: slider(
        7,
        0,
        15,
        0.1,
        "Upward m/s under which the squash at the top starts; higher starts it earlier in the rise",
      ),
      peakPlaybackRate: slider(
        2,
        0.3,
        4,
        0.05,
        "How fast the squash at the top and the stretch into the fall play",
      ),
      landingPlaybackRate: slider(
        1,
        0.3,
        3,
        0.05,
        "How fast the landing squat, the bounce and standing up play",
      ),
      landingRunCut: slider(
        0,
        0,
        1.5,
        0.01,
        "Seconds into the landing after which walking cuts it short into the run; 0 keeps running straight through a landing, with only the bounce",
      ),
      airBlendTime: slider(
        0.05,
        0,
        0.5,
        0.01,
        "Seconds to blend from the ground poses into the jump, about two thirds of the way; keep it short so the jump starts on the press",
      ),
      groundBlendTime: slider(
        0.12,
        0,
        0.5,
        0.01,
        "Seconds to blend from the end of the landing back into standing or running",
      ),
      fallIdleAfter: slider(
        0.45,
        0,
        3,
        0.05,
        "Seconds of falling before the fall loop takes over from the fall pose, for long drops",
      ),
      bounceAmount: slider(
        0.22,
        0,
        0.6,
        0.01,
        "How much the whole body (not the head) squashes on touchdown at full strength, like a ball hitting the ground; it then stretches once and settles",
      ),
      bounceFrequency: slider(
        3.2,
        1,
        8,
        0.1,
        "Squash-to-stretch swings per second of the touchdown bounce; higher is snappier",
      ),
      bounceDecay: slider(
        0.09,
        0.02,
        0.4,
        0.01,
        "Seconds the bounce takes to die down by about two thirds; longer shows more than one rebound",
      ),
      bounceFullSpeed: slider(
        12,
        1,
        30,
        0.5,
        "Falling speed in m/s at touchdown that gives the full bounce; slower landings bounce less",
      ),
      bounceMinSpeed: slider(
        2,
        0,
        10,
        0.1,
        "Falling speed in m/s under which touchdown does not bounce, so small steps down stay calm",
      ),
      fallIdleBlendTime: slider(
        0.25,
        0.01,
        1,
        0.01,
        "Seconds to blend between the fall pose and the fall loop",
      ),
    },
    { collapsed: true },
  )
}
