import type { Action } from "@/courses/course"
import { eventChannel } from "@/events/eventChannel"

export const topplePreviews = eventChannel<Action>()
