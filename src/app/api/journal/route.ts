import { after } from "next/server"
import { parseJournal } from "@/analytics/parseJournal"
import { analyticsEnabled, sendToPosthog } from "@/analytics/sendToPosthog"
import { isBot, visitorDetails } from "@/analytics/visitorDetails"
import { isFromThisSite } from "@/requests/sameSite"

const LONGEST_BODY = 100_000

export async function POST(request: Request) {
  const receivedAt = Date.now()
  if (!isFromThisSite(request)) return new Response(null, { status: 403 })
  const body = await request.text()
  if (body.length > LONGEST_BODY) return new Response(null, { status: 413 })
  const page = parseJournal(parseJson(body))
  if (!page) return new Response(null, { status: 400 })

  if (analyticsEnabled() && !isBot(request)) {
    const details = visitorDetails(request)
    after(() => sendToPosthog(page, details, receivedAt))
  }
  return new Response(null, { status: 204 })
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body)
  } catch {
    return null
  }
}
