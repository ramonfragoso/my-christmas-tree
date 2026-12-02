import { valueStore } from "@/events/valueStore"

export const FEWEST_LEVELS = 3

const levelCount = valueStore(FEWEST_LEVELS)

export function useLevelCount() {
  return levelCount.use()
}

export function addLevel() {
  levelCount.set(levelCount.get() + 1)
}

export function removeLevel() {
  levelCount.set(Math.max(FEWEST_LEVELS, levelCount.get() - 1))
}
