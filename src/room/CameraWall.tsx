import { TrimeshCollider, type TrimeshColliderProps } from "@react-three/rapier"
import { CAMERA_WALL_GROUPS } from "@/world/sceneQueries"

const TOUCHES_NOTHING = 0 as TrimeshColliderProps["activeCollisionTypes"]

type CameraWallProps = { vertices: Float32Array; triangles: Uint32Array }

export function CameraWall({ vertices, triangles }: CameraWallProps) {
  return (
    <TrimeshCollider
      args={[vertices, triangles]}
      sensor
      activeCollisionTypes={TOUCHES_NOTHING}
      collisionGroups={CAMERA_WALL_GROUPS}
    />
  )
}
