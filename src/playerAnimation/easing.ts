export function easeToward(current: number, target: number, seconds: number, elapsed: number) {
  if (seconds <= 0) return target
  return current + (target - current) * (1 - Math.exp(-elapsed / seconds))
}
