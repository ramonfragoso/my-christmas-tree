import { useId } from "react"

const WIDTH = 760

const HEIGHT = 440

const SNOW_DEPTH = 7

const LETTER_GAP = 7

const LINES = [
  {
    text: "My",
    x: 176,
    y: 104,
    size: 96,
    turn: -8,
    fill: "var(--gold)",
  },
  {
    text: "Christmas",
    x: 380,
    y: 236,
    size: 122,
    turn: -4,
    fill: "stripes",
  },
  {
    text: "Tree",
    x: 316,
    y: 372,
    size: 134,
    turn: -4,
    fill: "#46b57c",
  },
]

export function Logo({ className = "" }: { className?: string }) {
  const id = useId()
  const stripes = `${id}stripes`
  const snow = `${id}snow`
  const shine = `${id}shine`
  const outline = LINES.map((line) => ({ ...line, key: line.text }))

  return (
    <svg
      className={`logo ${className}`}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="My Christmas Tree 2.0"
    >
      <defs>
        <pattern
          id={stripes}
          width="34"
          height="34"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <rect width="34" height="34" fill="#fffaf1" />
          <rect width="17" height="34" fill="#dd3640" />
        </pattern>
        <radialGradient id={shine} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff0c4" />
          <stop offset="0.35" stopColor="#f6c35b" />
          <stop offset="1" stopColor="#b9731f" />
        </radialGradient>
        {LINES.map((line) => (
          <mask key={line.text} id={`${snow}${line.text}`} maskUnits="userSpaceOnUse">
            <LogoText {...line} fill="#fff" />
            <LogoText {...line} y={line.y + SNOW_DEPTH} fill="#000" />
          </mask>
        ))}
      </defs>
      <g stroke="#35101a" strokeWidth="34" strokeLinejoin="round">
        {outline.map(({ key, ...line }) => (
          <LogoText key={key} {...line} y={line.y + 9} fill="#35101a" />
        ))}
      </g>
      <g stroke="#a51c2c" strokeWidth="21" strokeLinejoin="round">
        {outline.map(({ key, ...line }) => (
          <LogoText key={key} {...line} fill="#a51c2c" />
        ))}
      </g>
      {LINES.map((line) => (
        <g key={line.text}>
          <LogoText
            {...line}
            outlined
            fill={line.fill === "stripes" ? `url(#${stripes})` : line.fill}
          />
          {line.fill !== "stripes" && (
            <g mask={`url(#${snow}${line.text})`}>
              <rect width={WIDTH} height={HEIGHT} fill="#fffaf1" />
            </g>
          )}
        </g>
      ))}
      <g transform="translate(84 26)">
        <g className="logo-bauble">
          <path d="M512 226v36" stroke="#35101a" strokeWidth="5" />
          <rect
            x="498"
            y="254"
            width="28"
            height="20"
            rx="5"
            fill="#f6c35b"
            stroke="#35101a"
            strokeWidth="5"
          />
          <circle
            cx="512"
            cy="322"
            r="52"
            fill={`url(#${shine})`}
            stroke="#35101a"
            strokeWidth="6"
          />
          <ellipse
            cx="493"
            cy="296"
            rx="14"
            ry="8"
            fill="#fff"
            opacity="0.75"
            transform="rotate(-32 493 296)"
          />
          <text
            x="512"
            y="337"
            textAnchor="middle"
            fontSize="46"
            fill="#35101a"
            style={{ fontFamily: "var(--font-title)" }}
          >
            2.0
          </text>
        </g>
      </g>
    </svg>
  )
}

type LogoTextProps = {
  text: string
  x: number
  y: number
  size: number
  turn: number
  fill: string
  outlined?: boolean
}

function LogoText({ text, x, y, size, turn, fill, outlined = false }: LogoTextProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      letterSpacing={LETTER_GAP}
      fill={fill}
      stroke={outlined ? "#35101a" : undefined}
      strokeWidth={outlined ? 5 : undefined}
      strokeLinejoin="round"
      transform={`rotate(${turn} ${WIDTH / 2} ${HEIGHT / 2})`}
      style={{ fontFamily: "var(--font-title)", paintOrder: "stroke" }}
    >
      {text}
    </text>
  )
}
