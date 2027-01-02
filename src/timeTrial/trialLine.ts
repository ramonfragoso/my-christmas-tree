import { TRIALS_PATH } from "./trialRequests"

export type LineAnswer = { status: number; body: unknown }

export type TrialLine = ReturnType<typeof openLine>

const JSON_TYPE = "application/json"

const LONGEST_REQUEST = 20_000

const FIRST_PAUSE = 400

const LONGEST_PAUSE = 4000

const TOO_MANY_REQUESTS = 429

const SERVER_TROUBLE = 500

export function openLine() {
  let closed = false
  let last: Promise<unknown> = Promise.resolve()

  async function deliver(path: string, body: object) {
    for (let pause = FIRST_PAUSE; !closed; pause = Math.min(pause * 2, LONGEST_PAUSE)) {
      const answer = await post(path, body)
      if (answer && isSettled(answer.status)) return answer
      await seconds(pause)
    }
    return null
  }

  return {
    send(path: string, body: object): Promise<LineAnswer | null> {
      const sent = last.then(() => deliver(path, body))
      last = sent
      return sent
    },
    close() {
      closed = true
    },
  }
}

export async function post(path: string, body: object): Promise<LineAnswer | null> {
  try {
    const response = await fetch(`${TRIALS_PATH}/${path}`, {
      method: "POST",
      headers: { "Content-Type": JSON_TYPE },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(LONGEST_REQUEST),
    })
    const text = await response.text()
    return { status: response.status, body: text ? JSON.parse(text) : null }
  } catch {
    return null
  }
}

export function postBeforeLeaving(path: string, body: object) {
  const blob = new Blob([JSON.stringify(body)], { type: JSON_TYPE })
  navigator.sendBeacon(`${TRIALS_PATH}/${path}`, blob)
}

export function succeeded(answer: LineAnswer | null): answer is LineAnswer {
  return answer !== null && answer.status < 300
}

function isSettled(status: number) {
  return status !== TOO_MANY_REQUESTS && status < SERVER_TROUBLE
}

function seconds(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}
