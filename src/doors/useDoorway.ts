import { useMemo } from "react"
import { Vector3 } from "three"
import { nodeOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { ENVIRONMENT_MODEL } from "@/room/roomModels"
import { PANEL_PARTS } from "./doubleDoor"

export function useDoorway() {
  const { nodes } = useModel(ENVIRONMENT_MODEL)

  return useMemo(() => {
    const center = new Vector3()
    for (const name of PANEL_PARTS) center.add(nodeOf(nodes, ENVIRONMENT_MODEL, name).position)
    center.divideScalar(PANEL_PARTS.length)
    return { center, radius: Math.hypot(center.x, center.z) }
  }, [nodes])
}
