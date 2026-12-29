import { valueStore } from "@/events/valueStore"

const namingStore = valueStore<string | null>(null)

export const useGroupBeingNamed = namingStore.use

export const nameGroup = namingStore.set
