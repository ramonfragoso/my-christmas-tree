import {
  type RapierCollider,
  type RapierRigidBody,
  useAfterPhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useMemo, useRef } from "react"
import { targetRoleOf } from "@/props/targetColliders"
import { targetsHit } from "@/triggers/targetHits"
import type { PlungerBodies } from "./usePlungerGrabbing"

export function useThrownHits(bodies: RefObject<PlungerBodies>) {
  const { world } = useRapier()
  const thrown = useRef(new Set<number>())
  const reportTouches = useMemo(() => {
    let touching = false
    let toucher: RapierCollider
    const noteContact = (manifold: { numContacts: () => number }) => {
      touching ||= manifold.numContacts() > 0
    }
    const reportTarget = (other: RapierCollider) => {
      const target = other.parent()
      if (!target || !targetRoleOf(other)) return
      touching = false
      world.contactPair(toucher, other, noteContact)
      if (touching) targetsHit.emit(target)
    }
    return (body: RapierRigidBody | null) => {
      if (!body) return
      for (let index = 0; index < body.numColliders(); index++) {
        toucher = body.collider(index)
        world.contactPairsWith(toucher, reportTarget)
      }
    }
  }, [world])

  useAfterPhysicsStep(() => {
    for (const index of thrown.current) {
      reportTouches(bodies.current.plungers[index])
      reportTouches(bodies.current.balls[index])
    }
  })

  return thrown
}
