import { Environment } from "@/room/Environment"
import { RoofShadow } from "@/room/RoofShadow"
import { Trunk } from "@/room/Trunk"
import {
  PREVIEW_GROUND_PARTS,
  PREVIEW_TREE_FLOOR_PARTS,
  TREE_FLOOR_POSITION,
  TREE_FLOOR_SCALE,
} from "./previewGround"

export function PreviewRoom() {
  return (
    <group name="room">
      <Environment partNames={PREVIEW_GROUND_PARTS} />
      <group position={TREE_FLOOR_POSITION} scale={TREE_FLOOR_SCALE}>
        <Environment partNames={PREVIEW_TREE_FLOOR_PARTS} />
      </group>
      <RoofShadow />
      <Trunk />
    </group>
  )
}
