import { eventChannel } from "@/events/eventChannel"

export type RoundLeft = "restart" | "title"

export type RoundOpening = "behindCurtain" | "atOnce"

export const roundBegan = eventChannel<RoundOpening>()

export const roundLeft = eventChannel<RoundLeft>()
