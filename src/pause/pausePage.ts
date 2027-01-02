import { valueStore } from "@/events/valueStore"

export type PausePage = "choices" | "options" | "restart"

const store = valueStore<PausePage>("choices")

export const pausePage = store.get

export const usePausePage = store.use

export const showPausePage = store.set
