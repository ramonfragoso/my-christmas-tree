import type { RapierRigidBody } from "@react-three/rapier"
import { eventChannel } from "@/events/eventChannel"

export const targetsHit = eventChannel<RapierRigidBody>()
