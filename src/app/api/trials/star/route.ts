import { handlePost, refusal } from "@/trialServer/handlePost"
import { parseStar } from "@/trialServer/parseRequests"
import { trialCourse } from "@/trialServer/trialCourse"
import { noteStar } from "@/trialServer/trialStore"

export const POST = handlePost({
  parse: parseStar,
  async answer(reached) {
    const active = await trialCourse()
    if (!active?.stars.includes(reached.star)) return refusal(400)
    return refusal((await noteStar(reached)) ? 204 : 404)
  },
})
