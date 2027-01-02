import { handlePost } from "@/trialServer/handlePost"
import { parseAbandon } from "@/trialServer/parseRequests"
import { abandonAttempt } from "@/trialServer/trialStore"

export const POST = handlePost({
  parse: parseAbandon,
  async answer({ attempt, player }) {
    await abandonAttempt(attempt, player)
    return new Response(null, { status: 204 })
  },
})
