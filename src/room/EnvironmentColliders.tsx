import { ConvexHullCollider, RigidBody, TrimeshCollider } from "@react-three/rapier"
import { CameraWall } from "./CameraWall"
import { useEnvironmentColliderShapes } from "./useEnvironmentColliderShapes"

const FIXED = "fixed"

export function EnvironmentColliders() {
  const { disc, spiral, treeWall } = useEnvironmentColliderShapes()

  return (
    <RigidBody type={FIXED} colliders={false}>
      <ConvexHullCollider args={[disc]} />
      <TrimeshCollider args={[spiral.vertices, spiral.triangles]} />
      <CameraWall {...treeWall} />
    </RigidBody>
  )
}
