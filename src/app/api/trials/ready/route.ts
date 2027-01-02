import { refusal, whileDatabaseAnswers } from "@/trialServer/handlePost"
import { trialCourse } from "@/trialServer/trialCourse"
import { wakeDatabase } from "@/trialServer/trialStore"

export const dynamic = "force-dynamic"

const SHARED_FOR_SECONDS = 5

export function GET() {
  return whileDatabaseAnswers(async () => {
    const [course] = await Promise.all([trialCourse(), wakeDatabase()])
    if (!course) return refusal(404)
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": `public, max-age=0, s-maxage=${SHARED_FOR_SECONDS}` },
    })
  })
}
