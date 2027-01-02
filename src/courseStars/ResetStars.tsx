import { useState } from "react"
import { useGameMode } from "@/gameMode/gameMode"
import { CandyButton } from "@/ui/CandyButton"
import { useCollectedStars } from "./collectedStars"
import { loseStars } from "./loseStars"

export function ResetStars() {
  const collected = useCollectedStars().size
  const [asking, setAsking] = useState(false)
  const trying = useGameMode() === "timeTrial"

  function reset() {
    loseStars()
    setAsking(false)
  }

  if (trying) return null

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
