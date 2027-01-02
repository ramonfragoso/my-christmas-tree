import { useEffect, useRef } from "react"
import { elapsedMs, useAttempt } from "./attempt"
import { formatTime } from "./trialTime"
import "@/ui/ui.css"
import "./timeTrial.css"

const STARTING_TEXT = formatTime(0)

export function TrialClock() {
  const { phase, offline } = useAttempt()
  const clock = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const shown = [...STARTING_TEXT]

    function show() {
      frame = requestAnimationFrame(show)
      const cells = clock.current?.children
      const text = formatTime(elapsedMs())
      if (!cells) return
      if (text.length !== cells.length) {
        clock.current!.replaceChildren(...[...text].map(cellFor))
        shown.splice(0, shown.length, ...text)
        return
      }
      for (let index = 0; index < text.length; index++) {
        if (shown[index] === text[index]) continue
        shown[index] = text[index]
        cells[index].textContent = text[index]
      }
    }

    frame = requestAnimationFrame(show)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="ui trial-top">
      <div ref={clock} className="trial-clock" role="timer" data-phase={phase}>
        {[...STARTING_TEXT].map((character, index) => (
          <span key={index} data-separator={character === ":" || undefined}>
            {character}
          </span>
        ))}
      </div>
      {phase === "ready" && <p className="trial-note">Move to start</p>}
      {offline && <p className="trial-note">Offline, not ranked</p>}
    </div>
  )
}

function cellFor(character: string) {
  const cell = document.createElement("span")
  cell.textContent = character
  if (character === ":") cell.dataset.separator = "true"
  return cell
}
