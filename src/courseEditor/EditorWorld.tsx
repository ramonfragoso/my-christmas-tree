import { WorldCanvas } from "@/world/WorldCanvas"
import { EditorScene } from "./EditorScene"

export function EditorWorld() {
  return (
    <WorldCanvas>
      <EditorScene />
    </WorldCanvas>
  )
}
