import { useRef } from "react"
import { BAR_COUNT, useMusicBars } from "./useMusicBars"

export function MusicBars() {
  const bars = useRef<HTMLDivElement>(null)
  useMusicBars(bars)

  return (
    <div ref={bars} className="well music-bars" aria-hidden>
      {Array.from({ length: BAR_COUNT }, (_, bar) => (
        <i key={bar} />
      ))}
    </div>
  )
}
