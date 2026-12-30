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
        fivePointSeat: seat("5 Point Star", -0.3),
        sixPointSeat: seat("6 Point Star", -0.12),
        marioSeat: seat("Mario Star", -0.21),
        staryuSeat: seat("Staryu", -0.26),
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
    seats: {
      fivePoint: tuned.fivePointSeat,
      sixPoint: tuned.sixPointSeat,
      mario: tuned.marioSeat,
      staryu: tuned.staryuSeat,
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

function seat(name: string, share: number) {
  return slider(
    share,
    -0.5,
    0.5,
    0.005,
    `Height of the lowest point of the ${name} over the tip of the Star Holder, as a share of its width; negative sinks it onto the spike`,
  )
}

function courseWidth(name: string) {
  return slider(1.2, 0.2, 5, 0.05, `Width of a ${name} in a Course in meters, at scale 1`)
}
