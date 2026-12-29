import { ConvexHullCollider, RigidBody, TrimeshCollider } from "@react-three/rapier"
import { useEnvironmentColliderShapes } from "./useEnvironmentColliderShapes"

const FIXED = "fixed"

export function EnvironmentColliders() {
  const { disc, surfaces } = useEnvironmentColliderShapes()

  return (
    <RigidBody type={FIXED} colliders={false}>
      <ConvexHullCollider args={[disc]} />
      {surfaces.map(({ name, vertices, triangles }) => (
        <TrimeshCollider key={name} args={[vertices, triangles]} />
      ))}
    </RigidBody>
  )
}
