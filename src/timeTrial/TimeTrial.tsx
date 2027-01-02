import { Ghost } from "@/ghosts/Ghost"
import { useLoadedRival } from "@/ghosts/rival"
import { LoadingBoundary } from "@/loading/LoadingBoundary"
import { useAttemptInWorld } from "./useAttemptInWorld"

export function TimeTrial() {
  useAttemptInWorld()
  const rival = useLoadedRival()

  return <LoadingBoundary>{rival && <Ghost key={rival.attempt} rival={rival} />}</LoadingBoundary>
}
