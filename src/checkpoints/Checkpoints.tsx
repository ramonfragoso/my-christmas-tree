import type { RefObject } from "react"
import type { Object3D } from "three"
import type { Prop } from "@/courses/course"
import type { PropPart } from "@/props/usePropLooks"
import { useCheckpointBalls } from "./useCheckpointBalls"
import { useCheckpointSaving } from "./useCheckpointSaving"
import { useCheckpointTuning } from "./useCheckpointTuning"
import { useLostCheckpoint } from "./useLostCheckpoint"

type CheckpointsProps = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  ball: PropPart
  active: boolean
}

export function Checkpoints({ props, shown, ball, active }: CheckpointsProps) {
  const tuning = useCheckpointTuning()
  useCheckpointSaving({
    props,
    shown,
    reach: tuning.reach,
    active,
  })
  useCheckpointBalls({
    props,
    shown,
    ball,
    tuning,
  })
  useLostCheckpoint()
  return null
}
