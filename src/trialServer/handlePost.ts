import { isFromThisSite } from "@/requests/sameSite"
import { addressMark } from "./address"
import { countRequest } from "./trialStore"

type Handling<Sent> = {
  parse: (value: unknown) => Sent | null
  longestBody?: number
  answer: (sent: Sent, address: string) => Promise<Response>
}

const LONGEST_SMALL_BODY = 2000

const REQUESTS_PER_MINUTE = 120

export function handlePost<Sent>({
  parse,
  longestBody = LONGEST_SMALL_BODY,
  answer,
}: Handling<Sent>) {
  return async function POST(request: Request) {
    if (!isFromThisSite(request)) return refusal(403)
    if (Number(request.headers.get("content-length") ?? 0) > longestBody) return refusal(413)
    const body = await request.text()
    if (body.length > longestBody) return refusal(413)
    const sent = parse(parsedJson(body))
    if (!sent) return refusal(400)
    const address = addressMark(request)
    return whileDatabaseAnswers(async () => {
      if ((await countRequest(address)) > REQUESTS_PER_MINUTE) return refusal(429)
      return answer(sent, address)
    })
  }
}

export async function whileDatabaseAnswers(answer: () => Promise<Response>) {
  try {
    return await answer()
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Time Trial request failed:", error instanceof Error ? error.message : error)
    return refusal(503)
  }
}

export function refusal(status: number) {
  return new Response(null, { status })
}

function parsedJson(body: string): unknown {
  try {
    return JSON.parse(body)
  } catch {
    return null
  }
}
