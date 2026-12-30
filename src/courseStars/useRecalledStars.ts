import { useEffect } from "react"
import { recallChosenStar } from "@/stars/chosenStar"
import { recallCollectedStars } from "./collectedStars"

export function useRecalledStars() {
  useEffect(() => {
    recallCollectedStars()
    recallChosenStar()
  }, [])
}
