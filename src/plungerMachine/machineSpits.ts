import type { RapierRigidBody } from "@react-three/rapier"
import { eventChannel } from "@/events/eventChannel"
import type { BallKind } from "@/plungers/ballKinds"
import type { MachineCycle } from "./machineCycle"
import type { MachineModel } from "./machineModel"
import type { PlungerMachineTuning } from "./usePlungerMachineTuning"

export type Spit = {
  ballKind: BallKind
  machine: RapierRigidBody
  cycle: MachineCycle
  model: MachineModel
  front: number
  tuning: PlungerMachineTuning
}

export const spits = eventChannel<Spit>()
