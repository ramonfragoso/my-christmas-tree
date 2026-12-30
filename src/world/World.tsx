import { PlayTracking } from "@/analytics/PlayTracking"
import { ChosenCourse } from "@/courses/ChosenCourse"
import { useChosenCourse } from "@/courses/chosenCourse"
import { Entrance } from "@/entrance/Entrance"
import { Plungers } from "@/plungers/Plungers"
import { Interact } from "@/interact/Interact"
import { ThrowPath } from "@/throwing/ThrowPath"
import { TouchPad } from "@/touch/TouchPad"
import { WorldCanvas } from "./WorldCanvas"

const NO_COURSE = ""

export function World() {
  const course = useChosenCourse()

  return (
    <WorldCanvas>
      <ChosenCourse />
      <Plungers key={course?.name ?? NO_COURSE} props={course?.props} />
      <Interact />
      <Entrance key={`entrance ${course?.name}`} />
      <ThrowPath />
      <TouchPad />
      <PlayTracking />
    </WorldCanvas>
  )
}
