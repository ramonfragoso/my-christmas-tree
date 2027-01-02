import { chooseStar } from "@/stars/chosenStar"
import { FIRST_STAR } from "@/stars/starKinds"
import { resetCollectedStars } from "./collectedStars"

export function loseStars() {
  resetCollectedStars()
  chooseStar(FIRST_STAR)
}
