import { useMemo } from "react"
import { partOf } from "./modelPart"
import { useModel } from "./useModel"

export function useModelPart(url: string, name: string) {
  const { nodes } = useModel(url)
  return useMemo(() => partOf(nodes, url, name), [nodes, url, name])
}
