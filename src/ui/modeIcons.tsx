import type { ReactNode } from "react"

function Picture({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 100 100"
      stroke="var(--ink)"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function TreePicture() {
  return (
    <Picture>
      <path d="M43 80h14v14H43z" fill="var(--gold-deep)" />
      <path d="M50 42l34 40q-34 10-68 0z" fill="var(--pine)" />
      <path d="M50 24l26 34q-26 9-52 0z" fill="#2a8a5e" />
      <path d="M50 14l18 24q-18 7-36 0z" fill="#4fbd84" />
      <circle cx="36" cy="72" r="5" fill="var(--cranberry-bright)" />
      <circle cx="62" cy="75" r="5" fill="var(--gold)" />
      <circle cx="56" cy="52" r="4.500" fill="var(--cranberry-bright)" />
      <path
        d="M50 1l4.200 8.600 9.500 1.200-7 6.500 1.900 9.400L50 22l-8.600 4.700 1.900-9.400-7-6.500 9.500-1.200z"
        fill="var(--gold)"
        strokeWidth="4"
      />
    </Picture>
  )
}

export function StopwatchPicture() {
  return (
    <Picture>
      <path d="M42 6h16v12H42z" fill="var(--gold)" />
      <path d="M78 20l9 9" strokeWidth="9" />
      <circle cx="50" cy="57" r="36" fill="var(--gold)" />
      <circle cx="50" cy="57" r="27" fill="var(--snow)" />
      <path d="M50 57L50 30A27 27 0 0 1 75 67z" fill="var(--cranberry-bright)" strokeWidth="4" />
      <path d="M50 57V38M50 57l12 5" strokeWidth="6" fill="none" />
      <circle cx="50" cy="57" r="4" fill="var(--ink)" />
    </Picture>
  )
}

export function TrophyPicture() {
  return (
    <Picture>
      <path d="M26 20H10q0 26 22 28M74 20h16q0 26-22 28" fill="none" strokeWidth="7" />
      <path d="M44 62h12v16H44z" fill="var(--gold-deep)" />
      <path d="M24 10h52v20q0 36-26 36T24 30z" fill="var(--gold)" />
      <path d="M29 78h42v14H29z" fill="var(--cranberry-deep)" />
      <path
        d="M50 20l4.700 9.600 10.600 1.300-7.800 7.200 2.100 10.400L50 43.300l-9.600 5.200 2.100-10.400-7.800-7.200 10.600-1.300z"
        fill="var(--snow)"
        strokeWidth="3.500"
      />
    </Picture>
  )
}
