import { useEffect, useState } from "react"
import "@/ui/ui.css"
import "./checkpointBanner.css"
import "./checkpointLamp.css"
import { savedCheckpoint } from "./savedCheckpoint"

const SHOWN_MILLISECONDS = 2600

export function CheckpointBanner() {
  const saved = savedCheckpoint.use()
  const [shown, setShown] = useState<typeof saved>(null)

  useEffect(() => {
    setShown(saved)
    if (!saved) return
    const timer = window.setTimeout(() => setShown(null), SHOWN_MILLISECONDS)
    return () => window.clearTimeout(timer)
  }, [saved])

  return (
    <div className="ui checkpoint-banner" role="status">
      {shown && (
        <div className="checkpoint-tag">
          <span className="checkpoint-lamp" />
          <div>
            <p className="ui-title checkpoint-title">
              {shown.restored ? "Back at your checkpoint!" : "Checkpoint saved!"}
            </p>
            <p className="checkpoint-detail">
              {shown.restored ? "Restart to begin again" : "Fall, and you come back here"}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
