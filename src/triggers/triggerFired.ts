import type { Trigger } from "@/courses/course"
import { eventChannel } from "@/events/eventChannel"

export const triggerFired = eventChannel<Trigger>()
