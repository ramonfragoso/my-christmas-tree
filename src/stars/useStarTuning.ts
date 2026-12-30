import { folder } from "leva"
import { slider } from "@/debug/slider"
import { leaveUnsaved } from "@/tuning/unsavedTuning"
import { useTuningControls } from "@/tuning/useTuningControls"
import type { StarKind } from "./starKinds"

export const CHOOSE_ANYWHERE = "Stars.chooseAnywhere"

leaveUnsaved(CHOOSE_ANYWHERE)

type PerKind = Record<StarKind, number>

export function useStarTuning() {
  const tuned = useTuningControls(
    "Stars",
    {
      chooseAnywhere: {
        value: false,
        hint: "Opens the Star Panel from wherever the Player is, with every Star to choose from",
      },
      "On the Tree": folder({
        fivePointTree: treeWidth("5 Point Star"),
        sixPointTree: treeWidth("6 Point Star"),
        marioTree: treeWidth("Mario Star"),
        staryuTree: treeWidth("Staryu"),
        treeSpin: slider(0.3, 0, 3, 0.05, "Radians per second the Star turns on the Tree"),
      }),
      "In a Course": folder({
        fivePointCourse: courseWidth("5 Point Star"),
        sixPointCourse: courseWidth("6 Point Star"),
        marioCourse: courseWidth("Mario Star"),
        staryuCourse: courseWidth("Staryu"),
        courseSpin: slider(1.1, 0, 6, 0.05, "Radians per second a Course Star turns"),
        bob: slider(0.07, 0, 0.5, 0.01, "Meters a Course Star floats up and down"),
      }),
    },
    { collapsed: true },
  )

  return {
    chooseAnywhere: tuned.chooseAnywhere,
    treeSpin: tuned.treeSpin,
    courseSpin: tuned.courseSpin,
    bob: tuned.bob,
    treeWidths: {
      fivePoint: tuned.fivePointTree,
      sixPoint: tuned.sixPointTree,
      mario: tuned.marioTree,
      staryu: tuned.staryuTree,
    } satisfies PerKind,
    courseWidths: {
      fivePoint: tuned.fivePointCourse,
      sixPoint: tuned.sixPointCourse,
      mario: tuned.marioCourse,
      staryu: tuned.staryuCourse,
    } satisfies PerKind,
  }
}

export type StarTuning = ReturnType<typeof useStarTuning>

function treeWidth(name: string) {
  return slider(5, 0.5, 15, 0.1, `Width of the ${name} on the Tree in meters`)
}

function courseWidth(name: string) {
  return slider(1.2, 0.2, 5, 0.05, `Width of a ${name} in a Course in meters, at scale 1`)
}
