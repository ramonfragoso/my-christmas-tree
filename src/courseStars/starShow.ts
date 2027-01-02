import { eventChannel } from "@/events/eventChannel"
import { valueStore } from "@/events/valueStore"
import type { StarTally } from "./starTally"

export type StarBannerContent = Pick<StarTally, "found" | "total">

export const starCaught = eventChannel<string>()

const runningStore = valueStore(false)

const bannerStore = valueStore<StarBannerContent | null>(null)

export const starShowRunning = runningStore.get

export const useStarShowRunning = runningStore.use

export const setStarShowRunning = runningStore.set

export const useStarBanner = bannerStore.use

export const showStarBanner = bannerStore.set

export function hideStarBanner() {
  bannerStore.set(null)
}
