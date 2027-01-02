import { whileDatabaseAnswers } from "@/trialServer/handlePost"
import { readLeaderboard } from "@/trialServer/trialStore"

export const dynamic = "force-dynamic"

const SHARED = "public, max-age=0, s-maxage=10, stale-while-revalidate=30"

export function GET() {
  return whileDatabaseAnswers(async () =>
    Response.json(await readLeaderboard(), { headers: { "Cache-Control": SHARED } }),
  )
}
