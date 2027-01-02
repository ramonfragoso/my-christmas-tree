import { TRIALS_PATH } from "./trialRequests"

const LONGEST_TRY = 4000

const BETWEEN_TRIES = 500

const READY_PATH = `${TRIALS_PATH}/ready`

export function wakeServer() {
  void isServerReady()
}

export function waitForServer(signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    async function attempt() {
      if (signal.aborted) return resolve(false)
      if (await isServerReady()) return resolve(!signal.aborted)
      window.setTimeout(() => void attempt(), BETWEEN_TRIES)
    }

    void attempt()
  })
}

async function isServerReady() {
  try {
    const response = await fetch(READY_PATH, { signal: AbortSignal.timeout(LONGEST_TRY) })
    return response.ok
  } catch {
    return false
  }
}
