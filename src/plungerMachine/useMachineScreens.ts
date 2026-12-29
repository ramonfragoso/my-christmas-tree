import type { RapierRigidBody } from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { type Object3D, Vector3 } from "three"
import type { InputDevice } from "@/input/inputDevice"
import { type Interactable, OUT_OF_REACH } from "@/interact/interactables"
import { pressTo } from "@/interact/interactPrompt"
import { useInteractable } from "@/interact/useInteractable"
import type { BallKind } from "@/plungers/ballKinds"
import { closeBallPicker, openBallPicker } from "./ballPicker"
import { createMachineCycle, type MachineCycle, startCycle } from "./machineCycle"
import type { MachineModel } from "./machineModel"
import { spits } from "./machineSpits"
import type { PlungerMachineTuning } from "./usePlungerMachineTuning"

type MachineScreens = {
  owners: readonly number[]
  bodies: RefObject<(RapierRigidBody | null)[]>
  shown: RefObject<(Object3D | null)[]>
  cycles: RefObject<MachineCycle[]>
  model: MachineModel
  tuning: PlungerMachineTuning
  front: number
  active: boolean
}

const NO_MACHINE = -1

const ARMS_LENGTH = 0.8

const screenAt = new Vector3()

export function useMachineScreens({
  owners,
  bodies,
  shown,
  cycles,
  model,
  tuning,
  front,
  active,
}: MachineScreens) {
  const nearest = useRef(NO_MACHINE)

  const interactable = useMemo<Interactable>(() => {
    const spit = (machine: number, ballKind: BallKind) => {
      const body = bodies.current[owners[machine]]
      if (!body) return
      const cycle = (cycles.current[machine] ??= createMachineCycle())
      startCycle(cycle)
      spits.emit({
        ballKind,
        machine: body,
        cycle,
        model,
        front,
        tuning,
      })
    }

    return {
      carrying: () => false,
      gapFrom(center) {
        nearest.current = NO_MACHINE
        if (!active) return OUT_OF_REACH
        let closest = OUT_OF_REACH
        owners.forEach((propIndex, machine) => {
          const object = shown.current[propIndex]
          if (!object || cycles.current[machine]?.running) return
          object.localToWorld(screenAt.copy(model.screen.center))
          const gap = screenAt.distanceTo(center) - ARMS_LENGTH
          if (gap > tuning.reach || gap >= closest) return
          closest = gap
          nearest.current = machine
        })
        return closest
      },
      prompt: (device: InputDevice) => pressTo(device, "choose a Ball"),
      interact() {
        const machine = nearest.current
        if (machine !== NO_MACHINE) openBallPicker((ballKind) => spit(machine, ballKind))
      },
    }
  }, [owners, bodies, shown, cycles, model, tuning, front, active])
  useInteractable(interactable)

  useEffect(() => closeBallPicker, [])
}
