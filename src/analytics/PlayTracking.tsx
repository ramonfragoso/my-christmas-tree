import { useCourseTracking } from "./useCourseTracking"
import { useFrameRateTracking } from "./useFrameRateTracking"
import { usePlayTracking } from "./usePlayTracking"

export function PlayTracking() {
  useCourseTracking()
  usePlayTracking()
  useFrameRateTracking()
  return null
}
