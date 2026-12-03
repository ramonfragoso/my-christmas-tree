import { Balls } from "@/balls/Balls"
import { ChosenCourse } from "@/courses/ChosenCourse"
import { Interact } from "@/interact/Interact"
import { ThrowPath } from "@/throwing/ThrowPath"
import { WorldCanvas } from "./WorldCanvas"

export function World() {
  return (
    <WorldCanvas>
      <ChosenCourse />
      <Balls />
      <Interact />
      <ThrowPath />
    </WorldCanvas>
  )
}
