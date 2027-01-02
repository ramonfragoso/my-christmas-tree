import type { Splits } from "@/timeTrial/attempt"

export type Arrivals = Readonly<Record<string, number>>

const SHORTER_THAN_SEEN = 5000

const LATEST_START = 10_000

const LATEST_STAR = 45_000

const LONGEST_RANKED = 3 * 60 * 60 * 1000

export function whatIsWrongWithTimes(
  timeMs: number,
  splits: Splits,
  arrivals: Arrivals,
  stars: readonly string[],
): string | null {
  const reached = Object.keys(splits)
  if (reached.length !== stars.length || !stars.every((star) => star in splits)) {
    return "the Stars are not the Course's"
  }
  if (timeMs > LONGEST_RANKED) return "it took too long to be ranked"
  if (Math.max(...Object.values(splits)) !== timeMs) return "the last Star is not at the end"
  for (const star of stars) {
    const seenAt = arrivals[star]
    if (seenAt === undefined) return `Star ${star} was never reported`
    const late = seenAt - splits[star]
    const allowed = splits[star] === timeMs ? SHORTER_THAN_SEEN : LATEST_STAR
    if (late > allowed) return `Star ${star} was reported ${Math.round(late)} ms late`
    if (-late > LATEST_START) return `Star ${star} was reported ${Math.round(-late)} ms early`
  }
  return null
}
