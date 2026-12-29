import { useMemo } from "react"
import { useModel } from "@/models/useModel"
import { PROPS_MODEL } from "@/props/propModels"
import { machineModelOf } from "./machineModel"

export function useMachineModel() {
  const { nodes } = useModel(PROPS_MODEL)
  return useMemo(() => machineModelOf(nodes), [nodes])
}
