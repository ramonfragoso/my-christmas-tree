import { handlePost, refusal } from "@/trialServer/handlePost"
import { parseBegin } from "@/trialServer/parseRequests"
import { trialCourse } from "@/trialServer/trialCourse"
import { beginAttempt, isBanned } from "@/trialServer/trialStore"

export const POST = handlePost({
  parse: parseBegin,
  async answer(begin, address) {
    const active = await trialCourse()
    if (active?.version !== begin.courseVersion) return refusal(409)
    if (await isBanned(begin.player, address)) return refusal(403)
    await beginAttempt(begin, active.version, address)
    return new Response(null, { status: 204 })
  },
})
