import { useState } from "react"
import { chooseStar } from "@/stars/chosenStar"
import { FIRST_STAR } from "@/stars/starKinds"
import { CandyButton } from "@/ui/CandyButton"
import { resetCollectedStars, useCollectedStars } from "./collectedStars"

export function ResetStars() {
  const collected = useCollectedStars().size
  const [asking, setAsking] = useState(false)

  function reset() {
    resetCollectedStars()
    chooseStar(FIRST_STAR)
    setAsking(false)
  }

  return (
    <div className="row">
      <span>
        <span className="row-name">{asking ? "Lose every Star you found?" : "Stars"}</span>
        <span className="row-note">
          {collected === 0 ? "None collected yet" : `${collected} collected and saved`}
        </span>
      </span>
      {asking ? (
        <span className="segments">
          <CandyButton tone="green" sound="uiBack" onClick={() => setAsking(false)}>
            Keep
          </CandyButton>
          <CandyButton sound="uiConfirm" onClick={reset}>
            Reset
          </CandyButton>
        </span>
      ) : (
        <CandyButton disabled={collected === 0} onClick={() => setAsking(true)}>
          Reset Stars
        </CandyButton>
      )}
    </div>
  )
}
