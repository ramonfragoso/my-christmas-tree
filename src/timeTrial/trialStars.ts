import { useMemo } from "react"
import { useChosenCourse } from "@/courses/chosenCourse"

export function useTrialStars() {
  const course = useChosenCourse()
  return useMemo(() => course?.props.flatMap(({ star }) => (star ? [star] : [])) ?? [], [course])
}
