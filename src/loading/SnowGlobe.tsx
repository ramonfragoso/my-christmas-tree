import { type CSSProperties, useRef } from "react"
import { GLOBE } from "./globeSnow"
import { useGlobeSnow } from "./useGlobeSnow"

const TREE_LEVELS = [
  {
    top: 176,
    bottom: 262,
    half: 82,
    lobes: 6,
  },
  {
    top: 138,
    bottom: 214,
    half: 66,
    lobes: 5,
  },
  {
    top: 104,
    bottom: 168,
    half: 50,
    lobes: 4,
  },
  {
    top: 72,
    bottom: 124,
    half: 34,
    lobes: 3,
  },
]

const BULBS = [
  [146, 252, "#ffd45e"],
  [186, 260, "#ff6b62"],
  [228, 258, "#7fc4ff"],
  [262, 248, "#ffd45e"],
  [162, 204, "#ff9ed2"],
  [204, 212, "#ffd45e"],
  [244, 202, "#ff6b62"],
  [174, 160, "#7fc4ff"],
  [216, 165, "#ff9ed2"],
  [188, 118, "#ff6b62"],
  [214, 117, "#ffd45e"],
] as const

const FIRST_BULB_AT = 0.06

const LAST_BULB_AT = 0.92

const STAR_AT = 0.97

const STAR = "M200 40l7.6 16.7 18.3 2.2-13.5 12.5 3.6 18-16-9-16 9 3.6-18-13.5-12.5 18.3-2.2z"

export function SnowGlobe({ stirs }: { stirs: boolean }) {
  const globe = useRef<HTMLButtonElement>(null)
  const { canvas, shake } = useGlobeSnow(globe, stirs)

  return (
    <button
      ref={globe}
      type="button"
      tabIndex={-1}
      aria-label="Shake the snow globe"
      className="snow-globe"
      onPointerDown={() => shake()}
    >
      <svg viewBox={`0 0 ${GLOBE.width} ${GLOBE.height}`} aria-hidden>
        <defs>
          <radialGradient id="globe-night" cx="0.5" cy="0.62" r="0.7">
            <stop offset="0" stopColor="#4f8f97" />
            <stop offset="0.55" stopColor="#24596a" />
            <stop offset="1" stopColor="#12304a" />
          </radialGradient>
          <linearGradient id="globe-wood" x2="0" y2="1">
            <stop offset="0" stopColor="#d9353f" />
            <stop offset="1" stopColor="#8a162b" />
          </linearGradient>
          <linearGradient id="globe-gold" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe29a" />
            <stop offset="1" stopColor="#c5832a" />
          </linearGradient>
          <clipPath id="globe-glass">
            <circle cx={GLOBE.centerX} cy={GLOBE.centerY} r={GLOBE.radius} />
          </clipPath>
        </defs>
        <path
          d="M86 338h228l22 74q2 14-14 14H78q-16 0-14-14z"
          fill="url(#globe-wood)"
          className="inked"
        />
        <path d="M70 392h260" stroke="url(#globe-gold)" strokeWidth="12" />
        <path d="M70 385h260M69 399h262" stroke="#35101a" strokeWidth="2.5" />
        <rect
          x="76"
          y="322"
          width="248"
          height="26"
          rx="13"
          fill="url(#globe-gold)"
          className="inked"
        />
        <circle cx={GLOBE.centerX} cy={GLOBE.centerY} r={GLOBE.radius} fill="url(#globe-night)" />
        <g clipPath="url(#globe-glass)">
          <ellipse cx="110" cy="330" rx="150" ry="62" fill="#bcd9e4" />
          <ellipse cx="310" cy="336" rx="150" ry="66" fill="#cfe5ec" />
          <rect
            x="186"
            y="246"
            width="28"
            height="48"
            rx="6"
            fill="#8a5330"
            className="inked-thin"
          />
          {TREE_LEVELS.map((level) => (
            <g key={level.top}>
              <path d={levelPath(level)} fill="#2f9a63" className="inked-thin" />
              <path d={levelShine(level)} className="level-shine" />
            </g>
          ))}
          <path d={STAR} fill="#7d6a4a" className="inked-thin" />
          <path d={STAR} fill="#ffd766" className="inked-thin bulb" style={litFrom(STAR_AT)} />
          <circle
            cx="200"
            cy="66"
            r="44"
            fill="#ffe08a"
            className="bulb glow"
            style={litFrom(STAR_AT)}
          />
          {BULBS.map(([x, y, color], index) => {
            const at = FIRST_BULB_AT + ((LAST_BULB_AT - FIRST_BULB_AT) * index) / (BULBS.length - 1)
            return (
              <g key={index}>
                <circle cx={x} cy={y} r="7" fill="#5b6d5f" className="inked-thin" />
                <g className="bulb" style={litFrom(at)}>
                  <circle cx={x} cy={y} r="17" fill={color} className="glow" />
                  <circle cx={x} cy={y} r="7" fill={color} className="inked-thin" />
                </g>
              </g>
            )
          })}
          <ellipse cx="200" cy="350" rx="210" ry="66" fill="#fffaf1" />
        </g>
      </svg>
      <canvas ref={canvas} />
      <svg viewBox={`0 0 ${GLOBE.width} ${GLOBE.height}`} aria-hidden>
        <circle
          cx={GLOBE.centerX}
          cy={GLOBE.centerY}
          r={GLOBE.radius}
          fill="none"
          stroke="#35101a"
          strokeWidth="7"
        />
        <circle
          cx={GLOBE.centerX}
          cy={GLOBE.centerY}
          r={GLOBE.radius - 8}
          fill="none"
          stroke="#fff"
          strokeWidth="6"
          opacity="0.22"
        />
        <path
          d="M74 158Q84 92 142 62"
          fill="none"
          stroke="#fff"
          strokeWidth="13"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="70" cy="186" r="7" fill="#fff" opacity="0.7" />
        <path
          d="M322 236q-10 34-34 56"
          fill="none"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.35"
        />
      </svg>
    </button>
  )
}

type TreeLevel = (typeof TREE_LEVELS)[number]

function levelPath({ top, bottom, half, lobes }: TreeLevel) {
  const left = GLOBE.centerX - half
  const right = GLOBE.centerX + half
  const height = bottom - top
  const lobe = (2 * half) / lobes
  const hem = `a${lobe / 2} ${lobe * 0.42} 0 0 0 ${lobe} 0`.repeat(lobes)
  return `M${GLOBE.centerX} ${top}C${GLOBE.centerX - half * 0.42} ${top + height * 0.25} ${left - 4} ${bottom - height * 0.35} ${left} ${bottom}${hem}C${right + 4} ${bottom - height * 0.35} ${GLOBE.centerX + half * 0.42} ${top + height * 0.25} ${GLOBE.centerX} ${top}z`
}

function levelShine({ top, bottom, half }: TreeLevel) {
  const height = bottom - top
  return `M${GLOBE.centerX - half * 0.3} ${top + height * 0.42}Q${GLOBE.centerX - half * 0.7} ${top + height * 0.6} ${GLOBE.centerX - half * 0.78} ${bottom - height * 0.1}`
}

function litFrom(share: number) {
  return { "--lit-from": share } as CSSProperties
}
