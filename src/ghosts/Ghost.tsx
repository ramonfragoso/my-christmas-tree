import { type FaceTuning, useSharedFaceTuning } from "@/animeFace/faceTuning"
import type { PlayerSkin } from "@/skin/PlayerSkin"
import { useSharedSkin } from "@/skin/sharedSkin"
import type { LoadedRival } from "./rival"
import { useGhost } from "./useGhost"

export function Ghost({ rival }: { rival: LoadedRival }) {
  const face = useSharedFaceTuning()
  const skin = useSharedSkin()
  return face && skin ? <ShownGhost rival={rival} face={face} skin={skin} /> : null
}

export type ShownGhostProps = { rival: LoadedRival; face: FaceTuning; skin: PlayerSkin }

function ShownGhost(ghost: ShownGhostProps) {
  const { place, model, tag } = useGhost(ghost)

  return (
    <>
      <group ref={place}>
        <primitive object={model} />
      </group>
      <primitive object={tag} />
    </>
  )
}
