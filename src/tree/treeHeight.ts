import { valueStore } from "@/events/valueStore"

const treeHeight = valueStore(0)

export function useTreeHeight() {
  return treeHeight.use()
}

export function setTreeHeight(height: number) {
  treeHeight.set(height)
}
