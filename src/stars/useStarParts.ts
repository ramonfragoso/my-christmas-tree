import { useMemo } from "react"
import { useModel } from "@/models/useModel"
import { STAR_MODEL, starPartsOf } from "./stars"
import { measureStars } from "./starSizes"

export function useStarParts() {
  const { nodes } = useModel(STAR_MODEL)

  return useMemo(() => {
    const parts = starPartsOf(nodes)
    measureStars(parts)
    return parts
  }, [nodes])
}
