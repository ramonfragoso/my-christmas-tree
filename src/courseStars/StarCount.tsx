import { usePanelOpen } from "@/input/openPanel"
import { StarIcon } from "@/ui/StarIcon"
import { useStarBanner, useStarShowRunning } from "./starShow"
import { allFound, useStarTally } from "./starTally"
import "@/ui/ui.css"
import "./courseStars.css"

export function StarCount({ besideTools = false }: { besideTools?: boolean }) {
  const tally = useStarTally()
  const panelOpen = usePanelOpen()
  const showRunning = useStarShowRunning()
  const banner = useStarBanner()
  if (!tally) return null

  return (
    <div
      className="ui star-count"
      data-hidden={panelOpen || showRunning || banner !== null}
      data-complete={allFound(tally)}
      data-beside-tools={besideTools}
      aria-label={`${tally.found} of ${tally.total} Stars`}
    >
      <StarIcon />
      <span>
        {tally.found}/{tally.total}
      </span>
    </div>
  )
}
