import { ConvexHullCollider, RigidBody, TrimeshCollider } from "@react-three/rapier"
import { LEVEL_GROUPS } from "@/world/sceneQueries"
import type { LevelPlacement } from "./levelStack"
import type { TreeLayout } from "./treeLayout"
import { useTreeColliderShapes } from "./useTreeColliderShapes"

const FIXED = "fixed"

type TreeCollidersProps = { placements: readonly LevelPlacement[]; layout: TreeLayout }

export function TreeColliders({ placements, layout }: TreeCollidersProps) {
  const { key, surface, holder } = useTreeColliderShapes(placements, layout)

  return (
    <RigidBody type={FIXED} colliders={false}>
      <TrimeshCollider
        key={`${key}:surface`}
        args={[surface.vertices, surface.triangles]}
        collisionGroups={LEVEL_GROUPS}
      />
      <ConvexHullCollider key={`${key}:holder`} args={[holder]} />
    </RigidBody>
  )
}
