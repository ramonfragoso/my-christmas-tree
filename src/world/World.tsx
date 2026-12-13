import { Plungers } from "@/plungers/Plungers"
import { ChosenCourse } from "@/courses/ChosenCourse"
import { Interact } from "@/interact/Interact"
import { ThrowPath } from "@/throwing/ThrowPath"
import { WorldCanvas } from "./WorldCanvas"

export function World() {
  return (
    <WorldCanvas>
      <ChosenCourse />
      <Plungers />
      <Interact />
      <ThrowPath />
    </WorldCanvas>
  )
}
