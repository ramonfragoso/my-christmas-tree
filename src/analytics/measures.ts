const TENTHS = 10

export const MILLISECONDS = 1000

export function rounded(value: number) {
  return Math.round(value * TENTHS) / TENTHS
}

export function secondsSince(start: number) {
  return rounded((performance.now() - start) / MILLISECONDS)
}
