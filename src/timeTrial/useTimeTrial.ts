import { useEffect } from "react"
import { bringStarsBack, setStarsAside } from "@/courseStars/collectedStars"
import { starCaught } from "@/courseStars/starShow"
import { starTally } from "@/courseStars/starTally"
import { roundBegan, roundLeft } from "@/gameFlow/roundEvents"
import { isTimeTrial } from "@/gameMode/gameMode"
import { chooseRival } from "@/ghosts/rival"
import { leaveAttempt, prepareAttempt, reachStar } from "./attempt"
import { dropAttempt, reportAttempts } from "./attemptReports"

export function useTimeTrial(courseVersion: string) {
  useEffect(() => reportAttempts(courseVersion), [courseVersion])

  useEffect(() => {
    const stops = [
      roundBegan.listen((opening) => {
        if (!isTimeTrial()) return
        setStarsAside()
        prepareAttempt(opening === "behindCurtain")
      }),
      roundLeft.listen((leftBy) => {
        if (!isTimeTrial()) return
        dropAttempt()
        if (leftBy !== "title") return
        leaveAttempt()
        bringStarsBack()
        chooseRival(null)
      }),
      starCaught.listen((star) => {
        if (isTimeTrial()) reachStar(star, starTally()?.total ?? Infinity)
      }),
    ]
    window.addEventListener("pagehide", dropAttempt)
    return () => {
      stops.forEach((stop) => stop())
      window.removeEventListener("pagehide", dropAttempt)
    }
  }, [])
}
