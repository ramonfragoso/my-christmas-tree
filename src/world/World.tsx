import { PlayTracking } from "@/analytics/PlayTracking"
import { AutomaticGraphics } from "@/autoGraphics/AutomaticGraphics"
import { ChosenCourse } from "@/courses/ChosenCourse"
import { useChosenCourse, useCourseRound } from "@/courses/chosenCourse"
import { Entrance } from "@/entrance/Entrance"
import { Interact } from "@/interact/Interact"
import { Jukebox } from "@/jukebox/Jukebox"
import { Plungers } from "@/plungers/Plungers"
import { ThrowPath } from "@/throwing/ThrowPath"
import { TimeTrial } from "@/timeTrial/TimeTrial"
import { TitleShot } from "@/titleScreen/TitleShot"
import { TouchPad } from "@/touch/TouchPad"
import { WorldCanvas } from "./WorldCanvas"

export function World() {
  const course = useChosenCourse()
  const round = useCourseRound()

  return (
    <WorldCanvas>
      <ChosenCourse />
      <Plungers key={`plungers ${round}`} props={course?.props} />
      <Interact />
      <Entrance key={`entrance ${round}`} />
      <Jukebox />
      <ThrowPath />
      <TouchPad />
      <TitleShot />
      <AutomaticGraphics />
      <TimeTrial />
      <PlayTracking />
    </WorldCanvas>
  )
}
