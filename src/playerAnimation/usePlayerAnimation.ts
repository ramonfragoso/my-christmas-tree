import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo } from "react"
import type { AnimationClip, Object3D } from "three"
import { playerSpot } from "@/player/playerSpot"
import { type AnimatorInput, PlayerAnimator } from "./playerAnimator"
import { useJumpAnimationTuning } from "./useJumpAnimationTuning"
import { useLeanTuning } from "./useLeanTuning"
import { useRunTuning } from "./useRunTuning"

const input: AnimatorInput = {
  grounded: true,
  hanging: false,
  upwardSpeed: 0,
  groundSpeed: 0,
}

export function usePlayerAnimation(model: Object3D, clips: AnimationClip[]) {
  const run = useRunTuning()
  const jump = useJumpAnimationTuning()
  const lean = useLeanTuning()
  const animator = useMemo(() => new PlayerAnimator(model, clips), [model, clips])

  useEffect(() => {
    animator.start()
    return () => animator.stop()
  }, [animator])

  useFrame((_, delta) => {
    const { velocity } = playerSpot
    input.grounded = playerSpot.grounded
    input.hanging = playerSpot.hanging
    input.upwardSpeed = velocity.y
    input.groundSpeed = Math.hypot(velocity.x, velocity.z)
    animator.update(input, { ...run, ...jump, ...lean }, delta)
  })

  return animator
}
