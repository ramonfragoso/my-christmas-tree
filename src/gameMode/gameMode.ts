import { valueStore } from "@/events/valueStore"

export type GameMode = "decorate" | "timeTrial"

const store = valueStore<GameMode>("decorate")

export const gameMode = store.get

export const useGameMode = store.use

export const setGameMode = store.set

export function isTimeTrial() {
  return store.get() === "timeTrial"
}
