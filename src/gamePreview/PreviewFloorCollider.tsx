import { ConvexHullCollider, RigidBody } from "@react-three/rapier"
import { useMemo } from "react"
import { verticesIn } from "@/models/meshSurface"
import { partOf } from "@/models/modelPart"
import { useModel } from "@/models/useModel"
import { DISC_COLLIDER_PART, ENVIRONMENT_MODEL } from "@/room/roomModels"

const FIXED = "fixed"

export function PreviewFloorCollider() {
  const { nodes } = useModel(ENVIRONMENT_MODEL)
  const disc = useMemo(
    () => verticesIn(partOf(nodes, ENVIRONMENT_MODEL, DISC_COLLIDER_PART).geometry),
    [nodes],
  )

  return (
    <RigidBody type={FIXED} colliders={false}>
      <ConvexHullCollider args={[disc]} />
    </RigidBody>
  )
}
