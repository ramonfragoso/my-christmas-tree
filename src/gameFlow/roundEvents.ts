import { eventChannel } from "@/events/eventChannel"

export type RoundLeft = "restart" | "title"

export const roundBegan = eventChannel<void>()

export const roundLeft = eventChannel<RoundLeft>()
