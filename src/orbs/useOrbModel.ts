import { useMemo } from "react"
import { type ModelPart, partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { fogWithRoom } from "@/roomFog/roomFog"
import { CHAIN_PARTS, ORB_KINDS, ORB_MODEL, type OrbKind, ORBS } from "./orbs"

export type OrbParts = { orbs: Record<OrbKind, ModelPart>; chain: ModelPart[] }

export function useOrbModel(): OrbParts {
  const { nodes } = useModel(ORB_MODEL)

  return useMemo(() => {
    const orbs = Object.fromEntries(
      ORB_KINDS.map((kind) => {
        const part = partOf(nodes, ORB_MODEL, ORBS[kind].part)
        fogWithRoom(fadeNearCamera(part.material))
        return [kind, part]
      }),
    ) as Record<OrbKind, ModelPart>
    const chain = CHAIN_PARTS.map((name) => partOf(nodes, ORB_MODEL, name))
    return { orbs, chain }
  }, [nodes])
}
