import { useEffect } from "react"
import type { Prop } from "@/courses/course"
import { propsInGroup } from "./groupMembers"
import { hingeOf } from "./hinge"
import { topplePreviews } from "./topplePreview"
import type { ToppleStart } from "./useTopples"

export function useTopplePreview(
  props: readonly Prop[],
  startTopple: (topple: ToppleStart) => void,
  active: boolean,
) {
  useEffect(() => {
    if (!active) return
    return topplePreviews.listen((action) => {
      const hinge = hingeOf(action.move)
      const members = propsInGroup(props, action.group)
      if (hinge && members.length > 0) startTopple({ members, hinge, preview: true })
    })
  }, [props, startTopple, active])
}
