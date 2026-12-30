import { useThree } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { MathUtils, type Object3D, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { interactTo } from "@/interact/interactPrompt"
import { useInteractable } from "@/interact/useInteractable"
import { playerSpot } from "@/player/playerSpot"
import { preloadSounds } from "@/sound/audioEngine"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { currentSpawn, moveSpawn, type Respawn, savedCheckpoint } from "./savedCheckpoint"

type CheckpointSaving = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  reach: number
  active: boolean
}

const SAVE = interactTo("Save checkpoint")

const NO_CHECKPOINT = -1

const HEIGHT_REACH = 1.6

const POLE_RADIUS = 0.3

const RESPAWN_LIFT = 0.1

const poleAt = new Vector3()

const gaze = new Vector3()

export function useCheckpointSaving({ props, shown, reach, active }: CheckpointSaving) {
  const camera = useThree((state) => state.camera)
  const nearest = useRef(NO_CHECKPOINT)

  const interactable = useMemo<Interactable>(
    () => ({
      carrying: () => false,
      gapFrom(center) {
        nearest.current = NO_CHECKPOINT
        if (!active || !playerSpot.grounded) return OUT_OF_REACH
        let closest = OUT_OF_REACH
        props.forEach((prop, index) => {
          const object = shown.current[index]
          if (prop.kind !== "checkpoint" || !object) return
          if (savedCheckpoint.get()?.index === index) return
          object.getWorldPosition(poleAt)
          if (Math.abs(center.y - poleAt.y) > HEIGHT_REACH * prop.scale) return
          const sideways = Math.hypot(center.x - poleAt.x, center.z - poleAt.z)
          const gap = Math.max(sideways - POLE_RADIUS * prop.scale, 0)
          if (gap > reach || gap >= closest) return
          closest = gap
          nearest.current = index
        })
        return closest
      },
      prompt: () => SAVE,
      interact() {
        if (nearest.current === NO_CHECKPOINT) return
        const respawn = respawnHere(camera.getWorldDirection(gaze))
        const courseSpawn = savedCheckpoint.get()?.courseSpawn ?? currentSpawn()
        moveSpawn(respawn)
        savedCheckpoint.set({ index: nearest.current, respawn, courseSpawn })
        playInterfaceSound("uiJingle")
      },
    }),
    [props, shown, reach, active, camera],
  )
  useInteractable(interactable)

  useEffect(() => preloadSounds(["uiJingle"]), [])

  useEffect(() => () => savedCheckpoint.set(null), [])
}

function respawnHere(facing: Vector3): Respawn {
  const { x, y, z } = playerSpot.feet
  const yaw = MathUtils.radToDeg(Math.atan2(-facing.x, -facing.z))
  return { feet: [x, y + RESPAWN_LIFT, z], yaw }
}
