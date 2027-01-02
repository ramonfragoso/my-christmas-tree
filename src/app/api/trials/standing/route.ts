import type { StandingAnswer } from "@/timeTrial/trialRequests"
import { handlePost } from "@/trialServer/handlePost"
import { parseStanding } from "@/trialServer/parseRequests"
import { standingOf } from "@/trialServer/trialStore"

export const POST = handlePost({
  parse: parseStanding,
  async answer({ player }) {
    const answer: StandingAnswer = { standing: await standingOf(player) }
    return Response.json(answer)
  },
})
