import { fromBase64 } from "@/ghosts/base64"
import { readTrail } from "@/ghosts/trail"
import type { FinishAnswer, FinishRequest } from "@/timeTrial/trialRequests"
import type { Arrivals } from "@/trialServer/checkTimes"
import { whatIsWrongWithTimes } from "@/trialServer/checkTimes"
import { whatIsWrongWith } from "@/trialServer/checkTrail"
import { handlePost, refusal } from "@/trialServer/handlePost"
import { parseFinish } from "@/trialServer/parseRequests"
import { trialCourse, type TrialCourse } from "@/trialServer/trialCourse"
import { abandonAttempt, finishAttempt, openAttempt, standingOf } from "@/trialServer/trialStore"

const LONGEST_FINISH = 1_500_000

export const POST = handlePost({
  parse: parseFinish,
  longestBody: LONGEST_FINISH,
  async answer(finish) {
    const { attempt, player } = finish
    const [active, open] = await Promise.all([trialCourse(), openAttempt(attempt, player)])
    if (!active || !open) return refusal(404)
    if (!open.finished) {
      const wrong = whatIsWrong(finish, active, open.arrivals)
      if (wrong) {
        // eslint-disable-next-line no-console
        console.warn(`Attempt ${attempt} was not ranked: ${wrong}`)
        await abandonAttempt(attempt, player)
        return answerWith({ verified: false, standing: null })
      }
      await finishAttempt(finish)
    }
    return answerWith({ verified: true, standing: await standingOf(player) })
  },
})

function whatIsWrong(
  { timeMs, splits, trail }: FinishRequest,
  { course, stars }: TrialCourse,
  arrivals: Arrivals,
) {
  const wrongTimes = whatIsWrongWithTimes(timeMs, splits, arrivals, stars)
  if (wrongTimes) return wrongTimes
  const followed = trailIn(trail)
  return followed ? whatIsWrongWith(followed, timeMs, splits, course) : "the trail is unreadable"
}

function trailIn(text: string) {
  try {
    return readTrail(fromBase64(text))
  } catch {
    return null
  }
}

function answerWith(answer: FinishAnswer) {
  return Response.json(answer)
}
