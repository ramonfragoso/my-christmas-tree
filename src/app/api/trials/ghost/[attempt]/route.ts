import { refusal, whileDatabaseAnswers } from "@/trialServer/handlePost"
import { isAttemptId } from "@/trialServer/parseRequests"
import { readGhost } from "@/trialServer/trialStore"

type GhostRoute = { params: Promise<{ attempt: string }> }

const SHARED = "public, max-age=0, s-maxage=3600"

export async function GET(_request: Request, { params }: GhostRoute) {
  const { attempt } = await params
  if (!isAttemptId(attempt)) return refusal(400)
  return whileDatabaseAnswers(async () => {
    const ghost = await readGhost(attempt)
    if (!ghost) return refusal(404)
    return Response.json(ghost, { headers: { "Cache-Control": SHARED } })
  })
}
