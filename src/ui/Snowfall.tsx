import type { CSSProperties } from "react"
import "./ui.css"

const LAYERS = [
  layer(260, 26, 0.55, [
    [30, 40, 2],
    [120, 90, 1.6],
    [210, 150, 2.2],
    [70, 200, 1.8],
    [180, 235, 1.5],
  ]),
  layer(380, 19, 0.8, [
    [60, 60, 3.4],
    [250, 130, 2.8],
    [150, 260, 3.8],
    [330, 330, 3],
  ]),
  layer(560, 13, 0.95, [
    [120, 110, 5.5],
    [420, 260, 4.6],
    [240, 470, 6],
  ]),
]

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden>
      {LAYERS.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  )
}

function layer(
  tile: number,
  seconds: number,
  opacity: number,
  flakes: readonly [number, number, number][],
) {
  const circles = flakes
    .map(([x, y, radius]) => `<circle cx='${x}' cy='${y}' r='${radius}' fill='white'/>`)
    .join("")
  const picture = `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'>${circles}</svg>`
  return {
    "--tile": `${tile}px`,
    "--fall": `${seconds}s`,
    "--flakes": `url("data:image/svg+xml,${encodeURIComponent(picture)}")`,
    opacity,
  } as CSSProperties
}
