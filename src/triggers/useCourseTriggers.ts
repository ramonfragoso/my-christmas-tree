import type { RapierRigidBody } from "@react-three/rapier"
import { type RefObject, useEffect } from "react"
import type { Prop, Trigger } from "@/courses/course"
import { propsInGroup, targetsInGroup } from "./groupMembers"
import { hingeOf } from "./hinge"
import { triggerFired } from "./triggerFired"
import { targetsHit } from "./targetHits"
import type { ToppleStart } from "./useTopples"

type CourseTriggers = {
  triggers: readonly Trigger[]
  props: readonly Prop[]
  bodies: RefObject<(RapierRigidBody | null)[]>
  startTopple: (topple: ToppleStart) => void
  active: boolean
}

export function useCourseTriggers({
  triggers,
  props,
  bodies,
  startTopple,
  active,
}: CourseTriggers) {
  useEffect(() => {
    if (!active || triggers.length === 0) return
    const counted = new Set<number>()
    const fired = new Set<number>()

    function fire(trigger: Trigger) {
      const hinge = hingeOf(trigger.then.move)
      const members = propsInGroup(props, trigger.then.group)
      if (hinge && members.length > 0) startTopple({ members, hinge, preview: false })
    }

    return targetsHit.listen((body) => {
      const index = bodies.current.findIndex((each) => each?.handle === body.handle)
      if (index === -1 || counted.has(index)) return
      counted.add(index)
      triggers.forEach((trigger, number) => {
        if (fired.has(number) || !isMet(trigger, props, counted)) return
        fired.add(number)
        fire(trigger)
        triggerFired.emit(trigger)
      })
    })
  }, [triggers, props, bodies, startTopple, active])
}

function isMet({ when }: Trigger, props: readonly Prop[], counted: ReadonlySet<number>) {
  const targets = targetsInGroup(props, when.group)
  return targets.length > 0 && targets.every((index) => counted.has(index))
}
