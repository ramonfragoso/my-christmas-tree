import { World } from "@/world/World"
import { PreviewFloorCollider } from "./PreviewFloorCollider"
import { PreviewRoom } from "./PreviewRoom"

export function PreviewWorld() {
  return <World room={<PreviewRoom />} groundColliders={<PreviewFloorCollider />} />
}
