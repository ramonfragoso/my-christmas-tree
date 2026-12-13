import { Plungers } from "@/plungers/Plungers"
import { ChosenCourse } from "@/courses/ChosenCourse"
import { Interact } from "@/interact/Interact"
import { ThrowPath } from "@/throwing/ThrowPath"
import { type SceneGround, WorldCanvas } from "./WorldCanvas"

export function World(ground: SceneGround) {
  return (
    <WorldCanvas {...ground}>
      <ChosenCourse />
      <Plungers />
      <Interact />
      <ThrowPath />
    </WorldCanvas>
  )
}
