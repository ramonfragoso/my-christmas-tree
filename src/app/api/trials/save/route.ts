import { cleanName } from "@/leaderboard/playerName"
import type { StandingAnswer } from "@/timeTrial/trialRequests"
import { handlePost, refusal } from "@/trialServer/handlePost"
import { parseSave } from "@/trialServer/parseRequests"
import { isRude } from "@/trialServer/rudeNames"
import { saveEntry, standingOf } from "@/trialServer/trialStore"

const NAME_REFUSED = 422

export const POST = handlePost({
  parse: parseSave,
  async answer({ attempt, player, name: sent }) {
    const name = cleanName(sent)
    if (!name || isRude(name)) return refusal(NAME_REFUSED)
    if (!(await saveEntry(attempt, player, name))) return refusal(404)
    const answer: StandingAnswer = { standing: await standingOf(player) }
    return Response.json(answer)
  },
})
