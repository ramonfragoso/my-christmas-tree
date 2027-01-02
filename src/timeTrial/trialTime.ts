const MILLISECONDS_PER_HUNDREDTH = 10

const HUNDREDTHS_PER_SECOND = 100

const SECONDS_PER_MINUTE = 60

export const NO_TIME_YET = "--:--:--"

export function formatTime(milliseconds: number) {
  const hundredths = Math.floor(Math.max(milliseconds, 0) / MILLISECONDS_PER_HUNDREDTH)
  const seconds = Math.floor(hundredths / HUNDREDTHS_PER_SECOND)
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE)
  return [minutes, seconds % SECONDS_PER_MINUTE, hundredths % HUNDREDTHS_PER_SECOND]
    .map((part) => `${part}`.padStart(2, "0"))
    .join(":")
}
